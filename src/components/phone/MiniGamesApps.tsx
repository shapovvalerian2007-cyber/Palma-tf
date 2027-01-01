import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Flag, RotateCcw, Trophy } from 'lucide-react';
import { GameEngine } from '../../game/engine';

// ============================================================
// 1. SNAKE PRO
// ============================================================
export const SnakeGameApp: React.FC = () => {
  const GRID = 14;
  const [snake, setSnake] = useState<[number, number][]>([
    [7, 7],
    [6, 7],
    [5, 7],
  ]);
  const [dir, setDir] = useState<[number, number]>([1, 0]);
  const dirRef = useRef<[number, number]>([1, 0]);
  const [food, setFood] = useState<[number, number]>([10, 7]);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('lp_snake_best') ?? 0));
  const [gameOver, setGameOver] = useState(false);

  const changeDir = (nx: number, ny: number) => {
    const [cx, cy] = dirRef.current;
    if (cx + nx === 0 && cy + ny === 0) return;
    dirRef.current = [nx, ny];
    setDir([nx, ny]);
  };

  const reset = () => {
    dirRef.current = [1, 0];
    setDir([1, 0]);
    setSnake([
      [7, 7],
      [6, 7],
      [5, 7],
    ]);
    setFood([10, 7]);
    setScore(0);
    setGameOver(false);
  };

  useEffect(() => {
    if (gameOver) return;
    const t = window.setInterval(() => {
      setSnake((prev) => {
        const [dx, dy] = dirRef.current;
        const head: [number, number] = [prev[0][0] + dx, prev[0][1] + dy];
        if (
          head[0] < 0 ||
          head[0] >= GRID ||
          head[1] < 0 ||
          head[1] >= GRID ||
          prev.some((s) => s[0] === head[0] && s[1] === head[1])
        ) {
          setGameOver(true);
          return prev;
        }
        const ate = head[0] === food[0] && head[1] === food[1];
        const next = [head, ...(ate ? prev : prev.slice(0, -1))];
        if (ate) {
          setScore((sc) => {
            const ns = sc + 10;
            if (ns > best) {
              setBest(ns);
              localStorage.setItem('lp_snake_best', String(ns));
            }
            return ns;
          });
          setFood([Math.floor(Math.random() * GRID), Math.floor(Math.random() * GRID)]);
        }
        return next;
      });
    }, 170);
    return () => clearInterval(t);
  }, [food, gameOver, best]);

  return (
    <div className="h-full bg-zinc-950 text-white p-3 flex flex-col justify-between items-center">
      <div className="w-full flex justify-between text-xs font-mono-num">
        <span>Змейка Неон · Счёт: {score}</span>
        <span className="text-amber-400">Рекорд: {best}</span>
      </div>

      <div className="grid grid-cols-14 gap-0.5 bg-zinc-900 p-1.5 rounded-xl border border-white/10 w-[266px] h-[266px]">
        {Array.from({ length: GRID * GRID }).map((_, idx) => {
          const x = idx % GRID;
          const y = Math.floor(idx / GRID);
          const isHead = snake[0][0] === x && snake[0][1] === y;
          const isBody = !isHead && snake.some((s) => s[0] === x && s[1] === y);
          const isFood = food[0] === x && food[1] === y;
          return (
            <div
              key={idx}
              className={`rounded-sm ${
                isHead
                  ? 'bg-lime-300'
                  : isBody
                  ? 'bg-emerald-500'
                  : isFood
                  ? 'bg-rose-500'
                  : 'bg-zinc-950/60'
              }`}
            />
          );
        })}
      </div>

      {gameOver ? (
        <button
          type="button"
          onClick={reset}
          className="px-5 h-10 rounded-xl bg-lime-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Играть снова</span>
        </button>
      ) : (
        <div className="grid grid-cols-3 gap-1.5 w-40">
          <div />
          <button
            type="button"
            onClick={() => changeDir(0, -1)}
            className={`h-11 rounded-xl border border-white/10 flex items-center justify-center ${
              dir[1] === -1 ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800'
            }`}
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => changeDir(-1, 0)}
            className={`h-11 rounded-xl border border-white/10 flex items-center justify-center ${
              dir[0] === -1 ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDir(0, 1)}
            className={`h-11 rounded-xl border border-white/10 flex items-center justify-center ${
              dir[1] === 1 ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800'
            }`}
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => changeDir(1, 0)}
            className={`h-11 rounded-xl border border-white/10 flex items-center justify-center ${
              dir[0] === 1 ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800'
            }`}
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================
// 2. 2048 GAME
// ============================================================
function spawnTile(board: number[]): number[] {
  const empty = board.map((v, i) => (v === 0 ? i : -1)).filter((i) => i >= 0);
  if (empty.length === 0) return board;
  const pick = empty[Math.floor(Math.random() * empty.length)];
  const copy = [...board];
  copy[pick] = Math.random() < 0.9 ? 2 : 4;
  return copy;
}

export const Game2048App: React.FC = () => {
  const [board, setBoard] = useState<number[]>(() => spawnTile(spawnTile(Array(16).fill(0))));
  const [score, setScore] = useState(0);

  const slideLine = (line: number[]) => {
    const nums = line.filter((n) => n !== 0);
    let gained = 0;
    const out: number[] = [];
    for (let i = 0; i < nums.length; i++) {
      if (nums[i] === nums[i + 1]) {
        const merged = nums[i] * 2;
        out.push(merged);
        gained += merged;
        i++;
      } else {
        out.push(nums[i]);
      }
    }
    while (out.length < 4) out.push(0);
    return { out, gained };
  };

  const move = (dir: 'left' | 'right' | 'up' | 'down') => {
    let totalGain = 0;
    let changed = false;
    const next = Array(16).fill(0);
    for (let i = 0; i < 4; i++) {
      const line: number[] = [];
      for (let j = 0; j < 4; j++) {
        const idx =
          dir === 'left'
            ? i * 4 + j
            : dir === 'right'
            ? i * 4 + (3 - j)
            : dir === 'up'
            ? j * 4 + i
            : (3 - j) * 4 + i;
        line.push(board[idx]);
      }
      const { out, gained } = slideLine(line);
      totalGain += gained;
      for (let j = 0; j < 4; j++) {
        const idx =
          dir === 'left'
            ? i * 4 + j
            : dir === 'right'
            ? i * 4 + (3 - j)
            : dir === 'up'
            ? j * 4 + i
            : (3 - j) * 4 + i;
        next[idx] = out[j];
        if (next[idx] !== board[idx]) changed = true;
      }
    }
    if (changed) {
      setScore((s) => s + totalGain);
      setBoard(spawnTile(next));
    }
  };

  const tileColor = (v: number) => {
    if (v === 0) return 'bg-zinc-800 text-transparent';
    if (v === 2) return 'bg-amber-100 text-zinc-900';
    if (v === 4) return 'bg-amber-200 text-zinc-900';
    if (v === 8) return 'bg-orange-400 text-white';
    if (v === 16) return 'bg-orange-500 text-white';
    if (v === 32) return 'bg-red-500 text-white';
    if (v === 64) return 'bg-red-600 text-white';
    return 'bg-yellow-400 text-zinc-950';
  };

  return (
    <div className="h-full bg-zinc-950 text-white p-3.5 flex flex-col justify-between items-center">
      <div className="w-full flex items-center justify-between">
        <span className="text-base font-bold text-amber-400">2048 · {score}</span>
        <button
          type="button"
          onClick={() => {
            setBoard(spawnTile(spawnTile(Array(16).fill(0))));
            setScore(0);
          }}
          className="px-3 py-1.5 rounded-lg bg-zinc-800 text-xs font-semibold"
        >
          Заново
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 bg-zinc-900 p-2 rounded-2xl border border-white/10 w-[264px] h-[264px]">
        {board.map((v, i) => (
          <div
            key={i}
            className={`rounded-xl flex items-center justify-center text-lg font-bold font-mono-num ${tileColor(v)}`}
          >
            {v || ''}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5 w-44">
        <div />
        <button type="button" onClick={() => move('up')} className="h-11 rounded-xl bg-zinc-800 flex items-center justify-center">
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button type="button" onClick={() => move('left')} className="h-11 rounded-xl bg-zinc-800 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => move('down')} className="h-11 rounded-xl bg-zinc-800 flex items-center justify-center">
          <ArrowDown className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => move('right')} className="h-11 rounded-xl bg-zinc-800 flex items-center justify-center">
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

// ============================================================
// 3. MINESWEEPER PRO
// ============================================================
interface MineCell {
  mine: boolean;
  open: boolean;
  flag: boolean;
  adj: number;
}

function createMineBoard(size = 8, mines = 10): MineCell[] {
  const cells: MineCell[] = Array.from({ length: size * size }, () => ({
    mine: false,
    open: false,
    flag: false,
    adj: 0,
  }));
  let placed = 0;
  while (placed < mines) {
    const idx = Math.floor(Math.random() * cells.length);
    if (!cells[idx].mine) {
      cells[idx].mine = true;
      placed++;
    }
  }
  for (let i = 0; i < cells.length; i++) {
    const r = Math.floor(i / size);
    const c = i % size;
    let cnt = 0;
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && cells[nr * size + nc].mine) cnt++;
      }
    }
    cells[i].adj = cnt;
  }
  return cells;
}

export const MinesweeperApp: React.FC = () => {
  const SIZE = 8;
  const [cells, setCells] = useState<MineCell[]>(() => createMineBoard(SIZE, 10));
  const [flagMode, setFlagMode] = useState(false);
  const [status, setStatus] = useState<'play' | 'win' | 'lose'>('play');

  const tapCell = (idx: number) => {
    if (status !== 'play') return;
    const copy = cells.map((c) => ({ ...c }));
    const cell = copy[idx];
    if (cell.open) return;

    if (flagMode) {
      cell.flag = !cell.flag;
      setCells(copy);
      return;
    }
    if (cell.flag) return;

    if (cell.mine) {
      copy.forEach((c) => {
        if (c.mine) c.open = true;
      });
      setCells(copy);
      setStatus('lose');
      return;
    }

    const flood = (pos: number) => {
      const stack = [pos];
      while (stack.length > 0) {
        const cur = stack.pop()!;
        const c = copy[cur];
        if (c.open || c.flag) continue;
        c.open = true;
        if (c.adj === 0) {
          const r = Math.floor(cur / SIZE);
          const col = cur % SIZE;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = col + dc;
              if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
                stack.push(nr * SIZE + nc);
              }
            }
          }
        }
      }
    };
    flood(idx);

    const won = copy.every((c) => c.mine || c.open);
    setCells(copy);
    if (won) setStatus('win');
  };

  return (
    <div className="h-full bg-zinc-900 text-white p-3.5 flex flex-col justify-between items-center">
      <div className="w-full flex items-center justify-between text-xs">
        <span className="font-bold">
          {status === 'win' ? 'Победа!' : status === 'lose' ? 'Бум! Мина' : 'Сапёр 8×8 · 10 мин'}
        </span>
        <button
          type="button"
          onClick={() => {
            setCells(createMineBoard(SIZE, 10));
            setStatus('play');
          }}
          className="px-2.5 py-1 rounded-lg bg-zinc-800 font-semibold"
        >
          Новая
        </button>
      </div>

      <div className="grid grid-cols-8 gap-1 bg-zinc-950 p-2 rounded-xl border border-white/10">
        {cells.map((c, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => tapCell(idx)}
            className={`w-8 h-8 rounded-md text-xs font-bold font-mono-num flex items-center justify-center ${
              c.open
                ? c.mine
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-800 text-sky-300'
                : 'bg-slate-600 hover:bg-slate-500 text-amber-300'
            }`}
          >
            {c.open ? (c.mine ? '💣' : c.adj || '') : c.flag ? '🚩' : ''}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setFlagMode((f) => !f)}
        className={`w-full h-11 rounded-xl font-bold text-xs flex items-center justify-center gap-2 ${
          flagMode ? 'bg-amber-400 text-zinc-950' : 'bg-zinc-800 text-zinc-200'
        }`}
      >
        <Flag className="w-4 h-4" />
        <span>{flagMode ? 'Режим: Ставить флажок' : 'Режим: Открывать клетки'}</span>
      </button>
    </div>
  );
};

// ============================================================
// 4. PALMA TYCOON CLICKER
// ============================================================
export const ClickerGameApp: React.FC<{ engineRef: React.MutableRefObject<GameEngine | null> }> = ({
  engineRef,
}) => {
  const [coins, setCoins] = useState(0);
  const [perTap, setPerTap] = useState(1);
  const [autoRate, setAutoRate] = useState(0);

  useEffect(() => {
    if (autoRate <= 0) return;
    const t = window.setInterval(() => setCoins((c) => c + autoRate), 1000);
    return () => clearInterval(t);
  }, [autoRate]);

  return (
    <div className="h-full bg-gradient-to-b from-amber-950 to-zinc-950 text-white p-4 flex flex-col justify-between items-center">
      <div className="text-center">
        <div className="text-xs text-amber-300">Магнат Лос-Пальма</div>
        <div className="text-3xl font-bold font-mono-num mt-1">{coins} 🪙</div>
        <div className="text-[11px] text-zinc-400">
          +{perTap}/клик · +{autoRate}/сек
        </div>
      </div>

      <button
        type="button"
        onClick={() => setCoins((c) => c + perTap)}
        className="w-36 h-36 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 text-zinc-950 font-bold text-lg shadow-2xl border-4 border-amber-200 active:scale-90 transition-transform flex flex-col items-center justify-center"
      >
        <Trophy className="w-10 h-10 mb-1" />
        <span>ТАП!</span>
      </button>

      <div className="w-full space-y-1.5">
        <button
          type="button"
          disabled={coins < 25}
          onClick={() => {
            setCoins((c) => c - 25);
            setPerTap((p) => p + 2);
          }}
          className="w-full h-10 rounded-xl bg-zinc-900 border border-white/10 disabled:opacity-40 text-xs font-semibold flex justify-between items-center px-3"
        >
          <span>Турбо-клик (+2/клик)</span>
          <span className="text-amber-400 font-mono-num">25 🪙</span>
        </button>

        <button
          type="button"
          disabled={coins < 60}
          onClick={() => {
            setCoins((c) => c - 60);
            setAutoRate((a) => a + 4);
          }}
          className="w-full h-10 rounded-xl bg-zinc-900 border border-white/10 disabled:opacity-40 text-xs font-semibold flex justify-between items-center px-3"
        >
          <span>Таксопарк (+4/сек)</span>
          <span className="text-amber-400 font-mono-num">60 🪙</span>
        </button>

        <button
          type="button"
          disabled={coins < 100}
          onClick={() => {
            setCoins((c) => c - 100);
            engineRef.current?.addPhoneMoney(50);
            engineRef.current?.showToast('Выведено $50 из игры Магнат!');
          }}
          className="w-full h-10 rounded-xl bg-emerald-500 text-zinc-950 disabled:opacity-40 text-xs font-bold"
        >
          Вывести 100 🪙 → +$50 в игру
        </button>
      </div>
    </div>
  );
};

// ============================================================
// 5. TURBO DODGE RACING (2D Arcade)
// ============================================================
export const Racing2DApp: React.FC = () => {
  const [lane, setLane] = useState(1);
  const [score, setScore] = useState(0);
  const [crashed, setCrashed] = useState(false);
  const [obs, setObs] = useState<{ lane: number; y: number }[]>([{ lane: 0, y: -20 }]);
  const laneRef = useRef(1);
  laneRef.current = lane;

  useEffect(() => {
    if (crashed) return;
    const t = window.setInterval(() => {
      setScore((s) => s + 1);
      setObs((prev) => {
        const moved = prev
          .map((o) => ({ ...o, y: o.y + 6 }))
          .filter((o) => o.y < 110);
        if (moved.length === 0 || moved[moved.length - 1].y > 38) {
          moved.push({ lane: Math.floor(Math.random() * 3), y: -15 });
        }
        for (const o of moved) {
          if (o.lane === laneRef.current && o.y > 70 && o.y < 92) {
            setCrashed(true);
          }
        }
        return moved;
      });
    }, 55);
    return () => clearInterval(t);
  }, [crashed]);

  return (
    <div className="h-full bg-zinc-950 text-white p-3 flex flex-col justify-between items-center">
      <div className="w-full flex justify-between text-xs font-mono-num">
        <span>Турбо Трафик</span>
        <span className="text-amber-400">Дистанция: {score} м</span>
      </div>

      <div className="relative w-56 h-80 bg-zinc-800 rounded-2xl border-2 border-zinc-700 overflow-hidden grid grid-cols-3">
        <div className="border-r border-dashed border-white/20" />
        <div className="border-r border-dashed border-white/20" />
        <div />

        {obs.map((o, i) => (
          <div
            key={i}
            className="absolute w-10 h-14 rounded-lg bg-sky-400 border-2 border-white/50"
            style={{ left: `${o.lane * 33.3 + 8}%`, top: `${o.y}%` }}
          />
        ))}

        <div
          className="absolute w-10 h-14 rounded-lg bg-red-500 border-2 border-amber-300 transition-all duration-100"
          style={{ left: `${lane * 33.3 + 8}%`, top: '76%' }}
        />

        {crashed && (
          <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-2">
            <div className="text-lg font-bold text-red-400">АВАРИЯ!</div>
            <button
              type="button"
              onClick={() => {
                setObs([{ lane: 0, y: -20 }]);
                setScore(0);
                setCrashed(false);
              }}
              className="px-4 py-2 rounded-xl bg-amber-400 text-zinc-950 font-bold text-xs"
            >
              Заново
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-3 w-56">
        <button
          type="button"
          onClick={() => setLane((l) => Math.max(0, l - 1))}
          className="flex-1 h-12 rounded-xl bg-zinc-800 flex items-center justify-center"
        >
          <ArrowLeft className="w-6 h-6" />
        </button>
        <button
          type="button"
          onClick={() => setLane((l) => Math.min(2, l + 1))}
          className="flex-1 h-12 rounded-xl bg-zinc-800 flex items-center justify-center"
        >
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

// ============================================================
// 6. SPACE RAIDER SHOOTER
// ============================================================
export const SpaceShooterApp: React.FC = () => {
  const [shipX, setShipX] = useState(50);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const stateRef = useRef({
    shipX: 50,
    bullets: [] as { x: number; y: number }[],
    enemies: [{ x: 30, y: 8 }, { x: 70, y: -15 }],
  });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  stateRef.current.shipX = shipX;

  useEffect(() => {
    if (over) return;
    const t = window.setInterval(() => {
      const st = stateRef.current;
      st.bullets = st.bullets.map((b) => ({ ...b, y: b.y - 5 })).filter((b) => b.y > -5);
      st.enemies = st.enemies.map((e) => ({ ...e, y: e.y + 1.6 }));

      if (Math.random() < 0.08) {
        st.enemies.push({ x: 12 + Math.random() * 76, y: -5 });
      }

      for (let ei = st.enemies.length - 1; ei >= 0; ei--) {
        const e = st.enemies[ei];
        if (e.y > 88) {
          setOver(true);
          return;
        }
        for (let bi = st.bullets.length - 1; bi >= 0; bi--) {
          const b = st.bullets[bi];
          if (Math.hypot(e.x - b.x, e.y - b.y) < 9) {
            st.enemies.splice(ei, 1);
            st.bullets.splice(bi, 1);
            setScore((s) => s + 10);
            break;
          }
        }
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#facc15';
        for (const b of st.bullets) {
          ctx.fillRect((b.x / 100) * canvas.width - 2, (b.y / 100) * canvas.height - 6, 4, 10);
        }
        ctx.fillStyle = '#f43f5e';
        for (const e of st.enemies) {
          ctx.beginPath();
          ctx.arc((e.x / 100) * canvas.width, (e.y / 100) * canvas.height, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#38bdf8';
        const sx = (st.shipX / 100) * canvas.width;
        const sy = canvas.height * 0.88;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 14);
        ctx.lineTo(sx + 12, sy + 10);
        ctx.lineTo(sx - 12, sy + 10);
        ctx.closePath();
        ctx.fill();
      }
    }, 45);
    return () => clearInterval(t);
  }, [over]);

  return (
    <div className="h-full bg-zinc-950 text-white p-3 flex flex-col justify-between items-center">
      <div className="w-full flex justify-between text-xs font-mono-num">
        <span>Звёздный Рейдер</span>
        <span className="text-sky-400">Очки: {score}</span>
      </div>

      <div className="relative">
        <canvas ref={canvasRef} width={260} height={320} className="rounded-2xl border border-white/10" />
        {over && (
          <div className="absolute inset-0 bg-black/80 rounded-2xl flex flex-col items-center justify-center gap-2">
            <div className="text-lg font-bold text-rose-400">ИГРА ОКОНЧЕНА</div>
            <button
              type="button"
              onClick={() => {
                stateRef.current = { shipX: 50, bullets: [], enemies: [{ x: 35, y: 5 }] };
                setShipX(50);
                setScore(0);
                setOver(false);
              }}
              className="px-4 py-2 rounded-xl bg-sky-400 text-zinc-950 font-bold text-xs"
            >
              Рестарт
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2 w-full">
        <button
          type="button"
          onClick={() => setShipX((x) => Math.max(10, x - 12))}
          className="flex-1 h-12 rounded-xl bg-zinc-800 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => stateRef.current.bullets.push({ x: stateRef.current.shipX, y: 82 })}
          className="flex-1 h-12 rounded-xl bg-rose-600 font-bold text-xs"
        >
          ОГОНЬ
        </button>
        <button
          type="button"
          onClick={() => setShipX((x) => Math.min(90, x + 12))}
          className="flex-1 h-12 rounded-xl bg-zinc-800 flex items-center justify-center"
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
