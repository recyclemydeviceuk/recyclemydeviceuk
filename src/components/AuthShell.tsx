import { ReactNode } from 'react';

const LOGO_URL =
  'https://res.cloudinary.com/dn2sab6qc/image/upload/v1770564631/recycle_my_device_transparent_z6ra8s.png';

interface AuthShellProps {
  title: string;
  text?: ReactNode;
  children?: ReactNode;
}

/** Single centred column used by every sign-in and code page. */
export default function AuthShell({ title, text, children }: AuthShellProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-night-950 px-5 py-12">
      <div className="w-full max-w-sm">
        <a href="/" className="block w-fit" aria-label="Recycle My Device home">
          <img src={LOGO_URL} alt="Recycle My Device" className="h-11 w-auto" />
        </a>
        <h1 className="mt-10 font-display text-3xl font-bold tracking-tight text-white">{title}</h1>
        {text && <p className="mt-2 break-words text-night-300">{text}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}
