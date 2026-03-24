import hljs from "highlight.js";

export const detectLanguageSmart = (code) => {
  if (!code) return "javascript";
  const detection = hljs.highlightAuto(code);
  return detection.language || "javascript";
};