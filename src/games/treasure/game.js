export const keyOf = (r, c) => `${r},${c}`;

export const proxied = (image) =>
  image?.download_url ? `/api/treasure-image?u=${encodeURIComponent(image.download_url)}` : null;

export function parseGame(data) {
  const { game } = data;
  const tips = [...game.tips].sort((a, b) => a.id - b.id);
  const boxes = [...tips.map((t) => t.box), game.asset.box]; // every box is [row, column]
  return {
    name: game.name,
    tips,
    asset: game.asset,
    maxMoves: data.maximum_lifetime || game.movement_count || 15,
    background: proxied(game.environment_image),
    minRows: Math.max(...boxes.map((b) => b[0])) + 1,
    minCols: Math.max(...boxes.map((b) => b[1])) + 1,
  };
}

// The API gives no grid size, so: 8 columns, rows chosen to keep squares square.
export function gridSize(level, imageAspect) {
  const envRows = Number(import.meta.env.VITE_GRID_ROWS);
  const envCols = Number(import.meta.env.VITE_GRID_COLS);
  const cols = Math.max(envCols || 8, level.minCols);
  const rows = Math.max(envRows || Math.round(cols / (imageAspect || 1)), level.minRows);
  return { rows, cols };
}

export const initialState = (level) => ({
  status: 'playing', // playing | won | lost
  moves: level.maxMoves,
  found: [], // tips found, in order
  misses: {}, // "r,c" -> heat, for the current clue only
  popup: null, // tip being shown
  last: null, // result of the latest dig
});

// The one square that counts right now.
export function currentTarget(level, state) {
  const prev = state.found[state.found.length - 1];
  if (!prev) return { box: level.tips[0].box, tip: level.tips[0] };
  if (prev.target === 'asset') return { box: level.asset.box, tip: null };
  const tip = level.tips.find((t) => t.id === prev.target_id);
  return { box: tip.box, tip };
}

export function dig(level, state, r, c) {
  if (state.status !== 'playing' || state.popup) return state;

  // Re-reading a clue already found is free.
  const old = state.found.find((t) => t.box[0] === r && t.box[1] === c);
  if (old) return { ...state, popup: old, last: null };

  const target = currentTarget(level, state);
  const [tr, tc] = target.box;
  const hit = r === tr && c === tc;
  if (!hit && state.misses[keyOf(r, c)]) return state;

  const moves = state.moves - 1;

  if (hit && !target.tip) return { ...state, moves, status: 'won', last: 'win' };

  const status = moves > 0 ? 'playing' : 'lost';
  if (hit) {
    return {
      ...state,
      moves,
      status,
      found: [...state.found, target.tip],
      misses: {},
      popup: status === 'playing' ? target.tip : null,
      last: 'tip',
    };
  }

  const distance = Math.abs(r - tr) + Math.abs(c - tc);
  const heat = distance <= 2 ? 'hot' : distance <= 4 ? 'warm' : 'cold';
  return { ...state, moves, status, misses: { ...state.misses, [keyOf(r, c)]: heat }, last: heat };
}
