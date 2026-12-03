import React from "react";
import {AlertTriangleIcon, EyeIcon} from 'lucide-react'
import {filtersFor} from '../lib/seatView'

const tone = (score) => (score >= 4 ? 'text-emerald-400' : score ===3 ? 'text-amber-300' : 'text-rose-400')

const Badge=({title,rating}) =>(
  <div className='rounded-lg bg-white/5 px-3 py-2'>
    <p className='text-[10px] uppercase tracking-wider text-gray-400'>{title}</p>
    <p className={`text-sm font-semibold ${tone(rating.score)}`}>{rating.label}</p>
    <p className='text-[10px] text-gray-400'>{rating.score}/5</p>
  </div>
)

export const SeatFilterChips =({type,active,onChange}) =>(
  <div className="flex flex-warp justify-center gap-2 mb-6">
    {filtersFor(type).map((f) =>{
      const on= active.includes(f.id)
      return(
        <button key= {f.id} type='button' aria-pressed={on}
        onClick={() => onChange(on? active.filter((id) => id!== f.id) : [...active, f.id])}
        className={`px-3 py-1 rounded-full text-xs border transition cursor-pointer ${on ? 'border-emerald-400 bg-emerald-400/15 text-emerald-200' : 'border-white/15 text-gray-300 hover: border-primary'}`} >
          {f.label}
        </button>
      )
    })}
  </div>
)
export const SeatViewCard = ({seatId,view}) =>{
  if(!view){
    return(
      <div className="border border-dashed p-4 text-center text-xs text-gray-400 rounded-x1">
        Hover over or tap a seat to preview its view.
      </div>
    )
  }
  const isPitch=view.focal === 'pitch'
  return(
    <div className='border border-primary/30 rounded-x1 p-4 space-y-3'>
      <div>
        <p className="text-xs text-primary">SEAT VIEW PREVIEW</p>
        <p className="font-semibold">{view.label}.Seat{seatId}</p>
      </div>
      <svg viewBox='0 0 100 100' className="w-full h-36 rounded-lg bg-black/40">
        {isPitch
        ? <ellipse cx='50' cy='50' rx='20' ry='14' fill='#4caf5055' stroke='#4caf50'/>
          :<rect x='25' y='10' width='50' height='3' rx='1.5' fill='#F84565'/> }
        <line x1={view.pos.x} y1={view.pos.y} x2='50' y2={isPitch ? 50 : 12} stroke='#F84565' strokeDasharray='3 2'/>
        <circle cx={view.pos.x} cy={view.pos.y} r='3.5' fill='#F84565' stroke= '#fff'/>
        <text x='50' y={isPitch ? 52 : 7 } textAnchor='middle' fontSize='5' fill='#aaa'>{view.focal.toUpperCase()}</text> 
        </svg>

    <div className="gird grid-cols-2 gap-2">
      <Badge title='Sightline Clarity' rating={view.clarity}/>
      <Badge title='Distance Rating' rating={view.distance}/>
    </div>
    <p className='text-xs text-gray-300'>Angle: {view.angle}</p>
    {view.amenities.length > 0 && (
      <div className='flex flex-wrap gap-1'>
        {view.amenities.map((a) => <span key={a} className='text-[11px] px-2 py-0.5 rounded-full bg-sky-400/10 text-sky-200'>{a}</span>)}
      </div>
    )}
    {view.advisories.map((a)=>(
      <p key={a} className="flex gap-1.5 text-[11px] text-amber-200"> <AlertTriangleIcon className="w-3.5 h-3.5 shrink-0" />{a}</p>
    ))}
    </div>
  )
}
export const SectionNotes = ({notes}) => !notes?.length ? null :(
  <div className="space-y-2 text-left">
    {notes.map((n) =>(
      <div key={n.section} className='rounded-lg border border-white/10 bg-white/5 p-2 text-xs'>
        <p className='font-semibold'>{n.section} <span className='font-normal text-gray-400'>. {n.seats.join(',')}</span></p>
        <p className='text-gray-300'>{n.sightline} sightline . {n.distance} . {n.angle}</p>
        {n.notes.map((t) => <p key={t} className='text-amber-200'> {t}</p>)}
      </div>
    ))}
  </div>
)