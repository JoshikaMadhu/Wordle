import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { WordManager } from "@/game/manager";
import {
  evaluateGuess,
  mergeKeyboardStates,
  type LetterFeedback,
  type LetterState,
} from "@/game/logic";
import { Board } from "@/components/game/Board";
import { Keyboard } from "@/components/game/Keyboard";
import { Button } from "@/components/ui/button";
import { Moon, RotateCcw, Sun } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  component: GameRoute,
  head: () => ({
    meta: [
      { title: "TRIE-WORD — Retro Arcade Wordle" },
      {
        name: "description",
        content:
          "A retro-arcade Wordle clone powered by a generic Trie<T>. Guess the 5-letter word in 6 tries.",
      },
      { property: "og:title", content: "TRIE-WORD — Retro Arcade Wordle" },
      {
        property: "og:description",
        content:
          "Retro CRT Wordle game. Guess the 5-letter word in 6 tries. Backend logic ported from a C++ template Trie.",
      },
    ],
  }),
});

const ROWS = 6;
const COLS = 5;

function GameRoute() {
  const manager = useMemo(() => new WordManager(), []);
  const [answer, setAnswer] = useState<string>(() => manager.randomWord());
  const [guesses, setGuesses] = useState<LetterFeedback[][]>([]);
  const [current, setCurrent] = useState("");
  const [keyStates, setKeyStates] = useState<Record<string, LetterState>>({});
  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [shake, setShake] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const shakeTimer = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const triggerShake = useCallback(() => {
    setShake(true);
    if (shakeTimer.current) window.clearTimeout(shakeTimer.current);
    shakeTimer.current = window.setTimeout(() => setShake(false), 450);
  }, []);

  const submit = useCallback(() => {
    if (current.length !== COLS) {
      triggerShake();
      toast("Need 5 letters");
      return;
    }
    if (!manager.isValid(current)) {
      triggerShake();
      toast("Not in dictionary");
      return;
    }
    const fb = evaluateGuess(current, answer);
    const nextGuesses = [...guesses, fb];
    setGuesses(nextGuesses);
    setKeyStates((p) => mergeKeyboardStates(p, fb));
    setCurrent("");
    if (current.toLowerCase() === answer) {
      setStatus("won");
      window.setTimeout(() => toast.success("YOU WIN!"), 900);
    } else if (nextGuesses.length >= ROWS) {
      setStatus("lost");
      window.setTimeout(
        () => toast.error(`The word was ${answer.toUpperCase()}`),
        900,
      );
    }
  }, [current, answer, guesses, manager, triggerShake]);

  const handleKey = useCallback(
    (raw: string) => {
      if (status !== "playing") return;
      const k = raw.toUpperCase();
      if (k === "ENTER") return submit();
      if (k === "BACKSPACE") return setCurrent((c) => c.slice(0, -1));
      if (/^[A-Z]$/.test(k) && current.length < COLS) {
        setCurrent((c) => c + k.toLowerCase());
      }
    },
    [current, status, submit],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      handleKey(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleKey]);

  const restart = () => {
    setAnswer(manager.randomWord());
    setGuesses([]);
    setCurrent("");
    setKeyStates({});
    setStatus("playing");
  };

  return (
    <main className="min-h-screen flex flex-col px-4 py-6">
      <Toaster position="top-center" />

      <header className="flex items-center justify-between mb-8 max-w-md mx-auto w-full border-b border-border pb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
        <h1 className="text-lg font-semibold tracking-tight">Trieword</h1>
        <Button variant="ghost" size="icon" onClick={restart} aria-label="Restart">
          <RotateCcw className="size-4" />
        </Button>
      </header>

      <section className="flex-1 flex items-center justify-center mb-6">
        <Board
          guesses={guesses}
          current={current}
          currentRow={guesses.length}
          invalidShake={shake}
        />
      </section>

      {status !== "playing" && (
        <div className="text-center mb-4">
          <p className="text-sm font-medium">
            {status === "won" ? "You win" : "Game over"}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Word: {answer.toUpperCase()}
          </p>
        </div>
      )}

      <section>
        <Keyboard
          states={keyStates}
          onKey={handleKey}
          disabled={status !== "playing"}
        />
      </section>
    </main>
  );
}
