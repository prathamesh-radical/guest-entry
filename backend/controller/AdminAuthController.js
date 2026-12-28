import bcrypt from "bcrypt";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import jwt from "jsonwebtoken";
import db from "../db/db.js";
import { sendFirstLoginWelcomeEmail } from "../services/firstLoginWelcomeEmail.js";
import { sendRegistrationEmailOtp } from "../services/registrationEmailOtp.js";
import { sendPasswordResetOtp } from "../services/passwordResetEmail.js";
import { ensureEmailVerificationStatusColumn } from "../services/emailVerificationStatus.js";
import { ensureAppLockStatusColumn } from "../services/appLockStatus.js";

let emailOtpVerificationTableReady;
const EMAIL_OTP_TABLE = "email_otp_verifications";
const OTP_PURPOSE = {
    REGISTRATION: "registration",
    PROFILE_VERIFICATION: "profile_verification",
    PROFILE_EMAIL_CHANGE: "profile_email_change",
    PASSWORD_RESET: "password_reset",
};
const SUPPORTED_LANGUAGES = [
    "English",
    "Hindi",
    "Spanish",
    "French",
    "German",
    "Arabic",
    "Portuguese",
    "Chinese",
    "Japanese",
    "Indonesian",
];

function queryAsync(sql, values = []) {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, results) => {
            if (error) {
                reject(error);
            } else {
                resolve(results);
            }
        });
    });
}

function getOtpScopeHash(purpose, scopeKey) {
    return createHash("sha256").update(`${purpose}:${scopeKey}`).digest("hex");
}

async function migrateLegacyEmailOtpTables() {
    const tables = await queryAsync(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME IN ('email_verifications', 'profile_email_change_verifications', 'password_reset_verifications')`,
    );
    const existingTables = new Set(tables.map(table => table.TABLE_NAME));

    if (existingTables.has("email_verifications")) {
        await queryAsync(
            `INSERT IGNORE INTO ${EMAIL_OTP_TABLE}
                (purpose, scope_key, scope_hash, user_id, email, otp_hash, otp_expires_at, verified_until, attempts, last_sent_at)
             SELECT
                CASE WHEN r.id IS NULL THEN ? ELSE ? END,
                e.email,
                SHA2(CONCAT(CASE WHEN r.id IS NULL THEN ? ELSE ? END, ':', e.email), 256),
                r.id, e.email, e.otp_hash, e.otp_expires_at, e.verified_until, e.attempts, e.last_sent_at
             FROM email_verifications e
             LEFT JOIN registration r ON LOWER(r.email) = LOWER(e.email)`,
            [
                OTP_PURPOSE.REGISTRATION,
                OTP_PURPOSE.PROFILE_VERIFICATION,
                OTP_PURPOSE.REGISTRATION,
                OTP_PURPOSE.PROFILE_VERIFICATION,
            ],
        );
    }

    if (existingTables.has("profile_email_change_verifications")) {
        await queryAsync(
            `INSERT IGNORE INTO ${EMAIL_OTP_TABLE}
                (purpose, scope_key, scope_hash, user_id, email, otp_hash, otp_expires_at, verified_until, attempts, last_sent_at)
             SELECT ?, CAST(user_id AS CHAR), SHA2(CONCAT(?, ':', user_id), 256),
                    user_id, email, otp_hash, otp_expires_at, verified_until, attempts, last_sent_at
             FROM profile_email_change_verifications`,
            [OTP_PURPOSE.PROFILE_EMAIL_CHANGE, OTP_PURPOSE.PROFILE_EMAIL_CHANGE],
        );
    }

    if (existingTables.has("password_reset_verifications")) {
        await queryAsync(
            `INSERT IGNORE INTO ${EMAIL_OTP_TABLE}
                (purpose, scope_key, scope_hash, email, otp_hash, otp_expires_at, reset_token_hash,
                 reset_token_expires_at, attempts, last_sent_at)
             SELECT ?, email, SHA2(CONCAT(?, ':', email), 256), email, otp_hash, otp_expires_at,
                    reset_token_hash, reset_token_expires_at, attempts, last_sent_at
             FROM password_reset_verifications`,
            [OTP_PURPOSE.PASSWORD_RESET, OTP_PURPOSE.PASSWORD_RESET],
        );
    }
}

function ensureEmailOtpVerificationTable() {
    if (!emailOtpVerificationTableReady) {
        emailOtpVerificationTableReady = (async () => {
            await queryAsync(`
                CREATE TABLE IF NOT EXISTS ${EMAIL_OTP_TABLE} (
                    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                    purpose VARCHAR(32) NOT NULL,
                    scope_key VARCHAR(255) NOT NULL,
                    scope_hash CHAR(64) NOT NULL,
                    user_id BIGINT NULL,
                    email VARCHAR(255) NOT NULL,
                    otp_hash CHAR(64) NULL,
                    otp_expires_at DATETIME NOT NULL,
                    verified_until DATETIME NULL,
                    reset_token_hash CHAR(64) NULL,
                    reset_token_expires_at DATETIME NULL,
                    attempts INT NOT NULL DEFAULT 0,
                    last_sent_at DATETIME NOT NULL,
                    UNIQUE KEY uq_email_otp_purpose_scope (purpose, scope_hash),
                    KEY idx_email_otp_user_email (user_id, email)
                )
            `);
            await migrateLegacyEmailOtpTables();
        })().catch((error) => {
            emailOtpVerificationTableReady = null;
            throw error;
        });
    }
    return emailOtpVerificationTableReady;
}

function getConnectionAsync() {
    return new Promise((resolve, reject) => {
        db.getConnection((error, connection) => {
            if (error) {
                reject(error);
            } else {
                resolve(connection);
            }
        });
    });
}

function connectionQueryAsync(connection, sql, values = []) {
    return new Promise((resolve, reject) => {
        connection.query(sql, values, (error, results) => {
            if (error) {
                reject(error);
            } else {
                resolve(results);
            }
        });
    });
}

function transactionOperationAsync(connection, operation) {
    return new Promise((resolve, reject) => {
        connection[operation](error => {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });
    });
}

function hashOtp(otp) {
    return createHash("sha256").update(otp).digest("hex");
}

function hashResetToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

function normalizeEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : "";
}

const validEmailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const SendRegistrationEmailOtp = async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const firstName = typeof req.body.first_name === "string" ? req.body.first_name.trim() : "";
    if (!validEmailPattern.test(email)) {
        return res.status(400).json({ message: "Please enter a valid email address.", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();

        const users = await queryAsync("SELECT id FROM registration WHERE email = ?", [email]);
        if (users.length > 0) {
            return res.status(409).json({ message: "An account with this email already exists.", success: false });
        }

        const existing = await queryAsync(
            `SELECT TIMESTAMPDIFF(SECOND, last_sent_at, NOW()) AS seconds_since_sent
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.REGISTRATION, getOtpScopeHash(OTP_PURPOSE.REGISTRATION, email)],
        );
        if (existing.length > 0 && existing[0].seconds_since_sent < 60) {
            return res.status(429).json({ message: "Please wait a minute before requesting another code.", success: false });
        }

        const otp = String(randomInt(100000, 1000000));
        await sendRegistrationEmailOtp(email, otp, firstName);
        await queryAsync(
            `INSERT INTO ${EMAIL_OTP_TABLE}
                (purpose, scope_key, scope_hash, email, otp_hash, otp_expires_at, attempts, last_sent_at)
             VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0, NOW())
             ON DUPLICATE KEY UPDATE email = VALUES(email), otp_hash = VALUES(otp_hash),
                 otp_expires_at = VALUES(otp_expires_at), verified_until = NULL,
                 reset_token_hash = NULL, reset_token_expires_at = NULL, attempts = 0, last_sent_at = NOW()`,
            [OTP_PURPOSE.REGISTRATION, email, getOtpScopeHash(OTP_PURPOSE.REGISTRATION, email), email, hashOtp(otp)],
        );

        return res.status(200).json({ message: "Verification code sent to your email.", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not send the verification code. Please try again later.", success: false });
    }
};

export const VerifyRegistrationEmailOtp = async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
    if (!validEmailPattern.test(email) || !/^\d{6}$/.test(otp)) {
        return res.status(400).json({ message: "Enter the valid email and 6-digit verification code.", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();
        const records = await queryAsync(
            `SELECT otp_hash, attempts, (otp_expires_at <= NOW()) AS is_expired,
                    (verified_until > NOW()) AS is_verified
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.REGISTRATION, getOtpScopeHash(OTP_PURPOSE.REGISTRATION, email)],
        );

        if (records.length === 0) {
            return res.status(400).json({ message: "Request a verification code first.", success: false });
        }

        const record = records[0];
        if (record.is_verified) {
            return res.status(200).json({ message: "Email verified successfully.", success: true });
        }
        if (record.is_expired) {
            return res.status(400).json({ message: "Verification code expired. Request a new code.", success: false });
        }
        if (record.attempts >= 5) {
            return res.status(429).json({ message: "Too many incorrect attempts. Request a new code.", success: false });
        }

        const expectedHash = Buffer.from(record.otp_hash || "", "hex");
        const submittedHash = Buffer.from(hashOtp(otp), "hex");
        if (expectedHash.length !== submittedHash.length || !timingSafeEqual(expectedHash, submittedHash)) {
            await queryAsync(
                `UPDATE ${EMAIL_OTP_TABLE} SET attempts = attempts + 1 WHERE purpose = ? AND scope_hash = ?`,
                [OTP_PURPOSE.REGISTRATION, getOtpScopeHash(OTP_PURPOSE.REGISTRATION, email)],
            );
            return res.status(400).json({ message: "Incorrect verification code.", success: false });
        }

        await queryAsync(
            `UPDATE ${EMAIL_OTP_TABLE}
             SET otp_hash = NULL, verified_until = DATE_ADD(NOW(), INTERVAL 30 MINUTE)
             WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.REGISTRATION, getOtpScopeHash(OTP_PURPOSE.REGISTRATION, email)],
        );
        return res.status(200).json({ message: "Email verified successfully.", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not verify the email. Please try again later.", success: false });
    }
};

export const SendProfileEmailOtp = async (req, res) => {
    const userId = req.user?.id;
    if (!userId) {
        return res.status(401).json({ message: "Authentication is required.", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();
        await ensureEmailVerificationStatusColumn();
        const users = await queryAsync(
            "SELECT email, first_name, email_verified FROM registration WHERE id = ?",
            [userId],
        );
        if (users.length === 0) {
            return res.status(404).json({ message: "Account not found.", success: false });
        }

        const user = users[0];
        if (Number(user.email_verified) === 1) {
            return res.status(200).json({ message: "Email is already verified.", success: true });
        }

        const email = normalizeEmail(user.email);
        const existing = await queryAsync(
            `SELECT TIMESTAMPDIFF(SECOND, last_sent_at, NOW()) AS seconds_since_sent
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.PROFILE_VERIFICATION, getOtpScopeHash(OTP_PURPOSE.PROFILE_VERIFICATION, email)],
        );
        if (existing.length > 0 && existing[0].seconds_since_sent < 60) {
            return res.status(429).json({ message: "Please wait a minute before requesting another code.", success: false });
        }

        const otp = String(randomInt(100000, 1000000));
        await sendRegistrationEmailOtp(email, otp, user.first_name);
        await queryAsync(
            `INSERT INTO ${EMAIL_OTP_TABLE}
                (purpose, scope_key, scope_hash, user_id, email, otp_hash, otp_expires_at, attempts, last_sent_at)
             VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0, NOW())
             ON DUPLICATE KEY UPDATE user_id = VALUES(user_id), email = VALUES(email), otp_hash = VALUES(otp_hash),
                 otp_expires_at = VALUES(otp_expires_at), verified_until = NULL,
                 reset_token_hash = NULL, reset_token_expires_at = NULL, attempts = 0, last_sent_at = NOW()`,
            [
                OTP_PURPOSE.PROFILE_VERIFICATION,
                email,
                getOtpScopeHash(OTP_PURPOSE.PROFILE_VERIFICATION, email),
                userId,
                email,
                hashOtp(otp),
            ],
        );

        return res.status(200).json({ message: "Verification code sent to your email.", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not send the verification code. Please try again later.", success: false });
    }
};

export const VerifyProfileEmailOtp = async (req, res) => {
    const userId = req.user?.id;
    const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
    if (!userId || !/^\d{6}$/.test(otp)) {
        return res.status(400).json({ message: "Enter the 6-digit verification code.", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();
        await ensureEmailVerificationStatusColumn();
        const users = await queryAsync(
            "SELECT email, email_verified FROM registration WHERE id = ?",
            [userId],
        );
        if (users.length === 0) {
            return res.status(404).json({ message: "Account not found.", success: false });
        }

        const email = normalizeEmail(users[0].email);
        if (Number(users[0].email_verified) === 1) {
            return res.status(200).json({ message: "Email is already verified.", success: true });
        }

        const records = await queryAsync(
            `SELECT otp_hash, attempts, (otp_expires_at <= NOW()) AS is_expired
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ? AND user_id = ?`,
            [OTP_PURPOSE.PROFILE_VERIFICATION, getOtpScopeHash(OTP_PURPOSE.PROFILE_VERIFICATION, email), userId],
        );
        if (records.length === 0) {
            return res.status(400).json({ message: "Request an email verification code first.", success: false });
        }

        const record = records[0];
        if (record.is_expired) {
            return res.status(400).json({ message: "Verification code expired. Request a new code.", success: false });
        }
        if (record.attempts >= 5) {
            return res.status(429).json({ message: "Too many incorrect attempts. Request a new code.", success: false });
        }

        const expectedHash = Buffer.from(record.otp_hash || "", "hex");
        const submittedHash = Buffer.from(hashOtp(otp), "hex");
        if (expectedHash.length !== submittedHash.length || !timingSafeEqual(expectedHash, submittedHash)) {
            await queryAsync(
                `UPDATE ${EMAIL_OTP_TABLE} SET attempts = attempts + 1 WHERE purpose = ? AND scope_hash = ? AND user_id = ?`,
                [OTP_PURPOSE.PROFILE_VERIFICATION, getOtpScopeHash(OTP_PURPOSE.PROFILE_VERIFICATION, email), userId],
            );
            return res.status(400).json({ message: "Incorrect verification code.", success: false });
        }

        const updateResult = await queryAsync(
            "UPDATE registration SET email_verified = 1 WHERE id = ? AND email = ? AND email_verified = 0",
            [userId, email],
        );
        if (updateResult.affectedRows === 0) {
            const currentUsers = await queryAsync(
                "SELECT email, email_verified FROM registration WHERE id = ?",
                [userId],
            );
            if (
                currentUsers.length === 0 ||
                normalizeEmail(currentUsers[0].email) !== email ||
                Number(currentUsers[0].email_verified) !== 1
            ) {
                return res.status(409).json({ message: "The account email changed. Request a new verification code.", success: false });
            }
        }

        try {
            await queryAsync(
                `DELETE FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ? AND user_id = ?`,
                [OTP_PURPOSE.PROFILE_VERIFICATION, getOtpScopeHash(OTP_PURPOSE.PROFILE_VERIFICATION, email), userId],
            );
        } catch (cleanupError) {
            return res.status(500).json({ message: "Could not remove consumed profile email verification.", success: false });
        }

        return res.status(200).json({ message: "Email verified successfully.", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not verify the email. Please try again later.", success: false });
    }
};

export const SendProfileEmailChangeOtp = async (req, res) => {
    const userId = req.user?.id;
    const email = normalizeEmail(req.body?.email);
    if (!userId || !validEmailPattern.test(email)) {
        return res.status(400).json({ message: "Enter a valid email address.", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();
        const users = await queryAsync(
            "SELECT email, first_name FROM registration WHERE id = ?",
            [userId],
        );
        if (users.length === 0) {
            return res.status(404).json({ message: "Account not found.", success: false });
        }
        if (normalizeEmail(users[0].email) === email) {
            return res.status(400).json({ message: "This email is already on your account.", success: false });
        }

        const existingUsers = await queryAsync(
            "SELECT id FROM registration WHERE LOWER(email) = ? AND id <> ? LIMIT 1",
            [email, userId],
        );
        if (existingUsers.length > 0) {
            return res.status(409).json({ message: "An account with this email already exists.", success: false });
        }

        const existingVerification = await queryAsync(
            `SELECT TIMESTAMPDIFF(SECOND, last_sent_at, NOW()) AS seconds_since_sent
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.PROFILE_EMAIL_CHANGE, getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId)],
        );
        if (existingVerification.length > 0 && existingVerification[0].seconds_since_sent < 60) {
            return res.status(429).json({ message: "Please wait a minute before requesting another code.", success: false });
        }

        const otp = String(randomInt(100000, 1000000));
        await sendRegistrationEmailOtp(email, otp, users[0].first_name);
        await queryAsync(
            `INSERT INTO ${EMAIL_OTP_TABLE}
                (purpose, scope_key, scope_hash, user_id, email, otp_hash, otp_expires_at, attempts, last_sent_at)
             VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0, NOW())
             ON DUPLICATE KEY UPDATE email = VALUES(email), otp_hash = VALUES(otp_hash),
                 otp_expires_at = VALUES(otp_expires_at), verified_until = NULL,
                 reset_token_hash = NULL, reset_token_expires_at = NULL, attempts = 0, last_sent_at = NOW()`,
            [
                OTP_PURPOSE.PROFILE_EMAIL_CHANGE,
                String(userId),
                getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId),
                userId,
                email,
                hashOtp(otp),
            ],
        );

        return res.status(200).json({ message: "Verification code sent to your new email.", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not send the verification code. Please try again later.", success: false });
    }
};

export const VerifyProfileEmailChangeOtp = async (req, res) => {
    const userId = req.user?.id;
    const email = normalizeEmail(req.body?.email);
    const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";
    if (!userId || !validEmailPattern.test(email) || !/^\d{6}$/.test(otp)) {
        return res.status(400).json({ message: "Enter the valid email and 6-digit verification code.", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();
        const records = await queryAsync(
            `SELECT otp_hash, attempts, (otp_expires_at <= NOW()) AS is_expired,
                    (verified_until > NOW()) AS is_verified
             FROM ${EMAIL_OTP_TABLE}
             WHERE purpose = ? AND scope_hash = ? AND user_id = ? AND LOWER(email) = ?`,
            [OTP_PURPOSE.PROFILE_EMAIL_CHANGE, getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId), userId, email],
        );
        if (records.length === 0) {
            return res.status(400).json({ message: "Request a verification code for this email first.", success: false });
        }

        const record = records[0];
        if (record.is_verified) {
            return res.status(200).json({ message: "New email verified successfully.", success: true });
        }
        if (record.is_expired) {
            return res.status(400).json({ message: "Verification code expired. Request a new code.", success: false });
        }
        if (record.attempts >= 5) {
            return res.status(429).json({ message: "Too many incorrect attempts. Request a new code.", success: false });
        }

        const expectedHash = Buffer.from(record.otp_hash || "", "hex");
        const submittedHash = Buffer.from(hashOtp(otp), "hex");
        if (expectedHash.length !== submittedHash.length || !timingSafeEqual(expectedHash, submittedHash)) {
            await queryAsync(
                `UPDATE ${EMAIL_OTP_TABLE} SET attempts = attempts + 1
                 WHERE purpose = ? AND scope_hash = ? AND user_id = ? AND LOWER(email) = ?`,
                [OTP_PURPOSE.PROFILE_EMAIL_CHANGE, getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId), userId, email],
            );
            return res.status(400).json({ message: "Incorrect verification code.", success: false });
        }

        await queryAsync(
            `UPDATE ${EMAIL_OTP_TABLE}
             SET otp_hash = NULL, verified_until = DATE_ADD(NOW(), INTERVAL 30 MINUTE)
             WHERE purpose = ? AND scope_hash = ? AND user_id = ? AND LOWER(email) = ?`,
            [OTP_PURPOSE.PROFILE_EMAIL_CHANGE, getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId), userId, email],
        );
        return res.status(200).json({ message: "New email verified successfully.", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not verify the email. Please try again later.", success: false });
    }
};

export const SendPasswordResetOtp = async (req, res) => {
    const email = normalizeEmail(req.body.email);
    if (!validEmailPattern.test(email)) {
        return res.status(400).json({ message: "Please enter a valid email address.", success: false });
    }

    const genericMessage = "If an account exists for this email, a password reset code has been sent.";
    try {
        await ensureEmailOtpVerificationTable();
        const users = await queryAsync(
            "SELECT first_name FROM registration WHERE email = ?",
            [email],
        );
        if (users.length === 0) {
            return res.status(200).json({ message: genericMessage, success: true });
        }

        const existing = await queryAsync(
            `SELECT TIMESTAMPDIFF(SECOND, last_sent_at, NOW()) AS seconds_since_sent
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.PASSWORD_RESET, getOtpScopeHash(OTP_PURPOSE.PASSWORD_RESET, email)],
        );
        if (existing.length > 0 && existing[0].seconds_since_sent < 60) {
            return res.status(200).json({ message: genericMessage, success: true });
        }

        const otp = String(randomInt(100000, 1000000));
        await sendPasswordResetOtp(email, otp, users[0].first_name);
        await queryAsync(
            `INSERT INTO ${EMAIL_OTP_TABLE}
                (purpose, scope_key, scope_hash, email, otp_hash, otp_expires_at,
                 reset_token_hash, reset_token_expires_at, attempts, last_sent_at)
             VALUES (?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), NULL, NULL, 0, NOW())
             ON DUPLICATE KEY UPDATE email = VALUES(email), otp_hash = VALUES(otp_hash),
                 otp_expires_at = VALUES(otp_expires_at), reset_token_hash = NULL,
                 reset_token_expires_at = NULL, verified_until = NULL, attempts = 0, last_sent_at = NOW()`,
            [OTP_PURPOSE.PASSWORD_RESET, email, getOtpScopeHash(OTP_PURPOSE.PASSWORD_RESET, email), email, hashOtp(otp)],
        );

        return res.status(200).json({ message: genericMessage, success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not send the password reset code. Please try again later.", success: false });
    }
};

export const VerifyPasswordResetOtp = async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const otp = typeof req.body.otp === "string" ? req.body.otp.trim() : "";
    if (!validEmailPattern.test(email) || !/^\d{6}$/.test(otp)) {
        return res.status(400).json({ message: "Enter the valid email and 6-digit verification code.", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();
        const records = await queryAsync(
            `SELECT otp_hash, attempts, (otp_expires_at <= NOW()) AS is_expired
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.PASSWORD_RESET, getOtpScopeHash(OTP_PURPOSE.PASSWORD_RESET, email)],
        );
        if (records.length === 0) {
            return res.status(400).json({ message: "The verification code is invalid or expired. Request a new code.", success: false });
        }

        const record = records[0];
        if (record.is_expired) {
            return res.status(400).json({ message: "The verification code is invalid or expired. Request a new code.", success: false });
        }
        if (record.attempts >= 5) {
            return res.status(429).json({ message: "Too many incorrect attempts. Request a new code.", success: false });
        }

        const expectedHash = Buffer.from(record.otp_hash || "", "hex");
        const submittedHash = Buffer.from(hashOtp(otp), "hex");
        if (expectedHash.length !== submittedHash.length || !timingSafeEqual(expectedHash, submittedHash)) {
            await queryAsync(
                `UPDATE ${EMAIL_OTP_TABLE} SET attempts = attempts + 1 WHERE purpose = ? AND scope_hash = ?`,
                [OTP_PURPOSE.PASSWORD_RESET, getOtpScopeHash(OTP_PURPOSE.PASSWORD_RESET, email)],
            );
            return res.status(400).json({ message: "The verification code is invalid or expired.", success: false });
        }

        const resetToken = randomBytes(32).toString("hex");
        await queryAsync(
            `UPDATE ${EMAIL_OTP_TABLE}
             SET otp_hash = NULL, reset_token_hash = ?, reset_token_expires_at = DATE_ADD(NOW(), INTERVAL 10 MINUTE)
             WHERE purpose = ? AND scope_hash = ?`,
            [hashResetToken(resetToken), OTP_PURPOSE.PASSWORD_RESET, getOtpScopeHash(OTP_PURPOSE.PASSWORD_RESET, email)],
        );
        return res.status(200).json({
            message: "Email verified. You can now set a new password.",
            resetToken,
            success: true,
        });
    } catch (error) {
        return res.status(500).json({ message: "Could not verify the code. Please try again later.", success: false });
    }
};

export const ResetPassword = async (req, res) => {
    const email = normalizeEmail(req.body.email);
    const resetToken = typeof req.body.reset_token === "string" ? req.body.reset_token.trim() : "";
    const { password, confirm_password } = req.body;

    if (!validEmailPattern.test(email) || !/^[a-f0-9]{64}$/i.test(resetToken)) {
        return res.status(400).json({ message: "The password reset session is invalid or expired. Request a new code.", success: false });
    }
    if (
        typeof password !== "string" ||
        typeof confirm_password !== "string" ||
        !password ||
        !confirm_password
    ) {
        return res.status(400).json({ message: "New password and confirmation are required.", success: false });
    }
    if (password !== confirm_password) {
        return res.status(400).json({ message: "Passwords do not match.", success: false });
    }

    let connection;
    let transactionStarted = false;
    try {
        await ensureEmailOtpVerificationTable();
        connection = await getConnectionAsync();
        await transactionOperationAsync(connection, "beginTransaction");
        transactionStarted = true;

        const records = await connectionQueryAsync(
            connection,
            `SELECT reset_token_hash, (reset_token_expires_at > NOW()) AS is_valid
             FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ? FOR UPDATE`,
            [OTP_PURPOSE.PASSWORD_RESET, getOtpScopeHash(OTP_PURPOSE.PASSWORD_RESET, email)],
        );
        const storedHash = Buffer.from(records[0]?.reset_token_hash || "", "hex");
        const submittedHash = Buffer.from(hashResetToken(resetToken), "hex");
        if (
            records.length === 0 ||
            !records[0].is_valid ||
            storedHash.length !== submittedHash.length ||
            !timingSafeEqual(storedHash, submittedHash)
        ) {
            await transactionOperationAsync(connection, "rollback");
            transactionStarted = false;
            return res.status(400).json({ message: "The password reset session is invalid or expired. Request a new code.", success: false });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const updateResult = await connectionQueryAsync(
            connection,
            "UPDATE registration SET password = ? WHERE email = ?",
            [hashedPassword, email],
        );
        if (updateResult.affectedRows === 0) {
            await transactionOperationAsync(connection, "rollback");
            transactionStarted = false;
            return res.status(400).json({ message: "The password reset session is invalid or expired. Request a new code.", success: false });
        }

        await connectionQueryAsync(
            connection,
            `DELETE FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.PASSWORD_RESET, getOtpScopeHash(OTP_PURPOSE.PASSWORD_RESET, email)],
        );
        await transactionOperationAsync(connection, "commit");
        transactionStarted = false;
        return res.status(200).json({ message: "Your password has been reset successfully.", success: true });
    } catch (error) {
        if (connection && transactionStarted) {
            try {
                await transactionOperationAsync(connection, "rollback");
            } catch (rollbackError) {
                return res.status(500).json({ message: "Could not roll back password reset transaction.", success: false });
            }
        }
        return res.status(500).json({ message: "Could not reset the password. Please try again later.", success: false });
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

export const AdminRegister = async (req, res) => {
    const { first_name, last_name, country, country_code, phone_no, password, confirm_password } = req.body;
    const email = normalizeEmail(req.body.email);
    const profile_url = typeof req.body.profile_url === "string" && req.body.profile_url.trim()
        ? req.body.profile_url.trim()
        : null;

    if (!validEmailPattern.test(email)) {
        return res.status(400).json({ message: "Please enter a valid email address.", success: false });
    }

    if (profile_url && profile_url.length > 2048) {
        return res.status(400).json({ message: "Profile photo path is too long.", success: false });
    }

    if (!first_name || !last_name || !country || !phone_no || !email || !password || !confirm_password) {
        return res.status(400).json({ message: "All fields are required", success: false });
    }

    if (password !== confirm_password) {
        return res.status(400).json({ message: "Passwords do not match", success: false });
    }

    try {
        await ensureEmailOtpVerificationTable();
        await ensureEmailVerificationStatusColumn();
        const verification = await queryAsync(
            `SELECT verified_until > NOW() AS is_verified FROM ${EMAIL_OTP_TABLE}
             WHERE purpose = ? AND scope_hash = ?`,
            [OTP_PURPOSE.REGISTRATION, getOtpScopeHash(OTP_PURPOSE.REGISTRATION, email)],
        );
        if (verification.length === 0 || !verification[0].is_verified) {
            return res.status(403).json({ message: "Verify your email address before creating an account.", success: false });
        }

        const users = await queryAsync("SELECT id FROM registration WHERE email = ?", [email]);
        if (users.length > 0) {
            return res.status(400).json({ message: "User already exists", success: false });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await queryAsync(
            "INSERT INTO registration (first_name, last_name, country, phone_no, email, password, profile_url, email_verified) VALUES (?, ?, ?, ?, ?, ?, ?, 1)",
            [first_name, last_name, country, phone_no, email, hashedPassword, profile_url],
        );
        try {
            await queryAsync(
                `DELETE FROM ${EMAIL_OTP_TABLE} WHERE purpose = ? AND scope_hash = ?`,
                [OTP_PURPOSE.REGISTRATION, getOtpScopeHash(OTP_PURPOSE.REGISTRATION, email)],
            );
        } catch (cleanupError) {
            return res.status(500).json({ message: "Could not remove consumed email verification.", success: false });
        }
        sendFirstLoginWelcomeEmail({
            id: result.insertId,
            first_name,
            last_name,
            country,
            country_code,
            phone_no,
            email,
        }).catch((emailError) => {
            return res.status(500).json({ message: "Could not send first-login welcome email", success: false });
        });
        return res.status(200).json({ message: "User Registered Successfully", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

export const AdminLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        db.query("SELECT * FROM registration WHERE email = ?", [email], async (err, result) => {
            if (err) {
                return res.status(500).json({ message: "Error fetching values", success: false });
            }
            if (result.length > 0) {
                const isPasswordValid = await bcrypt.compare(password, result[0].password);
                if (isPasswordValid) {
                    const token = jwt.sign(
                        { id: result[0].id, email: result[0].email },
                        process.env.JWT_SECRET,
                        { expiresIn: "365d" }
                    );
                    return res.status(200).json({ message: "Login successfull.", success: true, token: token, userId: result[0].id });
                } else {
                    return res.status(401).json({ message: "Invalid Credential", success: false });
                }
            }
            else {
                return res.status(401).json({ message: "Invalid Credential", success: false });
            }
        });
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

export const UpdateUserData = async (req, res) => {
    const { first_name, last_name, phone_no } = req.body;
    const email = normalizeEmail(req.body?.email);
    const userId = req.user?.id;

    if (!userId) {
        return res.status(401).json({ message: "Authentication is required.", success: false });
    }

    if (!validEmailPattern.test(email)) {
        return res.status(400).json({ message: "Invalid email format.", success: false });
    }

    try {
        await ensureEmailVerificationStatusColumn();
        const currentUsers = await queryAsync(
            "SELECT email, email_verified FROM registration WHERE id = ?",
            [userId],
        );
        if (currentUsers.length === 0) {
            return res.status(404).json({ message: "No record found with the provided ID", success: false });
        }

        const emailChanged = normalizeEmail(currentUsers[0].email) !== email;
        if (emailChanged) {
            await ensureEmailOtpVerificationTable();
            const existingUsers = await queryAsync(
                "SELECT id FROM registration WHERE LOWER(email) = ? AND id <> ? LIMIT 1",
                [email, userId],
            );
            if (existingUsers.length > 0) {
                return res.status(409).json({ message: "An account with this email already exists.", success: false });
            }

            const verifications = await queryAsync(
                `SELECT verified_until > NOW() AS is_verified
                 FROM ${EMAIL_OTP_TABLE}
                 WHERE purpose = ? AND scope_hash = ? AND user_id = ? AND LOWER(email) = ?`,
                [
                    OTP_PURPOSE.PROFILE_EMAIL_CHANGE,
                    getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId),
                    userId,
                    email,
                ],
            );
            if (verifications.length === 0 || !verifications[0].is_verified) {
                return res.status(403).json({ message: "Verify your new email address before updating your profile.", success: false });
            }
        }

        const emailVerified = emailChanged ? 1 : Number(currentUsers[0].email_verified);
        const updateSql = emailChanged
            ? `UPDATE registration
               SET first_name = ?, last_name = ?, email = ?, phone_no = ?, email_verified = 1
               WHERE id = ? AND EXISTS (
                   SELECT 1 FROM ${EMAIL_OTP_TABLE}
                   WHERE purpose = ? AND scope_hash = ? AND user_id = ? AND LOWER(email) = ? AND verified_until > NOW()
               )`
            : "UPDATE registration SET first_name = ?, last_name = ?, email = ?, phone_no = ?, email_verified = ? WHERE id = ?";
        const updateValues = emailChanged
            ? [
                first_name,
                last_name,
                email,
                phone_no,
                userId,
                OTP_PURPOSE.PROFILE_EMAIL_CHANGE,
                getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId),
                userId,
                email,
            ]
            : [first_name, last_name, email, phone_no, emailVerified, userId];
        const updateResult = await queryAsync(updateSql, updateValues);
        if (emailChanged && updateResult.affectedRows === 0) {
            return res.status(403).json({ message: "Email verification expired. Verify your new email again.", success: false });
        }

        if (emailChanged) {
            try {
                await queryAsync(
                    `DELETE FROM ${EMAIL_OTP_TABLE}
                     WHERE purpose = ? AND scope_hash = ? AND user_id = ? AND LOWER(email) = ?`,
                    [
                        OTP_PURPOSE.PROFILE_EMAIL_CHANGE,
                        getOtpScopeHash(OTP_PURPOSE.PROFILE_EMAIL_CHANGE, userId),
                        userId,
                        email,
                    ],
                );
            } catch (cleanupError) {
                return res.status(500).json({ message: "Could not remove consumed profile email change verification.", success: false });
            }
        }

        return res.status(200).json({ message: "User data updated successfully", success: true });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ message: "An account with this email already exists.", success: false });
        }
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

export const UpdateProfilePhoto = async (req, res) => {
    const userId = req.user?.id;
    const profileUrl = req.body?.profile_url;

    if (!userId) {
        return res.status(401).json({ message: "Authentication is required.", success: false });
    }

    if (
        typeof profileUrl !== "string" ||
        !profileUrl.startsWith("file://") ||
        profileUrl.length > 2048
    ) {
        return res.status(400).json({ message: "A valid local profile photo path is required.", success: false });
    }

    try {
        const result = await queryAsync(
            "UPDATE registration SET profile_url = ? WHERE id = ?",
            [profileUrl, userId],
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "User account was not found.", success: false });
        }

        return res.status(200).json({ message: "Profile photo updated successfully.", success: true });
    } catch (error) {
        return res.status(500).json({ message: "Could not update profile photo.", success: false });
    }
};

export const UpdateUserLanguage = async (req, res) => {
    const userId = req.user?.id;
    const language = req.body?.language;

    if (!userId) {
        return res.status(401).json({ message: "Authentication is required.", success: false });
    }

    if (typeof language !== "string" || !SUPPORTED_LANGUAGES.includes(language)) {
        return res.status(400).json({ message: "Unsupported language.", success: false });
    }

    try {
        const users = await queryAsync("SELECT id FROM registration WHERE id = ?", [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: "User account was not found.", success: false });
        }

        await queryAsync("UPDATE registration SET language = ? WHERE id = ?", [language, userId]);
        return res.status(200).json({ message: "Language preference updated successfully.", success: true, language });
    } catch (error) {
        return res.status(500).json({ message: "Could not update language preference.", success: false });
    }
};

export const UpdateUserAppLock = async (req, res) => {
    const userId = req.user?.id;
    const enabled = req.body?.enabled;

    if (!userId) {
        return res.status(401).json({ message: "Authentication is required.", success: false });
    }

    if (typeof enabled !== "boolean") {
        return res.status(400).json({ message: "App lock value must be true or false.", success: false });
    }

    try {
        await ensureAppLockStatusColumn();

        const users = await queryAsync("SELECT id FROM registration WHERE id = ?", [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: "User account was not found.", success: false });
        }

        await queryAsync(
            "UPDATE registration SET app_lock_enabled = ? WHERE id = ?",
            [enabled ? 1 : 0, userId],
        );
        return res.status(200).json({
            message: "App lock preference updated successfully.",
            success: true,
            enabled,
        });
    } catch (error) {
        return res.status(500).json({ message: "Could not update app lock preference.", success: false });
    }
};

export const UpdateUserPassword = async (req, res) => {
    const { new_password, confirm_password } = req.body;
    const { user_id } = req.query;

    // Basic Validation
    if (!user_id) {
        return res
            .status(400)
            .json({ message: "User ID is required", success: false });
    }

    if (!new_password || !confirm_password) {
        return res
            .status(400)
            .json({ message: "New password and confirmation are required", success: false });
    }

    if (new_password !== confirm_password) {
        return res.status(400).json({
            message: "New password and confirm password do not match",
            success: false,
        });
    }

    try {
        // Direct hash and update
        const hashedPassword = bcrypt.hashSync(new_password, 10);

        db.query(
            "UPDATE registration SET password = ? WHERE id = ?",
            [hashedPassword, user_id],
            (err, result) => {
                if (err) {
                    return res
                        .status(500)
                        .json({ message: "Error updating password", success: false });
                }

                // Check if any row was actually updated (ID exist karta hai ya nahi)
                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        message: "No user found with the provided ID",
                        success: false,
                    });
                }

                return res.status(200).json({
                    message: "Password updated successfully",
                    success: true,
                });
            }
        );
    } catch (error) {
        return res
            .status(500)
            .json({ message: "Internal Server Error", success: false });
    }
};

export const VerifyUserPassword = async (req, res) => {
    const { password, confirmPassword } = req.body;
    const { user_id } = req.query;

    // 1. Validation
    if (!user_id) {
        return res.status(400).json({ message: "User ID is required", success: false });
    }

    if (!password || !confirmPassword) {
        return res.status(400).json({ message: "Password and confirm password are required for verification.", success: false });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Password and confirm password do not match.", success: false });
    }

    try {
        // 2. Database se hashed password nikalna
        db.query("SELECT password FROM registration WHERE id = ?", [user_id], (err, results) => {
            if (err) {
                return res.status(500).json({ message: "Database error during verification", success: false });
            }

            if (results.length === 0) {
                return res.status(404).json({ message: "User not found", success: false });
            }

            const user = results[0];

            // 3. Password compare karna
            const isPasswordValid = bcrypt.compareSync(password, user.password);

            if (!isPasswordValid) {
                return res.status(401).json({ message: "Invalid password. Please try again.", success: false });
            }

            // 4. Verification Success
            return res.status(200).json({ message: "Identity verified successfully", success: true });
        }
        );
    } catch (error) {
        return res.status(500).json({ message: "Internal Server Error", success: false });
    }
};

export const DeleteUserAccount = async (req, res) => {
    const { user_id } = req.query;

    if (!user_id) {
        return res.status(400).json({ message: "User ID is required", success: false });
    }

    // Pool se connection mangiye
    db.getConnection((err, connection) => {
        if (err) {
            return res.status(500).json({ message: "Error acquiring database connection", success: false });
        }

        // Ab acquired connection par transaction shuru karein
        connection.beginTransaction(async (transactionErr) => {
            if (transactionErr) {
                connection.release(); // Error aane par connection wapas pool mein bhejein
                return res.status(500).json({ message: "Error starting transaction", success: false });
            }

            try {
                // 1. Delete Visits
                const deleteVisitsQuery = `
                    DELETE FROM visits 
                    WHERE visitor_id IN (SELECT id FROM visitor WHERE user_id = ?)
                `;

                connection.query(deleteVisitsQuery, [user_id], (err) => {
                    if (err) return rollbackAndRelease(connection, res, "Error deleting visits");

                    // 2. Delete Visitor
                    connection.query("DELETE FROM visitor WHERE user_id = ?", [user_id], (err) => {
                        if (err) return rollbackAndRelease(connection, res, "Error deleting visitor");

                        // 3. Delete Flat
                        connection.query("DELETE FROM flat WHERE user_id = ?", [user_id], (err) => {
                            if (err) return rollbackAndRelease(connection, res, "Error deleting flat");

                            // 4. Delete Apartment
                            connection.query("DELETE FROM apartment WHERE user_id = ?", [user_id], (err) => {
                                if (err) return rollbackAndRelease(connection, res, "Error deleting apartment");

                                // 5. Delete Registration (Main User)
                                connection.query("DELETE FROM registration WHERE id = ?", [user_id], (err, result) => {
                                    if (err) return rollbackAndRelease(connection, res, "Error deleting registration");

                                    // Commit the transaction
                                    connection.commit((commitErr) => {
                                        if (commitErr) return rollbackAndRelease(connection, res, "Commit failed");

                                        connection.release(); // Success ke baad release
                                        return res.status(200).json({
                                            message: "Account and data deleted successfully.",
                                            success: true
                                        });
                                    });
                                });
                            });
                        });
                    });
                });

            } catch (error) {
                rollbackAndRelease(connection, res, "Internal Server Error");
            }
        });
    });
};

// Helper function to rollback and release
const rollbackAndRelease = (connection, res, message) => {
    connection.rollback(() => {
        connection.release(); // Har haal mein connection release karna zaroori hai
        return res.status(500).json({ message, success: false });
    });
};