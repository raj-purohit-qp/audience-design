'use client';

import type { ReactNode } from 'react';

export function SettingsFieldRow({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <label htmlFor={htmlFor} className="w-52 shrink-0 text-sm text-[#54606b]">
        {label}
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
