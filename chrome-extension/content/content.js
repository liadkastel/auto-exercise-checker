(() => {
  // Avoid injecting twice
  if (document.getElementById("aec-check-btn")) return;

  // --- Inject the floating "Check Answers" button ---
  const checkBtn = document.createElement("button");
  checkBtn.id = "aec-check-btn";
  checkBtn.textContent = "Check Answers";
  document.body.appendChild(checkBtn);

  // --- Click handler ---
  checkBtn.addEventListener("click", async () => {
    checkBtn.disabled = true;
    checkBtn.textContent = "Checking...";

    // Remove previous results panel if exists
    const oldPanel = document.getElementById("aec-results-panel");
    if (oldPanel) oldPanel.remove();

    chrome.runtime.sendMessage({ action: "checkExercise" }, (response) => {
      checkBtn.disabled = false;
      checkBtn.textContent = "Check Answers";

      if (chrome.runtime.lastError) {
        showError(chrome.runtime.lastError.message);
        return;
      }

      if (response.error) {
        showError(response.error);
        return;
      }

      showResults(response.results);
    });
  });

  // --- Show results panel ---
  function showResults(data) {
    const panel = document.createElement("div");
    panel.id = "aec-results-panel";

    const { results, total_correct, total_questions } = data;
    const pct = total_questions > 0 ? total_correct / total_questions : 0;
    const scoreClass = pct >= 0.8 ? "aec-score-good" : pct >= 0.5 ? "aec-score-ok" : "aec-score-bad";

    let resultsHTML = results
      .map((r) => {
        const icon = r.correct ? "\u2705" : "\u274C";
        const noteHTML = r.note ? `<div class="aec-result-note">${escapeHTML(r.note)}</div>` : "";
        return `
          <div class="aec-result-item">
            <div class="aec-result-icon">${icon}</div>
            <div class="aec-result-details">
              <div class="aec-result-question">Question ${escapeHTML(r.question)}</div>
              <div class="aec-result-answers">
                <span><strong>Student:</strong> ${escapeHTML(r.student_answer)}</span>
                <span><strong>Expected:</strong> ${escapeHTML(r.expected_answer)}</span>
              </div>
              ${noteHTML}
            </div>
          </div>`;
      })
      .join("");

    panel.innerHTML = `
      <div class="aec-header">
        <h2>Results</h2>
        <button class="aec-close" title="Close">&times;</button>
      </div>
      <div class="aec-score ${scoreClass}">
        <div class="aec-score-number">${total_correct} / ${total_questions}</div>
        <div class="aec-score-label">correct answers</div>
      </div>
      <div class="aec-results-list">
        ${resultsHTML}
      </div>`;

    document.body.appendChild(panel);

    panel.querySelector(".aec-close").addEventListener("click", () => panel.remove());
  }

  // --- Show error ---
  function showError(message) {
    const panel = document.createElement("div");
    panel.id = "aec-results-panel";
    panel.innerHTML = `
      <div class="aec-header">
        <h2>Error</h2>
        <button class="aec-close" title="Close">&times;</button>
      </div>
      <div class="aec-error">${escapeHTML(message)}</div>`;

    document.body.appendChild(panel);
    panel.querySelector(".aec-close").addEventListener("click", () => panel.remove());
  }

  // --- Utility ---
  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
})();
