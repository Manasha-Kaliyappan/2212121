import React, { useState } from "react";
import {
  Card, CardContent, Grid, TextField, Button, Typography, Alert, Stack
} from "@mui/material";
import {
  isValidURL, isAlnumLower, genCode, minutesToMs, now, fmt
} from "../utils/helpers";
import { upsert, codeExists } from "../utils/storage";
import { Log } from "../utils/logger";

const createRow = () => ({ url: "", minutes: "", code: "", error: null, result: null });

export default function ShortenerPage() {
  const [rows, setRows] = useState([createRow()]);
  const [pageError, setPageError] = useState("");

  const patchRow = (i, changes) =>
    setRows(r => r.map((row, idx) => (idx === i ? { ...row, ...changes } : row)));

  const validateRow = async (r, i) => {
    if (!r.url) return { error: "Please enter a URL" };
    if (!isValidURL(r.url)) return { error: "Invalid URL format (http/https required)" };

    let validity = parseInt(r.minutes, 10) || 30;
    if (validity <= 0) return { error: "Validity must be a positive integer" };

    let shortCode = (r.code || "").trim().toLowerCase();
    if (shortCode) {
      if (!isAlnumLower(shortCode)) return { error: "Shortcode must be lowercase alphanumeric" };
      if (codeExists(shortCode)) return { error: "Shortcode already taken" };
    } else {
      let attempts = 0;
      do {
        shortCode = genCode(6);
        if (++attempts > 10) return { error: "Unable to generate unique shortcode" };
      } while (codeExists(shortCode));
    }

    const createdAt = now();
    const entry = {
      code: shortCode,
      url: r.url,
      createdAt,
      expireAt: createdAt + minutesToMs(validity),
      validMinutes: validity,
      clicks: []
    };

    upsert(entry);
    await Log("info", "shortener", `Generated link ${shortCode} -> ${r.url}`);
    return { result: entry };
  };

  const handleShorten = async () => {
    setPageError("");
    const newLinks = [];

    for (let i = 0; i < rows.length; i++) {
      const res = await validateRow(rows[i], i);
      patchRow(i, { ...res });
      if (res.result) newLinks.push(res.result);
      else await Log("warn", "shortener", `Row ${i + 1} failed`);
    }

    if (!newLinks.length) {
      setPageError("No URLs were shortened. Please fix errors and retry.");
      await Log("warn", "shortener", "Attempt failed: no links created");
    }
    setRows(r => r.map(x => (x.result ? { ...x, code: "" } : x)));
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Shorten up to 5 URLs
        </Typography>
        <Stack spacing={2}>
          {pageError && <Alert severity="error">{pageError}</Alert>}

          {rows.map((row, i) => (
            <Grid container spacing={2} key={i} alignItems="center">
              {[
                { xs: 12, md: 6, label: `Enter URL #${i + 1}`, val: row.url, key: "url" },
                { xs: 6, md: 3, label: "Validity (min)", val: row.minutes, key: "minutes", ph: "Default 30" },
                { xs: 6, md: 2, label: "Custom code", val: row.code, key: "code", ph: "Optional (a-z0-9)" },
              ].map(f => (
                <Grid item xs={f.xs} md={f.md} key={f.key}>
                  <TextField
                    fullWidth
                    label={f.label}
                    value={f.val}
                    onChange={e => patchRow(i, { [f.key]: e.target.value, error: null, result: null })}
                    placeholder={f.ph}
                  />
                </Grid>
              ))}

              <Grid item xs={12} md={1}>
                <Button color="error" onClick={() => setRows(r => r.filter((_, idx) => idx !== i))} disabled={rows.length === 1}>X</Button>
              </Grid>

              <Grid item xs={12}>
                {row.error && <Alert severity="error">{row.error}</Alert>}
                {row.result && (
                  <Alert severity="success">
                    <div>Short URL: <a href={`/${row.result.code}`} target="_self" rel="noreferrer">{window.location.origin}/{row.result.code}</a></div>
                    <div>Created at: {fmt(row.result.createdAt)}</div>
                    <div>Expires at: {fmt(row.result.expireAt)}</div>
                  </Alert>
                )}
              </Grid>
            </Grid>
          ))}

          <Grid container spacing={2}>
            <Grid item><Button variant="contained" onClick={handleShorten}>Generate Links</Button></Grid>
            <Grid item><Button variant="outlined" onClick={() => rows.length < 5 && setRows(r => [...r, createRow()])} disabled={rows.length >= 5}>Add Another</Button></Grid>
          </Grid>
        </Stack>
      </CardContent>
    </Card>
  );
}
