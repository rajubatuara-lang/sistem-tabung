import { useEffect, useState } from 'react';

interface RupiahInputProps {
  value: number | '';
  onChange: (v: number | '') => void;
  placeholder?: string;
  id?: string;
}

function format(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return new Intl.NumberFormat('id-ID').format(Number(digits));
}

export default function RupiahInput({ value, onChange, placeholder, id }: RupiahInputProps) {
  const [display, setDisplay] = useState(value === '' ? '' : format(String(value)));

  useEffect(() => {
    setDisplay(value === '' ? '' : format(String(value)));
  }, [value]);

  return (
    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-medium">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={display}
        placeholder={placeholder || '0'}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '');
          if (!digits) {
            setDisplay('');
            onChange('');
            return;
          }
          const n = Number(digits);
          setDisplay(format(digits));
          onChange(n);
        }}
        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-sage-400/40 focus:border-sage-400 transition"
      />
    </div>
  );
}
