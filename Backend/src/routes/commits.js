const router = require("express").Router();
const axios = require("axios");
require('dotenv').config();
const { summarizeCommit, getSummaryOfCommitSummaryList } = require('../services/aiService');
const RepoCommits = require('../models/Commit');
const {
    getCutoffDate,
    updateTypeImpactCounts,
    updateAuthorStats,
    updateActivityMap,
    mapActivityData,
    RANGE_MAP
} = require("../helpers/commonUtils");


const headers = {
    Authorization: `token ${process.env.GITHUB_TOKEN}`
};

router.get("/getUserStatus", async (req, res) => {

})

router.get("/fetchcommits", async (req, res) => {
    try {
        const { username, repo } = req.query;
        if (!username || !repo) {
            return res.status(400).json({ error: "username and repo are required" });
        }
        let repoDoc = await RepoCommits.findOne({ username, repo });
        const branchResponse = await axios.get(
            `https://api.github.com/repos/${username}/${repo}/branches?per_page=100`,
            { headers }
        );
        const branches = branchResponse.data.map(branch => branch.name);
        const allResults = [];

        for (const branchName of branches) {
            let branchDoc = repoDoc?.branches.find(b => b.branch === branchName);
            let sinceQuery = "";

            if (branchDoc?.latestSyncedAt) {
                sinceQuery = `&since=${branchDoc.latestSyncedAt.toISOString()}`;
            }
            const commitResponse = await axios.get(
                `https://api.github.com/repos/${username}/${repo}/commits?sha=${branchName}&per_page=100${sinceQuery}`,
                { headers }
            );
            const fetchedCommits = await Promise.all(
                commitResponse.data.map(async (commit) => {
                    const summary = commit.commit.message?.trim()
                        ? await summarizeCommit(commit.commit.message)
                        : null;

                    return {
                        hash: commit.sha,
                        author: commit.commit.author.name,
                        email: commit.commit.author.email,
                        date: commit.commit.author.date,
                        message: commit.commit.message,
                        aiSummary: summary
                    };
                })
            );
            let newCommits = fetchedCommits;
            if (branchDoc) {
                const existingHashes = new Set(branchDoc.commits.map(c => c.hash));
                newCommits = fetchedCommits.filter(c => !existingHashes.has(c.hash));
            }

            if (repoDoc) {
                if (branchDoc) {
                    branchDoc.commits.push(...newCommits);
                    branchDoc.latestSyncedAt = new Date();
                } else {
                    repoDoc.branches.push({
                        branch: branchName,
                        commits: newCommits,
                        latestSyncedAt: new Date()
                    });
                }
            } else {
                repoDoc = new RepoCommits({
                    username,
                    repo,
                    branches: [{
                        branch: branchName,
                        commits: newCommits,
                        latestSyncedAt: new Date()
                    }]
                });
            }
            allResults.push({
                branch: branchName,
                newCommitsCount: newCommits.length
            });
        }
        await repoDoc.save();
        res.status(200).json({ message: "Commits synced successfully" });

    } catch (error) {
        console.error(error.response?.data || error.message);
        res.status(500).json({ error: "Failed to fetch commits" });
    }
});

router.get("/getSummary", async (req, res) => {
    try {
        const { username, repo, numberOfDays } = req.query;
        const repoDoc = await RepoCommits.findOne({ username, repo });
        if (!repoDoc) return res.status(404).json({ message: "Repository not found" });

        const days = numberOfDays ? Number(numberOfDays) : RANGE_MAP[range] || null;
        const cutoffDate = days ? new Date(Date.now() - days * 24 * 60 * 60 * 1000) : null;

        const summaryList = [];
        const authorStats = {};
        const activityMap = {};
        const counts = {
            fixCount: 0,
            featureCount: 0,
            refactorsCount: 0,
            docCount: 0,
            otherCount: 0,
            lowCount: 0,
            mediumCount: 0,
            highCount: 0,
            totalCommits: 0
        };

        repoDoc.branches.forEach(branch => {
            branch.commits.forEach(commit => {
                const commitDate = new Date(commit.date);
                if (!cutoffDate || commitDate >= cutoffDate) {
                    counts.totalCommits++;

                    updateActivityMap(activityMap, commitDate);

                    if (commit.aiSummary?.summary) {
                        const { summary, type, impact } = commit.aiSummary;
                        summaryList.push({ summary, type, impact });
                        updateTypeImpactCounts(type, impact, counts);
                    }

                    const author = commit.author || "Unknown";
                    const impact = commit.aiSummary?.impact;
                    updateAuthorStats(authorStats, author, impact);
                }
            });
        });

        const activityData = mapActivityData(activityMap);
        const overallSummary = await getSummaryOfCommitSummaryList(summaryList);

        res.status(200).json({
            overallSummary: overallSummary.overallSummary || "No summary available",
            totalCommits: counts.totalCommits,
            branchCount: repoDoc.branches.length,
            lowCount: counts.lowCount,
            mediumCount: counts.mediumCount,
            highCount: counts.highCount,
            fixCount: counts.fixCount,
            featureCount: counts.featureCount,
            refactorsCount: counts.refactorsCount,
            docCount: counts.docCount,
            otherCount: counts.otherCount,
            authorStats: Object.entries(authorStats).map(([name, stats]) => ({ name, ...stats })),
            activityData
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Something went wrong" });
    }
});






module.exports = router;


