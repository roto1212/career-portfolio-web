import type { AboutBlock, Certificate, StarBlock } from '@/lib/types/portfolio'

/** 인라인 마크다운을 평문으로 (React 이스케이프에 맡기므로 HTML은 만들지 않는다) */
function toPlain(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[-*]\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * 본문의 `## S — …` / `## T — …` / `## A — …` / `## R — …` 블록만 추출한다.
 * 헤딩 형식(대문자 한 글자 + 공백 + 대시)이 정확히 맞을 때만 STAR로 인정하므로,
 * 그 외 헤딩(예: `## 상세 (비공개 메모)`) 아래 내용은 사이트에 노출되지 않는다.
 */
export function parseStar(markdown: string): StarBlock {
  const star: StarBlock = { s: '', t: '', a: '', r: '' }
  const parts = markdown.split(/^##\s+/m).slice(1)
  for (const part of parts) {
    const match = part.match(/^([STAR])\s+[—–-]/)
    if (!match) continue
    const key = match[1].toLowerCase() as keyof StarBlock
    const body = part.slice(part.indexOf('\n') + 1)
    star[key] = toPlain(body)
  }
  return star
}

/**
 * 스킬 본문의 수료증 줄 → 링크. `[강의명](URL)`, `라벨 [수료증](URL)`, `라벨 URL` 형식을 읽는다.
 * https 외 스킴은 버린다
 */
export function parseCourses(
  markdown: string
): { label: string; url: string }[] {
  const courses: { label: string; url: string }[] = []
  for (const raw of markdown.split('\n')) {
    // 불릿(`- `)은 떼고, 줄 전체가 `[강의명](URL)` 한 개면 대괄호 안이 라벨이다
    const line = raw.trim().replace(/^[-*]\s+/, '')
    if (!line || line === '---' || line.startsWith('#')) continue
    const wholeLink = line.match(/^\[((?:\\.|[^\]\\])+)\]\(([^)]+)\)$/)
    const mdLink = wholeLink ?? line.match(/^(.*?)\[[^\]]*\]\(([^)]+)\)\s*$/)
    const label = wholeLink
      ? wholeLink[1].replace(/\\(.)/g, '$1')
      : mdLink
        ? mdLink[1].trim()
        : line.replace(/\s+\S+$/, '')
    const rawUrl = mdLink ? mdLink[2] : (line.split(/\s+/).pop() ?? '')
    const url = /^https?:\/\//.test(rawUrl) ? rawUrl : `https://${rawUrl}`
    try {
      const parsed = new URL(url)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        const text = toPlain(label)
        if (text) courses.push({ label: text, url: parsed.toString() })
      }
    } catch {
      // 잘못된 URL은 건너뜀
    }
  }
  return courses
}

/** Profile 본문에서 자격증 목록 제목 줄 */
const CERTS_HEADING = /^##\s*자격증\s*$/m

/**
 * Profile 페이지 본문 → about 문단 + 자격증.
 * `## 자격증` 아래는 `이름 · YYYY-MM-DD` 목록, 그 위는 about 문단이다.
 */
export function parseProfileBody(markdown: string): {
  about: AboutBlock[]
  certs: Certificate[]
} {
  const match = CERTS_HEADING.exec(markdown)
  const aboutPart = match ? markdown.slice(0, match.index) : markdown
  const certPart = match ? markdown.slice(match.index + match[0].length) : ''
  return { about: parseAbout(aboutPart), certs: parseCerts(certPart) }
}

function parseCerts(markdown: string): Certificate[] {
  const certs: Certificate[] = []
  for (const raw of markdown.split('\n')) {
    const line = toPlain(raw)
    // `이름 · 발급기관 · YYYY-MM-DD` (구분점·발급기관은 생략돼도 날짜만 있으면 읽는다)
    const m = line.match(/^(.+?)[\s·|]*(\d{4}-\d{2}-\d{2})$/)
    if (!m) continue
    const [name = '', issuer = ''] = m[1].split(/\s*[·|]\s*/).filter(Boolean)
    if (name) certs.push({ name, issuer, date: m[2] })
  }
  return certs
}

/**
 * Profile 페이지 본문 → about 문단. 한 줄(Notion 블록 하나)이 한 문단이고,
 * `근거:`로 시작하는 문단은 바로 앞 문단의 evidence가 된다.
 */
export function parseAbout(markdown: string): AboutBlock[] {
  const blocks: AboutBlock[] = []
  for (const raw of markdown.split('\n')) {
    const para = toPlain(raw)
    if (!para || para.startsWith('<empty-block')) continue
    const evidence = para.match(/^근거:\s*([\s\S]+)$/)
    const last = blocks[blocks.length - 1]
    if (evidence && last) last.evidence = evidence[1].trim()
    else if (!evidence) blocks.push({ text: para, evidence: '' })
  }
  return blocks
}
