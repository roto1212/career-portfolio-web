import { formatMonths, monthsSince } from '@/lib/career-format'
import type { Profile } from '@/lib/types/portfolio'

export function AboutSection({
  profile,
  now,
}: {
  profile: Profile
  now: Date
}) {
  if (profile.about.length === 0) return null
  const months = profile.teamMoveDate
    ? monthsSince(profile.teamMoveDate.slice(0, 7), now)
    : -1

  return (
    <section id="about" className="about">
      <h2 className="section-title">
        <span className="section-eyebrow">01</span>about
        <span className="ext">.md</span>
      </h2>
      {profile.teamMoveDate && (
        <p className="section-desc">
          IT RnD팀 이동 {profile.teamMoveDate}
          {months >= 0 && ` (${formatMonths(months)})`} · Python(FastAPI) +
          Vue.js/Svelte
        </p>
      )}
      <div className="about-body">
        {profile.about.map(b => (
          <div className="about-block" key={b.text}>
            <p>{b.text}</p>
            {b.evidence && (
              <p className="about-evidence">근거 · {b.evidence}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
