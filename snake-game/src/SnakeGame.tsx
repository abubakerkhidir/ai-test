import { useState, useEffect, useCallback } from 'react';

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
type Position = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;

const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(INITIAL_SPEED);

  const generateFood = useCallback((): Position => {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
    } while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, [snake]);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection('RIGHT');
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
  };

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (gameOver) return;

    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        if (direction !== 'DOWN') setDirection('UP');
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        if (direction !== 'UP') setDirection('DOWN');
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        if (direction !== 'RIGHT') setDirection('LEFT');
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        if (direction !== 'LEFT') setDirection('RIGHT');
        break;
      case ' ':
        setIsPaused(prev => !prev);
        break;
      case 'Enter':
        if (gameOver) resetGame();
        break;
    }
  }, [direction, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        switch (direction) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Check wall collision
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check food collision
        if (head.x === food.x && head.y === food.y) {
          setScore(prev => prev + 10);
          setFood(generateFood());
          // Increase speed slightly
          setSpeed(prev => Math.max(50, prev - 5));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, speed);
    return () => clearInterval(gameLoop);
  }, [direction, food, gameOver, isPaused, speed, generateFood]);

  return (
    <div className="snake-game-container">
      <h1>🐍 Snake Game</h1>
      
      <div className="game-info">
        <div className="score">Score: {score}</div>
        <div className="controls">
          <span>Use Arrow Keys or WASD to move</span>
          <span>Space to pause</span>
        </div>
      </div>

      <div 
        className="game-board"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 20px)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 20px)`,
          gap: '1px',
          backgroundColor: '#1a1a2e',
          padding: '10px',
          borderRadius: '8px',
          border: '2px solid #4a4a6a',
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
          const x = index % GRID_SIZE;
          const y = Math.floor(index / GRID_SIZE);
          
          const isSnakeHead = snake[0].x === x && snake[0].y === y;
          const isSnakeBody = snake.slice(1).some(segment => segment.x === x && segment.y === y);
          const isFood = food.x === x && food.y === y;

          let cellClass = 'cell';
          if (isSnakeHead) cellClass += ' snake-head';
          else if (isSnakeBody) cellClass += ' snake-body';
          else if (isFood) cellClass += ' food';

          return (
            <div
              key={index}
              className={cellClass}
              style={{
                width: '20px',
                height: '20px',
                backgroundColor: isSnakeHead 
                  ? '#4ade80' 
                  : isSnakeBody 
                    ? '#22c55e' 
                    : isFood 
                      ? '#ef4444' 
                      : '#16213e',
                borderRadius: isFood ? '50%' : isSnakeHead || isSnakeBody ? '4px' : '0',
                transition: 'background-color 0.1s',
              }}
            />
          );
        })}
      </div>

      {(gameOver || isPaused) && (
        <div className="overlay">
          <div className="overlay-content">
            {gameOver ? (
              <>
                <h2>Game Over!</h2>
                <p>Final Score: {score}</p>
                <button onClick={resetGame}>Play Again</button>
              </>
            ) : (
              <>
                <h2>Paused</h2>
                <p>Press Space to continue</p>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        .snake-game-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          color: #fff;
          padding: 20px;
        }

        h1 {
          font-size: 2.5rem;
          margin-bottom: 20px;
          text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        }

        .game-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }

        .score {
          font-size: 1.5rem;
          font-weight: bold;
          color: #4ade80;
        }

        .controls {
          display: flex;
          gap: 20px;
          font-size: 0.9rem;
          color: #aaa;
        }

        .game-board {
          position: relative;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }

        .overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
        }

        .overlay-content {
          text-align: center;
          padding: 30px;
          background: rgba(26, 26, 46, 0.95);
          border-radius: 12px;
          border: 2px solid #4a4a6a;
        }

        .overlay-content h2 {
          font-size: 2rem;
          margin-bottom: 15px;
          color: #ef4444;
        }

        .overlay-content p {
          font-size: 1.2rem;
          margin-bottom: 20px;
        }

        button {
          padding: 12px 30px;
          font-size: 1.1rem;
          background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
          color: #1a1a2e;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: bold;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(74, 222, 128, 0.4);
        }

        @media (max-width: 500px) {
          .game-board {
            transform: scale(0.8);
          }
          
          h1 {
            font-size: 1.8rem;
          }
        }
      `}</style>
    </div>
  );
};

export default SnakeGame;
