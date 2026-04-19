# TRIE-WORD — C++ Backend

Generic template-based `Trie<T>` powering Wordle word validation, with a tiny
REST API server.

## Files
- `Trie.h`            — generic `Trie<T>` template
- `WordManager.{h,cpp}` — loads dictionaries, picks answers, validates guesses
- `GameLogic.{h,cpp}` — green/yellow/gray feedback algorithm
- `Server.cpp`        — REST API (GET /start, POST /guess) using cpp-httplib
- `httplib.h`         — drop in https://github.com/yhirose/cpp-httplib (single header)
- `answers.txt`, `valid_guesses.txt` — one 5-letter word per line

## Build
```
make
./trieword-server answers.txt valid_guesses.txt
```

Requires C++17. Download `httplib.h` from cpp-httplib and place next to the
sources before building.

## API
- `GET  /start`  → `{ "gameId": "abc...", "length": 5 }`
- `POST /guess`  body `{ "gameId":"abc...", "guess":"crane" }`
  → `{ "valid": true, "won": false,
       "feedback": [{"letter":"c","state":"absent"}, ...] }`
