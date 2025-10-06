import React, { useEffect, useState } from "react";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    LineChart, Line, XAxis, YAxis, CartesianGrid, Legend
} from "recharts";
import { GitCommit, GitBranch, Zap, Wrench, FileText, Users } from "lucide-react";
import "./Dashboard.css";
import type { DashboardData } from "./types";
import axios from "axios";
import Spinner from "./components/Spinner";

interface DashboardProps {
    username: string;
    repo: string;
    numberOfDays: string;
}

interface AuthorStats {
    name: string;
    commits: number;
    high: number;
    medium: number;
    low: number;
}

const Dashboard: React.FC<DashboardProps> = ({ username = "tauheed-12", repo = "furniro", numberOfDays = "30d" }) => {
    const [data, setData] = useState<DashboardData>();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const res = await axios.get(`http://localhost:8080/api/getSummary`, {
                    params: {
                        username: "tauheed-12",
                        repo: "furniro",
                        numberOfDays: numberOfDays
                    }
                });
                setData(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchSummary();
    }, [username, repo, numberOfDays]);

    if (loading) return (<Spinner isOpen={loading} />);
    if (!data) return <div>No data available</div>;

    const COLORS = ["#28a745", "#dc3545", "#fd7e14", "#0d6efd", "#6c757d"];
    const commitTypesData = [
        { name: "Feature", value: data.featureCount },
        { name: "Fix", value: data.fixCount },
        { name: "Refactor", value: data.refactorsCount },
        { name: "Docs", value: data.docCount },
        { name: "Other", value: data.otherCount },
    ];

    return (
        <div className="dashboard">
            <div className="left-side">
                <h2 style={{ color: "#58A6FF", marginBottom: "20px" }}>📂 {repo}</h2>
                <p style={{ color: "#8B949E", marginBottom: "20px" }}>👤 {username}</p>
                <div className="sidebar-nav">
                    <p>📊 Overview</p>
                    <p>📈 Commits</p>
                    <p>👥 Contributors</p>
                    <p>⚡ Trends</p>
                </div>
            </div>

            <div className="right-side">
                <h1>📊 Dashboard</h1>
                <div className="dashboard-content">
                    <div className="stats">
                        <div className="num-stats">
                            <div className="num-stats-1">
                                <div className="stat-card card">
                                    <GitCommit size={18} style={{ marginRight: "8px" }} />
                                    Total Commits: {data.totalCommits}
                                </div>
                                <div className="stat-card card">
                                    <GitBranch size={18} style={{ marginRight: "8px" }} />
                                    Branches: {data.branchCount}
                                </div>
                            </div>

                            <div className="num-stat-2">
                                <div className="stat-card card">
                                    <Zap size={18} style={{ marginRight: "8px", color: "#F78166" }} />
                                    <div>High Impact: {data.highCount}</div>
                                    <div>Medium Impact: {data.mediumCount}</div>
                                    <div>Low Impact: {data.lowCount}</div>
                                </div>

                                <div className="stat-card card">
                                    <Wrench size={18} style={{ marginRight: "8px", color: "#58A6FF" }} />
                                    <div>Feature: {data.featureCount}</div>
                                    <div>Fix: {data.fixCount}</div>
                                    <div>Refactor: {data.refactorsCount}</div>
                                    <div>Docs: {data.docCount}</div>
                                    <div>Others: {data.otherCount}</div>
                                </div>
                            </div>
                        </div>

                        <div className="summary card">
                            <FileText size={18} style={{ marginRight: "8px", color: "#8B949E" }} />
                            <h3>Overall AI Summary</h3>
                            <p>{data.overallSummary}</p>
                        </div>
                    </div>

                    <div className="graphs">
                        <div className="card graph-card">
                            <h3>Commit Types Distribution</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie
                                        data={commitTypesData}
                                        dataKey="value"
                                        nameKey="name"
                                        outerRadius={90}
                                        label
                                    >
                                        {commitTypesData.map((__, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="card graph-card">
                            <h3>Commits Over Time</h3>
                            <ResponsiveContainer width="100%" height={250}>
                                <LineChart data={data.activityData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="commits" stroke="#58A6FF" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="contributor">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <Users size={18} /> Top Contributors
                        </div>
                        <table>
                            <thead>
                                <tr>
                                    <th>Author Name</th>
                                    <th>No of commits</th>
                                    <th>High Impact</th>
                                    <th>Medium Impact</th>
                                    <th>Low Impact</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.authorStats.map((user: AuthorStats, id: number) => (
                                    <tr key={id}>
                                        <td>{user.name}</td>
                                        <td>{user.commits}</td>
                                        <td>{user.high}</td>
                                        <td>{user.medium}</td>
                                        <td>{user.low}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Dashboard;
