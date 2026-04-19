#ifndef WORD_MANAGER_H
#define WORD_MANAGER_H

#include "Trie.h"
#include <string>
#include <vector>

class WordManager {
public:
    WordManager(const std::vector<std::string>& answers,
                const std::vector<std::string>& validGuesses);
    std::string randomWord() const;
    bool isValid(const std::string& word) const;

private:
    Trie<char> trie;
    std::vector<std::string> answers;
    static std::vector<char> toVec(const std::string& s);
};

#endif
