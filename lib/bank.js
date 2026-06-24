/**
 * Bank & Loan System - Antigravity
 */

export const processLoan = (userData) => {
    if (!userData.loan || userData.loan.amount <= 0) return { userData, penaltyMessage: null };

    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    
    // If it's the first time processing today
    if (!userData.loan.lastInterest) {
        userData.loan.lastInterest = now;
        return { userData, penaltyMessage: null };
    }

    const timePassed = now - userData.loan.lastInterest;
    const daysPassed = Math.floor(timePassed / oneDayMs);

    if (daysPassed > 0) {
        let penaltyMessage = null;
        // 1. Calculate Interest (5% per day - Stricter)
        let currentLoan = Number(userData.loan.amount || 0);
        for (let i = 0; i < daysPassed; i++) {
            currentLoan += Math.floor(currentLoan * 0.05);
        }

        userData.loan.amount = currentLoan;
        userData.loan.lastInterest = now;
        userData.loan.daysUnpaid += daysPassed;

        // 2. Check 5-Day Penalty (Stricter Deadline)
        if (userData.loan.daysUnpaid >= 5) {
            userData.inventory = [];
            userData.equipped = { weapon: null, armor: null, acc: null };
            
            penaltyMessage = `🚨 *PEMBERITAHUAN BANK (STRICT)* 🚨\n\nHutang kamu sebesar *$${currentLoan.toLocaleString()}* telah menunggak selama *5 hari*.\n\nSesuai kebijakan perbankan Glixer yang baru, *seluruh aset (Inventory & Equipment)* kamu telah disita secara paksa.\n\nHutang kamu kini dianggap lunas. Jangan main-main dengan Bank!`;
            
            // Reset loan after seizure
            userData.loan = {
                amount: 0,
                borrowDate: 0,
                lastInterest: 0,
                daysUnpaid: 0
            };
        }

        return { userData, penaltyMessage };
    }

    return { userData, penaltyMessage: null };
};
