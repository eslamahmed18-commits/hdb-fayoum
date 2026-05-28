import type { Employee } from '../types'

export const DEFAULT_EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    name: 'أحمد خلف',
    active: true,
    targets: { liabilities: 5_000_000, assets: 1_500_000, cards: 4, internet_bank: 4, bank_insurance: 30_000, ntb: 2 }
  },
  {
    id: 'emp-2',
    name: 'مصطفى عزمي',
    active: true,
    targets: { liabilities: 2_500_000, assets: 2_000_000, cards: 4, internet_bank: 4, bank_insurance: 25_000, ntb: 3 }
  },
  {
    id: 'emp-3',
    name: 'أحمد فتحي',
    active: true,
    targets: { liabilities: 400_000, assets: 350_000, cards: 4, internet_bank: 4, bank_insurance: 10_000, ntb: 3 }
  },
  {
    id: 'emp-4',
    name: 'مريم',
    active: true,
    targets: { liabilities: 400_000, assets: 350_000, cards: 4, internet_bank: 4, bank_insurance: 5_000, ntb: 3 }
  },
  {
    id: 'emp-5',
    name: 'شادي',
    active: true,
    targets: { liabilities: 400_000, assets: 250_000, cards: 3, internet_bank: 4, bank_insurance: 5_000, ntb: 3 }
  },
  {
    id: 'emp-6',
    name: 'مينا',
    active: true,
    targets: { liabilities: 250_000, assets: 200_000, cards: 3, internet_bank: 4, bank_insurance: 5_000, ntb: 2 }
  },
  {
    id: 'emp-7',
    name: 'محمد علاء',
    active: true,
    targets: { liabilities: 250_000, assets: 200_000, cards: 3, internet_bank: 4, bank_insurance: 5_000, ntb: 2 }
  },
  {
    id: 'emp-8',
    name: 'عبد الرحمن',
    active: true,
    targets: { liabilities: 250_000, assets: 200_000, cards: 3, internet_bank: 4, bank_insurance: 5_000, ntb: 2 }
  },
  {
    id: 'emp-9',
    name: 'هدى',
    active: true,
    targets: { liabilities: 400_000, assets: 350_000, cards: 4, internet_bank: 4, bank_insurance: 5_000, ntb: 3 }
  },
  {
    id: 'emp-10',
    name: 'أحمد ربيع',
    active: true,
    targets: { liabilities: 400_000, assets: 350_000, cards: 4, internet_bank: 4, bank_insurance: 5_000, ntb: 3 }
  }
]

export const ADMIN_PASSWORD = '2026'
export const WORK_DAYS_PER_WEEK = 5
export const INTERNET_BANK_FIXED = 4
