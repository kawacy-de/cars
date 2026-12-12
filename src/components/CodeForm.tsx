"use client";

import { useActionState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import { unlock } from "@/app/code/actions";

export default function CodeForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(unlock, {});

  return (
    <Stack component="form" action={action} spacing={2}>
      <input type="hidden" name="next" value={next} />
      <TextField name="code" type="password" label="Code d'accès" autoFocus required autoComplete="off" />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <Button type="submit" variant="contained" disabled={pending}>
        {pending ? "Vérification…" : "Entrer"}
      </Button>
    </Stack>
  );
}
