/**
 * .fancy [teks] - Mengubah font teks menjadi unik/aesthetic
 */
const styles = {
    bold: {
        upper: '𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙',
        lower: '𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳',
        digits: '𝟎𝟏𝟐𝟑𝟒𝟓𝟔𝟕𝟖𝟗'
    },
    italic: {
        upper: '𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡',
        lower: '𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻',
        digits: '0123456789'
    },
    mono: {
        upper: '𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉',
        lower: '𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣',
        digits: '𝟶𝟷𝟸𝟹𝟺𝟻𝟼𝟽𝟾𝟿'
    },
    outline: {
        upper: '𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ',
        lower: '𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫',
        digits: '𝟘𝟙𝟚𝟛𝟜𝟝𝟞𝟟𝟠𝟡'
    },
    script: {
        upper: '𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩',
        lower: '𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃',
        digits: '0123456789'
    },
    gothic: {
        upper: '𝔄𝔅𝔖𝔇𝔈𝔉𝔊𝔒𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔𝔕𝔖𝔗𝔘𝔙𝔚𝔛𝔜𝔝',
        lower: '𝔞𝔟𝔠𝔡𝔢𝔣𝔨𝔧𝔦 driveway𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷',
        digits: '0123456789'
    },
    bubble: {
        upper: 'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏ',
        lower: 'ⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ',
        digits: '⓪①②③④⑤⑥⑦⑧⑨'
    },
    square: {
        upper: '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉',
        lower: '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉',
        digits: '0123456789'
    }
};

const normalUpper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const normalLower = 'abcdefghijklmnopqrstuvwxyz';
const normalDigits = '0123456789';

function styleText(text, styleName) {
    const style = styles[styleName];
    if (!style) return text;

    // Convert strings to arrays to handle double-byte unicode chars correctly
    const upperArr = Array.from(style.upper);
    const lowerArr = Array.from(style.lower);
    const digitsArr = Array.from(style.digits);

    return Array.from(text).map(char => {
        const upIndex = normalUpper.indexOf(char);
        if (upIndex !== -1) return upperArr[upIndex] || char;

        const lowIndex = normalLower.indexOf(char);
        if (lowIndex !== -1) return lowerArr[lowIndex] || char;

        const digIndex = normalDigits.indexOf(char);
        if (digIndex !== -1) return digitsArr[digIndex] || char;

        return char;
    }).join('');
}

export default {
    name: 'fancy',
    aliases: ['font', 'styletext'],
    description: 'Mengubah gaya teks menjadi font aesthetic',
    execute: async (sock, sender, args, { from, msg }) => {
        const text = args.join(' ');
        if (!text) return sock.sendMessage(from, { text: '⚠️ Masukkan teks yang ingin diubah!\nContoh: *.fancy Glixer Bot*' });

        let result = `╭━━━〔 𝔽 *FANCY FONTS* 〕━━━⬣\n┃\n`;
        result += `┃ 📝 *Original:* ${text}\n┃\n`;
        result += `┃ 🔹 *Bold:* ${styleText(text, 'bold')}\n`;
        result += `┃ 🔹 *Italic:* ${styleText(text, 'italic')}\n`;
        result += `┃ 🔹 *Mono:* ${styleText(text, 'mono')}\n`;
        result += `┃ 🔹 *Outline:* ${styleText(text, 'outline')}\n`;
        result += `┃ 🔹 *Script:* ${styleText(text, 'script')}\n`;
        result += `┃ 🔹 *Bubble:* ${styleText(text, 'bubble')}\n`;
        result += `┃ 🔹 *Square:* ${styleText(text, 'square')}\n`;
        result += `┃\n╰━━━━━━━━━━━━━━━━━━⬣\n\n`;
        result += `_Ketik salah satu teks di atas untuk menyalin._`;

        await sock.sendMessage(from, { text: result }, { quoted: msg });
    }
};
