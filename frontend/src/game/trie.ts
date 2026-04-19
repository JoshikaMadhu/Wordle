// Generic Trie<T> — TypeScript port of the C++ template-based Trie.
// Mirrors the structure of Trie.h / Trie.cpp in the bundled C++ backend.

export class TrieNode<T> {
  children: Map<T, TrieNode<T>> = new Map();
  isEnd = false;
}

export class Trie<T> {
  private root = new TrieNode<T>();

  insert(word: Iterable<T>): void {
    let node = this.root;
    for (const ch of word) {
      let next = node.children.get(ch);
      if (!next) {
        next = new TrieNode<T>();
        node.children.set(ch, next);
      }
      node = next;
    }
    node.isEnd = true;
  }

  search(word: Iterable<T>): boolean {
    const node = this.traverse(word);
    return !!node && node.isEnd;
  }

  startsWith(prefix: Iterable<T>): boolean {
    return this.traverse(prefix) !== null;
  }

  private traverse(seq: Iterable<T>): TrieNode<T> | null {
    let node = this.root;
    for (const ch of seq) {
      const next = node.children.get(ch);
      if (!next) return null;
      node = next;
    }
    return node;
  }
}
