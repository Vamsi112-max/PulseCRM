import { useEffect, useState } from "react";
import { API_URL } from "../api/client";

export function useSSE<T>(path: string) {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    const source = new EventSource(`${API_URL}${path}`);
    source.onmessage = (event) => {
      const item = JSON.parse(event.data) as T;
      setItems((current) => [item, ...current].slice(0, 100));
    };
    return () => source.close();
  }, [path]);
  return items;
}
