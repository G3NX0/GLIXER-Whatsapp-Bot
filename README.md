<div align="center">

# 🤖 WhatsApp Bot

**Bot WhatsApp multifungsi berbasis Node.js & Baileys**  
Dilengkapi sistem RPG, AI Gemini, ekonomi virtual, downloader media, dan 180+ command siap pakai.

![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green?style=flat-square&logo=node.js)
![Baileys](https://img.shields.io/badge/Baileys-v7-blue?style=flat-square)
![Commands](https://img.shields.io/badge/Commands-181-orange?style=flat-square)
![License](https://img.shields.io/badge/License-ISC-lightgrey?style=flat-square)

</div>

---

## ✨ Fitur Utama

| Kategori | Deskripsi |
|---|---|
| 🤖 **AI & Chat** | Tanya jawab dengan Google Gemini AI, persona dinamis, TTS |
| ⚔️ **RPG System** | Hunt, Dungeon, Boss Battle, Crafting, Trading, Gacha |
| 💰 **Ekonomi Virtual** | Balance, Shop, Market, Loan, Transfer, Daily/Monthly rewards |
| 📥 **Downloader** | YouTube, TikTok, Instagram, Facebook, Twitter/X, Threads, Pinterest |
| 🎮 **Mini Games** | Tebak gambar, TTT, Caklontong, Family 100, Snakes, Suit, Math |
| 🛡️ **Manajemen Grup** | Anti-link, Anti-spam, Badword filter, Welcome/Left message |
| 🛠️ **Utilitas** | Translate, Weather, QR Code, Screenshot web, Calculator, Reminder |
| 📚 **Edukasi** | KBBI, Wikipedia, Kamus EN, Info Negara, Jadwal Sholat, Hari Libur |

---

## ⚙️ Instalasi

### Prasyarat
- Node.js v18 atau lebih baru
- npm v9+

### Langkah Install

```bash
# 1. Clone repository
git clone https://github.com/USERNAME/REPO_NAME.git
cd REPO_NAME

# 2. Install dependencies
npm install

# 3. Salin file konfigurasi
cp .env.example .env

# 4. Edit .env dan isi dengan data Anda
nano .env   # atau buka dengan text editor

# 5. Jalankan bot
node index.js
```

### Konfigurasi `.env`

```env
# Google Gemini API Keys (bisa lebih dari satu, pisahkan koma)
# Dapatkan di: https://aistudio.google.com/app/apikey
GEMINI_API_KEY=KEY_PERTAMA,KEY_KEDUA,KEY_KETIGA

# Nomor owner bot (format JID WhatsApp)
OWNERS=628XXXXXXXXXX@s.whatsapp.net

# Email MyMemory Translate (opsional, untuk kuota lebih besar)
MYMEMORY_EMAIL=
```

---

## 🚀 Menjalankan Bot

```bash
node index.js
```

Scan QR Code yang muncul di terminal menggunakan WhatsApp:  
**Perangkat Tertaut → Tautkan Perangkat → Scan QR**

---

## 📖 Panduan Penggunaan

### 1️⃣ Pertama Kali Menggunakan

Setelah bot terhubung, kirim pesan ke bot atau ke grup yang ada bot-nya:

```
.start     → Pesan selamat datang
.menu      → Lihat semua kategori command
.verify    → Daftarkan akun untuk mulai RPG
.ping      → Cek apakah bot aktif
```

---

### 2️⃣ Cara Membaca Format Command

| Simbol | Artinya |
|---|---|
| `[teks]` | Parameter wajib diisi |
| `[@user]` | Mention/tag orang atau reply pesan mereka |
| `[on/off]` | Pilih salah satu |
| `[reply foto]` | Balas/reply gambar terlebih dahulu |

**Contoh:**
```
.translate en Halo dunia        → terjemahkan ke bahasa Inggris
.kick @user                     → keluarkan user yang di-mention
.antilink on                    → aktifkan filter link
.hd                             → balas gambar dulu, lalu ketik ini
```

---

### 3️⃣ Panduan Sistem RPG

Sistem RPG adalah fitur utama bot ini. Ikuti langkah berikut:

**Mulai RPG:**
```
.verify       → Daftarkan akun (wajib pertama kali)
.startrpg     → Mulai petualangan & pilih kelas karakter
.inforpg      → Baca panduan lengkap RPG
```

**Loop Harian:**
```
.daily        → Klaim hadiah harian (reset tiap hari)
.hunt         → Berburu monster (dapat XP & item)
.dungeon      → Explore dungeon (reward lebih besar)
.quest        → Selesaikan misi harian
.heal         → Isi HP jika habis setelah battle
```

**Ekonomi:**
```
.balance      → Cek saldo & limit
.shop         → Beli item dari toko
.market       → Jual/beli item antar pemain
.loan 50000   → Pinjam uang (ada bunga harian!)
```

**Progres Karakter:**
```
.statrpg      → Lihat ATK, DEF, HP, XP saat ini
.inventory    → Cek item yang dimiliki
.equip [item] → Pasang senjata/armor terbaik
.enhance      → Upgrade gear dengan material
.craft [item] → Buat item dari resep
```

**Sosial & Kompetisi:**
```
.leaderboard  → Ranking XP semua pemain
.lbmythic     → Hall of Fame item Mythic
.duel @user   → Tantang pemain lain 1v1
.trade @user  → Tukar item dengan pemain lain
.inspect @user → Intip stats pemain lain
```

---

### 4️⃣ Panduan Admin Grup

Bot harus sudah menjadi **admin grup** untuk fitur ini berfungsi:

```
.on           → Aktifkan bot di grup ini
.antilink on  → Aktifkan filter link otomatis
.badword on   → Aktifkan filter kata kotor
.antispam on  → Aktifkan anti spam
.welcome on   → Aktifkan pesan sambutan member baru
.left on      → Aktifkan pesan member keluar
```

**Moderasi:**
```
.kick @user       → Keluarkan member
.promote @user    → Jadikan admin
.demote @user     → Copot dari admin
.tagall [pesan]   → Tag semua member
.open / .close    → Buka atau tutup grup
```

---

### 5️⃣ Panduan Owner Bot

Command owner hanya bisa digunakan oleh nomor yang terdaftar di `OWNERS` pada `.env`:

```
.botstats         → Lihat statistik penggunaan bot
.maintenance on   → Aktifkan mode maintenance (bot nonaktif untuk user)
.bc all [pesan]   → Broadcast ke semua user
.reload           → Reload semua command tanpa restart
.setpersona [type] → Ganti kepribadian bot (default/tsundere/dll)
.event xp 2       → Aktifkan event bonus EXP 2x
```

---

### 6️⃣ Panduan AI Gemini

Bot menggunakan **multi-key rotation** — jika satu API key habis quota, otomatis pindah ke key berikutnya:

```
.ai apa itu fotosintesis?           → Pertanyaan umum
.ai buatkan puisi tentang hujan     → Permintaan kreatif
.ai jelaskan kode ini: [kode]       → Bantuan coding
```

> 💡 **Tips:** Isi beberapa API key di `.env` untuk menghindari limit:
> ```
> GEMINI_API_KEY=KEY1,KEY2,KEY3
> ```

---

### 7️⃣ Troubleshooting

| Masalah | Solusi |
|---|---|
| Bot tidak merespons | Cek `.ping`, pastikan bot online & `.on` di grup |
| QR tidak muncul | Hapus folder `session/` lalu restart |
| `Bad MAC Error` di terminal | Hapus folder `session/` dan scan ulang QR |
| AI error 429 | Tambah lebih banyak Gemini API key di `.env` |
| Command tidak dikenali | Pastikan prefix `.` benar dan command diketik tepat |
| Bot keluar dari grup | Pastikan nomor bot masih terdaftar & tidak diblokir |

```bash
# Reset session jika bot bermasalah
rm -rf session/
node index.js
```

---

## 📋 Daftar Command (181 Command)

> Prefix default: `.`

### 🤖 AI & Tools
| Command | Deskripsi |
|---|---|
| `.ai [pertanyaan]` | Tanya jawab dengan Gemini AI |
| `.aiimg [prompt]` | Generate gambar dengan AI |
| `.tts [teks]` | Text-to-Speech |
| `.hd [reply foto]` | Upscale/perjelas gambar |
| `.removebg [reply foto]` | Hapus background gambar |
| `.translate [lang] [teks]` | Terjemahkan teks |
| `.fancy [teks]` | Konversi ke font unik |
| `.qr [teks/link]` | Buat QR Code |
| `.ssweb [url]` | Screenshot website |
| `.expand [link]` | Cek link asli/redirect |
| `.shorturl [link]` | Persingkat URL |
| `.ip [ip/domain]` | Info pelacak IP & domain |
| `.kalkulator [ekspresi]` | Kalkulator aman |
| `.reminder [waktu] [pesan]` | Buat pengingat otomatis |

### ⚔️ RPG Adventure
| Command | Deskripsi |
|---|---|
| `.hunt` | Berburu monster |
| `.dungeon` | Jelajahi dungeon |
| `.miniboss` | Lawan mini boss |
| `.boss` | World boss battle |
| `.quest` | Misi harian |
| `.revive` | Bangkit dari kematian |
| `.startrpg` | Mulai petualangan RPG |
| `.verify` | Daftar akun |

### 👤 Hero Stats & Profil
| Command | Deskripsi |
|---|---|
| `.profilerpg` | Kartu profil RPG (gambar) |
| `.statrpg` | Detail atribut karakter |
| `.inspect [@user]` | Intip profil pemain lain |
| `.inventory / .inv` | Lihat tas/inventory |
| `.balance / .limit` | Cek keuangan & limit |
| `.leaderboard` | Ranking pemain |
| `.lbmythic` | Hall of Fame Mythic |
| `.settitle [judul]` | Pasang custom title |
| `.netrpg` | Cek kekayaan bersih |
| `.profile` | Profil akun |

### ⚒️ Crafting & Forge
| Command | Deskripsi |
|---|---|
| `.recipes` | Daftar resep |
| `.craft [nama]` | Buat item baru |
| `.enhance` | Perkuat gear |
| `.repair` | Perbaiki item |
| `.listitem [rarity]` | Katalog semua item |

### 🤝 Trade & Market
| Command | Deskripsi |
|---|---|
| `.market` | Bursa pemain |
| `.sellmarket [item]` | Posting item ke market |
| `.buymarket [id]` | Beli item dari market |
| `.cancelmarket` | Tarik listing item |
| `.bounty [set/list]` | Buat/lihat sayembara |
| `.trade [@user]` | Ajak tukar barang |
| `.accepttrade / .rejecttrade` | Respons permintaan trade |

### 💰 Economy & Gear
| Command | Deskripsi |
|---|---|
| `.shop` | Toko sistem |
| `.buy [item]` | Beli barang |
| `.sell [item]` | Jual barang |
| `.use [item]` | Pakai item |
| `.equip [item]` | Pasang gear |
| `.unequip` | Lepas gear |
| `.loan [jumlah]` | Pinjam uang |
| `.transfer [@user] [jumlah]` | Transfer uang |
| `.sellrarity [rarity]` | Jual massal berdasar rarity |
| `.duel [@user]` | Battle 1v1 |

### 🎁 Rewards & Info
| Command | Deskripsi |
|---|---|
| `.daily` | Klaim hadiah harian |
| `.monthly` | Klaim hadiah bulanan |
| `.claim` | Klaim reward event |
| `.heal` | Isi HP |
| `.limitinfo` | Info sistem limit |
| `.gacha / .pull` | Gacha item |
| `.rpgchance` | Lihat peluang drop |
| `.inforpg` | Panduan RPG lengkap |
| `.infoboss` | Info world boss |
| `.donate` | Info donasi |

### 📥 Downloader & Converter
| Command | Deskripsi |
|---|---|
| `.yt [query]` | YouTube search & download |
| `.tt [url]` | TikTok video download |
| `.ig [url]` | Instagram download |
| `.fb [url]` | Facebook download |
| `.twitter [url]` | Twitter/X download |
| `.threads [url]` | Threads download |
| `.pin [query]` | Pinterest search |
| `.aio [url]` | All-in-one downloader |
| `.sticker / .s` | Buat sticker dari gambar |
| `.smeme [atas\|bawah]` | Sticker meme |
| `.svid` | Video to sticker |
| `.tovid` | Sticker to video |
| `.topic` | Sticker to photo |
| `.rvo` | Anti view once |

### 🎮 Interactive Games
| Command | Deskripsi |
|---|---|
| `.tictactoe [@user]` | Tic-tac-toe |
| `.math` | Kuis matematika |
| `.tebakgambar` | Tebak gambar |
| `.caklontong` | Quiz sulit |
| `.family100` | Family 100 |
| `.tebakbom` | Tebak bom |
| `.snakes` | Ular tangga |
| `.suit` | Batu gunting kertas |
| `.cattail` | Bet koin |
| `.tebak` | Hub semua game tebak |
| `.tebakkata` | Tebak kata |
| `.tebakhewan` | Tebak hewan |
| `.tebakbendera` | Tebak bendera |
| `.tebaklagu` | Tebak lagu |
| `.tebakkalimat` | Lengkapi kalimat |
| `.tebakangka` | Tebak angka |
| `.tictactoe` | Tic-tac-toe duel |

### 🧿 Fun & Random
| Command | Deskripsi |
|---|---|
| `.truth` | Truth or Dare - Jujur |
| `.dare` | Truth or Dare - Tantangan |
| `.primbon [query]` | Cek primbon Jawa |
| `.kodam [nama]` | Cek kodam |
| `.brat [teks]` | Buat brat sticker viral |
| `.afk [alasan]` | Mode AFK |
| `.quiz` | Trivia quiz |

### 📚 Edukasi & Informasi
| Command | Deskripsi |
|---|---|
| `.wiki [query]` | Cari di Wikipedia |
| `.kbbi [kata]` | Definisi KBBI resmi |
| `.kamus [kata]` | Kamus Inggris-Indonesia |
| `.country [negara]` | Info detail negara |
| `.libur [bulan]` | Hari libur nasional |
| `.sholat [kota]` | Jadwal sholat harian |
| `.weather [kota]` | Info cuaca real-time |
| `.news` | Berita terkini |
| `.infogempa` | Data gempa BMKG |
| `.film [judul]` | Info film/serial |
| `.lirik [judul]` | Lirik lagu |
| `.resep [makanan]` | Resep masakan |
| `.crypto [koin]` | Harga koin real-time |
| `.quotes [en/id]` | Kutipan bijak |
| `.pantun [kategori]` | Pantun tradisional |

### 🛡️ Manajemen Grup
| Command | Deskripsi |
|---|---|
| `.antilink [on/off]` | Filter link di grup |
| `.antispam [on/off]` | Anti spam |
| `.badword [on/off]` | Filter kata kotor |
| `.on / .off` | Aktifkan/nonaktifkan bot di grup |
| `.welcome [on/off]` | Pesan sambutan member |
| `.left [on/off]` | Pesan member keluar |
| `.mute [on/off]` | Mode senyap grup |
| `.absen` | Daftar hadir |

### 👥 Admin Tools
| Command | Deskripsi |
|---|---|
| `.kick [@user]` | Keluarkan member |
| `.promote [@user]` | Jadikan admin |
| `.demote [@user]` | Copot admin |
| `.hidetag [teks]` | Tag semua tanpa mention |
| `.tagall [teks]` | Tag semua member |
| `.totag [reply]` | Reply ke semua |
| `.groupinfo` | Detail info grup |
| `.listgroup` | Daftar grup bot |
| `.delete / .del` | Hapus pesan |
| `.open / .close` | Buka/tutup grup |
| `.linkgc` | Ambil invite link |
| `.revokelink` | Reset link grup |
| `.accmem` | Approve member |
| `.setppgc [foto]` | Ganti foto profil grup |

### 👑 Owner Commands
| Command | Deskripsi |
|---|---|
| `.botstats` | Statistik bot |
| `.maintenance [on/off]` | Mode maintenance |
| `.event [type] [multiplier]` | Buat event bonus |
| `.bc [gc/user/all] [teks]` | Broadcast pesan |
| `.godmode [on/off]` | Mode god owner |
| `.addexp / .addlevel` | Tambah EXP/level user |
| `.addmoney` | Tambah uang user |
| `.giveitem / .giveall` | Beri item ke user |
| `.givelimit` | Beri limit ke user |
| `.takeitem` | Ambil item dari user |
| `.resetchar` | Reset karakter user |
| `.resetlevel` | Reset level user |
| `.resetplayer` | Reset progres user |
| `.resetcoinsall` | Reset semua koin |
| `.resetdungeon` | Reset dungeon user |
| `.setppbot [foto]` | Ganti foto profil bot |
| `.setpersona [type]` | Ganti persona bot |
| `.selfmode [on/off]` | Bot hanya respons owner |
| `.reload` | Reload semua command |
| `.restartuser` | Restart data user |
| `.setownergroup` | Set grup owner |
| `.setdonate [jumlah]` | Update target donasi |
| `.testowner / .debug` | Tes fitur owner |
| `.updatebot / .bcgc` | Update & broadcast grup |

### 🔧 Sistem
| Command | Deskripsi |
|---|---|
| `.menu` | Tampilkan menu utama |
| `.ping` | Cek status & performa bot |
| `.start` | Pesan selamat datang |
| `.infobot` | Info tentang bot |
| `.reporterror [pesan]` | Laporkan bug ke owner |
| `.stalker [game_id]` | Cek profil game |
| `.stalktiktok [username]` | Stalk profil TikTok |
| `.igstalk [username]` | Stalk profil Instagram |

---

## 🗂️ Struktur Project

```
botwa/
├── commands/        # 181 file command
├── lib/             # Library (RPG, DB, Canvas, dll)
├── dashboard/       # Dashboard web (localhost:3000)
├── assets/          # Aset gambar bot
├── index.js         # Entry point utama
├── config.js        # Konfigurasi (baca dari .env)
├── .env             # Variabel environment (JANGAN di-upload!)
├── .env.example     # Template konfigurasi
└── package.json     # Dependencies
```

---

## 🛡️ Keamanan

- Semua API key & data sensitif disimpan di `.env` (gitignored)
- Data user disimpan di `database.json` (gitignored)
- Session WhatsApp disimpan di `session/` (gitignored)

---

## 📄 Lisensi

ISC License — bebas digunakan dan dimodifikasi.
