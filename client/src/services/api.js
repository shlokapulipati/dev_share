const BASE_URL = "http://localhost:5000/api";

export const getSnippets = async () => {
  const res = await fetch(`${BASE_URL}/snippets`);
  return res.json();
};

export const addSnippet = async (snippet) => {
  const res = await fetch(`${BASE_URL}/snippets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(snippet),
  });
  return res.json();
};

export const getDbStats = async () => {
  const res = await fetch(`${BASE_URL}/status/db`);
  return res.json();
};

export const explainCode = async (code) => {
  const res = await fetch(`${BASE_URL}/ai/explain`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  return res.json();
};