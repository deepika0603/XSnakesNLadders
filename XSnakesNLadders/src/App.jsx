import { useMemo, useState } from "react";
import "./App.css";

// Ladders: bottom -> top (go up)
const LADDERS = {
  4: 14,
  9: 31,
  20: 38,
  28: 84,
  40: 59,
  63: 81,
  71: 91,
};


// Snakes: head -> tail (go down)
const SNAKES = {
  17: 7,
  54: 34,
  62: 19,
  64: 60,
  87: 24,
  93: 73,
  95: 75,
  99: 78,
};

// Build 1..100 serpentine (row 10 at top, row 1 at bottom)
function buildBoardNumbers() {
  const rows = [];
  for (let r = 9; r >= 0; r--) {
    const base = r * 10;
    const row = Array.from({ length: 10 }, (_, c) => base + c + 1);
    const fromBottomIndex = 9 - r; // 0 for top row, 9 for bottom row
    // ✅ Reverse when EVEN so top row becomes 100..91 and bottom row stays 1..10
    rows.push(fromBottomIndex % 2 === 0 ? row.slice().reverse() : row);
  }
  return rows.flat();
}
export default function App() {
  const cells = useMemo(buildBoardNumbers, []);
  const [pos, setPos] = useState([1, 1]); // Player 1, Player 2 positions
  const [turn, setTurn] = useState(0);    // 0 -> P1 (X), 1 -> P2 (O)
  const [roll, setRoll] = useState(null);
  const [winner, setWinner] = useState(null);

  const colors = ["#ef4444", "#0ea5e9"]; // P1 red, P2 cyan

  function applySnakesLadders(square) {
    if (LADDERS[square]) return { to: LADDERS[square], kind: "ladder" };
    if (SNAKES[square]) return { to: SNAKES[square], kind: "snake" };
    return null;
  }

  // ✅ No side-effects inside a state-updater (fixes "only Player 1 gets turns" in Strict Mode)
  function rollDice() {
    if (winner) return;
    const d = Math.floor(Math.random() * 6) + 1;
    setRoll(d);

    const cur = pos[turn];
    let to = cur + d;

    // exact-100 rule
    if (to > 100) {
      setTurn((t) => t ^ 1);
      return;
    }


    // snakes/ladders
    const hop = applySnakesLadders(to);
    if (hop) to = hop.to;

    const next = [...pos];
    next[turn] = to;
    setPos(next);

    if (to === 100) {
      setWinner(turn);
    } else {
      setTurn((t) => t ^ 1);
    }
  }

  function resetGame() {
    setPos([1, 1]);
    setTurn(0);
    setRoll(null);
    setWinner(null);
  }

  // tokens inside a given cell number
  function tokensAt(cellNum) {
    const result = [];
    if (pos[0] === cellNum) result.push(0);
    if (pos[1] === cellNum) result.push(1);
    return result;
  }

  return (
    <div className="page">
      <div className="card">
        <h1 className="title">Snake & Ladders</h1>

        <div className="topbar">
          <div className="turn">
            {winner == null ? (
              <>
                <span className="lbl">Turn:</span>
                <span className="pill" style={{ background: colors[turn] }}>
                  {turn === 0 ? "P1" : "P2"}
                </span>
              </>
            ) : (
              <>
                <span className="win">🏆 {winner === 0 ? "Player 1" : "Player 2"} wins!</span>
                <span className="lose">😅 {winner === 0 ? "Player 2" : "Player 1"} loses</span>
              </>
            )}
          </div>

          <div className="score">
            <div className="legend">
              <span className="dot" style={{ background: colors[0] }} /> P1
            </div>
            <div className="legend">
              <span className="dot" style={{ background: colors[1] }} /> P2
            </div>
          </div>
        </div>

        {/* Board */}
        <div className="board">
          {cells.map((num) => {
            const tok = tokensAt(num);
            const hasLadder = !!LADDERS[num];
            const hasSnake = !!SNAKES[num];

            return (
              <div key={num} className="cell">
                <div className="cell-head">
                  <span className="num">{num}</span>
                  <div className="tags">
                    {hasLadder && <span className="tag ladder">L→{LADDERS[num]}</span>}
                    {hasSnake && <span className="tag snake">S→{SNAKES[num]}</span>}
                  </div>
                </div>

                <div className="tokens">
                  {tok.map((p) => (
                    <span key={p} className="token" style={{ background: colors[p] }}>
                      {p === 0 ? "P1" : "P2"}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Controls */}
        <div className="actions">
          <button className="btn primary" onClick={rollDice} disabled={!!winner}>
            Roll Dice {roll ? `(${roll})` : ""}
          </button>
          <button className="btn ghost" onClick={resetGame}>Reset</button>
        </div>

        <div className="hint">
          Exact 100 is required to win. Land on a <b>ladder</b> to climb up, a <b>snake</b> to slide down.
        </div>
      </div>
    </div>
  );
}