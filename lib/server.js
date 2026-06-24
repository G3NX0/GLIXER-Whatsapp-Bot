import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import os from 'os';
import db from './db.js';
import { items as itemRegistry } from './items.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let botSock = null;
let commandMap = new Map();

// Buffers
const terminalLogs = [];
const messageLogs = [];
const broadcastStatus = { active: false, total: 0, current: 0, success: 0, failed: 0, lastTarget: '' };
const maxLogs = 100;

const originalLog = console.log;
const originalError = console.error;

console.log = (...args) => {
    const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    terminalLogs.push({ type: 'info', msg, time: new Date().toLocaleTimeString() });
    if (terminalLogs.length > maxLogs) terminalLogs.shift();
    originalLog(...args);
};

console.error = (...args) => {
    const msg = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    terminalLogs.push({ type: 'error', msg, time: new Date().toLocaleTimeString() });
    if (terminalLogs.length > maxLogs) terminalLogs.shift();
    originalError(...args);
};

export const logMessage = (msg) => {
    messageLogs.push({ ...msg, time: new Date().toLocaleTimeString() });
    if (messageLogs.length > 50) messageLogs.shift();
};

app.use(express.static(path.join(__dirname, '../dashboard')));

// --- CORE API ---

app.get('/api/stats', (req, res) => {
    const data = db.read();
    const sortedUsers = Object.values(data.users).sort((a, b) => (b.money || 0) - (a.money || 0));
    res.json({
        users: Object.keys(data.users).length,
        groups: Object.keys(data.groups).length,
        totalMessages: data.statistics?.totalMessages || 0,
        uptime: process.uptime(),
        settings: db.getSettings(),
        history: data.statistics?.dailyHistory || [],
        itemRegistry: itemRegistry.slice(0, 1000),
        broadcastStatus,
        leaderboard: {
            wealthy: sortedUsers.slice(0, 5).map(u => ({ name: u.name, money: u.money })),
            topXp: Object.values(data.users).sort((a, b) => (b.xp || 0) - (a.xp || 0)).slice(0, 5).map(u => ({ name: u.name, xp: u.xp }))
        },
        health: {
            ram: (process.memoryUsage().rss / 1024 / 1024).toFixed(2) + ' MB',
            cpu: os.loadavg()[0].toFixed(2),
            platform: os.platform(),
            nodeVersion: process.version
        }
    });
});

app.get('/api/item-registry', (req, res) => res.json(itemRegistry));

// Broadcast Protocol v10
app.post('/api/broadcast', async (req, res) => {
    const { target, targets, message, imageUrl } = req.body;
    if (!botSock) return res.status(503).json({ error: 'Offline' });
    if (broadcastStatus.active) return res.status(429).json({ error: 'Broadcast in progress' });
    
    let list = [];
    if (target === 'all_groups') {
        const groups = await botSock.groupFetchAllParticipating();
        list = Object.keys(groups);
    } else if (target === 'selected_groups' || target === 'selected_users') {
        list = targets;
    }

    broadcastStatus.active = true;
    broadcastStatus.total = list.length;
    broadcastStatus.current = 0;
    broadcastStatus.success = 0;
    broadcastStatus.failed = 0;

    res.json({ success: true, total: list.length });

    (async () => {
        for (const jid of list) {
            try {
                broadcastStatus.current++;
                broadcastStatus.lastTarget = jid;
                const payload = imageUrl ? { image: { url: imageUrl }, caption: message } : { text: message };
                await botSock.sendMessage(jid, payload);
                broadcastStatus.success++;
            } catch (e) {
                broadcastStatus.failed++;
                console.error(`[BC ERROR] ${jid}:`, e.message);
            }
            await new Promise(r => setTimeout(r, 1500));
        }
        broadcastStatus.active = false;
    })();
});

app.get('/api/broadcast/status', (req, res) => res.json(broadcastStatus));

// User Management
app.get('/api/users', (req, res) => res.json(Object.values(db.read().users).slice(-500)));
app.post('/api/users/save', (req, res) => {
    const { id, updates } = req.body;
    db.updateUser(id, updates);
    res.json({ success: true });
});

app.post('/api/admin/prune', (req, res) => {
    const { minBalance } = req.body;
    const data = db.read();
    let count = 0;
    Object.keys(data.users).forEach(id => {
        const u = data.users[id];
        if (minBalance !== undefined) {
            if ((u.money || 0) < minBalance) { delete data.users[id]; count++; }
        } else if ((!u.xp || u.xp === 0) && (!u.money || u.money === 0)) {
            delete data.users[id];
            count++;
        }
    });
    db.write(data);
    res.json({ success: true, count });
});

app.post('/api/admin/restart', (req, res) => {
    res.json({ success: true });
    setTimeout(() => process.exit(0), 1000);
});

// Groups
app.get('/api/groups', (req, res) => res.json(Object.entries(db.read().groups).map(([jid, val]) => ({ jid, ...val }))));
app.post('/api/groups/sync', async (req, res) => {
    if (!botSock) return res.status(503).json({ error: 'Offline' });
    try {
        const groups = await botSock.groupFetchAllParticipating();
        for (const jid in groups) {
            db.updateGroup(jid, { name: groups[jid].subject });
        }
        res.json({ success: true, count: Object.keys(groups).length });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/groups/update', (req, res) => { db.updateGroup(req.body.jid, req.body.updates); res.json({ success: true }); });
app.post('/api/groups/kick', async (req, res) => {
    const { jid, target } = req.body;
    if (!botSock) return res.status(503).json({ error: 'Offline' });
    try {
        await botSock.groupParticipantsUpdate(jid, [target], 'remove');
        res.json({ success: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Market
app.get('/api/market', (req, res) => res.json(db.getMarket()));
app.post('/api/market', (req, res) => {
    const market = db.getMarket();
    market.push(req.body);
    db.updateMarket(market);
    res.json({ success: true });
});
app.delete('/api/market/:index', (req, res) => {
    const m = db.getMarket(); m.splice(req.params.index, 1); db.updateMarket(m);
    res.json({ success: true });
});

// Bounties (dibutuhkan oleh tab Economy di dashboard)
app.get('/api/bounties', (req, res) => {
    const data = db.read();
    // Kembalikan sebagai object {jid: {reward, time}} agar kompatibel dengan dashboard
    const bountyObj = {};
    (data.bounties || []).forEach(b => {
        bountyObj[b.target] = { reward: b.amount, time: b.time, setters: b.setters };
    });
    res.json(bountyObj);
});
app.delete('/api/bounties/:jid', (req, res) => {
    db.removeBounty(decodeURIComponent(req.params.jid));
    res.json({ success: true });
});

// Meta
app.post('/api/settings', (req, res) => { db.updateSettings(req.body); res.json({ success: true }); });
app.get('/api/backup/download', (req, res) => res.download(path.join(__dirname, '../database.json')));

// Logs, Plugins, AI
app.get('/api/terminal/logs', (req, res) => res.json(terminalLogs));
app.get('/api/messages/logs', (req, res) => res.json(messageLogs));
app.get('/api/plugins', (req, res) => {
    const disabled = db.getPlugins();
    res.json(Array.from(commandMap.keys()).map(name => ({ name, enabled: !disabled.includes(name) })));
});
app.post('/api/plugins/toggle', (req, res) => { db.togglePlugin(req.body.name); res.json({ success: true }); });
app.get('/api/ai/personas', (req, res) => res.json(db.getPersonas()));
app.post('/api/ai/personas', (req, res) => { db.updatePersona(req.body.key, req.body.instruction); res.json({ success: true }); });

// Search
app.get('/api/search', (req, res) => {
    const q = req.query.q?.toLowerCase() || '';
    const data = db.read();
    res.json({
        users: Object.values(data.users).filter(u => u.name?.toLowerCase().includes(q) || u.id.includes(q)).slice(0, 10),
        groups: Object.entries(data.groups).filter(([jid, val]) => jid.includes(q) || val.name?.toLowerCase().includes(q)).map(([jid, val]) => ({ jid, ...val })).slice(0, 10),
        commands: Array.from(commandMap.keys()).filter(name => name.includes(q)).slice(0, 10)
    });
});

export const startServer = (sock, commands = new Map()) => {
    botSock = sock;
    commandMap = commands;
    const server = app.listen(PORT, () => console.log(`[ZENITH UI] Server running at http://localhost:${PORT}`));
    server.on('error', (e) => {
        if (e.code === 'EADDRINUSE') console.log(`[ZENITH UI] Port ${PORT} busy.`);
        else console.error('[ZENITH UI] Server Error:', e.message);
    });
};
