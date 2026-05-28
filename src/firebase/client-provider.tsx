
'use client';

import React, { useEffect, useState } from 'react';
import { FirebaseProvider } from './provider';
import { initializeFirebase } from './index';
import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';

export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  const [firebase, setFirebase] = useState<{
    app: FirebaseApp;
    auth: Auth;
    db: Firestore;
  } | null>(null);

  useEffect(() => {
    const initialized = initializeFirebase();
    if (initialized) {
      setFirebase(initialized);
    }
  }, []);

  // Si no hay Firebase, todavía renderizamos los hijos para que el Login pueda mostrar el error de configuración
  // pero los hooks useAuth/useFirestore lanzarán errores si se usan.
  if (!firebase) {
    return <>{children}</>;
  }

  return (
    <FirebaseProvider app={firebase.app} auth={firebase.auth} db={firebase.db}>
      {children}
    </FirebaseProvider>
  );
}
