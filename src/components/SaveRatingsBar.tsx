"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import SaveIcon from "@mui/icons-material/Save";
import { saveRatings } from "@/app/actions";
import { markSaved, mergeSaved } from "@/lib/ratings";
import type { CarRatings, RatingChanges, SaveResult } from "@/types/rating";

/** Loads the ratings of the database, and saves the changes on demand. */
export function SaveRatingsBar({ changes }: { changes: RatingChanges }) {
  const [result, setResult] = useState<SaveResult>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const count = Object.keys(changes).length;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/ratings", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<CarRatings>;
      })
      .then(mergeSaved)
      .catch(() => {
        if (!controller.signal.aborted) setLoadFailed(true);
      });
    return () => controller.abort();
  }, []);

  const save = () =>
    startTransition(async () => {
      const outcome = await saveRatings(changes).catch((): SaveResult => "error");
      if (outcome === "saved") {
        markSaved(changes);
        setLoadFailed(false);
      }
      setResult(outcome);
    });

  return (
    <Paper
      variant="outlined"
      sx={{ position: "sticky", top: 8, zIndex: 2, my: 2, p: 1.5, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1.5 }}
    >
      <Button variant="contained" startIcon={<SaveIcon />} disabled={count === 0 || pending} onClick={save}>
        {pending ? "Enregistrement…" : `Enregistrer mes choix${count > 0 ? ` (${count})` : ""}`}
      </Button>
      {result === "saved" && count === 0 && <Alert severity="success">Notes enregistrées.</Alert>}
      {result === "locked" && (
        <Alert
          severity="warning"
          action={
            <Button component={Link} href="/code?next=/classement" color="inherit" size="small">
              Taper le code
            </Button>
          }
        >
          Il faut le code d&apos;accès pour enregistrer. Tes notes restent gardées dans ce navigateur.
        </Alert>
      )}
      {result === "error" && (
        <Alert severity="error">Enregistrement impossible. Tes notes restent gardées dans ce navigateur, réessaie.</Alert>
      )}
      {loadFailed && result !== "error" && (
        <Alert severity="warning">Base de données injoignable : seules les notes de ce navigateur sont affichées.</Alert>
      )}
    </Paper>
  );
}
