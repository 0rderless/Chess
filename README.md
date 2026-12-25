# KnightLens

A mobile chess position scanner for practice and game review. Serve this folder as a static site over HTTPS or run `python3 -m http.server 8000` and open http://localhost:8000 on the same computer. No build step or API key is required.

1. Choose **Set up** and photograph the full starting position on your monitor.
2. Align the grid to the board, select the side at the bottom and save.
3. Photograph a position using the same theme. Check the pieces, turn and special move rights before analysing. Tap any square to correct it.

Photos are processed locally. The browser stores the piece profile and recent positions.

## Credits

- [Stockfish.js 17.1.0](https://github.com/nmrugg/stockfish.js) lite single-threaded engine, [distribution](https://www.npmjs.com/package/stockfish/v/17.1.0), [GPLv3](gpl.txt).
- [chess.js](https://github.com/jhlywa/chess.js) under its [BSD licence](chess.txt).
- Cburnett chess pieces and derived knight icon via [Chessground](https://github.com/lichess-org/chessground), [GPL](gpl.txt).
