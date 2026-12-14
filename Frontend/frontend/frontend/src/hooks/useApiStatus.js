import { useEffect, useState } from "react";
import { checkApi } from "@/api/travel";

/** "checking" | "online" | "offline", re-checked every 30s and on tab focus. */
export function useApiStatus() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const check = async () => {
      const ok = await checkApi(controller.signal);
      if (!cancelled) setStatus(ok ? "online" : "offline");
    };

    check();
    const timer = setInterval(check, 30_000);
    const onFocus = () => check();
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      controller.abort();
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return status;
}
