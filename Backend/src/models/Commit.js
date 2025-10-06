const mongoose = require("mongoose");

const AiSummarySchema = new mongoose.Schema({
    summary: { type: String, required: true },
    type: {
        type: String,
        enum: ["Feature", "Fix", "Refactor", "Docs", "Other"],
        required: true
    },
    impact: {
        type: String,
        enum: ["High", "Medium", "Low"],
        required: true
    }
}, { _id: false });

const CommitSchema = new mongoose.Schema({
    hash: { type: String, required: true, unique: true },
    author: { type: String, required: true },
    email: { type: String, required: true },
    date: { type: Date, required: true },
    message: { type: String, required: true },
    aiSummary: { type: AiSummarySchema, required: true }
}, { _id: false });

const BranchSchema = new mongoose.Schema({
    branch: { type: String, required: true },
    commits: [CommitSchema],
    latestSyncedAt: { type: Date, default: null }
}, { _id: false });

const RepoCommitsSchema = new mongoose.Schema({
    username: { type: String, required: true },
    repo: { type: String, required: true },
    branches: [BranchSchema]
}, { timestamps: true });

module.exports = mongoose.model("RepoCommits", RepoCommitsSchema);
