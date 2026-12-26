import AsyncStorage from '@react-native-async-storage/async-storage';

const ACCOUNT_SESSIONS_KEY = 'account_sessions';
const MAX_ACCOUNTS = 2;

export async function getAccountSessions() {
  try {
    const saved = await AsyncStorage.getItem(ACCOUNT_SESSIONS_KEY);
    const sessions = saved ? JSON.parse(saved) : [];
    return Array.isArray(sessions) ? sessions.slice(0, MAX_ACCOUNTS) : [];
  } catch {
    return [];
  }
}

export async function saveAccountSessions(sessions) {
  const unique = [];

  for (const session of sessions) {
    if (!session?.token || !session?.id) continue;
    const normalizedId = String(session.id);
    if (!unique.some(item => String(item.id) === normalizedId)) {
      unique.push({ ...session, id: normalizedId });
    }
  }

  const limited = unique.slice(0, MAX_ACCOUNTS);
  await AsyncStorage.setItem(ACCOUNT_SESSIONS_KEY, JSON.stringify(limited));
  return limited;
}

export async function addAccountSession(account) {
  const sessions = await getAccountSessions();
  const withoutAccount = sessions.filter(item => item.id !== account.id);
  return saveAccountSessions([account, ...withoutAccount]);
}

export async function removeAccountSession(id) {
  const sessions = await getAccountSessions();
  return saveAccountSessions(sessions.filter(item => item.id !== id));
}
