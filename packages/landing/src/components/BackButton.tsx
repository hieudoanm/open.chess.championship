'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PiArrowLeft } from 'react-icons/pi';

export function parentPath(pathname: string) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/') return null;
  const lastSeparator = normalized.lastIndexOf('/');
  return lastSeparator <= 0 ? '/' : normalized.slice(0, lastSeparator);
}

export default function BackButton() {
  const pathname = usePathname();
  const href = pathname ? parentPath(pathname) : null;
  if (!href) return null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-4">
      <Link href={href} className="btn btn-ghost btn-sm rounded-full">
        <PiArrowLeft aria-hidden="true" />
        Back
      </Link>
    </div>
  );
}
