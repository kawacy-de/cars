"use client";

import { useState } from "react";
import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";

const eur = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

/** Odds → implied chance, expected gain of a stake, and a cautious stake (quarter Kelly). */
export default function BetCalculator() {
  const [odds, setOdds] = useState("5");
  const [chance, setChance] = useState("25");
  const [stake, setStake] = useState("2");
  const [bankroll, setBankroll] = useState("100");

  const o = Number(odds.replace(",", "."));
  const p = Number(chance.replace(",", ".")) / 100;
  const s = Number(stake.replace(",", "."));
  const b = Number(bankroll.replace(",", "."));
  const valid = o > 1 && p > 0 && p < 1 && s > 0 && b > 0;

  const implied = 1 / o;
  const expected = s * (o * p - 1);
  const kelly = (o * p - 1) / (o - 1);
  const advised = Math.max(0, (kelly / 4) * b);

  const field = (label: string, value: string, set: (v: string) => void, helper?: string) => (
    <TextField
      label={label}
      value={value}
      onChange={(e) => set(e.target.value)}
      helperText={helper}
      size="small"
      slotProps={{ htmlInput: { inputMode: "decimal" } }}
    />
  );

  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 4 }}>
      <Typography variant="h5" component="h2" gutterBottom>Calculateur de pari</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Compare la chance que tu estimes à celle que donne la cote. Un pari ne vaut le coup que si ta
        chance est plus grande.
      </Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ my: 2 }}>
        {field("Cote (rapport pour 1 €)", odds, setOdds)}
        {field("Ta chance estimée (%)", chance, setChance)}
        {field("Mise (€)", stake, setStake)}
        {field("Budget total (€)", bankroll, setBankroll)}
      </Stack>

      {valid ? (
        <Stack spacing={1}>
          <Typography>
            Chance donnée par la cote : <strong>{(implied * 100).toFixed(1)} %</strong> · ta chance :{" "}
            <strong>{(p * 100).toFixed(1)} %</strong>
          </Typography>
          <Typography>
            Gain si le cheval passe : <strong>{eur(s * o - s)}</strong> · gain moyen attendu :{" "}
            <strong>{eur(expected)}</strong>
          </Typography>
          {expected > 0 ? (
            <Alert severity="success">
              Pari « value » si ton estimation est juste. Mise prudente conseillée : {eur(advised)} (un quart du
              critère de Kelly, soit {((kelly / 4) * 100).toFixed(1)} % de ton budget).
            </Alert>
          ) : (
            <Alert severity="error">
              Pari perdant en moyenne : la cote est trop basse pour la chance que tu estimes. Mieux vaut passer.
            </Alert>
          )}
        </Stack>
      ) : (
        <Alert severity="info">Cote supérieure à 1, chance entre 0 et 100 %, mise et budget positifs.</Alert>
      )}
    </Paper>
  );
}
