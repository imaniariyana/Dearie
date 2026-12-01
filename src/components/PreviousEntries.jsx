import { useState, useEffect } from "react";
import "./PreviousEntries.css";

function PreviousEntries() {
  const [journals, setJournals] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetch("http://localhost:3001/api/journals")
      .then((response) => response.json())
      .then((data) => {
        setJournals(data);
      });
  }, []);

  function formatDate(date) {
    return new Date(date).toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  return (
    <section className="previous-entries">
      {!isOpen ? (
        <div className="previous-entries-card" onClick={() => setIsOpen(true)}>
          <h2>Previous Entries ♡</h2>
          <p>Look back on your thoughts and reflections.</p>

          <span>
            {journals.length === 0
              ? "No entries yet ♡"
              : `${journals.length} saved ${
                  journals.length === 1 ? "entry" : "entries"
                }`}
          </span>
        </div>
      ) : (
        <div className="entries-archive">
          <button onClick={() => setIsOpen(false)}>← Back</button>

          <h2>Previous Entries ♡</h2>

          {journals.length === 0 ? (
            <p className="no-entries">
              You don't have any journal entries yet. ♡
            </p>
          ) : (
            <div className="journal-list">
              {journals.map((journal) => (
                <div className="journal-entry" key={journal.id}>
                  <h3>{journal.title}</h3>

                  <span className="journal-date">
                    {formatDate(journal.createdAt)}
                  </span>

                  <p>{journal.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default PreviousEntries;
