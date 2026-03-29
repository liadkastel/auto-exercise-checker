const answerRowsContainer = document.getElementById("answer-rows");
const addRowBtn = document.getElementById("add-row");
const saveBtn = document.getElementById("save");
const clearBtn = document.getElementById("clear");
const apiKeyInput = document.getElementById("api-key");
const toggleKeyBtn = document.getElementById("toggle-key");
const statusEl = document.getElementById("status");

function createAnswerRow(questionNum = "", answer = "") {
  const row = document.createElement("div");
  row.className = "answer-row";
  row.innerHTML = `
    <input type="text" class="q-num" placeholder="#" value="${questionNum}">
    <input type="text" class="q-answer" placeholder="Expected answer" value="${answer}">
    <button class="btn-remove" title="Remove">x</button>
  `;
  row.querySelector(".btn-remove").addEventListener("click", () => row.remove());
  answerRowsContainer.appendChild(row);
  return row;
}

function getAnswerKey() {
  const rows = answerRowsContainer.querySelectorAll(".answer-row");
  const answerKey = {};
  for (const row of rows) {
    const num = row.querySelector(".q-num").value.trim();
    const answer = row.querySelector(".q-answer").value.trim();
    if (num && answer) {
      answerKey[num] = answer;
    }
  }
  return answerKey;
}

function showStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = `status ${type}`;
  setTimeout(() => {
    statusEl.className = "status";
  }, 3000);
}

// Toggle API key visibility
toggleKeyBtn.addEventListener("click", () => {
  const isPassword = apiKeyInput.type === "password";
  apiKeyInput.type = isPassword ? "text" : "password";
});

// Add new answer row
addRowBtn.addEventListener("click", () => {
  const rows = answerRowsContainer.querySelectorAll(".answer-row");
  const nextNum = rows.length + 1;
  createAnswerRow(String(nextNum));
});

// Save to chrome.storage
saveBtn.addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();
  const answerKey = getAnswerKey();

  if (!apiKey) {
    showStatus("Please enter your Claude API key", "error");
    return;
  }

  if (Object.keys(answerKey).length === 0) {
    showStatus("Please add at least one answer", "error");
    return;
  }

  chrome.storage.local.set({ apiKey, answerKey }, () => {
    showStatus("Saved successfully!", "success");
  });
});

// Clear all
clearBtn.addEventListener("click", () => {
  answerRowsContainer.innerHTML = "";
  createAnswerRow("1");
  showStatus("Cleared", "success");
});

// Load saved data on popup open
chrome.storage.local.get(["apiKey", "answerKey"], (data) => {
  if (data.apiKey) {
    apiKeyInput.value = data.apiKey;
  }

  if (data.answerKey && Object.keys(data.answerKey).length > 0) {
    for (const [num, answer] of Object.entries(data.answerKey)) {
      createAnswerRow(num, answer);
    }
  } else {
    createAnswerRow("1");
  }
});
