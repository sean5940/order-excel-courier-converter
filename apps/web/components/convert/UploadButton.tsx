import type { JSX } from 'react'

const ACCEPT =
  '.xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel'

const VARIANT = {
  primary: 'bg-primary text-on-primary',
  secondary: 'border border-control-border bg-surface text-primary',
} as const

// 숨긴 파일 입력란을 버튼 모양의 label 안에 둔다(구현 문서 A2)
export function UploadButton(props: {
  uxKey?: string
  label: string
  variant: keyof typeof VARIANT
  disabled: boolean
  onFile: (file: File) => void
}): JSX.Element {
  return (
    <label
      data-ux-key={props.uxKey}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-button px-4 text-center text-(length:--text-input) font-bold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 ${VARIANT[props.variant]}`}
    >
      {props.label}
      <input
        type="file"
        accept={ACCEPT}
        className="sr-only"
        disabled={props.disabled}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          // 같은 파일을 다시 골라도 change 가 나게 비운다
          event.currentTarget.value = ''
          if (file) props.onFile(file)
        }}
      />
    </label>
  )
}
