type ScoreSliderProps = {
  label: string;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
};

export function ScoreSlider({ label, value, onChange, hint }: ScoreSliderProps) {
  return (
    <label className="score-slider">
      <span className="score-slider__label">
        {label} <strong>{value}</strong>/10
        {hint && <span className="score-slider__hint"> — {hint}</span>}
      </span>
      <input
        type="range"
        min={0}
        max={10}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={(e) => e.stopPropagation()}
      />
    </label>
  );
}
