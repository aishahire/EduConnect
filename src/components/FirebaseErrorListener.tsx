
'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = errorEmitter.on('permission-error', (error: FirestorePermissionError) => {
      // In development, throw the error so it hits the Next.js overlay
      if (process.env.NODE_ENV === 'development') {
        throw error;
      }

      // In production, show a user-friendly toast
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "You do not have the required permissions to perform this action. If you believe this is an error, please contact your school administrator.",
      });
    });

    return () => unsubscribe();
  }, [toast]);

  return null;
}
