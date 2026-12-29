import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import {
  adminConfigMode,
  auth,
  isAuthorizedAdmin,
  isFirebaseConfigured,
} from '../config/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false)
      return undefined
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signIn = async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Check your .env file.')
    }
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
    return credential.user
  }

  const signOut = async () => {
    if (!auth) return
    await firebaseSignOut(auth)
  }

  const isAdmin = useMemo(() => isAuthorizedAdmin(user), [user])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAdmin,
      isFirebaseConfigured,
      adminConfigMode,
      signIn,
      signOut,
    }),
    [user, loading, isAdmin]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
