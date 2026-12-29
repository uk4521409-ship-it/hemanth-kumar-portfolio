import { getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const REQUIRED_ENV_MAP = [
  ['VITE_FIREBASE_API_KEY', import.meta.env.VITE_FIREBASE_API_KEY],
  ['VITE_FIREBASE_AUTH_DOMAIN', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN],
  ['VITE_FIREBASE_PROJECT_ID', import.meta.env.VITE_FIREBASE_PROJECT_ID],
  ['VITE_FIREBASE_STORAGE_BUCKET', import.meta.env.VITE_FIREBASE_STORAGE_BUCKET],
  ['VITE_FIREBASE_MESSAGING_SENDER_ID', import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID],
  ['VITE_FIREBASE_APP_ID', import.meta.env.VITE_FIREBASE_APP_ID],
]

const PLACEHOLDER_TOKENS = [
  'your-firebase-api-key',
  'your-project-id',
  'your-admin-firebase-uid',
  'abcdef1234567890',
]

function isConfiguredValue(value) {
  if (!value || typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return false
  return !PLACEHOLDER_TOKENS.some((token) => trimmed.includes(token))
}

export const missingFirebaseKeys = REQUIRED_ENV_MAP.filter(
  ([, value]) => !isConfiguredValue(value)
).map(([key]) => key)

export const isFirebaseConfigured = missingFirebaseKeys.length === 0

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim(),
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim(),
}

let app = null
let auth = null
let db = null
let storage = null

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
  storage = getStorage(app)
}

const rawAdminUid = import.meta.env.VITE_ADMIN_UID?.trim() || ''
const rawAdminEmail = import.meta.env.VITE_ADMIN_EMAIL?.trim() || ''

export const ADMIN_UID = isConfiguredValue(rawAdminUid) ? rawAdminUid : ''
export const ADMIN_EMAIL =
  rawAdminEmail && rawAdminEmail !== 'admin@example.com'
    ? rawAdminEmail.toLowerCase()
    : ''

export const adminConfigMode = ADMIN_UID
  ? 'uid'
  : ADMIN_EMAIL
    ? 'email'
    : 'unconfigured'

/**
 * Checks whether a signed-in Firebase Auth user is the authorized administrator.
 * Security Rules in firestore.rules and storage.rules always enforce authorization
 * server-side regardless of this client check.
 */
export function isAuthorizedAdmin(user) {
  if (!user) return false
  if (ADMIN_UID) {
    return user.uid === ADMIN_UID
  }
  if (ADMIN_EMAIL && user.email) {
    return user.email.toLowerCase() === ADMIN_EMAIL
  }
  return false
}

export { app, auth, db, storage }
