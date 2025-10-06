// import { useState } from "react";
// import StartPage from "./StarterPage";
// import Dashboard from "./dashboard";

import AuthPage from "./AuthPage";

// interface RepoDetails {
//   username: string;
//   repo: string;
//   numberOfdays: string;
// }

function App() {
  return <AuthPage />
}
// const [details, setDetails] = useState<RepoDetails | null>(null);

// if (!details) {
//   return <StartPage onSubmit={setDetails} />;
// }

// return (
//   <Dashboard
//     username={details.username}
//     repo={details.repo}
//     numberOfDays={details.numberOfdays}
//   />


export default App;
