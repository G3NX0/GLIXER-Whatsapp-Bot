/**
 * Gemini API Key Rotator
 * 
 * Cara pakai di .env:
 * GEMINI_API_KEY=KEY1,KEY2,KEY3
 * 
 * Jika satu key kena rate limit (429/503), otomatis ganti ke key berikutnya.
 * Jika semua key habis, lempar error agar pengguna diberitahu.
 */

const rawKeys = (process.env.GEMINI_API_KEY || '')
    .split(',')
    .map(k => k.trim())
    .filter(Boolean);

if (rawKeys.length === 0) {
    console.error('[GEMINI] ⚠️  Tidak ada API key di .env! Tambahkan GEMINI_API_KEY.');
}

// Index key yang sedang aktif
let currentIndex = 0;

// Waktu key di-skip karena quota (cooldown 60 detik)
const skipUntil = {};

/**
 * Ambil key yang tersedia sekarang (belum kena quota)
 * @returns {string|null} API key aktif, atau null jika semua exhausted
 */
function getActiveKey() {
    const now = Date.now();
    
    // Cari key yang belum di-skip atau sudah melewati cooldown-nya
    for (let i = 0; i < rawKeys.length; i++) {
        const idx = (currentIndex + i) % rawKeys.length;
        const key = rawKeys[idx];
        
        if (!skipUntil[key] || now > skipUntil[key]) {
            currentIndex = idx;
            return key;
        }
    }
    
    return null; // Semua key sedang di-cooldown
}

/**
 * Tandai key sebagai rate-limited, pindah ke key berikutnya
 * @param {string} key - Key yang kena limit
 * @param {number} cooldownMs - Durasi cooldown (default 60 detik)
 */
function markKeyExhausted(key, cooldownMs = 60_000) {
    skipUntil[key] = Date.now() + cooldownMs;
    console.warn(`[GEMINI] Key ...${key.slice(-6)} kena limit. Cooldown ${cooldownMs/1000}s. Ganti key.`);
    
    // Pindah ke key berikutnya
    currentIndex = (currentIndex + 1) % rawKeys.length;
}

/**
 * Status semua key (untuk debugging)
 */
function getKeyStats() {
    const now = Date.now();
    return rawKeys.map((k, i) => {
        const remaining = skipUntil[k] ? Math.max(0, Math.ceil((skipUntil[k] - now) / 1000)) : 0;
        return {
            index: i,
            keySuffix: `...${k.slice(-6)}`,
            status: remaining > 0 ? `⏳ cooldown ${remaining}s` : '✅ aktif',
            active: i === currentIndex
        };
    });
}

export { getActiveKey, markKeyExhausted, getKeyStats, rawKeys };
