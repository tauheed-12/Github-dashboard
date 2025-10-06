const express = require("express");
const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
require("dotenv").config()

const router = express.Router();
const session = require("express-session");

router.use(
    session({ secret: "secret-key", resave: false, saveUninitialized: false })
);

router.use(passport.initialize());
router.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: "http://localhost:8080/auth/github/callback",
        },
        (accessToken, refreshToken, profile, done) => {
            console.log(profile)
            return done(null, profile);
        }
    )
);

router.get(
    "/github",
    passport.authenticate("github", { scope: ["user:email", "repo"] })
);

router.get(
    "/github/callback",
    passport.authenticate("github", { failureRedirect: "/login" }),
    (req, res) => {
        res.redirect("/repo");
    }
);

router.get("/logout", (req, res) => {
    req.logout(() => res.redirect("/login"));
});

module.exports = router;
