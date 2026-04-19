// WordManager — loads dictionary into a Trie<string>, picks random answer
// from the curated answer pool, validates guesses against the larger
// accepted-guesses list. Mirrors WordManager.cpp.

import { Trie } from "./trie";
import { ANSWERS, VALID_GUESSES } from "./words";

const FIVE_LETTER = /^[a-z]{5}$/;

export class WordManager {
  private trie = new Trie<string>();
  private answers: string[] = [];

  constructor(answers: string[] = ANSWERS, validGuesses: string[] = VALID_GUESSES) {
    this.answers = Array.from(new Set(answers.map((w) => w.toLowerCase()))).filter((w) =>
      FIVE_LETTER.test(w),
    );
    const allValid = new Set<string>();
    for (const w of validGuesses) {
      const lw = w.toLowerCase();
      if (FIVE_LETTER.test(lw)) allValid.add(lw);
    }
    for (const w of this.answers) allValid.add(w);
    for (const w of allValid) this.trie.insert(w);
  }

  randomWord(): string {
    return this.answers[Math.floor(Math.random() * this.answers.length)];
  }

  isValid(word: string): boolean {
    return this.trie.search(word.toLowerCase());
  }
}
