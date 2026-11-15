// 스텁 — 뒤 구현 task 가 채운다
export const dynamic = 'force-static'

// 본문이 비면 정적 내보내기가 파일을 만들지 않을 수 있어 제목 한 줄을 둔다.
export function GET(): Response {
  return new Response('# 송장 엑셀 변환기\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
