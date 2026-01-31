"use client";

interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  valueLabel?: string;
  color?: string;
}

export default function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 10,
  step = 1,
  showValue = true,
  valueLabel,
  color = "emerald",
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-zinc-300">{label}</label>
        {showValue && (
          <span className="text-sm font-bold text-zinc-100">
            {value}{valueLabel ? ` ${valueLabel}` : `/${max}`}
          </span>
        )}
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 rounded-full appearance-none cursor-pointer bg-zinc-700 accent-emerald-500"
          style={{
            background: `linear-gradient(to right, var(--tw-color-${color}-500, #10b981) 0%, var(--tw-color-${color}-500, #10b981) ${percentage}%, #3f3f46 ${percentage}%, #3f3f46 100%)`,
          }}
        />
      </div>
    </div>
  );
}
