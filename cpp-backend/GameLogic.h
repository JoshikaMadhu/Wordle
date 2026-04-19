#ifndef GAME_LOGIC_H
#define GAME_LOGIC_H

#include <string>
#include <vector>

enum class LetterState { Correct, Present, Absent };

struct LetterFeedback {
    char letter;
    LetterState state;
};

std::vector<LetterFeedback> evaluateGuess(const std::string& guess,
                                          const std::string& answer);
const char* stateToString(LetterState s);

#endif
