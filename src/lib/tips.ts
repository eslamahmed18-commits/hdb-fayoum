import type { EmployeePerformance, ProductKey } from '../types'
import { PRODUCT_LABELS, productLabel } from '../types'

interface Tip {
  text: string
  icon: string
}

const GENERAL_TIPS: Tip[] = [
  { icon: '🏛️', text: 'عمل زيارات لجهات حكومية لتنشيط القروض' },
  { icon: '🏛️', text: 'عمل زيارات لجهات حكومية لتنشيط الكروت' },
  { icon: '🆕', text: 'فتح جهات جديدة — لو زرت جهة أكتر من مرة حاول تفتح جهة جديدة' },
  { icon: '📞', text: 'الاتصال بعملاء المحفظة المحولين رواتبهم لترغيبهم في الحصول على قروض أو كروت أو تجديد القروض وعرض التأمين البنكي' },
  { icon: '📞', text: 'الاتصال بعملاء المحفظة الذين لديهم شهادات لعرض القروض المصممة أو الكروت المصممة أو غير المضمونة' },
  { icon: '💰', text: 'التواصل مع العملاء ذوي الأرصدة الكبيرة والفائدة القليلة — حثهم على فتح حساب جديد بفائدة أكبر' },
  { icon: '🛡️', text: 'التواصل مع عملاء المحفظة الذين لديهم شهادات وعرض منتج التأمين البنكي' }
]

const PRODUCT_TIPS: Record<ProductKey, Tip[]> = {
  liabilities_cs: [
    { icon: '💳', text: 'ركز على فتح حسابات جارية جديدة بمبالغ تحويل رواتب' },
    { icon: '🏦', text: 'عرض حسابات التوفير بفائدة تنافسية للعملاء الجدد' },
    { icon: '📞', text: 'اتصل بعملاء الأرصدة الكبيرة لتحويلها لحسابات جارية أو توفير' }
  ],
  liabilities_cert: [
    { icon: '📜', text: 'حث العملاء على شهادات وودائع بآجال مختلفة لزيادة الإيداعات' },
    { icon: '💰', text: 'اربط الشهادات بعروض القروض والكروت للعملاء الحاليين' },
    { icon: '📞', text: 'اتصل بعملاء الشهادات لعرض تجديد أو زيادة قيمة الشهادة' }
  ],
  assets: [
    { icon: '📋', text: 'تابع القروض الموقعة يومياً — لا تتأخر في التحميل على البرنامج' },
    { icon: '🏛️', text: 'زيارات لجهات حكومية لتنشيط طلبات القروض' },
    { icon: '📞', text: 'اتصل بعملاء المحفظة المحولين رواتبهم لعرض قروض شخصية' }
  ],
  cards: [
    { icon: '💳', text: 'تابع الكروت الموقعة — حمّلها على البرنامج في نفس اليوم' },
    { icon: '🏛️', text: 'زيارات لجهات حكومية لتنشيط إصدار الكروت' },
    { icon: '📞', text: 'اتصل بعملاء الشهادات لعرض كروت مخصصة أو غير مضمونة' }
  ],
  internet_bank: [
    { icon: '📱', text: 'سجّل عملاء على إنترنت بنكي أثناء فتح الحسابات الجديدة' },
    { icon: '🎓', text: 'قدّم شرحاً سريعاً للتطبيق للعملاء في الفرع' }
  ],
  bank_insurance: [
    { icon: '🛡️', text: 'اربط التأمين البنكي بكل عملية قرض أو كارت جديد' },
    { icon: '📞', text: 'اتصل بعملاء الشهادات لعرض التأمين البنكي' },
    { icon: '📝', text: 'سجّل أسباب الفشل لتجنبها في المحاولات القادمة' }
  ],
  ntb: [
    { icon: '👥', text: 'ركز على جلب عملاء جدد من جهات حكومية وشركات جديدة' },
    { icon: '🆕', text: 'افتح جهات جديدة بدلاً من تكرار زيارة نفس الجهة' }
  ]
}

const ENCOURAGEMENT: string[] = [
  '💪 أنت على الطريق الصحيح — استمر!',
  '🌟 أداء جيد — باقي شوية وتوصل للهدف!',
  '🚀 كل يوم خطوة للأمام — لا تستسلم!',
  '⭐ فريق الفرع يعتمد عليك — أنت قادر!',
  '🎯 التزامك اليومي هو سر النجاح!',
  '🔥 أنت أقوى من أي تحدي — كمل!'
]

export function getTipsForEmployee(perf: EmployeePerformance): Tip[] {
  const tips: Tip[] = []
  const weak = perf.products.filter(p => p.pct < 50).sort((a, b) => a.pct - b.pct)
  for (const w of weak.slice(0, 3)) {
    tips.push(...(PRODUCT_TIPS[w.key] ?? []).slice(0, 2))
  }
  if (tips.length < 3) {
    tips.push(...GENERAL_TIPS.slice(0, 3 - tips.length))
  }
  return tips.slice(0, 5)
}

export function getStrengths(perf: EmployeePerformance): string[] {
  return perf.products
    .filter(p => p.pct >= 80)
    .map(p => `قوة في ${p.label} (${Math.round(p.pct)}%)`)
}

export function getWeaknesses(perf: EmployeePerformance): string[] {
  return perf.products
    .filter(p => p.pct < 50)
    .map(p => `ضعف في ${p.label} (${Math.round(p.pct)}%)`)
}

export function getEncouragement(pct: number): string | null {
  if (pct >= 50) return null
  return ENCOURAGEMENT[Math.floor(Math.random() * ENCOURAGEMENT.length)]
}

export function getAdminAnalysis(perf: EmployeePerformance): string {
  const lines: string[] = []
  lines.push(`📊 التحليل الشامل — ${perf.employeeName}`)
  lines.push(`التحقق الكلي: ${Math.round(perf.totalPct)}% — ${perf.classificationLabel}`)
  lines.push(`🗓️ النتيجة المتوقعة: ${Math.round(perf.expectedPct)}%`)
  lines.push(`📞 المكالمات: ${perf.calls} | 🚶 الزيارات: ${perf.visits}`)
  const strengths = getStrengths(perf)
  const weaknesses = getWeaknesses(perf)
  if (strengths.length) lines.push(`✅ نقاط القوة: ${strengths.join(' — ')}`)
  if (weaknesses.length) lines.push(`⚠️ نقاط الضعف: ${weaknesses.join(' — ')}`)
  for (const p of perf.products) {
    lines.push(`  • ${p.label}: ${Math.round(p.pct)}% (وزن ${p.weight}%)`)
  }
  return lines.join('\n')
}

export { productLabel, PRODUCT_LABELS }
