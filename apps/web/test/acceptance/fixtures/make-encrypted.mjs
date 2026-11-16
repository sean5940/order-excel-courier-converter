// TC-order-excel-courier-converter-007 의 고정 파일을 다시 만든다.
// SheetJS 는 암호 파일을 쓰지 못해 officecrypto-tool 로 OOXML 을 암호로 감싼다(test-plan 4절).
// 실행: cd apps/web && node test/acceptance/fixtures/make-encrypted.mjs
// 셀 값은 이 TC 표지 문자열뿐이고 실제 주문 데이터는 넣지 않는다.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as XLSX from 'xlsx'
import officeCrypto from 'officecrypto-tool'

const PASSWORD = 'tc007'
const OUT = fileURLToPath(new URL('./encrypted-smartstore.xlsx', import.meta.url))

const rows = [
  ['주문번호', '수취인명', '수취인연락처', '배송지주소', '상품명'],
  ['ORD-TC007-0001', '수취인TC007가', '010-4007-0001', 'TC007로 1길', '상품TC007가'],
  ['ORD-TC007-0002', '수취인TC007나', '010-4007-0002', 'TC007로 2길', '상품TC007나'],
  ['ORD-TC007-0003', '수취인TC007다', '010-4007-0003', 'TC007로 3길', '상품TC007다'],
]

const sheet = XLSX.utils.aoa_to_sheet(rows)
const book = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(book, sheet, '주문')
const plain = XLSX.write(book, { type: 'buffer', bookType: 'xlsx' })

const encrypted = await officeCrypto.encrypt(Buffer.from(plain), { password: PASSWORD })

// ADR-0001 2절 「입력 오류」 판정 기준을 만든 자리에서 확인한다.
const signature = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
const hasSignature = encrypted.subarray(0, 8).equals(signature)
const hasInfo = encrypted.includes(Buffer.from('EncryptionInfo', 'utf16le'))
const hasPackage = encrypted.includes(Buffer.from('EncryptedPackage', 'utf16le'))
if (!hasSignature || !hasInfo || !hasPackage) {
  console.error('암호 파일 확인 실패', { hasSignature, hasInfo, hasPackage })
  process.exit(1)
}

writeFileSync(OUT, encrypted)
console.log(`암호 파일을 썼다: ${OUT} (${encrypted.length} 바이트)`)
