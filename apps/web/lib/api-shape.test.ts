import { describe, expectTypeOf, it } from 'vitest'
import type { JSX } from 'react'
import type { MetadataRoute } from 'next'
import type * as Catalog from './catalog'
import type * as Read from './excel/read'
import type * as Decrypt from './excel/decrypt'
import type * as Convert from './excel/convert'
import type * as Download from './download'
import type * as MappingStore from './mapping-store'
import type * as MappingFile from './mapping-file'
import type * as Persist from './persist'
import type * as Site from './site'
import type * as Og from './og'
import type * as Analytics from './analytics'
import type * as Consent from './consent'
import type * as Preregister from './preregister'
import type * as Pricing from './pricing'
import type * as Preset from './preset'
import type * as ConvertScreenModule from '../components/ConvertScreen'
import type * as LockedFeaturesModule from '../components/LockedFeatures'
import type * as PricingScreenModule from '../components/PricingScreen'
import type * as PasswordPanelModule from '../components/PasswordPanel'
import type * as MappingsScreenModule from '../components/MappingsScreen'
import type * as ExportOfferModule from '../components/ExportOffer'
import type * as PresetOfferModule from '../components/PresetOffer'
import type * as MappingTransferModule from '../components/MappingTransfer'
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
type PreregisterFeature = Feature | 'preset_mapping'
type SheetData = { fileName: string; headers: string[]; rows: string[][] }
type ReadError = { kind: 'not_excel' } | { kind: 'encrypted' } | { kind: 'encrypted_unsupported' } | { kind: 'no_rows' }
type ReadResult = { ok: true; sheet: SheetData } | { ok: false; error: ReadError }
type TemplateResult = { ok: true; headers: string[] } | { ok: false; error: Exclude<ReadError, { kind: 'no_rows' }> }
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
type MappingFilePair = { market: Market; courier: Courier; mappings: Partial<Record<Direction, ColumnMapping>> }
type MappingFileV1 = { format: 'oecc-column-mappings'; version: 1; pairs: MappingFilePair[] }
type ParseMappingFileResult = { ok: true; file: MappingFileV1 } | { ok: false; reason: 'invalid' }
type ExportResult = { ok: true; pairCount: number } | { ok: false; reason: 'storage_unavailable' | 'empty' }
type ImportSummary = { pairCount: number; added: number; replaced: number }
type PersistOutcome = 'already' | 'granted' | 'denied' | 'unsupported' | 'skipped'
type MappingSource = 'saved' | 'new'
type ExportPlace = 'result' | 'mappings'
type ImportResult = 'ok' | 'invalid'
type AnalyticsEvent =
  | { name: 'upload_view'; params: { direction: Direction } }
  | { name: 'convert_complete'; params: { direction: Direction; market: Market; courier: Courier; row_count: number; mapping_source: MappingSource } }
  | { name: 'repeat_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'locked_feature_impression'; params: { feature: Feature } }
  | { name: 'price_view'; params: { feature: Feature } }
  | { name: 'preregister_submit'; params: { feature: PreregisterFeature } }
  | { name: 'file_locked'; params: { direction: Direction; market: Market } }
  | { name: 'file_unlocked'; params: { direction: Direction; market: Market } }
  | { name: 'locked_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'pair_add'; params: { market: Market; courier: Courier } }
  | { name: 'multi_market_preregister'; params: { feature: 'multi_market' } }
  | { name: 'mapping_export_offer'; params: { place: ExportPlace; pair_count: number } }
  | { name: 'mapping_export'; params: { pair_count: number } }
  | { name: 'mapping_import'; params: { result: ImportResult; pair_count: number } }
  | { name: 'mapping_import_ok'; params: { pair_count: number } }
  | { name: 'import_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
  | { name: 'preset_offer'; params: { market: Market; courier: Courier } }
  | { name: 'preset_request'; params: { market: Market; courier: Courier } }
  | { name: 'preset_preregister'; params: { feature: 'preset_mapping' } }
  | { name: 'offer_convert'; params: { direction: Direction; market: Market; courier: Courier; row_count: number } }
type ConsentState = 'unknown' | 'granted' | 'denied'
type PreregisterResult = { ok: true } | { ok: false; reason: 'invalid_email' | 'network' }
type PresetOfferStatus = 'idle' | 'form' | 'sending' | 'invalid' | 'failed' | 'done'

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
    expectTypeOf<Catalog.PreregisterFeature>().toEqualTypeOf<PreregisterFeature>()
    expectTypeOf<typeof Catalog.PRESET_MARKET_LABELS>().toEqualTypeOf<Record<Market, string>>()
    expectTypeOf<typeof Catalog.PRESET_COURIER_LABELS>().toEqualTypeOf<Record<Courier, string>>()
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
    expectTypeOf<typeof Convert.EMPTY_SOURCE_LABEL>().toEqualTypeOf<'비워 두기'>()

    // download
    expectTypeOf<typeof Download.downloadBytes>().toEqualTypeOf<(bytes: Uint8Array, fileName: string) => void>()

    // mapping-store
    expectTypeOf<MappingStore.SavedMapping>().toEqualTypeOf<SavedMapping>()
    expectTypeOf<typeof MappingStore.mappingStorageKey>().toEqualTypeOf<(direction: Direction) => string>()
    expectTypeOf<typeof MappingStore.loadMapping>().toEqualTypeOf<(direction: Direction, storage?: Storage) => SavedMapping | null>()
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
    expectTypeOf<typeof MappingStore.savedPairCount>().toEqualTypeOf<(store: MappingStoreV2) => number>()
    expectTypeOf<MappingStore.ImportSummary>().toEqualTypeOf<ImportSummary>()
    expectTypeOf<typeof MappingStore.importPairs>().toEqualTypeOf<
      (file: MappingFileV1, now: Date, storage?: Storage)
        => { ok: true; store: MappingStoreV2; summary: ImportSummary } | StoreFailure
    >()
    expectTypeOf<typeof MappingStore.IMPORT_DAY_KEY>().toEqualTypeOf<'oecc.import_day.v1'>()
    expectTypeOf<typeof MappingStore.recordImport>().toEqualTypeOf<(now: Date, storage?: Storage) => void>()
    expectTypeOf<typeof MappingStore.isImportDay>().toEqualTypeOf<(now: Date, storage?: Storage) => boolean>()

    // mapping-file
    expectTypeOf<typeof MappingFile.MAPPING_FILE_FORMAT>().toEqualTypeOf<'oecc-column-mappings'>()
    expectTypeOf<typeof MappingFile.MAPPING_FILE_VERSION>().toEqualTypeOf<1>()
    expectTypeOf<typeof MappingFile.MAPPING_FILE_MAX_BYTES>().toEqualTypeOf<1048576>()
    expectTypeOf<MappingFile.MappingFilePair>().toEqualTypeOf<MappingFilePair>()
    expectTypeOf<MappingFile.MappingFileV1>().toEqualTypeOf<MappingFileV1>()
    expectTypeOf<typeof MappingFile.buildMappingFile>().toEqualTypeOf<(store: MappingStoreV2) => MappingFileV1>()
    expectTypeOf<typeof MappingFile.serializeMappingFile>().toEqualTypeOf<(file: MappingFileV1) => Uint8Array>()
    expectTypeOf<typeof MappingFile.mappingFileName>().toEqualTypeOf<(now: Date) => string>()
    expectTypeOf<MappingFile.ParseMappingFileResult>().toEqualTypeOf<ParseMappingFileResult>()
    expectTypeOf<typeof MappingFile.parseMappingFile>().toEqualTypeOf<(bytes: ArrayBuffer) => ParseMappingFileResult>()
    expectTypeOf<typeof MappingFile.readMappingFile>().toEqualTypeOf<(file: File) => Promise<ParseMappingFileResult>>()
    expectTypeOf<MappingFile.ExportResult>().toEqualTypeOf<ExportResult>()
    expectTypeOf<typeof MappingFile.exportAllMappings>().toEqualTypeOf<(now: Date, storage?: Storage) => ExportResult>()

    // persist
    expectTypeOf<Persist.PersistOutcome>().toEqualTypeOf<PersistOutcome>()
    expectTypeOf<typeof Persist.requestPersistenceOnce>().toEqualTypeOf<(manager?: StorageManager) => Promise<PersistOutcome>>()
    expectTypeOf<typeof Persist.resetPersistenceOnceForTest>().toEqualTypeOf<() => void>()

    // analytics
    expectTypeOf<typeof Analytics.ALLOWED_PARAM_KEYS>().toEqualTypeOf<
      readonly ['direction', 'market', 'courier', 'row_count', 'mapping_source', 'feature', 'place', 'pair_count', 'result']
    >()
    expectTypeOf<Analytics.MappingSource>().toEqualTypeOf<MappingSource>()
    expectTypeOf<Analytics.ExportPlace>().toEqualTypeOf<ExportPlace>()
    expectTypeOf<Analytics.ImportResult>().toEqualTypeOf<ImportResult>()
    expectTypeOf<Analytics.AnalyticsEvent>().toEqualTypeOf<AnalyticsEvent>()
    expectTypeOf<typeof Analytics.sanitizeParams>().toEqualTypeOf<(params: Record<string, unknown>) => Record<string, string | number>>()
    expectTypeOf<typeof Analytics.track>().toEqualTypeOf<(event: AnalyticsEvent) => void>()

    // site·og
    expectTypeOf<typeof Site.siteUrl>().toEqualTypeOf<() => string>()
    expectTypeOf<typeof Og.OG_IMAGE>().toEqualTypeOf<
      { readonly url: '/og-image.png'; readonly width: 1200; readonly height: 630; readonly alt: '송장 엑셀 변환기'; readonly type: 'image/png' }
    >()

    // consent
    expectTypeOf<Consent.ConsentState>().toEqualTypeOf<ConsentState>()
    expectTypeOf<typeof Consent.CONSENT_STORAGE_KEY>().toEqualTypeOf<'oecc.consent.v1'>()
    expectTypeOf<typeof Consent.getConsent>().toEqualTypeOf<(storage?: Storage) => ConsentState>()
    expectTypeOf<typeof Consent.setConsent>().toEqualTypeOf<(state: Exclude<ConsentState, 'unknown'>, storage?: Storage) => void>()

    // preregister
    expectTypeOf<typeof Preregister.isValidEmail>().toEqualTypeOf<(value: string) => boolean>()
    expectTypeOf<Preregister.PreregisterResult>().toEqualTypeOf<PreregisterResult>()
    expectTypeOf<typeof Preregister.submitPreregistration>().toEqualTypeOf<
      (email: string, feature: PreregisterFeature, opts?: { timeoutMs?: number }) => Promise<PreregisterResult>
    >()
    expectTypeOf<typeof Preregister.buildCommitBody>().toEqualTypeOf<
      (projectId: string, docId: string, email: string, feature: PreregisterFeature) => unknown
    >()
    expectTypeOf<typeof Preregister.newDocId>().toEqualTypeOf<() => string>()

    // preset
    expectTypeOf<typeof Preset.needsPresetOffer>().toEqualTypeOf<
      (store: MappingStoreV2 | null, market: Market, courier: Courier) => boolean
    >()
    expectTypeOf<typeof Preset.presetButtonLabel>().toEqualTypeOf<(market: Market, courier: Courier) => string>()
    expectTypeOf<typeof Preset.OFFER_DAY_KEY>().toEqualTypeOf<'oecc.offer_day.v1'>()
    expectTypeOf<typeof Preset.recordOffer>().toEqualTypeOf<(now: Date, storage?: Storage) => void>()
    expectTypeOf<typeof Preset.isOfferDay>().toEqualTypeOf<(now: Date, storage?: Storage) => boolean>()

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
    expectTypeOf<Parameters<typeof ExportOfferModule.ExportOffer>>().toEqualTypeOf<[props: { direction: Direction; pairCount: number }]>()
    expectTypeOf<ReturnType<typeof ExportOfferModule.ExportOffer>>().toEqualTypeOf<JSX.Element>()
    expectTypeOf<PresetOfferModule.PresetOfferStatus>().toEqualTypeOf<PresetOfferStatus>()
    expectTypeOf<Parameters<typeof PresetOfferModule.PresetOffer>>().toEqualTypeOf<
      [props: { market: Market; courier: Courier; onShown: (market: Market, courier: Courier) => void }]
    >()
    expectTypeOf<ReturnType<typeof PresetOfferModule.PresetOffer>>().toEqualTypeOf<JSX.Element>()
    expectTypeOf<Parameters<typeof MappingTransferModule.MappingTransfer>>().toEqualTypeOf<
      [props: { pairCount: number; onImported: (store: MappingStoreV2) => void }]
    >()
    expectTypeOf<ReturnType<typeof MappingTransferModule.MappingTransfer>>().toEqualTypeOf<JSX.Element>()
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
