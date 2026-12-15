interface LogoProps {
  className?: string;
}

/** Brand logo. "MY DEVICE" is black, so always place it on a white or very light background. */
export default function Logo({ className = 'h-10 w-auto' }: LogoProps) {
  return <img src="/logo.png" alt="Recycle My Device" width={919} height={364} className={className} />;
}
