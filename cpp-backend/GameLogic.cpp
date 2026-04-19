#include "GameLogic.h"
#include <algorithm>
#include <cctype>
#include <unordered_map>

static std::string lower(std::string s) {
    std::transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c){ return std::tolower(c); });
    return s;
}

std::vector<LetterFeedback> evaluateGuess(const std::string& g_,
                                          const std::string& a_) {
    auto g = lower(g_), a = lower(a_);
    std::vector<LetterFeedback> out(g.size());
    std::unordered_map<char, int> remaining;
    for (size_t i = 0; i < g.size(); ++i) {
        out[i] = {g[i], LetterState::Absent};
        if (g[i] == a[i]) out[i].state = LetterState::Correct;
        else remaining[a[i]]++;
    }
    for (size_t i = 0; i < g.size(); ++i) {
        if (out[i].state == LetterState::Correct) continue;
        auto it = remaining.find(g[i]);
        if (it != remaining.end() && it->second > 0) {
            out[i].state = LetterState::Present;
            it->second--;
        }
    }
    return out;
}

const char* stateToString(LetterState s) {
    switch (s) {
        case LetterState::Correct: return "correct";
        case LetterState::Present: return "present";
        default: return "absent";
    }
}
