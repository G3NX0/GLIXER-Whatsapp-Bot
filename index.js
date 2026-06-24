import { 
    makeWASocket, 
    useMultiFileAuthState, 
    DisconnectReason, 
    fetchLatestBaileysVersion, 
    makeCacheableSignalKeyStore,
    jidNormalizedUser,
    downloadContentFromMessage
} from '@whiskeysockets/baileys';
import qrcode from 'qrcode-terminal';
import pino from 'pino';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import config from './config.js'; // Phase 3: Import Config
import { isOwner as checkOwner, parseJid } from './lib/utils.js';
import db from './lib/db.js'; // Phase 6: Import Database
import { getLevelBenefit } from './lib/rpg.js'; // Phase 7: RPG Utils
import { processLoan } from './lib/bank.js'; 
import { startServer, logMessage } from './lib/server.js';
import 'dotenv/config'; // Load .env variables


// Setup __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize logger
const logger = pino({ level: 'info' });

// Override console methods to stop libsignal from spamming warnings
console.info = () => {};
const suppressSpam = (originalFn) => {
    return function (...args) {
        const msg = args[0];
        if (typeof msg === 'string' && (
            msg.includes('Decrypted message with closed session') ||
            msg.includes('Bad MAC') ||
            msg.includes('Failed to decrypt message with any known session')
        )) {
            return;
        }
        originalFn.apply(console, args);
    };
};
console.log = suppressSpam(console.log);
console.warn = suppressSpam(console.warn);
console.error = suppressSpam(console.error);


// --- GLOBAL ERROR HANDLING (Anti-Crash) ---
const notifyOwnerError = async (title, detail) => {
    if (!globalSock || !config.owners?.[0]) return;
    try {
        const ownerJid = config.owners[0];
        const time = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });
        await globalSock.sendMessage(ownerJid, {
            text: `🚨 *[BOT ERROR ALERT]* 🚨\n\n` +
                  `⚠️ *Tipe:* ${title}\n` +
                  `🕒 *Waktu:* ${time} WIB\n\n` +
                  `📋 *Detail:*\n${String(detail).slice(0, 800)}`
        });
    } catch (_) { /* Jangan crash jika notif gagal */ }
};

process.on('uncaughtException', (err) => {
    console.error(' [CRITICAL ERROR] Uncaught Exception:', err.message);
    console.error(err.stack);
    notifyOwnerError('Uncaught Exception', `${err.message}\n\n${err.stack?.slice(0, 500) || ''}`);
    // Don't exit, just log it.
});

process.on('unhandledRejection', (reason, promise) => {
    console.error(' [CRITICAL ERROR] Unhandled Rejection at:', promise, 'reason:', reason);
    notifyOwnerError('Unhandled Rejection', String(reason));
});

// Ensure DB is saved on exit
process.on('SIGINT', () => {
    console.log('\n[SHUTDOWN] Saving database before exit...');
    db.saveNow();
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n[SHUTDOWN] Saving database before exit...');
    db.saveNow();
    process.exit(0);
});

// Global State (Phase 5)
const commands = new Map();
const cooldowns = new Map(); 
const sessions = {};
const activeGames = new Map(); // Untuk menyimpan jawaban game yang sedang aktif
global.tradeRequests = new Map(); // Untuk menyimpan tawaran trade aktif

// Global sock reference untuk error notification
let globalSock = null;

/**
 * Load all commands from the commands folder
 */
async function loadCommands() {
    const commandsPath = path.join(__dirname, 'commands');
    if (!fs.existsSync(commandsPath)) fs.mkdirSync(commandsPath);

    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        try {
            const filePath = path.join(commandsPath, file);
            const commandModule = await import(pathToFileURL(filePath).href);
            const command = commandModule.default;

            if (command && command.name && typeof command.execute === 'function') {
                commands.set(command.name, command);
                // Register aliases (New v11.1)
                if (command.aliases && Array.isArray(command.aliases)) {
                    for (let alias of command.aliases) {
                        commands.set(alias, command);
                    }
                }
                logger.info(`Loaded command: ${command.name}`);
            } else {
                logger.warn(`Skipped invalid command file: ${file}`);
            }
        } catch (e) {
            logger.error(`Failed to load command from ${file}: ${e.message}`);
        }
    }
}

/**
 * Session Pruning: Menghapus pre-keys lama untuk mencegah bloat (Transaction Failed error)
 * Baileys menyimpan ribuan file kecil yang bisa membuat Windows melambat/error.
 */
async function prunePreKeys() {
    const sessionPath = path.join(__dirname, 'session');
    if (!fs.existsSync(sessionPath)) return;

    try {
        const files = fs.readdirSync(sessionPath);
        const preKeys = files.filter(f => f.startsWith('pre-key-'));
        
        // Simpan hanya 100 pre-key terbaru
        if (preKeys.length > 100) {
            console.log(`[SESSION] Pruning ${preKeys.length - 100} old pre-keys...`);
            
            // Urutkan berdasarkan waktu modifikasi (terlama dulu)
            const preKeyFiles = preKeys.map(name => ({
                name,
                time: fs.statSync(path.join(sessionPath, name)).mtime.getTime()
            })).sort((a, b) => a.time - b.time);

            const toDelete = preKeyFiles.slice(0, preKeys.length - 100);
            for (const file of toDelete) {
                try {
                    fs.unlinkSync(path.join(sessionPath, file.name));
                } catch (e) {
                    // Abaikan jika file sedang dikunci
                }
            }
            console.log(`[SESSION] Done pruning.`);
        }
    } catch (e) {
        console.error(`[SESSION ERROR] Failed to prune pre-keys:`, e.message);
    }
}

/**
 * Auto-Backup Database: Mengirim database ke Owner setiap 24 jam.
 */
async function startAutoBackup(sock) {
    const ownerJid = config.owners[0]; 
    if (!ownerJid) return;

    console.log('[BACKUP] Auto-backup scheduled every 24 hours.');
    setInterval(async () => {
        try {
            console.log('[BACKUP] Starting auto-backup...');
            const dbPath = path.join(__dirname, 'database.json');
            
            if (fs.existsSync(dbPath)) {
                await sock.sendMessage(ownerJid, { 
                    document: fs.readFileSync(dbPath), 
                    fileName: `database_backup_${new Date().toLocaleDateString('id-ID').replace(/\//g, '-')}.json`,
                    mimetype: 'application/json',
                    caption: `📦 *AUTO-BACKUP DATABASE*\n\nTanggal: ${new Date().toLocaleString('id-ID')}\nStatus: Aman ✅`
                });
                console.log('[BACKUP] Backup sent to owner successfully.');
            }
        } catch (err) {
            console.error('[BACKUP ERROR]', err.message);
        }
    }, 24 * 60 * 60 * 1000);
}



/**
 * Helper untuk mengambil hanya angka dari JID
 */
const getDigits = (jid) => {
    if (!jid || typeof jid !== 'string') return '';
    return jid.split('@')[0].split(':')[0].replace(/\D/g, '');
};

/**
 * Helper untuk menghitung jarak perbedaan string (Levenshtein Distance)
 * Digunakan untuk fitur "Did You Mean?"
 */
const editDistance = (s1, s2) => {
    s1 = s1.toLowerCase();
    s2 = s2.toLowerCase();
    let costs = new Array();
    for (let i = 0; i <= s1.length; i++) {
        let lastValue = i;
        for (let j = 0; j <= s2.length; j++) {
            if (i == 0) costs[j] = j;
            else {
                if (j > 0) {
                    let newValue = costs[j - 1];
                    if (s1.charAt(i - 1) != s2.charAt(j - 1))
                        newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
                    costs[j - 1] = lastValue;
                    lastValue = newValue;
                }
            }
        }
        if (i > 0) costs[s2.length] = lastValue;
    }
    return costs[s2.length];
};

/**
 * Check if sender is an owner
 */
const isOwner = (sender) => {
    if (!sender) return false;
    const senderDigits = getDigits(sender);
    const ownerDigitsList = config.owners.map(o => getDigits(o));
    return ownerDigitsList.includes(senderDigits);
};

/**
 * Main function to initialize the WhatsApp bot connection
 */
async function connectToWhatsApp() {
    const startTime = Math.floor(Date.now() / 1000); // Waktu mulai bot (detik)
    db.load(); // Load database into memory
    await loadCommands();
    await prunePreKeys(); // Bersihkan sampah session sebelum connect

    const { state, saveCreds } = await useMultiFileAuthState('session');
    const { version, isLatest } = await fetchLatestBaileysVersion();
    logger.info(`Using Baileys v${version.join('.')}${isLatest ? ' (latest)' : ''}`);

    const sock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' })),
        },
        generateHighQualityLinkPreview: true,
    });
    globalSock = sock; // Simpan referensi global untuk notifikasi error

    // Handle Connection Updates
    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            logger.info('Scan the QR code below to connect:');
            qrcode.generate(qr, { small: true });
        }

        if (connection === 'close') {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const isLoggedOut = statusCode === DisconnectReason.loggedOut;

            if (isLoggedOut) {
                // --- AUTO-RECOVERY: Hapus sesi lama, minta QR baru ---
                console.log('\n⚠️ [SESSION EXPIRED] WhatsApp logged out! Menghapus sesi lama...');
                const sessionDir = path.join(__dirname, 'session');
                try {
                    // Hapus hanya creds.json agar tidak kehilangan semua data sesi
                    const credsPath = path.join(sessionDir, 'creds.json');
                    if (fs.existsSync(credsPath)) fs.unlinkSync(credsPath);
                    console.log('🗑️ [SESSION] creds.json dihapus. QR baru akan muncul.');
                } catch (e) {
                    console.error('[SESSION ERROR] Gagal hapus creds:', e.message);
                }
                // Reconnect setelah jeda singkat untuk generate QR baru
                setTimeout(() => {
                    console.log('🔄 [RECONNECT] Memulai ulang koneksi...');
                    connectToWhatsApp();
                }, 3000);
            } else {
                // Disconnect biasa (bukan logout) -> reconnect dengan jeda anti-loop
                const reason = lastDisconnect?.error?.message || 'Unknown';
                console.log(`⚡ [DISCONNECT] Alasan: ${reason} (Code: ${statusCode}). Reconnect dalam 3 detik...`);
                setTimeout(() => connectToWhatsApp(), 3000);
            }
        } else if (connection === 'open') {
            logger.info('WhatsApp connection is now OPEN');
            startAutoBackup(sock); // Mulai jadwal auto-backup
        }
    });

    sock.ev.on('creds.update', saveCreds);

    // Handle Incoming Calls (Auto Reject to Prevent Crash)
    sock.ev.on('call', async (calls) => {
        for (const call of calls) {
            if (call.status === 'offer') {
                const callFrom = call.from;
                const callId = call.id;
                const isVideo = call.isVideo;

                console.log(`[CALL] Incoming ${isVideo ? 'Video' : 'Voice'} call from ${callFrom.split('@')[0]}`);
                
                try {
                    // Tolak panggilan secara sistem
                    await sock.rejectCall(callId, callFrom);
                    
                    // Beri tahu si penelpon via chat pribadi
                    await sock.sendMessage(callFrom, { 
                        text: `⚠️ *AUTO REJECT CALL* ⚠️\n\nMaaf, bot tidak dapat menerima panggilan (Voice/Video).\nPanggilan kamu telah ditolak secara otomatis untuk menjaga stabilitas bot.\n\nSilakan gunakan perintah teks saja. Terimakasih! 🙏` 
                    });
                } catch (err) {
                    console.error("[CALL REJECT ERROR]", err.message);
                }
            }
        }
    });

    // Handle Group Participants Update (Welcome/Left)
    sock.ev.on('group-participants.update', async (anu) => {
        try {
            const { id, participants, action } = anu;
            const jidGroup = jidNormalizedUser(id);
            const groupData = db.getGroup(jidGroup);
            
            console.log(`[EVENT] Group Update: ${action} in ${jidGroup}`);

            let metadata;
            try {
                metadata = await sock.groupMetadata(jidGroup);
            } catch {
                return;
            }

            for (let jidParticipant of participants) {
                try {
                    const jid = jidNormalizedUser(jidParticipant);
                    const userNumber = jid.split('@')[0];
                    
                    if (action === 'add' && groupData.welcome?.status) {
                        let welcomeText = groupData.welcome.msg
                            .replace('@user', `@${userNumber}`)
                            .replace('@subject', metadata.subject);
                        
                        await sock.sendMessage(jidGroup, { 
                            text: welcomeText,
                            mentions: [jid]
                        });
                    } else if (action === 'remove' && groupData.left?.status) {
                        let leftText = groupData.left.msg
                            .replace('@user', `@${userNumber}`)
                            .replace('@subject', metadata.subject);
                        
                        await sock.sendMessage(jidGroup, { 
                            text: leftText,
                            mentions: [jid]
                        });
                    }
                } catch (err) {
                    console.error("[PARTICIPANT UPDATE ERROR]", err.message);
                }
            }
        } catch (err) {
            console.error("[GROUP UPDATE CRITICAL ERROR]", err.message);
        }
    });

    // Handle Incoming Messages
    sock.ev.on('messages.upsert', async (m) => {
        if (m.type !== 'notify' && m.type !== 'append') return;

        for (const msg of m.messages) {
            try {
                if (msg.key.fromMe) continue;

                // --- ANTI-STALE MESSAGE FILTER (NEW) ---
                // Abaikan pesan yang masuk saat bot sedang offline (backlog)
                // Konversi ke number dulu karena Baileys bisa return Long object
                const msgTime = typeof msg.messageTimestamp === 'object'
                    ? Number(msg.messageTimestamp?.low ?? msg.messageTimestamp)
                    : Number(msg.messageTimestamp);
                if (msgTime > 0 && msgTime < startTime) {
                    continue;
                }


                // 1. SMART MESSAGE PARSER (Anti-Crash)
                const from = msg.key.remoteJid;
                const sender = msg.key.participant || from;
                const body = (
                    msg.message?.conversation || 
                    msg.message?.extendedTextMessage?.text || 
                    msg.message?.imageMessage?.caption || 
                    msg.message?.videoMessage?.caption || 
                    ''
                ).trim();

                // Deteksi jika ada media
                const hasMedia = msg.message?.imageMessage || msg.message?.videoMessage || msg.message?.stickerMessage || msg.message?.documentWithCaptionMessage;

                // Abaikan jika tidak ada isi pesan DAN tidak ada media
                if (!body && !hasMedia) continue;

                // --- SPAM DOT FILTER ---
                // Abaikan jika pesan cuma berisi titik (misal: ".", "..", "...") agar bot nggak nyampah
                if (/^\.+$/.test(body)) continue;
                const isGroup = from.endsWith('@g.us');
                const senderNumber = sender.split('@')[0];
                const senderIsOwner = isOwner(sender);
                
                // --- EXCLUSIVITY FILTER: SELF MODE & DM CHECK ---
                const settings = db.getSettings();
                
                // 1. Global Self Mode (Hanya Owner yang bisa pakai bot di mana saja)
                if (settings.selfMode && !senderIsOwner) {
                    continue; 
                }

                // 2. DM Filter (One-Time Response & Block for non-owners)
                if (!isGroup && !senderIsOwner) {
                    const userData = db.getUser(sender, msg.pushName || 'User');
                    
                    if (!userData.dmResponded) {
                        await sock.sendMessage(from, { 
                            text: `👋 *HALO!* \n\nMaaf, bot ini *tidak dapat digunakan di chat pribadi* demi menjaga privasi owner dan menghemat penggunaan memori bot.\n\nSilakan tambahkan bot ke dalam grup atau gunakan bot di grup yang sudah ada untuk menikmati fitur-fiturnya.\n\n_Pesan ini hanya muncul 1x. Chat selanjutnya tidak akan direspon._` 
                        });
                        db.updateUser(sender, { dmResponded: true });
                    }
                    return; 
                }
                
                const context = {
                    sender,
                    senderNumber,
                    isGroup,
                    isOwner: senderIsOwner,
                    pushName: msg.pushName || 'User',
                    from,
                    msg,
                    activeGames,
                    sessions,
                    db,
                    commands,
                    userData: db.getUser(sender, msg.pushName || 'User'),
                    groupMetadata: null, // Default null agar tidak undefined
                    isAdmins: false,
                    isBotAdmins: false
                };

                // --- BANK LOAN CHECK (NEW v4.1.9) ---
                const { userData: updatedUser, penaltyMessage } = processLoan(context.userData);
                if (penaltyMessage) {
                    db.updateUser(sender, updatedUser);
                    context.userData = updatedUser;
                    await sock.sendMessage(from, { text: penaltyMessage });
                } else if (updatedUser.loan.amount !== context.userData.loan.amount) {
                    db.updateUser(sender, updatedUser);
                    context.userData = updatedUser;
                }

                // Add Group Context if it's a group
                const groupData = isGroup ? db.getGroup(from) : null;
                if (isGroup) {
                    try {
                        const metadata = await sock.groupMetadata(from);
                        context.groupMetadata = metadata;
                        
                        const participants = metadata.participants || [];
                        const admins = participants.filter(p => p.admin).map(p => p.id);
                        
                        // Deteksi ID Bot (Cek JID dan LID)
                        const botJid = jidNormalizedUser(sock.user.id);
                        const botLid = sock.user.lid ? jidNormalizedUser(sock.user.lid) : null;
                        
                        context.isAdmins = admins.includes(sender);
                        
                        // Bot dianggap admin jika JID-nya ATAU LID-nya ada di daftar admin
                        context.isBotAdmins = admins.includes(botJid) || (botLid && admins.includes(botLid));
                        
                        // --- PROTECTION LOGIC ---
                        if (!context.isAdmins && !senderIsOwner) {
                            // 1. Antilink
                            if (groupData.antilink && body.match(/chat.whatsapp.com\/(?:invite\/)?([0-9a-zA-Z]{22})/i)) {
                                if (context.isBotAdmins) {
                                    await sock.sendMessage(from, { delete: msg.key });
                                    return await sock.sendMessage(from, { text: `🚫 *ANTILINK DETECTED*\n\nMaaf @${senderNumber}, dilarang mengirim link grup lain di sini!`, mentions: [sender] });
                                }
                            }

                            // 2. Badword
                            if (groupData.badwords && groupData.badwords.length > 0) {
                                const foundBadword = groupData.badwords.find(word => body.toLowerCase().includes(word.toLowerCase()));
                                if (foundBadword) {
                                    if (context.isBotAdmins) await sock.sendMessage(from, { delete: msg.key });
                                    return await sock.sendMessage(from, { text: `⚠️ *BADWORD DETECTED*\n\nJaga lisanmu @${senderNumber}! Kata *${foundBadword}* dilarang di grup ini.`, mentions: [sender] });
                                }
                            }
                        }
                    } catch (e) {
                        logger.error(`Failed to fetch metadata for ${from}: ${e.message}`);
                    }
                }

                // --- XP & LEVEL SYSTEM (Rate Limited: Every 15s) ---
                if (!context.userData.godMode) {
                    const now = Date.now();
                    const lastXp = context.userData.lastXpGain || 0;
                    if (now - lastXp > 15000) { 
                        const xpGain = Math.floor(Math.random() * 5) + 5;
                        const newXP = (context.userData.xp || 0) + xpGain;
                        const newLevel = Math.floor(Math.sqrt(newXP / 1500)) + 1; // REBALANCED FORMULA
                        
                        const updates = { 
                            xp: newXP, 
                            lastXpGain: now,
                            name: context.pushName 
                        };

                        // Level Up Detection
                        if (newLevel > (context.userData.level || 1)) {
                            updates.level = newLevel;
                            updates.limit = (context.userData.limit || 0) + 15; // Increased bonus
                            
                            let newRole = 'Newbie 🥉';
                            if (newLevel >= 71) newRole = 'The Immortal 👑';
                            else if (newLevel >= 41) newRole = 'Legendary Hero 💎';
                            else if (newLevel >= 21) newRole = 'Master User 🥇';
                            else if (newLevel >= 11) newRole = 'Elite Member 🥈';
                            updates.role = newRole;

                            const benefit = getLevelBenefit(newLevel);
                            await sock.sendMessage(from, { 
                                text: `🎊 *LEVEL UP!* 🎊\n\nSelamat *@${senderNumber}*, kamu naik ke *Level ${newLevel}*!\nRole: *${newRole}*\n\n🎁 *Benefit Baru:* \n_${benefit}_\n\nTerus gunakan bot untuk mendapatkan hadiah menarik.`,
                                mentions: [sender]
                            });

                            // Update Context for immediate use in same message
                            context.userData.level = newLevel;
                            context.userData.role = newRole;
                        }

                        if (senderIsOwner) updates.role = 'Owner';
                        db.updateUser(sender, updates);
                        context.userData.xp = newXP;
                    }
                }

                // 3. LOGGING
                console.log(`[MSG] from: ${context.pushName} (${senderNumber}) | group: ${isGroup} | text: ${body}`);
                logMessage({ from: context.pushName, sender: senderNumber, group: isGroup, text: body });

                // Update Group Name in DB if group (reuse existing metadata)
                if (isGroup && context.groupMetadata) {
                    db.updateGroup(from, { name: context.groupMetadata.subject });
                }

                // --- AFK HANDLER (Phase 10: Auto Reply & Auto Stop) ---
                
                // 1. Jika user yang AFK mengirim pesan -> Matikan AFK
                if (context.userData.afk?.status) {
                    const afkTime = context.userData.afk.time;
                    const duration = Date.now() - afkTime;
                    const hours = Math.floor(duration / 3600000);
                    const minutes = Math.floor((duration % 3600000) / 60000);
                    const seconds = Math.floor((duration % 60000) / 1000);
                    
                    let durationText = '';
                    if (hours > 0) durationText += `${hours} jam `;
                    if (minutes > 0) durationText += `${minutes} menit `;
                    durationText += `${seconds} detik`;

                    db.updateUser(sender, { 
                        afk: { status: false, reason: '', time: 0 } 
                    });

                    const afkPersona = db.getPersona(from);
                    const { personaResponse: afkPersonaResponse } = await import('./lib/utils.js');
                    const welcomeMsg = afkPersonaResponse(`👋 *WELCOME BACK!*\n\n@${senderNumber} sudah kembali online.\nMode AFK telah dimatikan.\n⏳ *Lama AFK:* ${durationText}`, afkPersona);

                    await sock.sendMessage(from, { 
                        text: welcomeMsg,
                        mentions: [sender]
                    }, { quoted: msg });
                }

                // 2. Jika ada yang me-mention user yang sedang AFK
                const mentionedJids = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
                // Juga cek jika mereply pesan seseorang yang sedang AFK
                const quotedSender = msg.message?.extendedTextMessage?.contextInfo?.participant;
                if (quotedSender) mentionedJids.push(quotedSender);

                // Hilangkan duplikat
                const uniqueMentions = [...new Set(mentionedJids)];

                for (let jid of uniqueMentions) {
                    const targetData = db.getUser(jid);
                    if (targetData.afk?.status && jid !== sender) {
                        const duration = Date.now() - targetData.afk.time;
                        const hours = Math.floor(duration / 3600000);
                        const mins = Math.floor((duration % 3600000) / 60000);
                        
                        let timeText = hours > 0 ? `${hours} jam ${mins} menit` : `${mins} menit`;
                        const persona = db.getPersona(from);
                        const { personaResponse } = await import('./lib/utils.js');
                        const afkNote = personaResponse(`🤫 *USER SEDANG AFK*\n\n@${jid.split('@')[0]} sedang tidak di tempat.\n📝 *Alasan:* ${targetData.afk.reason || 'Tanpa alasan'}\n⏳ *Sejak:* ${hours} jam ${mins} menit yang lalu.`, persona, 'afk');

                        await sock.sendMessage(from, { 
                            text: afkNote,
                            mentions: [jid]
                        }, { quoted: msg });
                    }
                }

                // 1. Check for Custom Keywords (Zenith v4)
                const keywords = db.getKeywords();
                const bodyLower = body.toLowerCase();
                if (keywords[bodyLower]) {
                    return await sock.sendMessage(from, { text: keywords[bodyLower] }, { quoted: msg });
                }

                // 2. Parse Command
                const prefix = config.prefix;
                if (!body.startsWith(prefix)) return;
                
                const args = body.slice(prefix.length).trim().split(/ +/);
                const commandName = args.shift().toLowerCase();
                
                // 3. Check if command is disabled (Zenith v4)
                const disabledCmds = db.getPlugins();
                if (disabledCmds.includes(commandName)) {
                    return; // Command is disabled, silent ignore
                }

                const command = commands.get(commandName);

                // --- BOT ON/OFF CHECK ---
                if (isGroup && groupData && !groupData.active && !['onglix', 'on', 'aktif'].includes(commandName)) {
                    return; // Bot benar-benar diam jika OFF
                }
                
                // --- MUTE CHECK ---
                if (isGroup && groupData && groupData.mute && !context.isAdmins && !senderIsOwner && commandName !== 'mute') {
                    return; // Bot diam jika di-mute
                }
                
                // --- MAINTENANCE CHECK ---
                const persona = db.getPersona(from);
                const { personaResponse } = await import('./lib/utils.js');
                if (settings.maintenance && !senderIsOwner && commandName !== 'menu') {
                    const maintMsg = personaResponse(`🛠️ *MAINTENANCE MODE* 🛠️\n\nMaaf, bot sedang dalam pemeliharaan sistem.\nSilakan coba lagi nanti.\n\n_Developer: @${config.owners[0].split('@')[0]}_`, persona);
                    return await sock.sendMessage(from, { 
                        text: maintMsg,
                        mentions: [config.owners[0]]
                    });
                }

                if (command) {
                    // --- REPAIR MODE CHECK ---
                    if (settings.repair.includes(command.name) && !senderIsOwner) {
                        const warning = personaResponse("🛠️ *SEDANG DIPERBAIKI* 🛠️\n\nMaaf, fitur ini sedang dalam proses perbaikan/maintenance. Silakan coba lagi nanti.", persona);
                        return await sock.sendMessage(from, { text: warning }, { quoted: msg });
                    }

                    // --- REGISTRATION CHECK ---
                    if (!context.userData.registered && !['verify', 'v', 'daftar', 'reg'].includes(commandName)) {
                        const regMsg = personaResponse(`❌ *AKSES DITOLAK* ❌\n\nHalo @${sender.split('@')[0]}, kamu belum terdaftar di database bot.\n\nSilakan daftar terlebih dahulu agar bot bisa mengenalimu:\nKetik: *.v NamaKamu*`, persona);
                        return await sock.sendMessage(from, { 
                            text: regMsg,
                            mentions: [sender]
                        });
                    }

                    // --- DEATH CHECK ---
                    if (context.userData.hp <= 0 && !['revive', 'bangkit', 'resetchar', 'ulang'].includes(commandName)) {
                        const deathMsg = personaResponse(`⚰️ *YOU ARE DEAD* ⚰️\n\nHalo @${sender.split('@')[0]}, karaktermu telah gugur dalam pertempuran.\n\nSilakan pilih langkah selanjutnya:\n1. *.revive* - Bayar Rp 2.000 untuk bangkit kembali.\n2. *.resetchar* - Ulang dari awal (Gratis).`, persona);
                        return await sock.sendMessage(from, { 
                            text: deathMsg,
                            mentions: [sender]
                        });
                    }

                    // --- LIMIT SYSTEM ---
                    const limitedCommands = ['yt', 'tt', 'ig', 'ai', 'pin', 'sticker', 'smeme', 'removebg', 'svid', 'tovid', 'stalker', 'igstalk', 'stalktiktok', 'rvo', 'aiimg', 'tts', 'ttsanime', 'aio', 'fb', 'twitter', 'threads', 'hd'];
                    const isLimited = limitedCommands.includes(command.name);
                    
                    if (isLimited && !senderIsOwner) {
                        let cost = 1;
                        
                        // Specific costs for heavy/API commands
                        if (command.name === 'yt') cost = 5;
                        if (command.name === 'tt') cost = 3;
                        if (command.name === 'ig') cost = 3;
                        if (command.name === 'pin') cost = 10;
                        if (command.name === 'ai') cost = 3;
                        if (command.name === 'removebg') cost = 20;
                        if (command.name === 'svid') cost = 5;
                        if (command.name === 'tovid') cost = 5;
                        if (command.name === 'stalker') cost = 3;
                        if (command.name === 'igstalk') cost = 3;
                        if (command.name === 'stalktiktok') cost = 3;
                        if (command.name === 'rvo') cost = 50;
                        if (command.name === 'aiimg') cost = 20;
                        if (command.name === 'smeme') cost = 10;
                        if (command.name === 'tts') cost = 5;
                        if (command.name === 'ttsanime') cost = 5;
                        if (command.name === 'aio') cost = 5;
                        if (command.name === 'fb') cost = 5;
                        if (command.name === 'twitter') cost = 5;
                        if (command.name === 'threads') cost = 5;
                        if (command.name === 'hd') cost = 10;
                        
                        const currentLimit = context.userData.limit || 0;
                        
                        if (currentLimit < cost) {
                            return await sock.sendMessage(from, { 
                                text: `❌ *LIMIT HABIS*\n\nSisa Limit: ${currentLimit}\nBiaya: ${cost}\n\nSilakan ketik *.claim* untuk mendapatkan +25 limit gratis!` 
                            });
                        }
                        
                        // Kurangi limit
                        db.updateUser(sender, { limit: currentLimit - cost });
                        context.userData.limit -= cost; // Update local context
                    }

                    // Check cooldown / Anti-Spam (Phase 3)
                    if (!senderIsOwner) {
                        const now = Date.now();
                        const timestamps = cooldowns.get(sender) || 0;
                        const cooldownAmount = command.cooldown || config.cooldown;

                        if (now < timestamps + cooldownAmount) {
                            const timeLeft = ((timestamps + cooldownAmount - now) / 1000).toFixed(1);
                            return await sock.sendMessage(from, { 
                                text: `Mohon tunggu ${timeLeft} detik sebelum menggunakan command lagi.` 
                            });
                        }
                        cooldowns.set(sender, now);
                    }

                    // 1. Group Only Check
                    if (command.groupOnly && !isGroup) {
                        return await sock.sendMessage(from, { text: 'Perintah ini hanya dapat digunakan di dalam Grup.' });
                    }

                    // 2. Admin Only Check
                    if (command.adminOnly && !context.isAdmins && !senderIsOwner) {
                        return await sock.sendMessage(from, { text: 'Perintah ini hanya dapat digunakan oleh Admin Grup.' });
                    }

                    // 3. Bot Admin Required Check
                    if (command.botAdminRequired && !context.isBotAdmins) {
                        return await sock.sendMessage(from, { text: 'Bot harus menjadi Admin untuk menggunakan perintah ini.' });
                    }

                    // Owner Only Check
                    if (command.ownerOnly && !senderIsOwner) {
                        return await sock.sendMessage(from, { 
                            text: 'Perintah ini hanya dapat digunakan oleh Owner bot.' 
                        });
                    }

                    try {
                        console.log(`[EXEC] Command: ${commandName} | User: ${senderNumber} | Group: ${isGroup}`);
                        
                        // --- STATISTICS ---
                        db.incrementCommand(command.name);

                        // Execute command with full context
                        await command.execute(sock, sender, args, { ...context, command: commandName });
                        console.log(`[SUCCESS] Command: ${commandName} completed.`);
                    } catch (err) {
                        console.error(`[EXEC ERROR] Command: ${commandName} | Error: ${err.message}`);
                        console.error(err.stack);
                        await sock.sendMessage(from, { text: 'Terjadi kesalahan saat mengeksekusi perintah.' });
                    }
                } else {
                    // 5. FALLBACK COMMAND (Did You Mean?)
                    let allCommandNames = [];
                    commands.forEach(cmd => {
                        allCommandNames.push(cmd.name);
                        if (cmd.aliases) allCommandNames.push(...cmd.aliases);
                    });

                    let closestMatch = '';
                    let minDistance = 99;

                    for (let name of allCommandNames) {
                        const distance = editDistance(commandName, name);
                        if (distance < minDistance) {
                            minDistance = distance;
                            closestMatch = name;
                        }
                    }

                    const persona = db.getPersona(from);
                    const { personaResponse } = await import('./lib/utils.js');

                    if (minDistance <= 2) {
                        const suggestion = personaResponse(`⚠️ *Command tidak ditemukan.*\n\nMaksud kamu: *.${closestMatch}*?`, persona);
                        return await sock.sendMessage(from, { text: suggestion });
                    } else {
                        const notFound = personaResponse('Command tidak ditemukan, ketik *.menu*', persona);
                        await sock.sendMessage(from, { text: notFound });
                    }
                }

                // --- SESSION HANDLER (Phase 8: Interactive Reports) ---
                if (sessions[sender]) {
                    const session = sessions[sender];
                    const contextInfo = msg.message?.extendedTextMessage?.contextInfo || 
                                       msg.message?.imageMessage?.contextInfo || 
                                       msg.message?.videoMessage?.contextInfo;
                    const isReply = contextInfo?.stanzaId === session.msgId;

                    if (isReply) {
                        if (session.type === 'report') {
                            const hasImage = msg.message?.imageMessage || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
                            
                            if (!hasImage) {
                                return await sock.sendMessage(from, { text: '❌ *GAGAL* ❌\n\nLaporan harus menyertakan gambar/screenshot error. Silakan coba lagi dengan melampirkan gambar.' });
                            }

                            const settings = db.getSettings();
                            if (!settings.ownerGroupId) {
                                return await sock.sendMessage(from, { text: '❌ *SISTEM ERROR* ❌\n\nOwner belum menyetel grup laporan. Silakan lapor manual ke Owner.' });
                            }

                            const reportText = body || "(User mengirim gambar tanpa teks/caption)";
                            const reportType = session.category.toUpperCase();
                            const ownerGroup = settings.ownerGroupId;
                            const mentions = config.owners;

                            let caption = `🚨 *NEW ${reportType} REPORT* 🚨\n\n`;
                            caption += `👤 *Reporter:* @${senderNumber}\n`;
                            caption += `📝 *Isi Laporan:* \n${reportText}\n\n`;
                            caption += `cc: ` + mentions.map(m => `@${m.split('@')[0]}`).join(' ');

                            const media = msg.message?.imageMessage || msg.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
                            const stream = await downloadContentFromMessage(media, 'image');
                            let buffer = Buffer.from([]);
                            for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);

                            await sock.sendMessage(ownerGroup, { text: `🔔 *NOTIFIKASI LAPORAN BARU* 🔔\nSedang mengunggah gambar laporan dari @${senderNumber}...`, mentions: [sender] });
                            await sock.sendMessage(ownerGroup, { image: buffer, caption: caption, mentions: [...mentions, sender] });
                            
                            delete sessions[sender];
                            return await sock.sendMessage(from, { text: '✅ *LAPORAN TERKIRIM* ✅\n\nTerimakasih atas laporannya! Owner akan segera meninjau masalah ini.' });
                        }
                    }
                }

                // --- GAME LISTENER (Phase 5) ---
                if (activeGames.has(from)) {
                    const gameData = activeGames.get(from);
                    
                    if (gameData.type === 'tictactoe') {
                        const isP1 = sender === gameData.p1;
                        const isP2 = sender === gameData.p2;
                        const isTurn = sender === gameData.turn;
                        const move = parseInt(body);

                        if ((isP1 || isP2) && isTurn && !isNaN(move) && move >= 1 && move <= 9) {
                            const index = move - 1;
                            if (gameData.board[index] !== '❌' && gameData.board[index] !== '⭕') {
                                gameData.board[index] = isP1 ? '❌' : '⭕';
                                gameData.turn = isP1 ? gameData.p2 : gameData.p1;

                                const winPatterns = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
                                let winner = null;
                                for (let p of winPatterns) if (gameData.board[p[0]] === gameData.board[p[1]] && gameData.board[p[1]] === gameData.board[p[2]]) winner = sender;

                                const isDraw = !winner && gameData.board.every(b => b === '❌' || b === '⭕');

                                if (winner || isDraw) {
                                    clearTimeout(gameData.timeout);
                                    activeGames.delete(from);
                                    let result = `⭕ *TIC TAC TOE* ❌\n\n${gameData.board[0]} | ${gameData.board[1]} | ${gameData.board[2]}\n${gameData.board[3]} | ${gameData.board[4]} | ${gameData.board[5]}\n${gameData.board[6]} | ${gameData.board[7]} | ${gameData.board[8]}\n\n`;
                                    if (winner) result += `🎉 *MENANG!* @${senderNumber} +Rp 1.000`;
                                    else result += `⚖️ *SERI!*`;
                                    if (winner) db.updateUser(winner, { money: (db.getUser(winner).money || 0) + 1000 });
                                    await sock.sendMessage(from, { text: result, mentions: [sender] });
                                } else {
                                    let board = `⭕ *TIC TAC TOE* ❌\n\n${gameData.board[0]} | ${gameData.board[1]} | ${gameData.board[2]}\n${gameData.board[3]} | ${gameData.board[4]} | ${gameData.board[5]}\n${gameData.board[6]} | ${gameData.board[7]} | ${gameData.board[8]}\n\nGiliran: @${gameData.turn.split('@')[0]}`;
                                    await sock.sendMessage(from, { text: board, mentions: [gameData.turn] });
                                }
                            }
                        }
                    } else if (gameData.type === 'family100') {
                        const userAns = body.toLowerCase().trim();
                        const answers = gameData.jawaban.map(a => a.toLowerCase());
                        if (answers.includes(userAns) && !gameData.found.includes(userAns)) {
                            gameData.found.push(userAns);
                            db.updateUser(sender, { money: (db.getUser(sender).money || 0) + 500 });
                            if (gameData.found.length === gameData.jawaban.length) {
                                clearTimeout(gameData.timeout);
                                activeGames.delete(from);
                                await sock.sendMessage(from, { text: `🎉 *LENGKAP!*\nSemua jawaban ditemukan.` });
                            } else {
                                await sock.sendMessage(from, { text: `✅ *BENAR!*\nSisa: ${gameData.jawaban.length - gameData.found.length} lagi.` });
                            }
                        }
                    } else {
                        const target = typeof gameData.jawaban === 'string' ? gameData.jawaban : gameData.jawaban[0];
                        if (body.toLowerCase() === target.toLowerCase()) {
                            clearTimeout(gameData.timeout);
                            activeGames.delete(from);
                            const reward = gameData.type === 'math' ? 500 : 1500;
                            db.updateUser(sender, { money: (db.getUser(sender).money || 0) + reward, xp: (db.getUser(sender).xp || 0) + 100 });
                            await sock.sendMessage(from, { text: `🎉 *BENAR!*\nJawaban: *${target}*\nHadiah: +Rp ${reward}` }, { quoted: msg });
                        }
                    }
                }
            } catch (err) {
                logger.error(`Critical loop error: ${err.message}`);
            }
        }
    });

    return sock;
}

connectToWhatsApp().then((sock) => {
    startServer(sock, commands);
}).catch((err) => {
    console.error('Failed to connect:', err.message);
});
