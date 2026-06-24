import { processLoan } from '../lib/bank.js';
import { items } from '../lib/items.js';

export default {
    name: 'loan',
    description: 'Sistem pinjaman bank dengan jaminan item (Strict)',
    execute: async (sock, sender, args, { from, userData, db, pushName }) => {
        const action = args[0]?.toLowerCase();
        
        // --- DATA INTEGRITY CHECK ---
        if (!userData.loan) {
            userData.loan = { amount: 0, borrowDate: 0, lastInterest: 0, daysUnpaid: 0 };
        }
        // Ensure numbers are numbers
        userData.money = Number(userData.money || 0);
        userData.loan.amount = Number(userData.loan.amount || 0);
        
        const initialAmount = userData.loan.amount;
        
        const { userData: updatedUser, penaltyMessage } = processLoan(userData);
        if (penaltyMessage) {
            db.updateUser(sender, updatedUser);
            return sock.sendMessage(from, { text: penaltyMessage });
        }
        
        // Sync interest if changed
        if (Number(updatedUser.loan?.amount) !== initialAmount) {
            db.updateUser(sender, updatedUser);
            userData = updatedUser;
        }

        if (action === 'borrow' || action === 'pinjam') {
            if (userData.loan && userData.loan.amount > 0) {
                return sock.sendMessage(from, { text: `❌ Selesaikan hutang lama kamu dulu sebelum meminjam lagi!` });
            }

            const amount = parseInt(args[1]);
            const itemName = args.slice(2).join(' ').toLowerCase();

            if (!amount || isNaN(amount) || amount <= 0 || !itemName) {
                return sock.sendMessage(from, { text: `❌ *Format Salah!* \nContoh: .loan borrow 1000000 iron sword\n_(Max pinjam: 50% harga item & disesuaikan level)_` });
            }

            const itemIndex = userData.inventory.findIndex(i => (i.name?.toLowerCase() === itemName) || (i.id === itemName));
            if (itemIndex === -1) {
                return sock.sendMessage(from, { text: `❌ Kamu tidak memiliki item *${itemName}* untuk dijadikan jaminan!` });
            }

            const collateral = userData.inventory[itemIndex];
            const itemData = items.find(i => i.id === collateral.id);
            const itemPrice = itemData ? itemData.price : 0;
            
            // VALUATION: 50% of Price
            const maxValuation = Math.floor(itemPrice * 0.5);
            // LEVEL CAP: Level * 100M
            const levelCap = (userData.level || 1) * 100000000;
            const absoluteMax = Math.min(maxValuation, levelCap);

            if (amount > absoluteMax) {
                return sock.sendMessage(from, { 
                    text: `❌ *PINJAMAN DITOLAK!* 🏦\n\n` +
                          `Item: *${collateral.name}*\n` +
                          `Valuasi Jaminan (50%): *$${maxValuation.toLocaleString()}*\n` +
                          `Limit Level kamu: *$${levelCap.toLocaleString()}*\n\n` +
                          `Maksimal pinjaman yang disetujui: *$${absoluteMax.toLocaleString()}*`
                });
            }

            // Remove item from inventory
            const newInventory = [...userData.inventory];
            newInventory.splice(itemIndex, 1);

            const now = Date.now();
            db.updateUser(sender, {
                money: (userData.money || 0) + amount,
                inventory: newInventory,
                loan: {
                    amount: amount,
                    borrowDate: now,
                    lastInterest: now,
                    daysUnpaid: 0,
                    collateral: collateral // Store the item here
                }
            });

            return sock.sendMessage(from, { 
                text: `🏦 *LOAN APPROVED (STRICT)* 🏦\n\nBerhasil meminjam *$${amount.toLocaleString()}*.\n\n🛡️ *Jaminan:* ${collateral.name}\n💰 *Total Hutang:* $${amount.toLocaleString()}\n📈 *Bunga:* 5% per hari\n⏰ *Deadline:* 5 Hari\n\n_Item jaminan ditahan di Bank sampai hutang lunas!_` 
            });

        } else if (action === 'pay' || action === 'bayar') {
            const isPayAll = args[1] === 'all';
            const amount = isPayAll ? userData.loan.amount : parseInt(args[1]);
            
            if (!userData.loan || userData.loan.amount <= 0) {
                return sock.sendMessage(from, { text: `✅ Anda tidak punya hutang di bank.` });
            }

            if (!amount || isNaN(amount) || amount <= 0) {
                return sock.sendMessage(from, { text: `❌ *Format Salah!* \nContoh: .loan pay 50000 atau .loan pay all` });
            }

            if (userData.money < amount) {
                return sock.sendMessage(from, { text: `❌ Uang Anda tidak cukup untuk membayar *$${amount.toLocaleString()}*.` });
            }

            const payment = Math.min(amount, userData.loan.amount);
            const remainingLoan = userData.loan.amount - payment;
            
            let finalInventory = [...userData.inventory];
            let collateralMsg = '';

            // If fully paid, return collateral
            if (remainingLoan === 0 && userData.loan.collateral) {
                finalInventory.push(userData.loan.collateral);
                collateralMsg = `\n🎁 *Jaminan Dikembalikan:* ${userData.loan.collateral.name}`;
            }

            db.updateUser(sender, {
                money: userData.money - payment,
                inventory: finalInventory,
                loan: {
                    ...userData.loan,
                    amount: remainingLoan,
                    daysUnpaid: remainingLoan === 0 ? 0 : userData.loan.daysUnpaid,
                    collateral: remainingLoan === 0 ? null : userData.loan.collateral
                }
            });

            return sock.sendMessage(from, { 
                text: `✅ *LOAN PAYMENT* ✅\n\nBerhasil membayar *$${payment.toLocaleString()}*.\n\n💰 *Sisa Hutang:* $${remainingLoan.toLocaleString()}${collateralMsg}\n${remainingLoan === 0 ? '🎊 *HUTANG LUNAS!*' : '📌 Segera lunasi sebelum disita dalam 5 hari!'}` 
            });

        } else {
            const loan = userData.loan || { amount: 0, daysUnpaid: 0 };
            const status = loan.amount > 0 
                ? `⚠️ *STATUS HUTANG (STRICT)*\n` +
                  `💰 *Total Hutang:* $${loan.amount.toLocaleString()}\n` +
                  `📈 *Bunga:* 5% / Hari\n` +
                  `🛡️ *Jaminan:* ${loan.collateral?.name || 'None'}\n` +
                  `📅 *Terlambat:* ${loan.daysUnpaid} / 5 Hari\n\n` +
                  `*CARA BAYAR:*\n.loan pay [jumlah]\n.loan pay all`
                : `✅ *STATUS BANK*\n\nAnda tidak memiliki hutang.\n\n*Format Pinjam:*\n.loan borrow [jumlah] [item_jaminan]\n_Pinjaman maks 50% harga item jaminan._`;

            return sock.sendMessage(from, { 
                text: `🏦 *GLIXER CENTRAL BANK* 🏦\n\n` + status
            });
        }
    }
};
