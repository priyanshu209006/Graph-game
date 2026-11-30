const GAME_STATS_KEY = 'marbleslidesPlayerStats';
const GAME_STATS_MODES = ['classic', 'precision', 'blitz', 'zen', 'daily', 'learn'];

function readGameStats() {
    try {
        const stored = JSON.parse(localStorage.getItem(GAME_STATS_KEY));
        if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
        const stats = { starterDone: stored.starterDone === true };
        for (const mode of GAME_STATS_MODES) {
            if (!stored[mode] || typeof stored[mode] !== 'object') continue;
            const { bestScore, wins, runs } = stored[mode];
            stats[mode] = {
                bestScore: Number.isSafeInteger(bestScore) && bestScore >= 0 ? bestScore : 0,
                wins: Number.isSafeInteger(wins) && wins >= 0 ? wins : 0,
                runs: Number.isSafeInteger(runs) && runs >= 0 ? runs : 0
            };
        }
        if (isDateKey(stored.lastDailySolved)) {
            stats.lastDailySolved = stored.lastDailySolved;
            stats.dailyStreak = Number.isSafeInteger(stored.dailyStreak) && stored.dailyStreak >= 0
                ? stored.dailyStreak : 0;
        }
        return stats;
    } catch {
        return {};
    }
}

function writeGameStats(stats) {
    try {
        localStorage.setItem(GAME_STATS_KEY, JSON.stringify(stats));
    } catch {
        // The game also works when the browser disables storage.
    }
}
