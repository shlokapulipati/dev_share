import { useEffect, useState } from "react";
import { getSnippets } from "../services/api";

export const useSnippets = () => {
  const [snippets, setSnippets] = useState([]);

  useEffect(() => {
    getSnippets().then(setSnippets);
  }, []);

  return { snippets, setSnippets };
};