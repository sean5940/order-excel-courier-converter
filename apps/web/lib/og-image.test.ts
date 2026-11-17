import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { OG_IMAGE } from './og'

const PNG_PATH = fileURLToPath(new URL('../public/og-image.png', import.meta.url))
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

function readHeader() {
  const bytes = readFileSync(PNG_PATH)
  return {
    signature: bytes.subarray(0, 8),
    chunkType: bytes.subarray(12, 16).toString('ascii'),
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  }
}

describe('공유 이미지 파일', () => {
  it('커밋한 공유 이미지는 PNG 이고 1200x630 이다', () => {
    const header = readHeader()
    expect(header.signature.equals(PNG_SIGNATURE)).toBe(true)
    expect(header.chunkType).toBe('IHDR')
    expect(header.width).toBe(1200)
    expect(header.height).toBe(630)
  })

  it('공유 이미지 크기가 OG_IMAGE 상수와 같다', () => {
    const header = readHeader()
    expect({ width: header.width, height: header.height }).toEqual({ width: OG_IMAGE.width, height: OG_IMAGE.height })
  })
})
