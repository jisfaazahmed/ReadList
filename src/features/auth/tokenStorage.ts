import * as Keychain from 'react-native-keychain';

const AUTH_SERVICE = 'com.readlist.auth';
const AUTH_ACCOUNT = 'authToken';

export async function saveAuthToken(token: string): Promise<void> {
  await Keychain.setGenericPassword(AUTH_ACCOUNT, token, {
    service: AUTH_SERVICE,
  });
}

export async function getAuthToken(): Promise<string | null> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: AUTH_SERVICE,
    });
    if (credentials && typeof credentials.password === 'string') {
      return credentials.password;
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearAuthToken(): Promise<void> {
  try {
    await Keychain.resetGenericPassword({ service: AUTH_SERVICE });
  } catch {
    // Best-effort clear on logout.
  }
}
