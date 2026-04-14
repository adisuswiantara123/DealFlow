'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    const token = localStorage.getItem('dealflow_token');
    if (token) {
      router.replace('/dashboard');
    } else {
      router.replace('/login');
    }
  }, [router]);

  return (
    <div className="loading-container" style={{ minHeight: '100vh' }}>
      <div className="spinner spinner-lg"></div>
      <p>Loading DealFlow...</p>
    </div>
  );
}
