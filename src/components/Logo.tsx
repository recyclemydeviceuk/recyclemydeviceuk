import logo from '../assets/logo-dark.png';

/** Site logo, drawn for dark backgrounds. */
export default function Logo({ className = 'h-9 w-auto' }: { className?: string }) {
  return <img src={logo} alt="Recycle My Device" width={377} height={135} className={className} />;
}
