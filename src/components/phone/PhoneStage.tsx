import { PointerEvent, useEffect, useRef } from 'react';
import { deviceImage, onDeviceImageError } from '../../data/deviceImages';

const BOUNCE = [{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }];
const SHAKE = [0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x / 3}deg)` }));

interface PhoneStageProps {
  name: string;
  image: string;
  /** Changes whenever an option does, so the phone can react. */
  choice: string;
  broken: boolean;
}

/** The phone standing in its slot. It leans towards the mouse and jumps when an option changes. */
export default function PhoneStage({ name, image, choice, broken }: PhoneStageProps) {
  const phone = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLImageElement>(null);
  const last = useRef(choice);

  useEffect(() => {
    if (last.current === choice) return;
    last.current = choice;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    phone.current?.animate(broken ? SHAKE : BOUNCE, { duration: broken ? 420 : 380, easing: 'ease-out' });
  }, [choice, broken]);

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !tilt.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    tilt.current.style.transform = `perspective(900px) rotateY(${x * 22}deg) rotateX(${y * -12}deg)`;
  };

  return (
    <div
      onPointerMove={lean}
      onPointerLeave={() => tilt.current && (tilt.current.style.transform = '')}
      className="flex h-full w-full items-end justify-center"
    >
      <div ref={phone} className="phone-rise flex h-full justify-center">
        <img
          ref={tilt}
          src={deviceImage(image)}
          alt={name}
          width={800}
          height={800}
          fetchPriority="high"
          onError={onDeviceImageError}
          className="h-full w-auto max-w-full object-contain object-bottom transition-transform duration-200 ease-out motion-reduce:!transform-none"
        />
      </div>
    </div>
  );
}
