import fs from 'fs';

export default {
    name: 'menu',
    execute: async (sock, sender, args, { from, pushName, isOwner, db }) => {
        const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        const type = args[0] ? args[0].toLowerCase() : 'all';
        
        // Ambil versi terbaru dari updates.json
        let version = '3.6.2';
        try {
            const updates = JSON.parse(fs.readFileSync('./lib/updates.json'));
            if (updates.length > 0) version = updates[0].version;
        } catch (e) {}

        const header = `╭─── 🌌 *GLIXER MULTIVERSE V${version}* ───
│ 
│ 👋 *Halo, ${pushName}!*
│ 🕒 *Waktu:* ${time} WIB
│ 🔓 *Status:* ${isOwner ? 'OWNER 👑' : 'VERIFIED ✅'}
│ `;

        const footer = `\n╰─── 💫 *Antigravity Engine* ───`;

        const rpgMenu = `├─ ⚔️ *RPG ADVENTURE*
│ ◦ .hunt (Cari Monster)
│ ◦ .dungeon (Explore Area)
│ ◦ .miniboss (Elite Monster)
│ ◦ .boss (World Boss Battle)
│ ◦ .quest (Daily Missions)
│ ◦ .revive (Bangkit dari Kematian)
│ 
├─ 👤 *HERO STATS*
│ ◦ .profilerpg (Image Card)
│ ◦ .statrpg (Detail Attributes)
│ ◦ .inspect [tag] (Intip Player)
│ ◦ .inventory / .inv (Tas)
│ ◦ .balance / .limit (Keuangan)
│ ◦ .leaderboard (Rank)
│ ◦ .lbmythic (Mythic Hall)
│ ◦ .settitle (Custom Title)
│ ◦ .verify (Daftar Akun)
│ 
├─ ⚒️ *CRAFTING & FORGE*
│ ◦ .recipes (Daftar Resep)
│ ◦ .craft [nama] (Buat Item)
│ ◦ .enhance (Perkuat Gear)
│ ◦ .listitem [rarity] (Katalog)
│ 
├─ 🤝 *TRADE & MARKET*
│ ◦ .market (Bursa Pemain)
│ ◦ .sellmarket (Posting Item)
│ ◦ .buymarket (Beli Item)
│ ◦ .cancelmarket (Tarik Item)
│ ◦ .bounty [set/list] (Sayembara)
│ ◦ .trade [tag] (Tukar Barang)
│ ◦ .accepttrade / .rejecttrade
│ 
├─ 💰 *ECONOMY & GEAR*
│ ◦ .shop (Toko System)
│ ◦ .buy [item] (Beli Barang)
│ ◦ .sell [item] (Jual Barang)
│ ◦ .use / .equip (Pakai Item)
│ ◦ .unequip (Lepas Item)
│ ◦ .loan (Pinjaman Bank)
│ ◦ .sellrarity (Bulk Sell)
│ ◦ .duel [tag] (Battle Pemain)
│ 
├─ 🎁 *REWARDS & INFO*
│ ◦ .daily / .monthly / .claim
│ ◦ .heal (Isi HP/Darah)
│ ◦ .limitinfo (Sistem Limit)
│ ◦ .gacharpg / .pull (Gacha)
│ ◦ .rpgchance (Lihat Peluang)
│ ◦ .netrpg (Cek Kekayaan)
│ ◦ .inforpg (Panduan RPG)
│ ◦ .infoboss (Info Boss World)
│ ◦ .donasi (Dukung Operasional) 🌟\n`;

        const groupMenu = `├─ 🛡️ *PROTECTION*
│ ◦ .antilink [on/off]
│ ◦ .badword [on/off]
│ ◦ .antispam [on/off]
│ ◦ .on / .off (Bot Control)
│ 
├─ 🤝 *AUTOMATION*
│ ◦ .welcome [on/off]
│ ◦ .left [on/off]
│ ◦ .mute [on/off]
│ ◦ .absen (Daftar Hadir)\n`;

        const adminMenu = `├─ 👥 *ADMIN TOOLS*
│ ◦ .kick [tag/reply]
│ ◦ .promote [tag]
│ ◦ .demote [tag]
│ ◦ .setppgc [reply foto]
│ ◦ .accmem (Acc Member)
│ ◦ .hidetag [teks]
│ ◦ .tagall [teks]
│ ◦ .totag [reply pesan]
│ ◦ .groupinfo / .gcinfo (Detail Grup)
│ ◦ .listgroup (Grup Terdaftar)
│ ◦ .delete / .del (Hapus Pesan)
│ ◦ .open / .close (Buka/Tutup GC)
│ ◦ .linkgc / .link (Invite Link)
│ ◦ .revokelink\n`;
        const newMenu = `├─ 🆕 *COMMAND BARU*
│ 
├─ 🛠️ *AI & UTILITIES*
│ ◦ .expand [link] (Cek Link Asli/Redirect)
│ ◦ .qr [teks/link] (Buat QR Code)
│ ◦ .kalkulator [ekspresi] (Hitung Cepat & Aman)
│ ◦ .shorturl [link] (Persingkat Link)
│ ◦ .fancy [teks] (Font Unik & Stylish)
│ ◦ .ip [ip/domain] (Pelacak IP & Domain)
│ ◦ .ssweb [url] (Screenshot Website)
│ ◦ .translate [lang] [teks] (Terjemahkan Teks)
│ ◦ .weather [kota] (Info Cuaca Real-time)
│ ◦ .reminder [waktu] [pesan] (Pengingat Otomatis)
│ 
├─ 📚 *EDUKASI & KAMUS*
│ ◦ .kamus [kata inggris] (Kamus & Sinonim)
│ ◦ .kbbi [kata] (Definisi KBBI Resmi)
│ ◦ .wiki [kata kunci] (Ensiklopedia)
│ ◦ .country [negara] (Detail Geografi Negara)
│ ◦ .libur [nama bulan] (Hari Libur Nasional)
│ ◦ .sholat [nama kota] (Jadwal Sholat Harian)
│ 
├─ 🌟 *GAYA HIDUP & HIBURAN*
│ ◦ .resep [nama makanan] (Resep Lengkap)
│ ◦ .crypto [nama koin] (Harga Koin Real-time)
│ ◦ .lirik [judul lagu] (Teks Lirik Lagu)
│ ◦ .film [judul film] (Informasi Film/Serial)
│ ◦ .quotes [en/id] (Kutipan Bijak & Motivasi)
│ ◦ .pantun [kategori] (Pantun Tradisional)\n`;


        const miscMenu = `├─ 🤖 *AI & TOOLS*
│ ◦ .start (Welcome Home)
│ ◦ .profile (User Identity)
│ ◦ .ai [pertanyaan]
│ ◦ .hd [reply foto] (HD Image)
│ ◦ .brat [teks] (Viral Sticker)
│ ◦ .afk [alasan] (Mode AFK)
│ ◦ .ping (System Monitor)
│ ◦ .stalker [id/user] (Game ID)
│ ◦ .stalkig [user] (Instagram)
│ ◦ .stalktiktok [user] (TikTok)
│ ◦ .aiimg [prompt] (AI Image)
│ ◦ .tts [teks] (Suara AI)
│ ◦ .kbbi [kata] (Definisi KBBI)
│ ◦ .wiki [kata kunci] (Ensiklopedia)
│ ◦ .fancy [teks] (Font Unik)
│ ◦ .country [negara] (Info Negara)
│ ◦ .translate [lang] [teks] (Terjemahkan)
│ ◦ .weather [kota] (Info Cuaca)
│ ◦ .reminder [waktu] [pesan] (Pengingat)
│ ◦ .infobot (Tentang Glixer)
│ ◦ .reporterror [pesan]
│ 
├─ 🌟 *NEW BATCH UTILITIES*
│ ◦ .resep [nama makanan] (Resep Masakan)
│ ◦ .crypto [koin] (Harga Kripto Real-time)
│ ◦ .lirik [judul lagu] (Cari Lirik Lagu)
│ ◦ .film [judul film] (Info Film/Serial)
│ ◦ .kalkulator [ekspresi] (Hitung Cepat & Aman)
│ 
├─ 📥 *DOWNLOADER & CONVERTER*
│ ◦ .yt (YouTube Search)
│ ◦ .tt (TikTok Video)
│ ◦ .ig (Instagram Feed)
│ ◦ .pin (Pinterest Search)
│ ◦ .aio [url] (AIO Downloader)
│ ◦ .fb [url] (FB Downloader)
│ ◦ .twitter [url] (X Downloader)
│ ◦ .threads [url] (Threads DL)
│ ◦ .rvo [reply vo] (Anti View Once)
│ ◦ .removebg [reply foto] (Hapus BG)
│ ◦ .sticker / .s (Sticker Maker)
│ ◦ .smeme [atas | bawah] (Meme Sticker)
│ ◦ .svid (Video to Sticker)
│ ◦ .tovid (Sticker to Video)
│ ◦ .topic (Sticker to Photo)\n`;

        const gameMenu = `├─ 🎲 *INTERACTIVE GAMES*
│ ◦ .tictactoe [tag] (Duel TTT)
│ ◦ .math (Kuis Matematika)
│ ◦ .tebakgambar (Quiz Gambar)
│ ◦ .caklontong (Quiz Sulit)
│ ◦ .family100 (Populer)
│ ◦ .tebakbom (Guess Bomb)
│ ◦ .snakes (Ular Tangga)
│ ◦ .suit (RPS Game)
│ ◦ .cattail (Bet Cat/Tail)
│ 
├─ 🧿 *FUN & RANDOM*
│ ◦ .tebak (Hub Game)
│ ◦ .kodam [nama] (Cek Kodam)
│ ◦ .truth (Jujur)
│ ◦ .dare (Tantangan)
│ ◦ .tebakkata (Quiz Teks)
│ ◦ .tebakhewan (Quiz Fauna)
│ ◦ .tebakbendera (Geografi)
│ ◦ .tebaklagu (Judul Lagu)
│ ◦ .tebakkalimat (Lengkapi)
│ ◦ .tebakangka (RNG)
│ ◦ .primbon [query]
│ 
├─ 📰 *NEWS & INFO*
│ ◦ .news (Berita Terbaru)
│ ◦ .infogempa (Data BMKG)\n`;

        const ownerMenu = `├─ 👑 *OWNER COMMANDS*
│ ◦ .botstats (Analytics)
│ ◦ .maintenance [on/off]
│ ◦ .event [type] [mult]
│ ◦ .bc [gc/user/all] (Broadcast)
│ ◦ .godmode [on/off]
│ ◦ .restartuser [tag]
│ ◦ .addexp / .addlevel
│ ◦ .addmoney / .giveitem
│ ◦ .givelimit / .giveall
│ ◦ .takeitem / .resetchar
│ ◦ .resetcoinsall
│ ◦ .resetdungeon [tag]
│ ◦ .resetplayer [tag]
│ ◦ .resetlevel [tag]
│ ◦ .setppbot / .selfmode
│ ◦ .setpersona [type] (Gaya Bot)
│ ◦ .updatebot / .bcgc
│ ◦ .reload (Refresh CMD)
│ ◦ .setownergroup [tag]
│ ◦ .setdonate [jumlah]
│ ◦ .testowner / .debug\n`;

        let finalMenu = header;

        if (type === 'rpg') {
            finalMenu += rpgMenu;
        } else if (type === 'group') {
            finalMenu += groupMenu;
        } else if (type === 'admin') {
            finalMenu += adminMenu;
        } else if (type === 'owner') {
            if (!isOwner) return sock.sendMessage(from, { text: '❌ Menu ini hanya untuk Owner.' });
            finalMenu += ownerMenu;
        } else if (type === 'games') {
            finalMenu += gameMenu;
        } else if (type === 'misc') {
            finalMenu += miscMenu;
        } else if (type === 'new') {
            finalMenu += newMenu;
        } else if (type === 'f' || type === 'full') {
            finalMenu += rpgMenu + groupMenu + adminMenu + newMenu + miscMenu + gameMenu + (isOwner ? ownerMenu : '');
        } else {
            // MAIN MENU (SUMMARY)
            finalMenu += `✨ *MAIN CATEGORIES*
│ 
│ ◦ *.menu rpg* (Dunia Petualangan)
│ ◦ *.menu group* (Setelan Grup)
│ ◦ *.menu admin* (Fitur Moderasi)
│ ◦ *.menu games* (Game & Hiburan)
│ ◦ *.menu misc* (Fitur AI & Tools)
│ ◦ *.menu new* (Fitur Baru Hari Ini)
│ ◦ *.menu f* (Semua Fitur)
${isOwner ? '│ ◦ *.menu owner* (Kontrol Owner)\n' : ''}│ 
│ 💡 _Ketik .menu [nama] untuk masuk._`;
        }

        // Donation Bar at Bottom
        const settings = db.getSettings();
        const donation = settings.donation || { goal: 200000, current: 0 };
        const percent = Math.min(100, Math.floor((donation.current / donation.goal) * 100));
        const barLength = 10;
        const filled = Math.round((percent / 100) * barLength);
        const bar = '█'.repeat(filled) + '░'.repeat(barLength - filled);
        
        finalMenu += `\n\n📊 *MAINTENANCE GOAL* 📊\n` +
                     `│ [${bar}] ${percent}%\n` +
                     `│ Rp ${donation.current.toLocaleString('id-ID')} / Rp ${donation.goal.toLocaleString('id-ID')}\n` +
                     `╰─── 💫 *Antigravity Engine* ───`;

        await sock.sendMessage(from, { text: finalMenu });
    }
};
