#include "WordManager.h"
#include <algorithm>
#include <cctype>
#include <random>
#include <unordered_set>

static std::string lower(std::string s) {
    std::transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c){ return std::tolower(c); });
    return s;
}

std::vector<char> WordManager::toVec(const std::string& s) {
    return std::vector<char>(s.begin(), s.end());
}

WordManager::WordManager(const std::vector<std::string>& a,
                         const std::vector<std::string>& v) {
    std::unordered_set<std::string> seen;
    for (const auto& w : a) {
        auto lw = lower(w);
        if (lw.size() == 5 && seen.insert(lw).second) answers.push_back(lw);
    }
    std::unordered_set<std::string> all(answers.begin(), answers.end());
    for (const auto& w : v) {
        auto lw = lower(w);
        if (lw.size() == 5) all.insert(lw);
    }
    for (const auto& w : all) trie.insert(toVec(w));
}

std::string WordManager::randomWord() const {
    static std::mt19937 rng(std::random_device{}());
    std::uniform_int_distribution<size_t> dist(0, answers.size() - 1);
    return answers[dist(rng)];
}

bool WordManager::isValid(const std::string& word) const {
    return trie.search(toVec(lower(word)));
}
