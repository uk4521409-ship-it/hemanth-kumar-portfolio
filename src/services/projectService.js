import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from 'firebase/storage'
import { db, isFirebaseConfigured, storage } from '../config/firebase'
import { sanitizeFilename, validateImageFile } from '../utils/validators'

const PROJECTS_COLLECTION = 'projects'

function ensureDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Add your VITE_FIREBASE_* variables to .env.')
  }
  return db
}

function ensureStorage() {
  if (!isFirebaseConfigured || !storage) {
    throw new Error('Firebase Storage is not configured.')
  }
  return storage
}

function toTimestampMs(value) {
  if (!value) return 0
  if (typeof value.toMillis === 'function') return value.toMillis()
  if (value instanceof Date) return value.getTime()
  return 0
}

export function normalizeProjectDoc(snapshot) {
  const data = snapshot.data() || {}
  return {
    id: snapshot.id,
    title: data.title || '',
    category: data.category || 'Other',
    shortDescription: data.shortDescription || '',
    fullOverview: data.fullOverview || '',
    problemStatement: data.problemStatement || '',
    keyFeatures: Array.isArray(data.keyFeatures) ? data.keyFeatures : [],
    technologies: Array.isArray(data.technologies) ? data.technologies : [],
    role: data.role || '',
    githubUrl: data.githubUrl || '',
    liveDemoUrl: data.liveDemoUrl || '',
    imageUrl: data.imageUrl || '',
    imagePath: data.imagePath || '',
    completionDate: data.completionDate || '',
    status: data.status === 'In Progress' ? 'In Progress' : 'Completed',
    published: Boolean(data.published),
    featured: Boolean(data.featured),
    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null,
    createdBy: data.createdBy || '',
  }
}

export function sortProjectsByCompletionDate(projects) {
  return [...projects].sort((a, b) => {
    const featuredCompare = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
    if (featuredCompare !== 0) return featuredCompare
    const dateCompare = (b.completionDate || '').localeCompare(a.completionDate || '')
    if (dateCompare !== 0) return dateCompare
    return toTimestampMs(b.createdAt) - toTimestampMs(a.createdAt)
  })
}

function sanitizeProjectPayload(input) {
  return {
    title: input.title.trim(),
    category: input.category.trim(),
    shortDescription: input.shortDescription.trim(),
    fullOverview: input.fullOverview.trim(),
    problemStatement: (input.problemStatement || '').trim(),
    keyFeatures: (input.keyFeatures || [])
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30),
    technologies: (input.technologies || [])
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30),
    role: (input.role || '').trim(),
    githubUrl: (input.githubUrl || '').trim(),
    liveDemoUrl: (input.liveDemoUrl || '').trim(),
    imageUrl: (input.imageUrl || '').trim(),
    imagePath: (input.imagePath || '').trim(),
    completionDate: input.completionDate.trim(),
    status: input.status === 'In Progress' ? 'In Progress' : 'Completed',
    published: Boolean(input.published),
    featured: Boolean(input.featured),
  }
}

/**
 * Subscribes in real time to published projects only.
 * Sorting client-side avoids blocking first-time setup on a composite index.
 */
export function subscribePublishedProjects(onData, onError) {
  const firestore = ensureDb()
  const q = query(
    collection(firestore, PROJECTS_COLLECTION),
    where('published', '==', true)
  )
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map(normalizeProjectDoc)
      onData(sortProjectsByCompletionDate(items))
    },
    (error) => {
      onError?.(error)
    }
  )
}

/**
 * Subscribes in real time to ALL projects (published + drafts).
 * Requires authorized admin session per firestore.rules.
 */
export function subscribeAllProjects(onData, onError) {
  const firestore = ensureDb()
  return onSnapshot(
    collection(firestore, PROJECTS_COLLECTION),
    (snapshot) => {
      const items = snapshot.docs.map(normalizeProjectDoc)
      onData(sortProjectsByCompletionDate(items))
    },
    (error) => {
      onError?.(error)
    }
  )
}

export async function getProjectById(projectId) {
  const firestore = ensureDb()
  const snap = await getDoc(doc(firestore, PROJECTS_COLLECTION, projectId))
  if (!snap.exists()) return null
  return normalizeProjectDoc(snap)
}

export async function createProject(input, userUid) {
  const firestore = ensureDb()
  const clean = sanitizeProjectPayload(input)
  const docRef = await addDoc(collection(firestore, PROJECTS_COLLECTION), {
    ...clean,
    createdBy: userUid || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export async function updateProject(projectId, input) {
  const firestore = ensureDb()
  const clean = sanitizeProjectPayload(input)
  await updateDoc(doc(firestore, PROJECTS_COLLECTION, projectId), {
    ...clean,
    updatedAt: serverTimestamp(),
  })
}

export async function setProjectPublished(projectId, published) {
  const firestore = ensureDb()
  await updateDoc(doc(firestore, PROJECTS_COLLECTION, projectId), {
    published: Boolean(published),
    updatedAt: serverTimestamp(),
  })
}

export async function deleteProject(projectId, imagePath) {
  const firestore = ensureDb()
  await deleteDoc(doc(firestore, PROJECTS_COLLECTION, projectId))
  if (imagePath) {
    await deleteProjectImage(imagePath)
  }
}

export function uploadProjectImage(file, onProgress) {
  const validationError = validateImageFile(file)
  if (validationError) {
    return Promise.reject(new Error(validationError))
  }

  const firebaseStorage = ensureStorage()
  const imagePath = `projects/${Date.now()}-${sanitizeFilename(file.name)}`
  const storageRef = ref(firebaseStorage, imagePath)
  const uploadTask = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
    cacheControl: 'public,max-age=31536000',
  })

  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0) {
          const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
          onProgress?.(pct)
        }
      },
      (error) => reject(error),
      async () => {
        try {
          const imageUrl = await getDownloadURL(uploadTask.snapshot.ref)
          resolve({ imageUrl, imagePath })
        } catch (err) {
          reject(err)
        }
      }
    )
  })
}

export async function deleteProjectImage(imagePath) {
  if (!imagePath || !isFirebaseConfigured || !storage) return
  try {
    await deleteObject(ref(storage, imagePath))
  } catch (error) {
    if (error?.code !== 'storage/object-not-found') {
      console.warn('Could not delete old image from Storage:', error)
    }
  }
}

export async function importSampleProjects(samples, userUid) {
  const results = []
  for (const sample of samples) {
    const id = await createProject(sample, userUid)
    results.push(id)
  }
  return results
}

export function getFriendlyFirebaseError(error) {
  const code = error?.code || ''
  switch (code) {
    case 'permission-denied':
      return 'Permission denied. Verify Firestore Security Rules and ensure your account UID matches VITE_ADMIN_UID.'
    case 'unauthenticated':
      return 'Please sign in as the authorized administrator.'
    case 'unavailable':
      return 'Unable to reach Firebase right now. Check your internet connection and try again.'
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.'
    case 'auth/invalid-email':
      return 'Please enter a valid email address.'
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.'
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication.'
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is disabled in Firebase Console. Enable it under Authentication -> Sign-in method.'
    case 'storage/unauthorized':
      return 'Storage upload blocked. Check storage.rules and confirm your UID matches.'
    case 'storage/canceled':
      return 'Image upload was canceled.'
    case 'storage/quota-exceeded':
      return 'Firebase Storage quota exceeded.'
    default:
      return error?.message || 'An unexpected error occurred. Please try again.'
  }
}
