import { GoogleGenerativeAI } from '@google/generative-ai';
import { getActiveKey, markKeyExhausted } from '../lib/geminiRotator.js';

/**
 * Command AI menggunakan Gemini dengan multi-key rotation otomatis
 */
export default {
    name: 'ai',
    description: 'Tanya jawab dengan AI Gemini (Cost: 3 Limit)',
    execute: async (sock, sender, args, { from, pushName, msg, db }) => {
        // 1. Gabungkan argumen menjadi satu prompt
        const prompt = args.join(' ');

        // 2. Validasi input
        if (!prompt) {
            return await sock.sendMessage(from, { 
                text: "Masukkan pertanyaan.\nContoh: *.ai apa itu javascript?*" 
            }, { quoted: msg });
        }

        // 3. Logging di terminal
        console.log(`[AI CMD] user: ${pushName} | text: ${prompt}`);

        // 4. Ambil persona
        const personaKey = db.getPersona(from);
        const personas = db.getPersonas();
        const systemInstruction = personas[personaKey] || personas['default'] || "Kamu adalah asisten yang cerdas.";

        // 5. Coba semua key yang tersedia (max retry = jumlah key)
        const MAX_RETRIES = 5;
        let lastError = null;

        for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
            const apiKey = getActiveKey();

            if (!apiKey) {
                await sock.sendMessage(from, {
                    text: "⚠️ *Semua API key sedang cooldown.*\nCoba lagi dalam 1 menit ya!"
                }, { quoted: msg });
                return;
            }

            try {
                const genAI = new GoogleGenerativeAI(apiKey);
                const aiModel = genAI.getGenerativeModel({ 
                    model: "gemini-flash-latest",
                    systemInstruction: systemInstruction
                });

                const result = await aiModel.generateContent(prompt);
                const response = result.response.text();

                await sock.sendMessage(from, { text: response }, { quoted: msg });
                return; // Sukses, selesai

            } catch (err) {
                lastError = err;
                const msg_err = err.message || '';

                if (msg_err.includes('429') || msg_err.includes('RESOURCE_EXHAUSTED') || msg_err.includes('quota')) {
                    // Key ini kena limit, tandai dan coba key berikutnya
                    markKeyExhausted(apiKey);
                    continue;
                }

                if (msg_err.includes('503') || msg_err.includes('overloaded')) {
                    // Server overload, bukan masalah key — langsung kasih tau user
                    await sock.sendMessage(from, {
                        text: "⚠️ *Server AI Sedang Sibuk (503)*\nGoogle Gemini kelebihan beban. Coba lagi sebentar lagi."
                    }, { quoted: msg });
                    return;
                }

                // Error lain (bukan quota) — langsung stop
                break;
            }
        }

        // Jika sampai sini, semua retry gagal
        console.error("[AI CMD Error]", lastError?.message);
        await sock.sendMessage(from, {
            text: "❌ Maaf, layanan AI sedang mengalami gangguan.\nSilakan coba beberapa saat lagi."
        }, { quoted: msg });
    }
};
