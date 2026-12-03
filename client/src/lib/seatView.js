const rate = (score, label) => ({score, label})

const GRID_ZONES = {

  movie: {
    focal: 'screen',
    front: { label: 'Front Stalls', distance: rate(2,'Very close'), clarity: rate(3, 'Fair'), angle: '~30 degree upward to screen', amenities:['Extra legroom'], advisories: ['Steep upwards angle: expect to tilt your head.']},
    middle: { label: 'Middle Stalls', distance: rate(5,'Ideal'), clarity: rate(5, 'Excellent'), angle: '~10 degree upward eye level', amenities: [], advisories: []},
    rear: { label: 'Rear Stalls', distance: rate(4,'Comfortable'), clarity: rate(4, 'Very Good'), angle : 'Level with the screen',amenities: ['Near exits'], advisories: []}
  },
  nightlife:{
    focal: 'stage',
    front: { label: 'Stage Front', distance: rate(5, 'Up close'), clarity: rate(4, 'Very Good'), angle: '~20 degree upward to stage', amenities: ['Extra Legroom'], advisories: ['Performers often interact with the front rows.']},
    middle: { label: 'Mid Floor', distance: rate(4, 'Near'), clarity: rate(5, 'Excellent'), angle: 'Near eye Level', amenities: [], advisories: []},
    rear: { label: 'Rear Floor', distance: rate(4, 'Back of hall'), clarity: rate(4, 'Very Good'), angle: 'Level with stage', amenities: ['Near exits'], advisories: []}
  },
}
const ROW_BAND={ A: 'front', B: 'front', C: 'middle' , D: 'middle', E: 'middle' , F: 'middle', G: 'rear', H: 'rear', I: 'rear',J: 'rear'}
const ROW_Y={front: 25, middle: 55, rear: 85}

const BLOCK_X = { A:0, B:0, C: -22, D: -22,G: -22, H: -22, E:22, F:22,I: 22,J: 22}

const DIRS={ N: 'North', S:'South', E:'East', W:'West'}
const DIR_ANGLE= { N:0, E: 90, S: 180, W: 270}

const clampScore = (s) => Math.max(1, Math.min(5,s))
const LABELS = { 1:'Poor', 2: 'Limited', 3:'Fair', 4:'Very Good', 5:'Excellent'}

function gridView(type, seatId){
  const m= /^([A-J])([1-9])$/.exec(seatId || '') 
  if (!m) return null
  const [, row, n] = m
  const band = ROW_BAND[row]
  const {focal, [band]: zone} = GRID_ZONES[type]
  const num=Number(n)
  const x=50 + BLOCK_X[row] +(num-5) * 5
  const view={...zone, zoneId: band,focal,front: band === 'front',center: Math.abs(x-50) <= 12, pos: {x,y: ROW_Y[band]}, advisories:[...zone.advisories]}
  if (num==1 || num==9) view.amenities=[...zone.amenities, 'Aisle access']
  if (Math.abs(x-50) >= 30){
    const score= clampScore(zone.clarity.score -1)
    view.clarity = rate(score, LABELS[score])
    view.advisories.push('Side seat: angled view, the ${focal} may look skewed.')
  }
  return view
}

function sportView(seatId){
  const m= /^[A-J]([NSEW])([UL])(\d{1,2})$/.exec(seatId || '') 
  if (!m) return null
  const [, dir, level, n]= m
  const num=Number(n)
  const upper=level === 'U'
  const sideline = dir === 'N' || dir === 'S'
  let clarity = sideline? 5 : 3
  const advisories = []
  if(!sideline) advisories.push('End- on view: the far end of the field looks compressed')
  if(upper) advisories.push('High vantage point: great tactical view, players looks small.')
  if (upper && (num <= 2 || num >=29)){
    clarity -=1
    advisories.push('Roof support pillar may partially block the corner view.')
  }
  const deg=((DIR_ANGLE[dir] + (num-16) * 2.5) *Math.PI) /180
  const r=upper ? 44 : 32

  return{
    zoneId: `${dir}${level}`,
    label: `${DIRS[dir]} Stand.${upper ? 'Upper' : 'Lower'}`,
    focal: 'pitch',
    distance: upper? rate(3, 'Elevated') : rate(5, 'Pitch-side'),
    clarity: rate(clampScore(clarity), LABELS[clampScore(clarity)]),
    angle: sideline? 'Side-on, level with the halfway line' : 'End-on, behind the goal / boundary',
    amenities: upper? ['Covered stand'] : [],
    advisories,
    front: !upper,
    center: sideline && Math.abs(num-16) <= 6,
    pos: { x:50 + r * Math.sin(deg), y: 50-r*Math.cos(deg) },
  }
}

export const getSeatView=(type,seatId) => (type === 'sport' ? sportView(seatId) : gridView(type, seatId))

export const SEAT_FILTERS=[
  {id: 'best', label: 'Best View', test: (v) => v.clarity.score >= 4 && v.distance.score >= 4},
  {id: 'front', label: 'Front Row View', test: (v) => v.front && v.clarity.score >= 3},
  {id: 'center', label: 'Center Sightline', test: (v) => v.center},
  {id: 'covered', label: 'Covered Stand', test: (v) => v.amenities.includes('Covered stand'), sportOnly: true},
  {id: 'legroom', label: 'Extra legroom', test: (v) => v.amenities.includes('Extra legroom'), gridOnly: true},
]
export const filtersFor =(type) => SEAT_FILTERS.filter((f) => (type === 'sport' ? !f.gridOnly : !f.sportOnly))
export const matchesFilters=(type, seatId, activeIDs) =>{
  const view= getSeatView(type, seatId)
  return !!view && SEAT_FILTERS.every((f) => !activeIDs.includes(f.id) || f.test(view))
}

export const summarizeSeats=(type,seats) => {
  const groups = {}
  for(const seat of seats){
    const v = getSeatView(type,seat)
    if (!v) continue
    const g= (groups[v.zoneId] ||={section: v.label, seats: [], score: 6, distance: v.distance.label, angle: v.angle, notes:[]})
    g.seats.push(seat)
    if (v.clarity.score < g.score) Object.assign(g,{score: v.clarity.score, sightline: v.clarity.label})
    for (const a of v.advisories) if (!g.notes.includes(a)) g.notes.push(a)
  }
  return Object.values(groups)
}