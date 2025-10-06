export interface AuthorStats {
    name: string;
    commits: number;
    high: number;
    medium: number;
    low: number;
}


export interface CommitActivity {
    date: string;
    commits: number;
}

export interface DashboardData {
    overallSummary: string;
    totalCommits: number;
    branchCount: number;
    lowCount: number;
    mediumCount: number;
    highCount: number;
    fixCount: number;
    featureCount: number;
    refactorsCount: number;
    docCount: number;
    otherCount: number;
    authorStats: AuthorStats[];
    activityData: CommitActivity[];
}
