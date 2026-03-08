import { useState, useEffect, useCallback, useRef } from 'react';
import { initBoard, addRandomTile, moveLeft, moveRight, moveUp, moveDown, hasWon, hasLost } from './gameLogic';
import styles from './App.module.css';

const TILE_COLORS = {
  0: { bg: '#cdc1b4', color: '#776e65' },
  2: { bg: '#eee4da', color: '#776e65' },
  4: { bg: '#ede0c8', color: '#776e65' },
  8: { bg: '#f2b179', color: '#f9f6f2' },
  16: { bg: '#f59563', color: '#f9f6f2' },
  32: { bg: '#f67c5f', color: '#f9f6f2' },
  64: { bg: '#f65e3b', color: '#f9f6f2' },
  128: { bg: '#edcf72', color: '#f9f6f2' },
  256: { bg: '#edcc61', color: '#f9f6f2' },
  512: { bg: '#edc850', color: '#f9f6f2' },
  1024: { bg: '#edc53f', color: '#f9f6f2' },
  2048: { bg: '#edc22e', color: '#f9f6f2' },
};

function getColor(value) {
  return TILE_COLORS[value] || { bg: '#3c3a32', color: '#f9f6f2' };
}

function newGame() {
  return { board: initBoard(), score: 0, status: 'playing' };
}

export default function App() {
  const [gameState, setGameState] = useState(() => {
    return newGame();
  });
  const [bestScore, setBestScore] = useState(() => {
    return parseInt(localStorage.getItem('best2048') || '0');
  });
  const [animKey, setAnimKey] = useState(0);
  const touchStart = useRef(null);

  const { board, score, status } = gameState;

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem('best2048', String(score));
    }
  }, [score]);

  const handleMove = useCallback((direction) => {
    setGameState(prev => {
      if (prev.status !== 'playing') return prev;
      let result;
      if (direction === 'left') result = moveLeft(prev.board);
      else if (direction === 'right') result = moveRight(prev.board);
      else if (direction === 'up') result = moveUp(prev.board);
      else result = moveDown(prev.board);

      if (!result.moved) return prev;

      const newBoard = addRandomTile(result.board);
      const newScore = prev.score + result.score;
      let newStatus = 'playing';
      if (hasWon(newBoard)) newStatus = 'won';
      else if (hasLost(newBoard)) newStatus = 'lost';

      setAnimKey(k => k + 1);
      return { board: newBoard, score: newScore, status: newStatus };
    });
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const map = {
        ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
        a: 'left', d: 'right', w: 'up', s: 'down',
        A: 'left', D: 'right', W: 'up', S: 'down',
      };
      if (map[e.key]) {
        e.preventDefault();
        handleMove(map[e.key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleMove]);

  const onTouchStart = (e) => {
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const dx = e.changedTouches[0].clientX - touchStart.current.x;
    const dy = e.changedTouches[0].clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      handleMove(dx > 0 ? 'right' : 'left');
    } else {
      handleMove(dy > 0 ? 'down' : 'up');
    }
  };

  const restart = () => setGameState(newGame());

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>2048</h1>
        <div className={styles.scores}>
          <div className={styles.scoreBox}>
            <div className={styles.scoreLabel}>分数</div>
            <div className={styles.scoreValue}>{score}</div>
          </div>
          <div className={styles.scoreBox}>
            <div className={styles.scoreLabel}>最高分</div>
            <div className={styles.scoreValue}>{bestScore}</div>
          </div>
        </div>
      </div>
      <div className={styles.controls}>
        <p className={styles.hint}>使用 WASD 或方向键移动，支持触摸滑动</p>
        <button className={styles.newGameBtn} onClick={restart}>新游戏</button>
      </div>
      <div
        className={styles.board}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {board.map((row, r) =>
          row.map((val, c) => {
            const { bg, color } = getColor(val);
            return (
              <div
                key={`${r}-${c}-${animKey}-${val}`}
                className={`${styles.tile} ${val !== 0 ? styles.tileAppear : ''}`}
                style={{ background: bg, color }}
              >
                {val !== 0 && val}
              </div>
            );
          })
        )}
      </div>
      {status === 'won' && (
        <div className={styles.overlay}>
          <div className={styles.overlayContent}>
            <h2>🎉 你赢了！</h2>
            <p>恭喜达到 2048！</p>
            <button onClick={restart}>再玩一次</button>
          </div>
        </div>
      )}
      {status === 'lost' && (
        <div className={styles.overlay}>
          <div className={styles.overlayContent}>
            <h2>😢 游戏结束</h2>
            <p>最终得分：{score}</p>
            <button onClick={restart}>再试一次</button>
          </div>
        </div>
      )}
    </div>
  );
}
