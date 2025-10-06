const express = require("express");
const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
const session = require("express-session");
const router = express.Router();
const User = require("../models/User")
require("dotenv").config();


router.use(session({ secret: "your-secret", resave: false, saveUninitialized: false }));
router.use(passport.initialize());
router.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser(async (id, done) => {
    const user = await User.findById(id);
    done(null, user);
});

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "http://localhost:8080/auth/github/callback",
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const existingUser = await User.findOne({ githubId: profile.id });
        if (existingUser) {
            existingUser.accessToken = accessToken;
            await existingUser.save();
            return done(null, existingUser);
        }
        const newUser = await User.create({
            githubId: profile.id,
            username: profile.username,
            displayName: profile.displayName,
            profile_img: profile._json.avatar_url,
            accessToken
        });
        return done(null, newUser);
    } catch (error) {
        return done(err, null);
    }
}));

router.get("/github", passport.authenticate("github", { scope: ["repo", "user:email"] }));

router.get("/github/callback",
    passport.authenticate("github", { failureRedirect: "/login" }),
    (req, res) => {
        res.redirect("http://localhost:5173/repo");
    }
);

router.get("/logout", (req, res) => {
    req.logout(() => {
        res.redirect("http://localhost:5173");
    });
});

module.exports = router;
