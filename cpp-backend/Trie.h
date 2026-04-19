// Generic template-based Trie<T>.
// Stores sequences of T and supports insert / search / startsWith.
#ifndef TRIE_H
#define TRIE_H

#include <unordered_map>
#include <vector>

template <typename T>
class TrieNode {
public:
    std::unordered_map<T, TrieNode<T>*> children;
    bool isEnd = false;
    ~TrieNode() { for (auto& p : children) delete p.second; }
};

template <typename T>
class Trie {
public:
    Trie() : root(new TrieNode<T>()) {}
    ~Trie() { delete root; }

    void insert(const std::vector<T>& word) {
        TrieNode<T>* node = root;
        for (const T& ch : word) {
            auto it = node->children.find(ch);
            if (it == node->children.end()) {
                auto* next = new TrieNode<T>();
                node->children[ch] = next;
                node = next;
            } else node = it->second;
        }
        node->isEnd = true;
    }

    bool search(const std::vector<T>& word) const {
        const TrieNode<T>* n = traverse(word);
        return n && n->isEnd;
    }

    bool startsWith(const std::vector<T>& prefix) const {
        return traverse(prefix) != nullptr;
    }

private:
    TrieNode<T>* root;
    const TrieNode<T>* traverse(const std::vector<T>& seq) const {
        const TrieNode<T>* node = root;
        for (const T& ch : seq) {
            auto it = node->children.find(ch);
            if (it == node->children.end()) return nullptr;
            node = it->second;
        }
        return node;
    }
};

#endif
