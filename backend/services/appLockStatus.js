import db from "../db/db.js";

let appLockColumnReady;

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

export function ensureAppLockStatusColumn() {
    if (!appLockColumnReady) {
        appLockColumnReady = (async () => {
            const columns = await queryAsync(
                `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
                 WHERE TABLE_SCHEMA = DATABASE()
                   AND TABLE_NAME = 'registration'
                   AND COLUMN_NAME = 'app_lock_enabled'
                 LIMIT 1`,
            );

            if (columns.length === 0) {
                try {
                    await queryAsync(
                        "ALTER TABLE registration ADD COLUMN app_lock_enabled TINYINT(1) NOT NULL DEFAULT 0",
                    );
                } catch (error) {
                    if (error.code !== "ER_DUP_FIELDNAME") {
                        throw error;
                    }
                }
            }
        })().catch((error) => {
            appLockColumnReady = null;
            throw error;
        });
    }

    return appLockColumnReady;
}
