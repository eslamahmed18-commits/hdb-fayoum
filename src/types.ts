export type ProductKey =
  | 'liabilities_cs'
  | 'liabilities_cert'
  | 'assets'
  | 'cards'
  | 'internet_bank'
  | 'bank_insurance'
  | 'ntb'

/** مفتاح قديم للإنجازات المحفوظة */
export type LegacyProductKey = 'liabilities'

export const SCORING_PRODUCT_KEYS: ProductKey[] = [
  'liabilities_cs',
  'liabilities_cert',
  'assets',
  'cards',
  'internet_bank',
  'bank_insurance',
  'ntb'
]

export const PRODUCT_WEIGHTS: Record<ProductKey, number> = {
  liabilities_cs: 15,
  liabilities_cert: 30,
  assets: 20,
  cards: 20,
  internet_bank: 5,
  bank_insurance: 5,
  ntb: 5
}

export const PRODUCT_LABELS: Record<ProductKey, string> = {
  liabilities_cs: 'حسابات جارية وتوفير',
  liabilities_cert: 'شهادات وودائع',
  assets: 'القروض (Assets)',
  cards: 'الكروت (Cards)',
  internet_bank: 'إنترنت بنكي',
  bank_insurance: 'تأمين بنكي',
  ntb: 'عملاء جدد (NTB)'
}

/** نسبة تقسيم مستهدف الإيداعات الأسبوعي */
export const LIABILITY_CS_RATIO = 15 / 45
export const LIABILITY_CERT_RATIO = 30 / 45

export const LEGACY_PRODUCT_LABELS: Record<LegacyProductKey, string> = {
  liabilities: 'الإيداعات (قديم)'
}

export interface WeeklyTargets {
  liabilities: number
  assets: number
  cards: number
  internet_bank: number
  bank_insurance: number
  ntb: number
}

export interface Employee {
  id: string
  name: string
  active: boolean
  targets: WeeklyTargets
}

export interface LiabilityEntry {
  current: number
  savings: number
  certificates: number
}

export interface LoanExtra {
  signedCount: number
  signedValue: number
  uploadedCount: number
  uploadedValue: number
}

export interface CardExtra {
  signedCount: number
  uploadedCount: number
}

export interface InsuranceEntry {
  nominations: number
  success: number
  failed: number
  failReasons: string
}

export interface DailyEntry {
  id: string
  employeeId: string
  date: string
  liabilities: LiabilityEntry
  assets: number
  cards: number
  internet_bank: number
  bank_insurance: InsuranceEntry
  ntb: number
  loanExtra: LoanExtra
  cardExtra: CardExtra
  visits: number
  calls: number
  /** عدد العملاء الذين تم خدمتهم في هذا اليوم */
  customersServed: number
  notes: string
  createdAt: string
}

export type PendingType = 'loan_upload' | 'loan_disburse' | 'card_upload' | 'card_issue'

/** @deprecated — use PipelineItem */
export interface PendingItem {
  id: string
  employeeId: string
  type: PendingType
  entryId: string
  entryDate: string
  count: number
  value?: number
  reason?: string
  askedAt?: string
  status: 'pending' | 'resolved' | 'late'
}

export type PipelineStage = 'signed' | 'uploaded' | 'completed' | 'cancelled'
export type PipelineStatus = 'active' | 'late' | 'completed' | 'cancelled'

export interface PipelineItem {
  id: string
  employeeId: string
  product: 'loan' | 'card'
  entryId: string
  signedDate: string
  value?: number
  stage: PipelineStage
  status: PipelineStatus
  reason?: string
  cancelReason?: string
  questionDueDate: string
  deadlineDate: string
  completedDate?: string
  createdAt: string
}

export interface HistoricalRequest {
  id: string
  employeeId: string
  entry: Omit<DailyEntry, 'id' | 'createdAt'>
  status: 'pending' | 'approved' | 'rejected'
  requestedAt: string
  reviewedAt?: string
  reviewNote?: string
}

export interface Achievement {
  id: string
  employeeId: string
  product: ProductKey | LegacyProductKey
  period: 'week' | 'month' | 'quarter' | 'year'
  /** بداية الفترة (yyyy-MM-dd) — تميز كل أسبوع/شهر/ربع/سنة */
  periodKey: string
  achievedAt: string
  rewardCount: number
}

export type Period = 'week' | 'month' | 'quarter' | 'year'

export interface ProductAchievement {
  key: ProductKey
  label: string
  achieved: number
  target: number
  pct: number
  weight: number
  weightedPct: number
}

export interface EmployeePerformance {
  employeeId: string
  employeeName: string
  period: Period
  products: ProductAchievement[]
  totalPct: number
  classification: 'develop' | 'meets' | 'exceeds'
  classificationLabel: string
  visits: number
  calls: number
  expectedPct: number
}

export interface AppState {
  employees: Employee[]
  entries: DailyEntry[]
  pipeline: PipelineItem[]
  pending: PendingItem[]
  historicalRequests: HistoricalRequest[]
  achievements: Achievement[]
  adminUnlocked: boolean
}

export function emptyLiability(): LiabilityEntry {
  return { current: 0, savings: 0, certificates: 0 }
}

export function emptyLoanExtra(): LoanExtra {
  return { signedCount: 0, signedValue: 0, uploadedCount: 0, uploadedValue: 0 }
}

export function emptyCardExtra(): CardExtra {
  return { signedCount: 0, uploadedCount: 0 }
}

export function emptyInsurance(): InsuranceEntry {
  return { nominations: 0, success: 0, failed: 0, failReasons: '' }
}

export function liabilityCurrentSavings(l: LiabilityEntry): number {
  return l.current + l.savings
}

export function liabilityCertificates(l: LiabilityEntry): number {
  return l.certificates
}

export function liabilityTotal(l: LiabilityEntry): number {
  return l.current + l.savings + l.certificates
}

export function splitLiabilityWeeklyTarget(total: number): { cs: number; cert: number } {
  return {
    cs: Math.round(total * LIABILITY_CS_RATIO),
    cert: Math.round(total * LIABILITY_CERT_RATIO)
  }
}

export function productLabel(key: ProductKey | LegacyProductKey): string {
  if (key in PRODUCT_LABELS) return PRODUCT_LABELS[key as ProductKey]
  return LEGACY_PRODUCT_LABELS[key as LegacyProductKey] ?? key
}

export function emptyDailyEntry(employeeId: string, date: string): Omit<DailyEntry, 'id' | 'createdAt'> {
  return {
    employeeId,
    date,
    liabilities: emptyLiability(),
    assets: 0,
    cards: 0,
    internet_bank: 0,
    bank_insurance: emptyInsurance(),
    ntb: 0,
    loanExtra: emptyLoanExtra(),
    cardExtra: emptyCardExtra(),
    visits: 0,
    calls: 0,
    customersServed: 0,
    notes: ''
  }
}

export function classificationFromPct(pct: number): EmployeePerformance['classification'] {
  if (pct >= 81) return 'exceeds'
  if (pct >= 51) return 'meets'
  return 'develop'
}

export function classificationLabel(c: EmployeePerformance['classification']): string {
  if (c === 'exceeds') return 'يفوق التوقعات 🌟'
  if (c === 'meets') return 'يلبي التوقعات ✓'
  return 'يحتاج إلى تطوير 📈'
}

export function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
  return n.toLocaleString('ar-EG')
}

export function fmtPct(n: number): string {
  return `${Math.round(n)}%`
}
