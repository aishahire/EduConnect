'use client';

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { useAuth, useFirestore } from '../provider';

export interface UserProfile {
  uid: string;
  email: string;
  name?: string;
  role: 'SuperAdmin' | 'SchoolAdmin' | 'Principal' | 'Teacher' | 'Parent' | 'Student';
  schoolId: string;
  photoURL?: string;
  linkedStudentId?: string;
  phoneNumber?: string;
  class?: string;
}

export function useUser() {
  const auth = useAuth();
  const db = useFirestore();
  const [user, setUser] = useState<(User & UserProfile) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const unsubscribeProfile = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            const profile = docSnap.data() as UserProfile;
            setUser({ ...firebaseUser, ...profile } as any);
          } else {
            // New user case: Auth exists but profile is being created
            setUser(firebaseUser as any);
          }
          setLoading(false);
        }, (error) => {
          // Silent fail for profile fetch if permission denied (rules might block early reads)
          setUser(firebaseUser as any);
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setUser(null);
        setLoading(false);
      }
    });
  }, [auth, db]);

  return { user, loading };
}