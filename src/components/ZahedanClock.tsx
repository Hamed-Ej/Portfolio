"use client";

import { useEffect, useState } from "react";

const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit",
});

export function ZahedanClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => setTime(localTime.format(new Date()));
    tick();
    const timer = setInterval(tick, 10000);
    return () => clearInterval(timer);
  }, []);

  return <span className="tabular-nums">{time || "–​–:–​–"}</span>;
}
