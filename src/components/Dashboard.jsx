import MoodTracker from "./MoodTracker";
import Journal from "./Journal";
import PreviousEntries from "./PreviousEntries";

function Dashboard({ userName }) {
  return (
    <main className="dashboard">
      <header>
        <h1>Dearie ♡</h1>
        <p>Your little corner of calm</p>
      </header>

      <div className="greeting">
        <h2>Hi, {userName}! ♡</h2>
        <p>Be gentle to yourself</p>
      </div>

      <MoodTracker />
      <Journal />
      <PreviousEntries />
    </main>
  );
}

export default Dashboard;
