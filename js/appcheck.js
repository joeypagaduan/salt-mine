// App Check: proves that requests to Firebase come from this app on its own site, so the (public) API key
// can't be used to read or write the database from somewhere else. Off while APPCHECK_SITE_KEY is empty.
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app-check.js';
import { APPCHECK_SITE_KEY } from './config.js';

export const appCheckOn = !!APPCHECK_SITE_KEY;

/** Call right after initializeApp, before Auth or Firestore are used. */
export function startAppCheck(app) {
  if (!appCheckOn) return null;
  const h = location.hostname;
  // Testing on this computer: Firebase prints a debug token in the browser console the first time.
  // Add it under Firebase console > App Check > Apps > (the web app) > Manage debug tokens.
  if (h === 'localhost' || h === '127.0.0.1') self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  try {
    return initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(APPCHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
  } catch (e) { console.warn('App Check did not start:', e); return null; }
}
