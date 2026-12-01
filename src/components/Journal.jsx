import { useState, useEffect } from "react";
import "./Journal.css";

function Journal() {
  const [journals, setJournals] = useState([]);
  const [isWriting, setIsWriting] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState({
    title: "",
    content: "",
  });

  useEffect(() => {
    fetch("http://localhost:3001/api/journals")
      .then((response) => response.json())
      .then((data) => {
        setJournals(data);
      });
  }, []);

  function handleSave() {
    const newErrors = {
      title: "",
      content: "",
    };

    if (!title.trim()) {
      newErrors.title = "Please give your journal entry a title. ♡";
    }

    if (!content.trim()) {
      newErrors.content = "Please write something before saving. ♡";
    }

    setError(newErrors);

    if (newErrors.title || newErrors.content) {
      return;
    }

    fetch("http://localhost:3001/api/journals", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: title.trim(),
        content: content.trim(),
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        const savedJournal = data.entry || data;

        setJournals((prevJournals) => [savedJournal, ...prevJournals]);
        setTitle("");
        setContent("");
        setError({
          title: "",
          content: "",
        });
        setIsWriting(false);
      });
  }

  return (
    <section className="journal">
      {!isWriting ? (
        <div
          className="journal-card"
          onClick={() => setIsWriting(true)}
        >
          <h2>My Journal ♡</h2>
          <p>Write down what's on your mind today...</p>
          <span>Tap to write →</span>
        </div>
      ) : (
        <div className="journal-editor">
          <button onClick={() => setIsWriting(false)}>← Back</button>

          <h2>My Journal ♡</h2>

          <div className="journal-form">
            <input
              type="text"
              placeholder="Give your entry a title..."
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);

                if (event.target.value.trim()) {
                  setError((prevError) => ({
                    ...prevError,
                    title: "",
                  }));
                }
              }}
            />

            {error.title && (
              <p className="journal-error">{error.title}</p>
            )}

            <textarea
              placeholder="What's on your mind?"
              value={content}
              onChange={(event) => {
                setContent(event.target.value);

                if (event.target.value.trim()) {
                  setError((prevError) => ({
                    ...prevError,
                    content: "",
                  }));
                }
              }}
            />

            {error.content && (
              <p className="journal-error">{error.content}</p>
            )}

            <button onClick={handleSave}>Save Journal ♡</button>
          </div>
        </div>
      )}

      
    </section>
  );
}

export default Journal;