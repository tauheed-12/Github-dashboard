// models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    githubId: {
        type: String,
        required: true,
        unique: true,
    },
    username: {
        type: String,
        required: true,
    },
    displayName: {
        type: String,
    },
    accessToken: {
        type: String,
        required: true,
    },
    publicRepo: {
        type: String
    },
    followers: {
        type: String,
    },
    following: {
        type: String
    },
    profile_img: {
        type: String
    },
    lastSynced: {
        type: Date,
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

module.exports = mongoose.model("User", userSchema);
