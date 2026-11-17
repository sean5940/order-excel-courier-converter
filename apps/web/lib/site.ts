// 빌드 때 S6 가 넘기는 운영 주소. sitemap·robots·llms.txt·layout 이 이 함수 하나로 읽는다. 끝의 / 는 걷는다.
export function siteUrl(): string {
  const value = process.env.SDLC_SITE_URL || process.env.SITE_BASE_URL || 'http://localhost:3000'
  return value.replace(/\/+$/, '')
}
