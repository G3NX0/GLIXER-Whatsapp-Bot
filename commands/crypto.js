import axios from 'axios';

// Pemetaan simbol koin populer ke ID unik CoinGecko
const coinMap = {
    'btc': 'bitcoin',
    'eth': 'ethereum',
    'sol': 'solana',
    'doge': 'dogecoin',
    'ada': 'cardano',
    'xrp': 'ripple',
    'bnb': 'binancecoin',
    'dot': 'polkadot',
    'matic': 'matic-network',
    'trx': 'tron',
    'ltc': 'litecoin',
    'link': 'chainlink',
    'avax': 'avalanche-2',
    'uni': 'uniswap',
    'shib': 'shiba-inu',
    'pepe': 'pepe',
    'ton': 'the-open-network',
    'near': 'near',
    'apt': 'aptos',
    'sui': 'sui',
    'wld': 'worldcoin-wld'
};

/**
 * .crypto [koin] - Cek harga cryptocurrency terkini
 * API: CoinGecko Simple Price
 */
export default {
    name: 'crypto',
    aliases: ['koin', 'harga'],
    description: 'Menampilkan harga koin kripto terupdate beserta persentase perubahan 24 jam',
    execute: async (sock, sender, args, { from, msg }) => {
        let query = args.join(' ').trim().toLowerCase();
        if (!query) return sock.sendMessage(from, { text: '⚠️ Masukkan nama/simbol koin!\nContoh: *.crypto btc* atau *.crypto solana*' });

        await sock.sendMessage(from, { react: { text: '🪙', key: msg.key } });

        // Ubah simbol ke ID CoinGecko jika terdaftar di map
        const coinId = coinMap[query] || query;

        try {
            const res = await axios.get(`https://api.coingecko.com/api/v3/simple/price`, {
                params: {
                    ids: coinId,
                    vs_currencies: 'usd,idr',
                    include_24hr_change: 'true'
                },
                timeout: 10000,
                headers: { 'User-Agent': 'WhatsAppBot/1.0' }
            });

            const data = res.data[coinId];
            if (!data) {
                await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
                return sock.sendMessage(from, { text: `❌ Aset kripto *"${args.join(' ')}"* tidak ditemukan di database. Pastikan nama koin/simbol tepat.` });
            }

            const change24h = data.usd_24h_change || 0;
            const emojiChange = change24h >= 0 ? '📈' : '📉';
            const signChange = change24h >= 0 ? '+' : '';
            const statusChange = change24h >= 0 ? 'Naik' : 'Turun';

            const nameCapitalized = coinId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

            let result = `╭━━━〔 🪙 *MONITOR CRYPTO* 〕━━━⬣\n┃\n`;
            result += `┃ 📌 *Aset:* ${nameCapitalized} (${query.toUpperCase()})\n`;
            result += `┃\n`;
            result += `┃ 💵 *Harga USD :* $${data.usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}\n`;
            result += `┃ 🇮🇩 *Harga IDR :* Rp${data.idr.toLocaleString('id-ID')}\n`;
            result += `┃\n`;
            result += `┃ ${emojiChange} *24j Perubahan:* ${signChange}${change24h.toFixed(2)}% (${statusChange})\n`;
            result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
            result += `_Powered by Glixer Bot | CoinGecko_`;

            await sock.sendMessage(from, { text: result }, { quoted: msg });
            await sock.sendMessage(from, { react: { text: '✅', key: msg.key } });
        } catch (e) {
            console.error('[CRYPTO ERROR]', e.message);
            await sock.sendMessage(from, { react: { text: '❌', key: msg.key } });
            await sock.sendMessage(from, { text: `❌ Gagal mengambil data koin. Coba lagi beberapa saat lagi (CoinGecko rate limit).` });
        }
    }
};
