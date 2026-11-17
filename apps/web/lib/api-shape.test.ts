import { describe, expectTypeOf, it } from 'vitest'
import type { JSX } from 'react'
import type { MetadataRoute } from 'next'
import type * as Catalog from './catalog'
import type * as Read from './excel/read'
import type * as Decrypt from './excel/decrypt'
import type * as Convert from './excel/convert'
import type * as Download from './download'
import type * as MappingStore from './mapping-store'
import type * as Analytics from './analytics'
import type * as Consent from './consent'
import type * as Preregister from './preregister'
import type * as Pricing from './pricing'
import type * as ConvertScreenModule from '../components/ConvertScreen'
import type * as LockedFeaturesModule from '../components/LockedFeatures'
import type * as PricingScreenModule from '../components/PricingScreen'
import type * as PasswordPanelModule from '../components/PasswordPanel'
import type * as MappingsScreenModule from '../components/MappingsScreen'
import type * as MappingsRoute from '../app/mappings/page'
import type * as ConsentBannerModule from '../components/ConsentBanner'
import type * as SitemapRoute from '../app/sitemap'
import type * as RobotsRoute from '../app/robots'
import type * as LlmsRoute from '../app/llms.txt/route'

// 기대 타입은 구현에서 끌어오지 않고 context/TASK-0a.md 4절(ADR-0001 6절)과 2절(ADR-0002 6절) 사본을 손으로 옮겼다.
// 구현 시그니처가 사본과 달라지면 tsc --noEmit 이 이 파일에서 오류를 낸다.
type Market = 'smartstore' | 'coupang' | '11st' | 'gmarket' | 'auction' | 'other'
type Courier = 'cj' | 'epost' | 'hanjin' | 'logen' | 'lotte' | 'other'
type Direction = 'to_courier' | 'to_market'
type Feature = 'multi_market' | 'bundle'
type SheetData = { fileName: string; headers: string[]; rows: string[][] }
type ReadError = { kind: 'not_excel' } | { kind: 'encrypted' } | { kind: 'encrypted_unsupported' } | { kind: 'no_rows' }
// ReadResult·TemplateResult 는 encrypted_unsupported 를 뺀다. TASK-1 이 read.ts 의 좁힘을 걷을 때 같이 사본으로 되돌린다.
type ReadResult = { ok: true; sheet: SheetData } | { ok: false; error: Exclude<ReadError, { kind: 'encrypted_unsupported' }> }
type TemplateResult = {
  ok: true
  headers: string[]
} | { ok: false; error: Exclude<ReadError, { kind: 'no_rows' } | { kind: 'encrypted_unsupported' }> }
type EncryptionKind = 'agile' | 'unsupported'
type UnlockResult = { ok: true; data: ArrayBuffer } | { ok: false; reason: 'wrong_password' | 'unsupported' }
type MappingPair = { target: string; source: string | null }
type ColumnMapping = { sourceHeaders: string[]; targetHeaders: string[]; pairs: MappingPair[] }
type SavedMapping = {
  version: 1
  direction: Direction
  market: Market
  courier: Courier
  mapping: ColumnMapping
  savedAt: string
}
type SavedMatch =
  | { kind: 'none' }
  | { kind: 'applied'; mapping: ColumnMapping }
  | { kind: 'missing'; columns: string[] }
type StoredMapping = { mapping: ColumnMapping; savedAt: string }
type SavedPair = {
  id: string
  market: Market
  courier: Courier
  lastUsedAt: string
  mappings: Partial<Record<Direction, StoredMapping>>
}
type MappingStoreV2 = { version: 2; pairs: SavedPair[] }
type StoreFailure = { ok: false; reason: 'storage_unavailable' }
type StoredMatch =
  | { kind: 'none' }
  | { kind: 'applied'; mapping: ColumnMapping }
  | { kind: 'missing'; columns: string[] }
type MappingSource = 'saved' | 'new'
type AnalyticsEvent =
  | { name: 'upload_view'; params: { direction: Direction } }
  | { name: 'convert_complete'; params: { direction: Direction; market: Market; courier: Courier; row_count: number; mapping_source: MappingSource } }
  | { name: 'repeat_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'locked_feature_impression'; params: { feature: Feature } }
  | { name: 'price_view'; params: { feature: Feature } }
  | { name: 'preregister_submit'; params: { feature: Feature } }
  | { name: 'file_locked'; params: { direction: Direction; market: Market } }
  | { name: 'file_unlocked'; params: { direction: Direction; market: Market } }
  | { name: 'locked_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'pair_add'; params: { market: Market; courier: Courier } }
  | { name: 'multi_market_preregister'; params: { feature: 'multi_market' } }
type ConsentState = 'unknown' | 'granted' | 'denied'
type PreregisterResult = { ok: true } | { ok: false; reason: 'invalid_email' | 'network' }

describe('공개 API 시그니처', () => {
  it('lib·components·SEO 라우트의 export 이름과 타입이 ADR-0001 6절 사본과 같다', () => {
    // catalog
    expectTypeOf<typeof Catalog.MARKETS>().toEqualTypeOf<readonly ['smartstore', 'coupang', '11st', 'gmarket', 'auction', 'other']>()
    expectTypeOf<Catalog.Market>().toEqualTypeOf<Market>()
    expectTypeOf<typeof Catalog.MARKET_LABELS>().toEqualTypeOf<Record<Market, string>>()
    expectTypeOf<typeof Catalog.COURIERS>().toEqualTypeOf<readonly ['cj', 'epost', 'hanjin', 'logen', 'lotte', 'other']>()
    expectTypeOf<Catalog.Courier>().toEqualTypeOf<Courier>()
    expectTypeOf<typeof Catalog.COURIER_LABELS>().toEqualTypeOf<Record<Courier, string>>()
    expectTypeOf<Catalog.Direction>().toEqualTypeOf<Direction>()
    expectTypeOf<Catalog.Feature>().toEqualTypeOf<Feature>()
    expectTypeOf<typeof Catalog.pairLabel>().toEqualTypeOf<(market: Market, courier: Courier) => string>()

    // excel/decrypt
    expectTypeOf<Decrypt.EncryptionKind>().toEqualTypeOf<EncryptionKind>()
    expectTypeOf<typeof Decrypt.encryptionKind>().toEqualTypeOf<(data: ArrayBuffer) => EncryptionKind | null>()
    expectTypeOf<Decrypt.UnlockResult>().toEqualTypeOf<UnlockResult>()
    expectTypeOf<typeof Decrypt.unlockWorkbook>().toEqualTypeOf<
      (data: ArrayBuffer, password: string, opts?: { subtle?: SubtleCrypto }) => Promise<UnlockResult>
    >()

    // excel/read
    expectTypeOf<Read.SheetData>().toEqualTypeOf<SheetData>()
    expectTypeOf<Read.ReadError>().toEqualTypeOf<ReadError>()
    expectTypeOf<Read.ReadResult>().toEqualTypeOf<ReadResult>()
    expectTypeOf<typeof Read.isEncryptedWorkbook>().toEqualTypeOf<(data: ArrayBuffer) => boolean>()
    expectTypeOf<typeof Read.parseDataFile>().toEqualTypeOf<(data: ArrayBuffer, fileName: string) => ReadResult>()
    expectTypeOf<typeof Read.parseTemplateFile>().toEqualTypeOf<(data: ArrayBuffer, fileName: string) => TemplateResult>()
    expectTypeOf<typeof Read.readFile>().toBeFunction()

    // excel/convert
    expectTypeOf<Convert.MappingPair>().toEqualTypeOf<MappingPair>()
    expectTypeOf<Convert.ColumnMapping>().toEqualTypeOf<ColumnMapping>()
    expectTypeOf<typeof Convert.suggestMapping>().toEqualTypeOf<(sourceHeaders: string[], targetHeaders: string[]) => ColumnMapping>()
    expectTypeOf<typeof Convert.findMissingColumns>().toEqualTypeOf<(mapping: ColumnMapping, sourceHeaders: string[]) => string[]>()
    expectTypeOf<typeof Convert.convertRows>().toEqualTypeOf<(sheet: SheetData, mapping: ColumnMapping) => string[][]>()
    expectTypeOf<typeof Convert.convertInChunks>().toEqualTypeOf<
      (sheet: SheetData, mapping: ColumnMapping, onProgress: (done: number, total: number) => void, chunkSize?: number) => Promise<string[][]>
    >()
    expectTypeOf<typeof Convert.writeWorkbook>().toEqualTypeOf<(aoa: string[][]) => Uint8Array>()
    expectTypeOf<typeof Convert.resultFileName>().toEqualTypeOf<(direction: Direction, now: Date) => string>()

    // download
    expectTypeOf<typeof Download.downloadBytes>().toEqualTypeOf<(bytes: Uint8Array, fileName: string) => void>()

    // mapping-store
    expectTypeOf<MappingStore.SavedMapping>().toEqualTypeOf<SavedMapping>()
    expectTypeOf<typeof MappingStore.mappingStorageKey>().toEqualTypeOf<(direction: Direction) => string>()
    expectTypeOf<typeof MappingStore.loadMapping>().toEqualTypeOf<(direction: Direction, storage?: Storage) => SavedMapping | null>()
    expectTypeOf<typeof MappingStore.saveMapping>().toEqualTypeOf<(entry: SavedMapping, storage?: Storage) => void>()
    expectTypeOf<MappingStore.SavedMatch>().toEqualTypeOf<SavedMatch>()
    expectTypeOf<typeof MappingStore.matchSaved>().toEqualTypeOf<
      (saved: SavedMapping | null, market: Market, courier: Courier, sourceHeaders: string[]) => SavedMatch
    >()
    expectTypeOf<typeof MappingStore.FIRST_CONVERT_KEY>().toEqualTypeOf<'oecc.first_convert.v1'>()
    expectTypeOf<typeof MappingStore.recordConvert>().toEqualTypeOf<(now: Date, storage?: Storage) => { isRepeatWithin7Days: boolean }>()
    expectTypeOf<typeof MappingStore.MAPPING_STORE_KEY>().toEqualTypeOf<'oecc.mappings.v2'>()
    expectTypeOf<MappingStore.StoredMapping>().toEqualTypeOf<StoredMapping>()
    expectTypeOf<MappingStore.SavedPair>().toEqualTypeOf<SavedPair>()
    expectTypeOf<MappingStore.MappingStoreV2>().toEqualTypeOf<MappingStoreV2>()
    expectTypeOf<MappingStore.StoreFailure>().toEqualTypeOf<StoreFailure>()
    expectTypeOf<typeof MappingStore.pairId>().toEqualTypeOf<(market: Market, courier: Courier) => string>()
    expectTypeOf<typeof MappingStore.loadStore>().toEqualTypeOf<
      (storage?: Storage) => { ok: true; store: MappingStoreV2 } | StoreFailure
    >()
    expectTypeOf<typeof MappingStore.listPairs>().toEqualTypeOf<(store: MappingStoreV2) => SavedPair[]>()
    expectTypeOf<typeof MappingStore.getStoredMapping>().toEqualTypeOf<
      (store: MappingStoreV2, id: string, direction: Direction) => StoredMapping | null
    >()
    expectTypeOf<typeof MappingStore.savePairMapping>().toEqualTypeOf<
      (market: Market, courier: Courier, direction: Direction, mapping: ColumnMapping, now: Date, storage?: Storage)
        => { ok: true; store: MappingStoreV2; pairAdded: boolean } | StoreFailure
    >()
    expectTypeOf<typeof MappingStore.updatePairMapping>().toEqualTypeOf<
      (id: string, direction: Direction, pairs: MappingPair[], storage?: Storage)
        => { ok: true; store: MappingStoreV2 } | StoreFailure | { ok: false; reason: 'not_found' }
    >()
    expectTypeOf<typeof MappingStore.deletePairMapping>().toEqualTypeOf<
      (id: string, direction: Direction, storage?: Storage) => { ok: true; store: MappingStoreV2 } | StoreFailure
    >()
    expectTypeOf<MappingStore.StoredMatch>().toEqualTypeOf<StoredMatch>()
    expectTypeOf<typeof MappingStore.matchStored>().toEqualTypeOf<
      (stored: StoredMapping | null, sourceHeaders: string[]) => StoredMatch
    >()
    expectTypeOf<typeof MappingStore.LOCKED_DAY_KEY>().toEqualTypeOf<'oecc.locked_day.v1'>()
    expectTypeOf<typeof MappingStore.recordLocked>().toEqualTypeOf<(now: Date, storage?: Storage) => void>()
    expectTypeOf<typeof MappingStore.isLockedDay>().toEqualTypeOf<(now: Date, storage?: Storage) => boolean>()

    // analytics
    expectTypeOf<typeof Analytics.ALLOWED_PARAM_KEYS>().toEqualTypeOf<
      readonly ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature']
    >()
    expectTypeOf<Analytics.MappingSource>().toEqualTypeOf<MappingSource>()
    expectTypeOf<Analytics.AnalyticsEvent>().toEqualTypeOf<AnalyticsEvent>()
    expectTypeOf<typeof Analytics.sanitizeParams>().toEqualTypeOf<(params: Record<string, unknown>) => Record<string, string | number>>()
    expectTypeOf<typeof Analytics.track>().toEqualTypeOf<(event: AnalyticsEvent) => void>()

    // consent
    expectTypeOf<Consent.ConsentState>().toEqualTypeOf<ConsentState>()
    expectTypeOf<typeof Consent.CONSENT_STORAGE_KEY>().toEqualTypeOf<'oecc.consent.v1'>()
    expectTypeOf<typeof Consent.getConsent>().toEqualTypeOf<(storage?: Storage) => ConsentState>()
    expectTypeOf<typeof Consent.setConsent>().toEqualTypeOf<(state: Exclude<ConsentState, 'unknown'>, storage?: Storage) => void>()

    // preregister
    expectTypeOf<typeof Preregister.isValidEmail>().toEqualTypeOf<(value: string) => boolean>()
    expectTypeOf<Preregister.PreregisterResult>().toEqualTypeOf<PreregisterResult>()
    expectTypeOf<typeof Preregister.submitPreregistration>().toEqualTypeOf<
      (email: string, feature: Feature, opts?: { timeoutMs?: number }) => Promise<PreregisterResult>
    >()
    expectTypeOf<typeof Preregister.buildCommitBody>().toEqualTypeOf<
      (projectId: string, docId: string, email: string, feature: Feature) => unknown
    >()
    expectTypeOf<typeof Preregister.newDocId>().toEqualTypeOf<() => string>()

    // pricing
    expectTypeOf<typeof Pricing.MONTHLY_PRICE_KRW>().toEqualTypeOf<9900>()
    expectTypeOf<typeof Pricing.featureFromQuery>().toEqualTypeOf<(value: string | null) => Feature>()

    // components
    expectTypeOf<Parameters<typeof ConvertScreenModule.ConvertScreen>>().toEqualTypeOf<[props: { direction: Direction }]>()
    expectTypeOf<ReturnType<typeof ConvertScreenModule.ConvertScreen>>().toEqualTypeOf<JSX.Element>()
    expectTypeOf<Parameters<typeof LockedFeaturesModule.LockedFeatures>>().toEqualTypeOf<[]>()
    expectTypeOf<ReturnType<typeof LockedFeaturesModule.LockedFeatures>>().toEqualTypeOf<JSX.Element>()
    expectTypeOf<Parameters<typeof PricingScreenModule.PricingScreen>>().toEqualTypeOf<[]>()
    expectTypeOf<ReturnType<typeof PricingScreenModule.PricingScreen>>().toEqualTypeOf<JSX.Element>()
    expectTypeOf<Parameters<typeof PasswordPanelModule.PasswordPanel>>().toEqualTypeOf<
      [props: { direction: Direction; status: 'idle' | 'opening' | 'wrong'; onUnlock: (password: string) => void; onReupload: () => void }]
    >()
    expectTypeOf<ReturnType<typeof PasswordPanelModule.PasswordPanel>>().toEqualTypeOf<JSX.Element>()
    expectTypeOf<Parameters<typeof MappingsScreenModule.MappingsScreen>>().toEqualTypeOf<[]>()
    expectTypeOf<ReturnType<typeof MappingsScreenModule.MappingsScreen>>().toEqualTypeOf<JSX.Element>()
    expectTypeOf<typeof MappingsRoute.default>().toEqualTypeOf<() => JSX.Element>()
    expectTypeOf<Parameters<typeof ConsentBannerModule.ConsentBanner>>().toEqualTypeOf<[]>()
    expectTypeOf<ReturnType<typeof ConsentBannerModule.ConsentBanner>>().toEqualTypeOf<JSX.Element | null>()

    // SEO 라우트
    expectTypeOf<typeof SitemapRoute.dynamic>().toEqualTypeOf<'force-static'>()
    expectTypeOf<typeof SitemapRoute.default>().toEqualTypeOf<() => MetadataRoute.Sitemap>()
    expectTypeOf<typeof RobotsRoute.dynamic>().toEqualTypeOf<'force-static'>()
    expectTypeOf<typeof RobotsRoute.default>().toEqualTypeOf<() => MetadataRoute.Robots>()
    expectTypeOf<typeof LlmsRoute.dynamic>().toEqualTypeOf<'force-static'>()
    expectTypeOf<typeof LlmsRoute.GET>().toEqualTypeOf<() => Response>()
  })
})
