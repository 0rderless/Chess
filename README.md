# KnightLens

A mobile chess position scanner for practice and game review. Serve this folder as a static site over HTTPS or run `python3 -m http.server 8000` and open http://localhost:8000 on the same computer. No build step or API key is required.

1. Choose **Set up** and photograph the full starting position on your monitor.
2. Align the grid to the board and save.
3. Photograph a position using the same theme. Scans treat the bottom player as you and assume your turn. Use Edit to correct a misread colour or adjust special moves. Tap any square to correct it.

Local scanning processes photos on the device. For optional Gemini scanning, open **Gemini AI**, enter your own key, and choose **Remember on this device** only in a trusted browser. **Send to Gemini** sends the selected board area directly to Google and may incur API charges. Review the pieces before analysis. Use **Forget key** to remove the saved credential. Scripts on the same origin can access saved credentials. The browser stores the piece profile and recent positions.

## Credits

- [Stockfish.js 17.1.0](https://github.com/nmrugg/stockfish.js) lite single-threaded engine, [distribution](https://www.npmjs.com/package/stockfish/v/17.1.0), [GPLv3](gpl.txt).
- [chess.js](https://github.com/jhlywa/chess.js) under its [BSD licence](chess.txt).
- Cburnett chess pieces and derived knight icon via [Chessground](https://github.com/lichess-org/chessground), [GPL](gpl.txt).
