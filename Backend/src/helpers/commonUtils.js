function getCutoffDate(numberOfDays) {
    return numberOfDays
        ? new Date(Date.now() - Number(numberOfDays) * 24 * 60 * 60 * 1000)
        : null;
}

function initializeAuthorStats(authorStats, author) {
    if (!authorStats[author]) {
        authorStats[author] = { commits: 0, high: 0, medium: 0, low: 0 };
    }
}

function updateTypeImpactCounts(type, impact, counts) {
    switch (type?.toLowerCase()) {
        case "fix": counts.fixCount++; break;
        case "feature": counts.featureCount++; break;
        case "refactor": counts.refactorsCount++; break;
        case "docs": counts.docCount++; break;
        default: counts.otherCount++; break;
    }

    switch (impact?.toLowerCase()) {
        case "low": counts.lowCount++; break;
        case "medium": counts.mediumCount++; break;
        case "high": counts.highCount++; break;
    }
}

function updateAuthorStats(authorStats, author, impact) {
    initializeAuthorStats(authorStats, author);
    authorStats[author].commits++;
    switch (impact?.toLowerCase()) {
        case "low": authorStats[author].low++; break;
        case "medium": authorStats[author].medium++; break;
        case "high": authorStats[author].high++; break;
    }
}

function updateActivityMap(activityMap, commitDate) {
    const dateKey = commitDate.toISOString().split("T")[0];
    activityMap[dateKey] = (activityMap[dateKey] || 0) + 1;
}

function mapActivityData(activityMap) {
    return Object.entries(activityMap)
        .map(([date, commits]) => ({ date, commits }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));
}

const RANGE_MAP = {
    "10d": 10,
    "20d": 20,
    "30d": 30,
    "1m": 30,
    "2m": 60,
    "6m": 180,
    "1y": 365,
    "2y": 700
};

module.exports = {
    getCutoffDate,
    updateTypeImpactCounts,
    updateAuthorStats,
    updateActivityMap,
    mapActivityData,
    RANGE_MAP
};
