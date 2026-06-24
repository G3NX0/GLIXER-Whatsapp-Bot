export default {
    name: 'tictactoe',
    description: 'Bermain TicTacToe bersama teman.',
    execute: async (sock, sender, args, { from, msg, activeGames, pushName }) => {
        if (activeGames.has(from)) {
            const game = activeGames.get(from);
            if (game.type === 'tictactoe') {
                return sock.sendMessage(from, { text: 'Ada permainan TicTacToe yang sedang berlangsung!' }, { quoted: msg });
            }
        }

        // Cari lawan jika ada mention
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
        if (mentioned.length === 0) {
            return sock.sendMessage(from, { text: 'Tag teman yang ingin kamu tantang!\nContoh: *.ttt @user*' }, { quoted: msg });
        }

        const opponent = mentioned[0];
        if (opponent === sender) return sock.sendMessage(from, { text: 'Kamu tidak bisa menantang diri sendiri!' }, { quoted: msg });

        const board = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
        
        activeGames.set(from, {
            type: 'tictactoe',
            p1: sender,
            p2: opponent,
            p1Name: pushName,
            p2Name: 'Opponent', // Akan terupdate saat jalan
            board: board,
            turn: sender,
            timeout: setTimeout(() => {
                if (activeGames.has(from)) {
                    sock.sendMessage(from, { text: '⌛ *GAME OVER*\n\nWaktu habis, permainan TicTacToe dibatalkan.' });
                    activeGames.delete(from);
                }
            }, 120000) // 2 menit
        });

        const boardText = `⭕ *TIC TAC TOE* ❌\n\n` +
                          `👤 *P1:* @${sender.split('@')[0]}\n` +
                          `👤 *P2:* @${opponent.split('@')[0]}\n\n` +
                          `🟦 ${board[0]} | ${board[1]} | ${board[2]}\n` +
                          `🟦 ${board[3]} | ${board[4]} | ${board[5]}\n` +
                          `🟦 ${board[6]} | ${board[7]} | ${board[8]}\n\n` +
                          `Giliran: @${sender.split('@')[0]}\n` +
                          `Ketik angka *1-9* untuk menaruh tanda.`;

        await sock.sendMessage(from, { text: boardText, mentions: [sender, opponent] }, { quoted: msg });
    }
};
