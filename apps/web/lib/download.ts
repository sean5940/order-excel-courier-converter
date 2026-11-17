const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const REVOKE_DELAY_MS = 30_000

export function downloadBytes(bytes: Uint8Array, fileName: string): void {               // Blob URL + <a download>
  if (typeof window === 'undefined') return
  const url = URL.createObjectURL(new Blob([bytes as BlobPart],{ type: XLSX_MIME }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  // 바로 해제하면 일부 브라우저가 내려받기를 놓친다
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
}
