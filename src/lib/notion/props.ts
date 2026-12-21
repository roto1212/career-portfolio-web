import type { PageObjectResponse } from '@notionhq/client'

type Prop = PageObjectResponse['properties'][string]

function find<T extends Prop['type']>(
  page: PageObjectResponse,
  name: string,
  type: T
): Extract<Prop, { type: T }> | null {
  const prop = page.properties[name]
  return prop && prop.type === type
    ? (prop as Extract<Prop, { type: T }>)
    : null
}

export function title(page: PageObjectResponse, name: string): string {
  return (
    find(page, name, 'title')
      ?.title.map(t => t.plain_text)
      .join('') ?? ''
  )
}

export function text(page: PageObjectResponse, name: string): string {
  return (
    find(page, name, 'rich_text')
      ?.rich_text.map(t => t.plain_text)
      .join('') ?? ''
  )
}

/** 텍스트·이메일·URL 속성 중 값이 있는 것을 읽는다 (Notion에서 속성 타입이 바뀌어도 깨지지 않게) */
export function textOrLink(page: PageObjectResponse, name: string): string {
  return (
    text(page, name) ||
    find(page, name, 'email')?.email ||
    find(page, name, 'url')?.url ||
    ''
  )
}

export function select(page: PageObjectResponse, name: string): string {
  return find(page, name, 'select')?.select?.name ?? ''
}

export function multiSelect(page: PageObjectResponse, name: string): string[] {
  return find(page, name, 'multi_select')?.multi_select.map(o => o.name) ?? []
}

export function num(page: PageObjectResponse, name: string): number {
  return find(page, name, 'number')?.number ?? 0
}

/**
 * 정렬용 순서 값. 비어 있으면 맨 뒤로 보낸다.
 * Infinity는 캐시의 JSON 직렬화에서 null이 되고, 빈 값끼리 빼면 NaN이 되므로 쓰지 않는다.
 */
export function sortOrder(page: PageObjectResponse, name: string): number {
  return find(page, name, 'number')?.number ?? Number.MAX_SAFE_INTEGER
}

export function checkbox(page: PageObjectResponse, name: string): boolean {
  return find(page, name, 'checkbox')?.checkbox ?? false
}

export function relationIds(page: PageObjectResponse, name: string): string[] {
  return find(page, name, 'relation')?.relation.map(r => r.id) ?? []
}

/** date 속성의 start/end (YYYY-MM-DD). 없으면 null */
export function dateRange(
  page: PageObjectResponse,
  name: string
): { start: string | null; end: string | null } {
  const d = find(page, name, 'date')?.date
  return { start: d?.start ?? null, end: d?.end ?? null }
}

/** 'YYYY-MM-DD' → 'YYYY-MM' (월 단위로 저장된 값) */
export function toMonth(value: string | null): string | null {
  return value ? value.slice(0, 7) : null
}
