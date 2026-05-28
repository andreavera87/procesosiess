
'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User, Auth } from 'firebase/auth';

export function useUser(auth: Auth | null | undefined) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Si no hay instancia de auth, no podemos estar logueados
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    }, (error) => {
      console.error("Auth State Error:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [auth]);

  return { user, loading };
}
