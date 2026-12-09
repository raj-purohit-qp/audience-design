'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function CreatePmDirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/mamba/create');
  }, [router]);
  return null;
}
