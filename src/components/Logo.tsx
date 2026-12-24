import { picture } from '../data/pictures';

interface LogoProps {
  className?: string;
}

/** Brand logo. "MY DEVICE" is black, so always place it on a white or very light background. */
export default function Logo({ className = 'h-10 w-auto' }: LogoProps) {
  return <img {...picture('/images/logo.webp', '160px')} alt="Recycle My Device" className={className} />;
}
