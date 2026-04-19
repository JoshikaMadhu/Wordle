import { type LetterState } from "@/game/logic";
import { cn } from "@/lib/utils";

interface KeyboardProps {
  states: Record<string, LetterState>;
  onKey: (key: string) => void;
  disabled?: boolean;
}

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const colorFor = (s: LetterState | undefined) => {
  switch (s) {
    case "correct":
      return "bg-tile-correct text-white border-tile-correct";
    case "present":
      return "bg-tile-present text-white border-tile-present";
    case "absent":
      return "bg-tile-absent text-white border-tile-absent";
    default:
      return "bg-secondary text-foreground border-border hover:bg-accent";
  }
};

export function Keyboard({ states, onKey, disabled }: KeyboardProps) {
  const KeyBtn = ({
    label,
    value,
    wide,
  }: {
    label: string;
    value: string;
    wide?: boolean;
  }) => (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onKey(value)}
      className={cn(
        "h-11 sm:h-12 rounded-md border text-xs sm:text-sm font-medium uppercase",
        "transition-colors",
        wide ? "col-span-3 text-[10px] sm:text-xs" : "col-span-2",
        colorFor(states[value.toLowerCase()]),
        disabled && "opacity-50 cursor-not-allowed",
      )}
    >
      {label}
    </button>
  );

  return (
    <div className="w-full max-w-md mx-auto space-y-1.5">
      {ROWS.map((row, i) => (
        <div
          key={i}
          className="grid gap-1 sm:gap-1.5"
          style={{ gridTemplateColumns: "repeat(20, minmax(0, 1fr))" }}
        >
          {i === 2 && <KeyBtn label="Enter" value="ENTER" wide />}
          {row.split("").map((ch) => (
            <KeyBtn key={ch} label={ch} value={ch} />
          ))}
          {i === 2 && <KeyBtn label="Del" value="BACKSPACE" wide />}
        </div>
      ))}
    </div>
  );
}
