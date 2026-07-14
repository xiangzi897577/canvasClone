'use client';

import dynamic from 'next/dynamic';
// dynamic(..., { ssr: false })
const CanvasPage = dynamic(
  () => import('@/features/canvas/components/CanvasPage').then((mod) => mod.CanvasPage),
  {
    ssr: false,
  },
);

export function CanvasClient() {
  return <CanvasPage />;
}
