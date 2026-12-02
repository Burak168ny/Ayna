export type Grup = 'beden' | 'dil' | 'kalp' | 'kul' | 'hak'
export type Etki = Record<string, number>

export interface Haslet { id: string; ad: string; evrenselAd: string; grup: Grup; renk: string; tanim: string; karsi: string; evrenselTanim?: string; gizli?: boolean }
export interface Yuk { id: string; uzuv: string; agirlik: 'buyuk' | 'israr' | 'kucuk'; etiket: string; soru: string; etki: Etki; neden: string; kaynak?: string; evrensel?: string; bayrak: string[]; onay: string; eksik?: boolean }
export interface Sunnet { id: string; kategori: string; giris: 'oran10' | 'evet' | 'kup5'; etiket: string; soru: string; etki: Etki; kaynak?: string; evrensel?: string; onay: string; eksik?: boolean }
export interface Gorev { id: string; basamak: number; sure: number; baslik: string; aciklama: string; etki: Etki; hitap: string[]; evrensel: boolean; onay: string; eksik?: boolean }
export interface Soz { id: string; tur: 'ayet' | 'hadis' | 'soz'; metin: string; kaynak?: string; etiket: string[]; evrensel: boolean; onay: string }
export interface Tefekkur { id: string; soru: string; etiket: string[]; evrensel: boolean; onay: string }
export interface Metin { id: string; kosul: string; metin: string; kaynak?: string; evrensel: boolean; onay: string }
export interface CocukIyilik { id: string; haslet: string; metin: string; evrensel: boolean; onay: string }
export interface Hikaye { id: string; baslik: string; kaynak?: string; etiket: string[]; evrensel: boolean; metin: string; ders: string; onay: string }

export interface Content {
  hasletler: Haslet[]; yukler: Yuk[]; sunnetler: Sunnet[]; gorevler: Gorev[]; sozler: Soz[]
  tefekkur: Tefekkur[]; metinler: Metin[]; hikayeler: Hikaye[]; cocuk: CocukIyilik[]
}

export type Mod = 'inanc' | 'evrensel'
export type GorevSonuc = 'tam' | 'kismen' | 'yok'

/** Bir günün kaydı. Tarih anahtarı: YYYY-MM-DD (yerel). */
export interface Gun {
  sabah?: { niyet: string; gorev?: string; soz?: string; ts: number }
  aksam?: {
    yuk: Record<string, number> // 0..5
    sunnet: Record<string, number> // oran10: 0..10, kup5: 0..5, evet: 0/1
    aliskanlik?: number // yaklaşık adet
    gorevId?: string
    gorev?: GorevSonuc
    zorluk?: number // 1..5
    sukur?: string
    tefekkur?: { id: string; cevap: string }
    ts: number
  }
  donusler?: { ts: number; yuk?: string }[]
  istigfar?: number
  zikir?: number
  bakis?: number // Nefis sekmesine bakış sayısı (ihlas dersi)
  iyilik?: string[] // tek dokunuşla eklenen hizmet/iyilik görevleri
  cocuk?: { iyilik: string[]; sukur?: string; hikaye?: string; ts: number } // çocuk modu akşam sohbeti
}

export interface AktifGorev { id: string; baslangic: string; bitti?: boolean }

export interface Profil {
  ad: string
  mod: Mod
  yukler: string[]
  sunnetler: string[]
  aliskanlik?: { ad: string; baslangic: number; birim: string }
  olusturma: string
  dil: 'tr' | 'en'
  cocuk?: boolean // çocuk modu: ebeveynle birlikte, günah takibi yok
}

export interface Ayarlar { ses: boolean; titresim: boolean; hareket: boolean; tema: 'oto' | 'acik' | 'koyu'; cumaGunu: number; bildirim?: { sabah?: string; aksam?: string } }

export interface Munacat { id: string; ts: number; metin: string }

export interface Durum {
  surum: 1
  profil?: Profil
  gunler: Record<string, Gun>
  gorevler: AktifGorev[]
  munacat: Munacat[]
  gorulen: Record<string, number> // gösterilen kart/hikâye id → ts (tekrarı azaltmak için)
  ayarlar: Ayarlar
}
