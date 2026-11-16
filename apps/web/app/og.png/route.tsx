import { ImageResponse } from 'next/og'
import { OG_COLORS } from '../../lib/og-colors'

export const dynamic = 'force-static'

const { canvas: CANVAS, surface: SURFACE, primary: PRIMARY, hairline: HAIRLINE, tape: TAPE } = OG_COLORS

// 기본 글꼴에 한글이 없어 글자는 넣지 않는다. 송장 칸 넷과 노란 테이프 띠만 그린다.
export function GET(): ImageResponse {
  const rows = [0, 1, 2, 3]
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: CANVAS,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 760,
            height: 420,
            display: 'flex',
            flexDirection: 'column',
            padding: 48,
            gap: 24,
            background: SURFACE,
            border: `4px solid ${HAIRLINE}`,
            borderRadius: 16,
          }}
        >
          {rows.map((row) => (
            <div
              key={row}
              style={{
                display: 'flex',
                height: 56,
                borderBottom: `4px solid ${PRIMARY}`,
                width: row === 3 ? '60%' : '100%',
              }}
            />
          ))}
          <div
            style={{
              position: 'absolute',
              top: -28,
              left: 280,
              width: 200,
              height: 56,
              display: 'flex',
              background: TAPE,
              transform: 'rotate(-4deg)',
            }}
          />
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
