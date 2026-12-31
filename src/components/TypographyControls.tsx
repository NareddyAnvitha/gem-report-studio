import { AlignCenter, AlignLeft, AlignRight, Bold, Italic } from 'lucide-react';
import { FONT_OPTIONS, TextAlign, TextStyle } from '../types/report';

interface TypographyControlsProps {
  label: string;
  value: TextStyle;
  onChange: (next: TextStyle) => void;
}

export function TypographyControls({ label, value, onChange }: TypographyControlsProps) {
  const alignments: { key: TextAlign; icon: typeof AlignLeft; title: string }[] = [
    { key: 'left', icon: AlignLeft, title: 'Align left' },
    { key: 'center', icon: AlignCenter, title: 'Align center' },
    { key: 'right', icon: AlignRight, title: 'Align right' },
  ];

  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 p-1.5">
      <span className="sr-only">{label} typography controls</span>

      <select
        aria-label={`${label} font family`}
        value={value.fontFamily}
        onChange={(e) => onChange({ ...value, fontFamily: e.target.value })}
        className="h-7 rounded border border-slate-200 bg-white px-2 text-xs text-slate-700 focus:border-emerald-500 focus:outline-none"
      >
        {FONT_OPTIONS.map((font) => (
          <option key={font.label} value={font.value}>
            {font.label}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5">
        <span className="text-[11px] text-slate-500">Size</span>
        <input
          type="number"
          aria-label={`${label} font size`}
          min={10}
          max={42}
          value={value.fontSize}
          onChange={(e) =>
            onChange({
              ...value,
              fontSize: Math.min(42, Math.max(10, Number(e.target.value) || 14)),
            })
          }
          className="w-11 bg-transparent text-xs font-medium text-slate-800 focus:outline-none"
        />
      </div>

      <button
        type="button"
        title="Bold"
        aria-pressed={value.bold}
        onClick={() => onChange({ ...value, bold: !value.bold })}
        className={`flex h-7 w-7 items-center justify-center rounded border text-xs transition ${
          value.bold
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
        }`}
      >
        <Bold className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        title="Italic"
        aria-pressed={value.italic}
        onClick={() => onChange({ ...value, italic: !value.italic })}
        className={`flex h-7 w-7 items-center justify-center rounded border text-xs transition ${
          value.italic
            ? 'border-emerald-600 bg-emerald-600 text-white'
            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
        }`}
      >
        <Italic className="h-3.5 w-3.5" />
      </button>

      <div className="flex overflow-hidden rounded border border-slate-200 bg-white">
        {alignments.map(({ key, icon: Icon, title }) => (
          <button
            key={key}
            type="button"
            title={title}
            aria-pressed={value.align === key}
            onClick={() => onChange({ ...value, align: key })}
            className={`flex h-7 w-7 items-center justify-center transition ${
              value.align === key
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
}
