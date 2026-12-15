import { ReactNode } from 'react';
import Logo from './Logo';

const LABEL = {
  recycler: 'Recycler portal',
  admin: 'Admin',
};

interface AuthShellProps {
  variant: 'recycler' | 'admin';
  children: ReactNode;
}

/** Plain centred frame for the recycler and admin sign-in pages. */
export default function AuthShell({ variant, children }: AuthShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-night-950">
      <header className="border-b border-night-800">
        <div className="site-container flex h-16 items-center justify-between">
          <a href="/" aria-label="Recycle My Device home">
            <Logo />
          </a>
          <span className="text-sm text-night-300">{LABEL[variant]}</span>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
