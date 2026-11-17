// 배포 전 검사 스텁. 실제 판정과 CLI(표준 출력·오류, 종료 코드)는 TASK-2 가 채운다.

/**
 * @typedef {{ code: 'site_url_empty' | 'site_url_invalid' | 'origin_mismatch' | 'localhost_url'; file?: string; message: string }} ReleaseProblem
 * @typedef {{ ok: true; origin: string } | { ok: false; problems: ReleaseProblem[] }} ReleaseCheckResult
 */

/**
 * @param {string} _outDir
 * @param {string | undefined} _siteUrl
 * @returns {ReleaseCheckResult}
 */
export function checkReleaseOutput(_outDir, _siteUrl) {
  return { ok: true, origin: '' }
}
