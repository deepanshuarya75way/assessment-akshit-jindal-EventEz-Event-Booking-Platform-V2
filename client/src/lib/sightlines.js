const DEG=180/Math.PI
const round = (n,step = 1 ) => Math.round(n/step) * step
const clamp = (n, lo, hi) => Math.min(hi,Math.max(lo,n))

export const EVENT_TYPES= Object.freeze({ MOVIE: 'movie', SPORT: 'sport', NIGHTLIFE: 'nightlife'})

export const GRID_ZONES = Object.freeze([
  {id: 'front', rows: ['A','B'], side: 'centre', band: 'front', centreX: 0},
  {id: 'mid-left', rows: ['C','D'], side: 'left', band: 'mid', centreX: -3.3},
  {id: 'mid-right', rows: ['E','F'], side: 'right', band: 'mid', centreX: 3.3},
  {id: 'rear-left', rows: ['G','H'], side: 'left', band: 'rear', centreX: -3.3},
  {id: 'rear-right', rows: ['I','J'], side: 'right', band: 'rear', centreX: 3.3},
])

export const GRID_ROW_DEPTH = { A: 4, B: 5, C: 7, D: 8, E: 7, F: 8, G: 9.5, H: 10.5, I: 9.5, J: 10.5}
const GRID_FIRST_ROW_AFTER_AISLE = new Set(['C', 'E', 'G', 'I'])
