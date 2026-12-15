import { useEffect, useRef, useState } from 'react';

const LENGTH = 6;

interface CodeInputProps {
  /** Called with all six digits as soon as the last one is entered. */
  onComplete: (code: string) => void;
  onEdit?: () => void;
  disabled?: boolean;
}

/** Six boxes for an emailed code. Handles paste and phone autofill. Change its `key` to clear it. */
export default function CodeInput({ onComplete, onEdit, disabled }: CodeInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(LENGTH).fill(''));
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  // Fill the boxes from a whole code (paste or phone autofill)
  const fill = (raw: string) => {
    const code = raw.replace(/\D/g, '').slice(0, LENGTH);
    if (!code) return;
    setDigits(code.padEnd(LENGTH).split('').map((digit) => digit.trim()));
    onEdit?.();
    if (code.length === LENGTH) onComplete(code);
    else inputs.current[code.length]?.focus();
  };

  const handleChange = (index: number, value: string) => {
    let typed = value.replace(/\D/g, '');
    // Typing over a filled box gives two digits: keep the new one
    if (typed.length === 2 && digits[index]) typed = typed.replace(digits[index], '');
    if (typed.length > 1) {
      fill(typed);
      return;
    }
    if (value && !typed) return;

    const next = [...digits];
    next[index] = typed;
    setDigits(next);
    onEdit?.();

    if (typed && index < LENGTH - 1) inputs.current[index + 1]?.focus();
    if (next.every(Boolean)) onComplete(next.join(''));
  };

  return (
    <div
      className="flex gap-2 sm:gap-3"
      role="group"
      aria-label="6-digit code"
      onPaste={(e) => {
        e.preventDefault();
        fill(e.clipboardData.getData('text'));
      }}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1}`}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(index, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !digit && index > 0) inputs.current[index - 1]?.focus();
          }}
          className="h-14 w-full min-w-0 max-w-[56px] rounded-xl border-2 border-ink-200 bg-white text-center text-2xl font-bold text-ink-1000 transition-colors focus:border-brand focus:outline-none disabled:opacity-60"
        />
      ))}
    </div>
  );
}
