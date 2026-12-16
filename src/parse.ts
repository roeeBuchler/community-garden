// Forgiving inputs (Postel's law): "1,248", "1.248", "1 248", "11 מ״ק" all read as whole numbers.
export function parseCount(text: string): number | null {
  const digits = text.replace(/\D/g, '')
  return digits ? Number(digits) : null
}

// "17/12", "17.12", "17-12", "17.12.2026" -> { day, month }
export function parseDayMonth(text: string): { day: number; month: number } | null {
  const m = text.trim().match(/^(\d{1,2})\s*[./-]\s*(\d{1,2})(?:\s*[./-]\s*(\d{2,4}))?$/)
  if (!m) return null
  const day = Number(m[1])
  const month = Number(m[2])
  return day >= 1 && day <= 31 && month >= 1 && month <= 12 ? { day, month } : null
}
