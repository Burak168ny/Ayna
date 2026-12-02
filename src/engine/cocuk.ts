// Çocuk modu bahçesi: her iyilik bir hasletin bitkisini büyütür. Hiçbir şey azalmaz, sayı gösterilmez.
import type { Content, Durum } from '../types'

export const BAHCE = ['merhamet', 'comertlik', 'sidk', 'sabir', 'sukur', 'edep', 'hizmet', 'tevazu', 'hilm', 'dilemniyet'] as const
export const SON_EVRE = 7 // tohum (0) → filiz → yaprak … → çiçek (5) → meyve (7)

/** 1, 3, 6, 10, 15, 21, 28 iyilikte bir evre: başta hızlı, sonra sabırla. */
export const evre = (n: number) => Math.min(SON_EVRE, Math.floor((Math.sqrt(8 * n + 1) - 1) / 2))

export function bahce(d: Durum, c: Content, son?: string): Record<string, { sayi: number; evre: number }> {
  const harita = new Map(c.cocuk.map((x) => [x.id, x.haslet]))
  const say: Record<string, number> = Object.fromEntries(BAHCE.map((h) => [h, 0]))
  for (const [k, g] of Object.entries(d.gunler)) {
    if (son && k > son) continue
    for (const id of g.cocuk?.iyilik ?? []) { const h = harita.get(id); if (h && h in say) say[h]++ }
  }
  return Object.fromEntries(BAHCE.map((h) => [h, { sayi: say[h], evre: evre(say[h]) }]))
}

/** Çocuklara uygun kısa hikâyeler (mevcut olanlar). */
export const COCUK_HIKAYE = ['k008', 'k012', 'k015', 'k019', 'k021', 'k024', 'k027', 'k029', 'k036', 'k046', 'k052', 'k054', 'k058', 'k064']
