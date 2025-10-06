import React, { useState } from "react";
import "./Modal.css";

interface RepoModalProps {
    onSubmit: (username: string, repo: string) => void;
}

const RepoModal: React.FC<RepoModalProps> = ({ onSubmit }) => {
    const [username, setUsername] = useState<string>("");
    const [repo, setRepo] = useState<string>("");

    const handleSubmit = () => {
        if (!username || !repo) {
            alert("Please enter both username and repo name.");
            return;
        }
        onSubmit(username, repo);
    };

    return (
        <div className="modal-overlay">
            <div className="modal">
                <h2>Enter Repository</h2>
                <input
                    type="text"
                    placeholder="GitHub Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Repository Name"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                />
                <button onClick={handleSubmit}>Load Dashboard</button>
            </div>
        </div>
    );
};

export default RepoModal;
