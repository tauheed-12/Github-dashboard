import React, { useState } from "react";
import "./StartPage.css";

interface StartPageProps {
    onSubmit: (data: { username: string; repo: string; numberOfdays: string }) => void;
}

const StartPage: React.FC<StartPageProps> = ({ onSubmit }) => {
    const [username, setUsername] = useState<string>("");
    const [repo, setRepo] = useState<string>("");
    const [numberOfdays, setDays] = useState<string>("30");

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!username || !repo) {
            alert("Please fill all fields");
            return;
        }
        onSubmit({ username, repo, numberOfdays });
    };

    return (
        <div className="startpage-container">
            <div className="startpage-card">
                <h1 className="startpage-heading">🔍 Git Repository Summary</h1>
                <p className="startpage-subtext">
                    Enter details to explore commit insights
                </p>

                <form onSubmit={handleSubmit} className="startpage-form">
                    <input
                        className="startpage-input"
                        type="text"
                        placeholder="GitHub Username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />
                    <input
                        className="startpage-input"
                        type="text"
                        placeholder="Repository Name"
                        value={repo}
                        onChange={(e) => setRepo(e.target.value)}
                    />
                    <select
                        className="startpage-select"
                        value={numberOfdays}
                        onChange={(e) => setDays(e.target.value)}
                    >
                        <option value="10d">Last 10 Days</option>
                        <option value="20d">Last 20 Days</option>
                        <option value="30d">Last 30 Days</option>
                        <option value="2m">Last 2 Months</option>
                        <option value="6m">Last 6 Months</option>
                        <option value="1y">Last 1 Year</option>
                        <option value="2y">Last 2 Year</option>
                    </select>

                    <button type="submit" className="startpage-button">
                        Sync Repo
                    </button>
                </form>
            </div>
        </div>
    );
};

export default StartPage;
