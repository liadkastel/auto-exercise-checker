const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";
const CLAUDE_MODEL = "claude-sonnet-4-6";

function buildPrompt(answerKey) {
  const answerKeyStr = Object.entries(answerKey)
    .map(([q, a]) => `  Question ${q}: ${a}`)
    .join("\n");

  return `You are a math exercise grader. You are looking at a photo of a handwritten student math exercise.

Your task:
1. Identify each question in the exercise.
2. Extract the student's FINAL answer for each question (the boxed, circled, or last written answer).
3. Compare each answer to the expected answer key below.
4. When comparing, consider mathematical equivalence (e.g., 2/4 = 1/2, 0.5 = 1/2, x=3 is the same as 3=x).

Answer Key:
${answerKeyStr}

Respond with ONLY valid JSON in this exact format, no other text:
{
  "results": [
    {
      "question": "1",
      "student_answer": "the answer you extracted",
      "expected_answer": "from the answer key",
      "correct": true,
      "note": "brief explanation if needed, empty string otherwise"
    }
  ],
  "total_correct": 0,
  "total_questions": 0
}`;
}

async function captureTab(tabId) {
  const dataUrl = await chrome.tabs.captureVisibleTab(null, {
    format: "png",
    quality: 100,
  });
  // Strip the data URL prefix to get raw base64
  return dataUrl.replace(/^data:image\/png;base64,/, "");
}

async function callClaudeAPI(apiKey, imageBase64, answerKey) {
  const prompt = buildPrompt(answerKey);

  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: "image/png",
                data: imageBase64,
              },
            },
            {
              type: "text",
              text: prompt,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Claude API error (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  const textContent = data.content.find((block) => block.type === "text");
  if (!textContent) {
    throw new Error("No text response from Claude");
  }

  // Parse the JSON from Claude's response
  const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Could not parse JSON from Claude response");
  }

  return JSON.parse(jsonMatch[0]);
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action !== "checkExercise") {
    return false;
  }

  const tabId = sender.tab.id;

  chrome.storage.local.get(["apiKey", "answerKey"], async (data) => {
    if (!data.apiKey) {
      sendResponse({ error: "No API key configured. Open the extension popup to set it." });
      return;
    }

    if (!data.answerKey || Object.keys(data.answerKey).length === 0) {
      sendResponse({ error: "No answer key configured. Open the extension popup to set it." });
      return;
    }

    try {
      const imageBase64 = await captureTab(tabId);
      const results = await callClaudeAPI(data.apiKey, imageBase64, data.answerKey);
      sendResponse({ results });
    } catch (err) {
      sendResponse({ error: err.message });
    }
  });

  // Return true to indicate async response
  return true;
});
