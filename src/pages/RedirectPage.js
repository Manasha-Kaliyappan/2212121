import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { findByCode, upsert } from "../utils/storage";
import { CircularProgress, Typography, Card, CardContent, Alert } from "@mui/material";
import { Log } from "../utils/logger";
import { now, coarseLocation } from "../utils/helpers";

export default function RedirectPage() {
  const { code } = useParams();
  const loc = useLocation();
  const [view, setView] = useState({ step: "checking", text: "" });

  useEffect(() => {
    (async () => {
      await Log("debug", "page", `Trying redirect for code: ${code}`);
      const record = findByCode(code);

      if (!record) {
        await Log("warn", "page", `No match found for ${code}`);
        return setView({ step: "missing", text: "Link not found" });
      }

      if (Date.now() > record.expireAt) {
        await Log("info", "page", `Link expired for code: ${code}`);
        return setView({ step: "expired", text: "This short link is no longer valid" });
      }

      const source = new URLSearchParams(loc.search).get("src") || "direct";
      const clickInfo = {
        ts: now(),
        source,
        location: coarseLocation(),
        ua: navigator.userAgent.substring(0, 80),
      };

      record.clicks = [...(record.clicks || []), clickInfo];
      upsert(record);

      await Log("info", "api", `Redirect ${code} → ${record.url} (src=${source})`);
      setView({ step: "go" });

      setTimeout(() => window.location.assign(record.url), 600);
    })();
  }, [code, loc.search]);

  const renderCard = (children) => (
    <Card><CardContent>{children}</CardContent></Card>
  );

  switch (view.step) {
    case "checking":
      return renderCard(<><CircularProgress /> <Typography>Validating link...</Typography></>);
    case "go":
      return renderCard(<Typography>Redirecting...</Typography>);
    case "missing":
      return <Alert severity="error">{view.text}</Alert>;
    case "expired":
      return <Alert severity="warning">{view.text}</Alert>;
    default:
      return null;
  }
}
