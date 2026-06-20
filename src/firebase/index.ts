'use client';

/**
 * @fileOverview Barrel file for Firebase initialization and services.
 * Implements a singleton pattern to ensure consistent service instances across the app.
 */

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { getStorage, FirebaseStorage } from 'firebase/storage';
import { firebaseConfig } from './config';

/**
 * Initializes Firebase App and services.
 * Uses production configuration and enforces client-side only usage.
 */
export function initializeFirebase(): {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
} {
  // Prevent duplicate initialization and log configuration for audit purposes
  const firebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  
  if (process.env.NODE_ENV === 'development') {
    console.log('[Firebase Audit] Initializing with Project ID:', firebaseConfig.projectId);
  }

  const firestore = getFirestore(firebaseApp);
  const auth = getAuth(firebaseApp);
  const storage = getStorage(firebaseApp);

  return { firebaseApp, firestore, auth, storage };
}

export * from './provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './client-provider';
