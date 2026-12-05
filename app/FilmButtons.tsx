'use client'
import { useState } from 'react'
import { useProfile, PROFILES, type Choice, type Profile } from './ProfileContext'

const PROFILE_COLORS: Record<Profile, string> = {
  Guillaume: '#1e5bd8', Pascale: '#c2185b', Arthur: '#2e7d32', Louise: '#f57c00', Manon: '#7b1fa2',
}
const PROFILE_INITIALS: Record<Profile, string> = {
  Guillaume: 'G', Pascale: 'P', Arthur: 'A', Louise: 'L', Manon: 'M',
}

const WEIGHTS: Record<Choice, number> = { prefere: 3, pourquoi_pas: 1, vu: -2, no: -2 }

const ACTIONS: { choice: Choice; icon: string; label: string; color: 'g' | 'r' }[] = [
  { choice: 'prefere',      icon: '★', label: 'Préféré',   color: 'g' },
  { choice: 'pourquoi_pas', icon: '?', label: 'Oui…',      color: 'g' },
  { choice: 'vu',           icon: '✓', label: 'Vu',        color: 'r' },
  { choice: 'no',           icon: '✗', label: 'Non',       color: 'r' },
]

interface Props {
  allocineId: string
  weekDate: string
}

export default function FilmButtons({ allocineId, weekDate }: Props) {
  const { prefs, voteCounts, profileVotes, activeProfiles, setChoice } = useProfile()
  const [tip, setTip] = useState<{ choice: Choice; x: number; y: number } | null>(null)
  const myChoice = prefs[allocineId]
  const counts = voteCounts[allocineId] ?? {}
  const pv = profileVotes[allocineId] ?? {}

  const votersByChoice = Object.fromEntries(
    ACTIONS.map(({ choice }) => [choice, PROFILES.filter(p => pv[p] === choice)])
  ) as Record<Choice, typeof PROFILES[number][]>

  // Score only from active profiles
  const globalScore = Array.from(activeProfiles).reduce(
    (acc, p) => acc + (pv[p] ? WEIGHTS[pv[p]!] : 0), 0,
  )
  const scoreLabel = globalScore > 0 ? `+${globalScore}` : `${globalScore}`
  const scoreClass = globalScore > 0 ? 'pos' : globalScore < 0 ? 'neg' : 'zero'

  // Dynamic range: max absolute score across all films, filtered by active profiles
  const maxAbs = Math.max(1, ...Object.values(profileVotes).map(fv =>
    Math.abs(Array.from(activeProfiles).reduce((a, p) => a + (fv?.[p] ? WEIGHTS[fv[p]!] : 0), 0))
  ))
  const pct = globalScore === 0 ? 0 : Math.min(Math.abs(globalScore) / maxAbs, 1) * 50

  return (
    <div className="btns" data-neg={globalScore <= 0 ? 'true' : undefined}>
      <div className={`fam-score-num ${scoreClass}`}>{scoreLabel}</div>
      <div className="fam-bar-wrap">
        <div className="fam-bar-center" />
        {globalScore > 0 && <div className="fam-bar-fill fam-pos" style={{ width: `${pct}%` }} />}
        {globalScore < 0 && <div className="fam-bar-fill fam-neg" style={{ width: `${pct}%` }} />}
      </div>
      <div className="btn-grid">
        {ACTIONS.map(({ choice, icon, label, color }) => {
          const voters = votersByChoice[choice]
          return (
            <button
              key={choice}
              className={`vote-btn b${color}${myChoice === choice ? ' bon' : ''}`}
              onMouseEnter={voters.length > 0 ? e => {
                const r = e.currentTarget.getBoundingClientRect()
                setTip({ choice, x: r.left + r.width / 2, y: r.top })
              } : undefined}
              onMouseLeave={voters.length > 0 ? () => setTip(null) : undefined}
              onClick={() => setChoice(allocineId, weekDate, myChoice === choice ? null : choice)}
            >
              {icon} {label} <span className="vcount">{counts[choice] ?? 0}</span>
            </button>
          )
        })}
      </div>
      {tip && (
        <div
          className="vote-tooltip"
          style={{ left: tip.x, top: tip.y }}
        >
          {votersByChoice[tip.choice].map(p => (
            <span key={p} className="vt-pill" style={{ background: PROFILE_COLORS[p] }}>
              {PROFILE_INITIALS[p]}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
