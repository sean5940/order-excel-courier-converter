import { useId, type JSX } from 'react'
import { COURIERS, COURIER_LABELS, MARKETS, MARKET_LABELS, pairLabel, type Courier, type Market } from '../../lib/catalog'
import type { SheetData } from '../../lib/excel/read'
import type { SavedPair } from '../../lib/mapping-store'
import { COMMON_COPY, uxKey, type ScreenCopy } from './copy'
import type { PairSelection } from './state'
import { UploadButton } from './UploadButton'

// 「새 짝 만들기」 선택지의 값. 짝 id 는 「마켓:택배사」 꼴이라 겹치지 않는다
const NEW_PAIR_VALUE = 'new'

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
  pairs: SavedPair[]
  selection: PairSelection
  showsPairSelect: boolean
  showsMarketCourier: boolean
  showsTemplateUpload: boolean
  market: Market
  courier: Courier
  data: SheetData | null
  // 암호가 걸려 아직 읽지 못한 원본 파일 이름
  lockedFileName: string | null
  templateName: string | null
  busy: boolean
  onPair: (selection: PairSelection) => void
  onMarket: (market: Market) => void
  onCourier: (courier: Courier) => void
  onData: (file: File) => void
  onTemplate: (file: File) => void
}): JSX.Element {
  const { copy, data, templateName, busy } = props
  const dataName = data?.fileName ?? props.lockedFileName
  const id = useId()
  return (
    <section aria-labelledby={`${id}-title`} className="flex flex-col gap-4 rounded-panel border border-hairline bg-surface p-4">
      <h2 id={`${id}-title`} className="text-section font-bold">
        {COMMON_COPY.filePanelTitle}
      </h2>
      {props.showsPairSelect && (
        <div className="flex min-w-0 flex-col gap-2">
          <label htmlFor={`${id}-pair`} className={LABEL}>
            {COMMON_COPY.pairSelectLabel}
          </label>
          <select
            id={`${id}-pair`}
            data-ux-key={uxKey(copy, 'pair_select')}
            className={SELECT}
            value={props.selection.kind === 'pair' ? props.selection.id : NEW_PAIR_VALUE}
            disabled={busy}
            onChange={(event) => {
              const value = event.currentTarget.value
              props.onPair(value === NEW_PAIR_VALUE ? { kind: 'new' } : { kind: 'pair', id: value })
            }}
          >
            {props.pairs.map((pair) => (
              <option key={pair.id} value={pair.id}>
                {pairLabel(pair.market, pair.courier)}
              </option>
            ))}
            <option value={NEW_PAIR_VALUE}>{COMMON_COPY.newPair}</option>
          </select>
        </div>
      )}
      {props.showsMarketCourier && (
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
      )}
      <FileSlot fileName={dataName} detail={data ? COMMON_COPY.rowCount(data.rows.length) : null}>
        <UploadButton
          uxKey={uxKey(copy, copy.dataUploadKey)}
          label={dataName !== null ? copy.dataUpload.filled : copy.dataUpload.empty}
          variant={dataName !== null ? 'secondary' : 'primary'}
          disabled={busy}
          onFile={props.onData}
        />
      </FileSlot>
      {props.showsTemplateUpload && (
        <FileSlot fileName={templateName} detail={null}>
          <UploadButton
            uxKey={uxKey(copy, 'template_upload')}
            label={templateName ? copy.templateUpload.filled : copy.templateUpload.empty}
            variant="secondary"
            disabled={busy}
            onFile={props.onTemplate}
          />
        </FileSlot>
      )}
      {props.showsTemplateUpload && dataName === null && templateName === null && (
        <p className="text-label text-ink-muted">{copy.emptyGuide}</p>
      )}
      {copy.lockedGuide !== null && dataName === null && <p className="text-label text-ink-muted">{copy.lockedGuide}</p>}
    </section>
  )
}
