export default {
    // Command prefix
    prefix: '.',

    // Owner JIDs dibaca dari .env — format: OWNERS=628xxx@s.whatsapp.net,628yyy@s.whatsapp.net
    owners: (process.env.OWNERS || '').split(',').map(o => o.trim()).filter(Boolean),

    // Default cooldown in milliseconds
    cooldown: 3000
};
