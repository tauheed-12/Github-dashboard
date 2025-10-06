import React from "react";
import "./AuthPage.css";

const AuthPage: React.FC = () => {
    return (
        <div className="login-container">
            <div className="container-login">
                <h1>Welcome to Commit Dashboard</h1>
                <a href="http://localhost:8080/auth/github" className="login-btn">
                    Sign in with GitHub
                </a>
            </div>
        </div>
    );
};

export default AuthPage;
