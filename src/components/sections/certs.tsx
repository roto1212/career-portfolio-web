import type { Certificate } from '@/lib/types/portfolio'

export function CertsSection({ certs }: { certs: Certificate[] }) {
  if (certs.length === 0) return null
  return (
    <section id="certs" className="certs">
      <h2 className="section-title">
        <span className="section-eyebrow">06</span>certs
        <span className="ext">.txt</span>
      </h2>
      <ul className="cert-list">
        {certs.map(c => (
          <li key={c.name}>
            <span className="cert-name">
              {c.name}
              {c.issuer && <span className="cert-issuer">{c.issuer}</span>}
            </span>
            <time className="cert-date" dateTime={c.date}>
              {c.date}
            </time>
          </li>
        ))}
      </ul>
    </section>
  )
}
