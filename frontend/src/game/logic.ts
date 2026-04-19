// Feedback algorithm — mirrors GameLogic.cpp.
// Pass 1: mark exact matches (correct).
// Pass 2: mark misplaced letters (present), respecting remaining counts.
// Remaining → absent.

export type LetterState = "correct" | "present" | "absent" | "empty" | "tbd";

export interface LetterFeedback {
  letter: string;
  state: LetterState;
}

export function evaluateGuess(guess: string, answer: string): LetterFeedback[] {
  const g = guess.toLowerCase();
  const a = answer.toLowerCase();
  const result: LetterFeedback[] = g.split("").map((letter) => ({
    letter,
    state: "absent" as LetterState,
  }));
  const remaining: Record<string, number> = {};

  // Pass 1: correct
  for (let i = 0; i < g.length; i++) {
    if (g[i] === a[i]) {
      result[i].state = "correct";
    } else {
      remaining[a[i]] = (remaining[a[i]] ?? 0) + 1;
    }
  }
  // Pass 2: present
  for (let i = 0; i < g.length; i++) {
    if (result[i].state === "correct") continue;
    const c = g[i];
    if (remaining[c] && remaining[c] > 0) {
      result[i].state = "present";
      remaining[c]--;
    }
  }
  return result;
}

// Aggregate the strongest known state per letter for the keyboard.
export function mergeKeyboardStates(
  prev: Record<string, LetterState>,
  feedback: LetterFeedback[],
): Record<string, LetterState> {
  const rank: Record<LetterState, number> = {
    correct: 4,
    present: 3,
    absent: 2,
    tbd: 1,
    empty: 0,
  };
  const next = { ...prev };
  for (const { letter, state } of feedback) {
    const cur = next[letter];
    if (!cur || rank[state] > rank[cur]) next[letter] = state;
  }
  return next;
}
