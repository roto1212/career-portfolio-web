# Notion CMS 스키마

Notion 개인 워크스페이스 "Career" → 페이지 "Career Portfolio" 아래 5개 DB. `Public` 체크박스가 켜진 행만 사이트에 노출된다 (쿼리 단계에서 강제, `src/lib/notion/queries.ts`).

| DB           | 환경변수                  | 주요 속성                                                                                  |
| ------------ | ------------------------- | ------------------------------------------------------------------------------------------ |
| Profile      | NOTION_PROFILE_DS_ID      | Name, RoleFrom, RoleTo, Email, SiteUrl, CareerStart, CurrentStart, Education, TeamMoveDate |
| Orgs         | NOTION_ORGS_DS_ID         | Name, Ver, Role, Start, End, Ongoing, LogTitle, Summary                                    |
| Projects     | NOTION_PROJECTS_DS_ID     | Name, Ver, Slug, Period, Status, Size, Stack, Summary, CardDesc, Note, Pinned, Order       |
| Achievements | NOTION_ACHIEVEMENTS_DS_ID | Name, Metric, Value, Unit, Featured                                                        |
| Skills       | NOTION_SKILLS_DS_ID       | Name, Category, Level, Status, Note, Order                                                 |

- 변경 이력 = Orgs(major) + `Ver`가 있는 Projects (Size large=minor / small=patch). `Ver`는 숫자로 파싱해 정렬한다.
- 핀 카드 = `Pinned`인 Projects, 본문의 `## S/T/A/R — …` H2 블록이 STAR 패널이 된다.
- `Kind`(work/side): 빈 값은 work. side는 회사 업무 외 프로젝트로, 변경 이력(`Ver`)에서 제외되고 `Pinned`인 행이 "side" 섹션 카드가 된다. `Origin`은 카드에 한 줄로 노출되는 시작 계기.
- Profile 페이지 본문 = about 섹션. 한 줄이 한 문단이고, `근거:`로 시작하는 줄은 바로 앞 문단의 근거 표기가 된다. `TeamMoveDate`는 about 섹션의 이동 시점·경과 기간 표시에 쓴다. 본문의 `## 자격증` 아래 `이름 · YYYY-MM-DD` 목록은 맨 아래 certs 섹션이 된다.
- Skills 본문의 "라벨 URL" 줄은 수료증 링크가 된다.
- `Order`는 오름차순 정렬이고, 비어 있으면 맨 뒤로 간다. Skills의 카테고리 순서는 각 카테고리의 가장 작은 `Order`로 정해진다 (카테고리별 100단위: backend 1xx, database 2xx, frontend 3xx, payments / external api 4xx, infra / tooling 5xx, ax / ai features 6xx).
- 갱신: 기본 1시간 ISR, 즉시 반영은 `POST /api/revalidate` (`Authorization: Bearer $REVALIDATE_SECRET`).

## 연결 방법

1. https://www.notion.so/profile/integrations 에서 Internal Integration 생성 (읽기 권한만).
2. "Career Portfolio" 페이지 → ⋯ → 연결 → 해당 Integration 추가.
3. `.env.local`에 `NOTION_TOKEN` 등 설정 (`.env.example` 참고). 토큰은 서버 전용이며 커밋 금지.
