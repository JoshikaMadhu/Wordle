import { type LetterState } from "@/game/logic";
import { cn } from "@/lib/utils";

interface TileProps {
  letter: string;
  state: LetterState;
  index: number;
  reveal: boolean;
  popping?: boolean;
}

const stateClasses: Record<LetterState, string> = {
  correct: "bg-tile-correct text-white border-tile-correct",
  present: "bg-tile-present text-white border-tile-present",
  absent: "bg-tile-absent text-white border-tile-absent",
  empty: "bg-tile-empty text-foreground border-tile-edge",
  tbd: "bg-tile-empty text-foreground border-foreground/40",
};

export function Tile({ letter, state }: TileProps) {
  return (
    <div
      className={cn(
        "w-full aspect-square flex items-center justify-center",
        "text-2xl sm:text-3xl font-semibold uppercase select-none rounded-md border",
        "transition-colors duration-200",
        stateClasses[state],
      )}
    >
      {letter}
    </div>
  );
}
