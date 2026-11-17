// Open Graph 이미지(app/og.png/route.tsx) 전용 색. 이미지는 CSS 변수를 못 읽어서
// globals.css 밝은 테마 값을 그대로 옮겨 둔다. globals.css 값을 바꾸면 여기도 함께 바꾼다.
export const OG_COLORS = {
  canvas: '#F4F6FA',
  surface: '#FFFFFF',
  primary: '#2347A8',
  hairline: '#C9D0DC',
  tape: '#FFD84D',
} as const
