// 시험 자료 만들기 전용 devDependency 의 환경 선언이다. 맨 위에 import·export 를 두지 않는다(두면 모듈 보강이 된다).
declare module 'xlsx-populate' {
  type CellValue = string | number | boolean | Date | undefined

  interface Cell {
    value(): CellValue
    value(value: CellValue): Cell
    address(): string
  }

  interface Range {
    value(): CellValue[][]
    value(values: CellValue[][]): Range
    address(): string
  }

  interface Sheet {
    name(): string
    cell(address: string): Cell
    cell(row: number, column: number): Cell
    range(address: string): Range
    range(startCell: string, endCell: string): Range
    usedRange(): Range | undefined
  }

  interface OutputOptions {
    password?: string
  }

  interface Workbook {
    sheet(nameOrIndex: string | number): Sheet
    sheets(): Sheet[]
    outputAsync(): Promise<Uint8Array>
    outputAsync(type: 'nodebuffer'): Promise<Buffer>
    outputAsync(type: 'uint8array'): Promise<Uint8Array>
    outputAsync(type: 'arraybuffer'): Promise<ArrayBuffer>
    outputAsync(type: 'base64'): Promise<string>
    outputAsync(options: OutputOptions): Promise<Buffer>
    outputAsync(options: OutputOptions & { type: 'nodebuffer' }): Promise<Buffer>
    outputAsync(options: OutputOptions & { type: 'uint8array' }): Promise<Uint8Array>
    outputAsync(options: OutputOptions & { type: 'arraybuffer' }): Promise<ArrayBuffer>
    outputAsync(options: OutputOptions & { type: 'base64' }): Promise<string>
  }

  interface FromDataOptions {
    password?: string
  }

  interface XlsxPopulate {
    fromDataAsync(data: ArrayBuffer | Uint8Array | Buffer, options?: FromDataOptions): Promise<Workbook>
    fromBlankAsync(): Promise<Workbook>
  }

  const XlsxPopulate: XlsxPopulate
  export default XlsxPopulate
}
