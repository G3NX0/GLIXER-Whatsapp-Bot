import { createCanvas, loadImage, registerFont } from 'canvas';
import { calculateTotalStats } from './rpg.js';
import { getRankByPower, TITLES } from './prestige.js';
import fs from 'fs';
import os from 'os';

/**
 * Generator Kartu Profil: Futuristic Tech ID (Spacious & Detailed)
 */
export const createProfileCard = async (userData, pushName, ppUrl, isOwner = false) => {
    const canvas = createCanvas(900, 500);
    const ctx = canvas.getContext('2d');

    // 1. Background
    ctx.fillStyle = '#050508';
    ctx.fillRect(0, 0, 900, 500);

    // Subtle Grid Pattern
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 900; i += 40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 500); ctx.stroke();
    }
    for (let i = 0; i < 500; i += 40) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(900, i); ctx.stroke();
    }

    // 2. Decorative Technical Lines
    ctx.strokeStyle = isOwner ? 'rgba(251, 191, 36, 0.2)' : 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(30, 30, 840, 440);
    
    // 3. Avatar Section
    let hasAvatar = false;
    try {
        const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(pushName)}&background=111&color=fff&size=200`;
        const imgUrl = ppUrl && !ppUrl.includes('403') ? ppUrl : fallback;
        const avatar = await loadImage(imgUrl);
        
        ctx.save();
        ctx.beginPath();
        ctx.arc(160, 180, 90, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatar, 70, 90, 180, 180);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(160, 180, 95, 0, Math.PI * 2);
        ctx.strokeStyle = isOwner ? '#fbbf24' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();
        hasAvatar = true;
    } catch (e) {}

    const startX = hasAvatar ? 300 : 80;

    // Name & Title
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 55px sans-serif';
    ctx.fillText(pushName.toUpperCase(), startX, 130);

    ctx.fillStyle = isOwner ? '#fbbf24' : '#38bdf8';
    ctx.font = '600 18px sans-serif';
    ctx.letterSpacing = "2px";
    ctx.fillText(isOwner ? 'SYSTEM OWNER ACCESS' : 'VERIFIED BOT MEMBER', startX, 165);

    // 5. XP Progress Bar
    const currentLevel = userData.level || 1;
    const nextLevelXP = 1000 * (currentLevel * currentLevel);
    const xp = userData.xp || 0;
    const percent = Math.min(100, (xp / nextLevelXP) * 100);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(`LVL. ${currentLevel}`, startX, 215);

    ctx.fillStyle = '#111';
    ctx.fillRect(startX, 235, 530, 6);

    ctx.fillStyle = isOwner ? '#fbbf24' : '#38bdf8';
    ctx.fillRect(startX, 235, (percent / 100) * 530, 6);

    // 6. Stats Grid
    const drawInfo = (label, val, x, y) => {
        ctx.fillStyle = '#444';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(label, x, y);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 32px sans-serif';
        ctx.fillText(val, x, y + 45);
    };

    drawInfo('ACCOUNT MONEY', `Rp ${Number(userData.money || 0).toLocaleString()}`, startX, 330);
    drawInfo('COMMAND LIMIT', isOwner ? 'INFINITE' : (userData.limit || 0).toString(), startX + 280, 330);

    return canvas.toBuffer();
};

/**
 * RPG CHARACTER CARD: Fantasy Theme
 */
export const createRPGProfileCard = async (userData, pushName, ppUrl) => {
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');

    try {
        const background = await loadImage('./assets/profile_bg.png');
        ctx.drawImage(background, 0, 0, 800, 600);
    } catch (e) {
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(0, 0, 800, 600);
    }

    const avatarX = 160, avatarY = 180, avatarRadius = 90;
    try {
        const imgUrl = ppUrl && !ppUrl.includes('403') ? ppUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(pushName)}&background=222&color=fff&size=200`;
        const avatar = await loadImage(imgUrl);
        ctx.save();
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatar, avatarX - avatarRadius, avatarY - avatarRadius, avatarRadius * 2, avatarRadius * 2);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(avatarX, avatarY, avatarRadius + 5, 0, Math.PI * 2);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.stroke();
    } catch (e) {}

    const infoX = 320;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px sans-serif';
    ctx.fillText(pushName.toUpperCase(), infoX, 150);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`◆ ${userData.role} ◆`, infoX, 185);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'italic 28px sans-serif';
    const playerTitle = TITLES.find(t => t.id === userData.title)?.name || 'Novice Adventurer';
    ctx.fillText(`TITLE: ${playerTitle}`, infoX, 230);

    const totalStats = calculateTotalStats(userData);
    const powerLevel = totalStats.atk + totalStats.def + Math.floor(totalStats.maxHp / 10);
    const rank = getRankByPower(powerLevel);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`RANK: ${rank.name}`, infoX, 270);

    const statsX = 100, statsY = 360;
    const drawStat = (label, val, emoji, x, y, color = '#fff') => {
        ctx.fillStyle = '#999';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(label, x, y);
        ctx.fillStyle = color;
        ctx.font = 'bold 38px sans-serif';
        ctx.fillText(`${emoji} ${val}`, x, y + 45);
    };

    drawStat('HEALTH POINTS', `${userData.hp}/${totalStats.maxHp}`, '❤️', statsX, statsY, '#ef4444');
    drawStat('ATTACK POWER', totalStats.atk, '⚔️', statsX + 320, statsY, '#f97316');
    drawStat('DEFENSE', totalStats.def, '🛡️', statsX, statsY + 100, '#10b981');
    drawStat('MONEY', `Rp ${userData.money.toLocaleString()}`, '💰', statsX + 320, statsY + 100, '#fbbf24');

    // Enhancement Info
    const enh = userData.enhancements || { weapon: 0, armor: 0, acc: 0 };
    ctx.fillStyle = '#999';
    ctx.font = '14px sans-serif';
    ctx.fillText(`ENHANCE: W:${enh.weapon} A:${enh.armor} R:${enh.acc}`, 100, 520);

    const currentLevel = userData.level || 1;
    const nextLevelXP = 1000 * (currentLevel * currentLevel);
    const xp = userData.xp || 0;
    const percent = Math.min(100, (xp / nextLevelXP) * 100);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`LVL ${currentLevel} • EXPERIENCE PROGRESS`, 100, 535);

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(100, 545, 600, 12);
    const grad = ctx.createLinearGradient(100, 0, 700, 0);
    grad.addColorStop(0, '#38bdf8'); grad.addColorStop(1, '#fbbf24');
    ctx.fillStyle = grad;
    ctx.fillRect(100, 545, (percent / 100) * 600, 12);

    return canvas.toBuffer();
};

/**
 * SYSTEM MONITOR CARD: High-Tech Dashboard
 */
export const createSystemMonitorCard = async (sysData, pushName) => {
    const canvas = createCanvas(1200, 800);
    const ctx = canvas.getContext('2d');

    try {
        const background = await loadImage('./assets/system_bg.png');
        ctx.drawImage(background, 0, 0, 1200, 800);
    } catch (e) {
        ctx.fillStyle = '#050508'; ctx.fillRect(0, 0, 1200, 800);
    }

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 35px sans-serif';
    ctx.fillText(`[ GLIXER BOT - SYSTEM MONITOR ]`, 60, 80);
    
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '20px sans-serif';
    ctx.fillText(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), 1000, 80);

    const drawGauge = (label, val, unit, percent, x, y, color) => {
        const radius = 80;
        // Outer Circle (Track) - Made slightly more visible
        ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 20; ctx.stroke();

        // Inner Bar (Progress) - Thicker
        ctx.beginPath(); ctx.arc(x, y, radius, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * (percent / 100)));
        ctx.strokeStyle = color; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.stroke();

        // Stronger Glow
        ctx.shadowBlur = 25;
        ctx.shadowColor = color;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Text Info - Bolder
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 40px sans-serif';
        ctx.fillText(val, x, y + 10);
        ctx.font = 'bold 16px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillText(unit, x, y + 35);
        
        ctx.fillStyle = color; ctx.font = 'bold 18px sans-serif'; ctx.fillText(label, x, y - 115);
        ctx.textAlign = 'start';
    };

    drawGauge('PING', sysData.ping, 'ms', Math.min(100, (sysData.ping / 500) * 100), 200, 250, '#ef4444');
    drawGauge('MEMORY', sysData.memPercent, '%', sysData.memPercent, 450, 250, '#22c55e');
    drawGauge('CPU', sysData.cpuUsage, '%', sysData.cpuUsage, 700, 250, '#38bdf8');
    drawGauge('PROCESS', sysData.processMem, 'MB', 50, 950, 250, '#a855f7');

    const drawList = (title, items, x, y, color) => {
        ctx.fillStyle = color; ctx.font = 'bold 26px sans-serif'; ctx.fillText(`● ${title}`, x, y);
        ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x, y + 15, 650, 3);
        let offsetY = y + 60;
        items.forEach(item => {
            ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(item.label, x, offsetY);
            ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(item.val, x + 650, offsetY); ctx.textAlign = 'start';
            offsetY += 45;
        });
    };

    drawList('MEMORY USAGE', [
        { label: 'System RAM', val: `${sysData.usedMem} GB / ${sysData.totalMem} GB (${sysData.memPercent}%)` },
        { label: 'Bot Process', val: `${sysData.processMem} MB` }
    ], 60, 420, '#38bdf8');

    drawList('CPU INFO', [
        { label: 'MODEL', val: sysData.cpuModel.substring(0, 40) },
        { label: 'CORES', val: `${sysData.cpuCores} logical cores` },
        { label: 'USAGE', val: `${sysData.cpuUsage}% utilized` }
    ], 60, 580, '#f97316');

    const boxX = 780, boxY = 420;
    ctx.fillStyle = 'rgba(255,255,255,0.03)'; ctx.fillRect(boxX, boxY - 30, 360, 300);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)'; ctx.strokeRect(boxX, boxY - 30, 360, 300);
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 20px sans-serif'; ctx.fillText(`● BOT INFO`, boxX + 20, boxY + 10);
    const drawSmallList = (label, val, x, y) => {
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '15px sans-serif'; ctx.fillText(label, x, y);
        ctx.fillStyle = '#38bdf8'; ctx.textAlign = 'right'; ctx.fillText(val, x + 320, y); ctx.textAlign = 'start';
    };
    drawSmallList('NODE', process.version, boxX + 20, boxY + 85);
    drawSmallList('OS', `${os.platform()}/${os.arch()}`, boxX + 20, boxY + 120);
    drawSmallList('SYS UP', sysData.sysUptime, boxX + 20, boxY + 190);
    drawSmallList('BOT UP', sysData.botUptime, boxX + 20, boxY + 225);

    ctx.fillStyle = '#22c55e'; ctx.textAlign = 'center'; ctx.font = 'italic 20px sans-serif';
    ctx.fillText(`${sysData.greeting}, ${pushName}! 👋  •  Powered by Glixer`, 600, 750);

    return canvas.toBuffer('image/jpeg', { quality: 0.8 });
};
