import { type LetterFeedback, type LetterState } from "@/game/logic";
import { Tile } from "./Tile";

interface BoardProps {
  guesses: LetterFeedback[][];
  current: string;
  currentRow: number;
  invalidShake: boolean;
  rows?: number;
  cols?: number;
}

export function Board({
  guesses,
  current,
  currentRow,
  invalidShake,
  rows = 6,
  cols = 5,
}: BoardProps) {
  return (
    <div className="grid gap-1.5 w-full max-w-xs sm:max-w-sm mx-auto">
      {Array.from({ length: rows }).map((_, r) => {
        const isCurrent = r === currentRow;
        const completed = guesses[r];
        return (
          <div
            key={r}
            className={`grid grid-cols-5 gap-1.5 ${
              isCurrent && invalidShake ? "opacity-70" : ""
            }`}
          >
            {Array.from({ length: cols }).map((_, c) => {
              if (completed) {
                const fb = completed[c];
                return (
                  <Tile
                    key={c}
                    letter={fb.letter}
                    state={fb.state as LetterState}
                    index={c}
                    reveal
                  />
                );
              }
              if (isCurrent) {
                const ch = current[c] ?? "";
                return (
                  <Tile
                    key={c}
                    letter={ch}
                    state="empty"
                    index={c}
                    reveal={false}
                    popping={!!ch}
                  />
                );
              }
              return (
                <Tile
                  key={c}
                  letter=""
                  state="empty"
                  index={c}
                  reveal={false}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
