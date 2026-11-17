import { useId, type JSX } from 'react'
import { COURIERS, COURIER_LABELS, MARKETS, MARKET_LABELS, type Courier, type Market } from '../../lib/catalog'
import type { SheetData } from '../../lib/excel/read'
import { COMMON_COPY, uxKey, type ScreenCopy } from './copy'
import { UploadButton } from './UploadButton'

const SELECT =
  'min-h-11 w-full min-w-0 rounded-input border border-control-border bg-surface px-3 text-(length:--text-input) text-ink disabled:cursor-not-allowed disabled:opacity-60'
const LABEL = 'text-label font-semibold text-ink-muted'

function FileSlot(props: { fileName: string | null; detail: string | null; children: JSX.Element }): JSX.Element {
  if (props.fileName === null) return <div className="flex flex-col">{props.children}</div>
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-body">{props.fileName}</p>
        {props.detail !== null && <p className="font-mono text-label tabular-nums text-ink-muted">{props.detail}</p>}
      </div>
      {props.children}
    </div>
  )
}

export function FilePanel(props: {
  copy: ScreenCopy
  market: Market
  courier: Courier
  data: SheetData | null
  templateName: string | null
  busy: boolean
  onMarket: (market: Market) => void
  onCourier: (courier: Courier) => void
  onData: (file: File) => void
  onTemplate: (file: File) => void
}): JSX.Element {
  const { copy, data, templateName, busy } = props
  const id = useId()
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4 rounded-panel border border-hairline bg-surface p-4">
      <h2 id={`${id}-title`} className="text-section font-bold">
        {COMMON_COPY.filePanelTitle}
      </h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`${id}-market`} className={LABEL}>
            {COMMON_COPY.marketLabel}
          </label>
          <select
            id={`${id}-market`}
            data-ux-key={uxKey(copy, 'market_select')}
            className={SELECT}
            value={props.market}
            disabled={busy}
            onChange={(event) => props.onMarket(event.currentTarget.value as Market)}
          >
            {MARKETS.map((market) => (
              <option key={market} value={market}>
                {MARKET_LABELS[market]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`${id}-courier`} className={LABEL}>
            {COMMON_COPY.courierLabel}
          </label>
          <select
            id={`${id}-courier`}
            data-ux-key={uxKey(copy, 'courier_select')}
            className={SELECT}
            value={props.courier}
            disabled={busy}
            onChange={(event) => props.onCourier(event.currentTarget.value as Courier)}
          >
            {COURIERS.map((courier) => (
              <option key={courier} value={courier}>
                {COURIER_LABELS[courier]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <FileSlot fileName={data?.fileName ?? null} detail={data ? COMMON_COPY.rowCount(data.rows.length) : null}>
        <UploadButton
          uxKey={uxKey(copy, copy.dataUploadKey)}
          label={data ? copy.dataUpload.filled : copy.dataUpload.empty}
          variant={data ? 'secondary' : 'primary'}
          disabled={busy}
          onFile={props.onData}
        />
      </FileSlot>
      <FileSlot fileName={templateName} detail={null}>
        <UploadButton
          uxKey={uxKey(copy, 'template_upload')}
          label={templateName ? copy.templateUpload.filled : copy.templateUpload.empty}
          variant="secondary"
          disabled={busy}
          onFile={props.onTemplate}
        />
      </FileSlot>
      {data === null && templateName === null && <p className="text-label text-ink-muted">{copy.emptyGuide}</p>}
    </section>
  )
}
