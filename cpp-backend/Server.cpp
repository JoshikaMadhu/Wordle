// Minimal REST server using cpp-httplib (single-header).
// Endpoints:
//   GET  /start         -> { "gameId": "...", "length": 5 }
//   POST /guess         -> { "gameId":"...", "guess":"crane" }
//                       <- { "feedback":[{"letter":"c","state":"absent"}, ...],
//                            "valid": true, "won": false }
#include "httplib.h"
#include "GameLogic.h"
#include "WordManager.h"
#include <fstream>
#include <iostream>
#include <mutex>
#include <random>
#include <sstream>
#include <unordered_map>

static std::vector<std::string> readLines(const std::string& path) {
    std::ifstream f(path);
    std::vector<std::string> out;
    std::string line;
    while (std::getline(f, line)) {
        if (!line.empty() && line.back() == '\r') line.pop_back();
        if (!line.empty()) out.push_back(line);
    }
    return out;
}

static std::string randomId() {
    static const char* hex = "0123456789abcdef";
    static std::mt19937 rng(std::random_device{}());
    std::string id(16, '0');
    for (auto& c : id) c = hex[rng() % 16];
    return id;
}

static std::string jsonEscape(const std::string& s) {
    std::string o; o.reserve(s.size());
    for (char c : s) {
        if (c == '"' || c == '\\') { o += '\\'; o += c; }
        else if (c == '\n') o += "\\n";
        else o += c;
    }
    return o;
}

int main(int argc, char** argv) {
    std::string answersPath = argc > 1 ? argv[1] : "answers.txt";
    std::string validPath   = argc > 2 ? argv[2] : "valid_guesses.txt";

    auto answers = readLines(answersPath);
    auto valid   = readLines(validPath);
    if (answers.empty()) { std::cerr << "no answers loaded\n"; return 1; }

    WordManager wm(answers, valid);
    std::unordered_map<std::string, std::string> games;
    std::mutex mtx;

    httplib::Server svr;
    svr.set_default_headers({{"Access-Control-Allow-Origin", "*"},
                             {"Access-Control-Allow-Headers", "Content-Type"},
                             {"Access-Control-Allow-Methods", "GET, POST, OPTIONS"}});

    svr.Options(".*", [](const httplib::Request&, httplib::Response& res) {
        res.status = 204;
    });

    svr.Get("/start", [&](const httplib::Request&, httplib::Response& res) {
        std::string id = randomId();
        std::string word = wm.randomWord();
        { std::lock_guard<std::mutex> lk(mtx); games[id] = word; }
        std::ostringstream o;
        o << "{\"gameId\":\"" << id << "\",\"length\":5}";
        res.set_content(o.str(), "application/json");
    });

    svr.Post("/guess", [&](const httplib::Request& req, httplib::Response& res) {
        // very small parser — expects {"gameId":"...","guess":"..."}
        auto findVal = [&](const std::string& key) -> std::string {
            auto p = req.body.find("\"" + key + "\"");
            if (p == std::string::npos) return "";
            p = req.body.find('"', p + key.size() + 2);
            if (p == std::string::npos) return "";
            auto e = req.body.find('"', p + 1);
            return req.body.substr(p + 1, e - p - 1);
        };
        std::string id = findVal("gameId");
        std::string guess = findVal("guess");
        std::string answer;
        { std::lock_guard<std::mutex> lk(mtx); auto it = games.find(id);
          if (it != games.end()) answer = it->second; }
        if (answer.empty()) { res.status = 404; res.set_content("{\"error\":\"unknown gameId\"}", "application/json"); return; }
        bool valid = wm.isValid(guess);
        std::ostringstream o;
        o << "{\"valid\":" << (valid ? "true" : "false");
        if (valid && guess.size() == 5) {
            auto fb = evaluateGuess(guess, answer);
            o << ",\"won\":" << (guess == answer ? "true" : "false");
            o << ",\"feedback\":[";
            for (size_t i = 0; i < fb.size(); ++i) {
                if (i) o << ",";
                o << "{\"letter\":\"" << fb[i].letter
                  << "\",\"state\":\"" << stateToString(fb[i].state) << "\"}";
            }
            o << "]";
        }
        o << "}";
        res.set_content(o.str(), "application/json");
    });

    std::cout << "TRIE-WORD server on :8080\n";
    svr.listen("0.0.0.0", 8080);
    return 0;
}
