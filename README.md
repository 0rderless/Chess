# KnightLens

A standalone chess game with 25 bot levels, automatic saving, takebacks, promotion and local Stockfish hints. Choose **New game** to select your opponent and colour. Tap **Best move** to reveal a move on your turn. Levels 1–4 mix in random moves. Levels 5–25 use Stockfish skill settings 0–20. The levels are not Elo ratings.

Serve the repository over HTTPS or use `python3 -m http.server 8000` and open http://localhost:8000 on the same machine.

## Credits



- [Stockfish.js 17.1.0](https://github.com/nmrugg/stockfish.js) lite single-threaded engine, [distribution](https://www.npmjs.com/package/stockfish/v/17.1.0), [GPLv3](gpl.txt).
- [chess.js](https://github.com/jhlywa/chess.js) under its [BSD licence](chess.txt).
- Cburnett chess pieces and derived knight icon via [Chessground](https://github.com/lichess-org/chessground), [GPL](gpl.txt).
