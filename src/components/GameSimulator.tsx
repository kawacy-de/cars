"use client";

import { useMemo, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import {
  BALLS, DREAMS, PICK, TICKET_PRICE, generateGrid, popularTraits, prizeOf, rankOf, type Draw,
} from "@/lib/eurodreamsRules";

const eur = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

type Grid = { balls: number[]; dream: number };

/** Fixed first suggestions, so the server and browser render the same thing. */
const INITIAL_SUGGESTIONS: Grid[] = [
  { balls: [4, 17, 26, 33, 35, 40], dream: 3 },
  { balls: [8, 13, 22, 29, 34, 38], dream: 5 },
  { balls: [2, 11, 19, 32, 36, 39], dream: 1 },
  { balls: [6, 15, 24, 31, 37, 40], dream: 4 },
  { balls: [9, 20, 27, 33, 34, 38], dream: 2 },
];

/** Claude's picks after the analyses: unpopular grids, chosen without frequency or gap. */
const CLAUDE_PICKS: (Grid & { label: string })[] = [
  { label: "Ma préférée", balls: [7, 18, 23, 34, 38, 40], dream: 3 },
  { label: "Variante 1", balls: [11, 26, 30, 33, 37, 39], dream: 4 },
  { label: "Variante 2", balls: [5, 14, 27, 32, 35, 38], dream: 1 },
];

function GridRow({ grid, label, onTest }: { grid: Grid; label?: string; onTest: (g: Grid) => void }) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", flexWrap: "wrap", rowGap: 0.5 }}>
      {label && <Typography variant="body2" sx={{ width: 100, fontWeight: 700 }}>{label}</Typography>}
      {grid.balls.map((b) => <Chip key={b} label={b} size="small" color="primary" />)}
      <Chip label={`Dream ${grid.dream}`} size="small" color="secondary" />
      <Button size="small" onClick={() => onTest(grid)}>Tester</Button>
    </Stack>
  );
}

export default function GameSimulator({ draws }: { draws: Draw[] }) {
  const [balls, setBalls] = useState<number[]>([]);
  const [dream, setDream] = useState<number | null>(null);
  const [suggestions, setSuggestions] = useState<Grid[]>(INITIAL_SUGGESTIONS);

  const load = (grid: Grid) => {
    setBalls(grid.balls);
    setDream(grid.dream);
  };

  const toggle = (n: number) =>
    setBalls((cur) =>
      cur.includes(n) ? cur.filter((b) => b !== n) : cur.length < PICK ? [...cur, n].sort((a, b) => a - b) : cur
    );

  const generate = () => load(generateGrid());

  const ready = balls.length === PICK && dream !== null;

  const result = useMemo(() => {
    if (!ready) return null;
    const byRank = new Map<number, { count: number; total: number }>();
    for (const draw of draws) {
      const rank = rankOf(balls, dream, draw);
      if (rank === null) continue;
      const r = byRank.get(rank) ?? { count: 0, total: 0 };
      r.count++;
      r.total += prizeOf(rank, draw);
      byRank.set(rank, r);
    }
    const spent = draws.length * TICKET_PRICE;
    const won = [...byRank.values()].reduce((s, r) => s + r.total, 0);
    return { byRank: [...byRank].sort(([a], [b]) => a - b), spent, won };
  }, [ready, balls, dream, draws]);

  const traits = balls.length === PICK ? popularTraits(balls) : [];

  return (
    <Paper variant="outlined" sx={{ p: 3, mb: 4 }}>
      <Typography variant="h5" component="h2" gutterBottom>Ma grille</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Choisis {PICK} numéros et 1 Dream, ou génère une grille au hasard qui évite les combinaisons jouées par
        beaucoup de monde. Tu ne gagneras pas plus souvent, mais aux rangs 3 à 6 tu partageras le gain avec
        moins de joueurs.
      </Typography>

      <Typography variant="h6" sx={{ mt: 2 }}>Les grilles de Claude</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Choisies après toutes ces analyses : au moins 3 numéros au-dessus de 31 (moins joués, et souvent présents
        quand le rang 3 a bien payé), au moins 3 dizaines, pas de suite de 3 numéros, pairs et impairs mélangés,
        et aucun numéro « fréquent » ou « en retard ». Elles n&apos;ont pas plus de chances de sortir : seulement,
        en cas de gain aux rangs 3 à 6, tu le partagerais probablement avec moins de monde.
      </Typography>
      <Stack spacing={1} sx={{ mb: 3 }}>
        {CLAUDE_PICKS.map(({ label, ...grid }) => (
          <GridRow key={label} label={label} grid={grid} onTest={load} />
        ))}
      </Stack>

      <Typography variant="h6" sx={{ mt: 2 }}>Grilles proposées</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Grilles peu jouées : même chance de gagner que les autres. Clique sur « Tester » pour les simuler.
      </Typography>
      <Stack spacing={1} sx={{ mb: 1 }}>
        {suggestions.map((grid) => (
          <GridRow key={grid.balls.join("-")} grid={grid} onTest={load} />
        ))}
      </Stack>
      <Button size="small" onClick={() => setSuggestions(Array.from({ length: 5 }, generateGrid))}>
        Nouvelles propositions
      </Button>

      <Typography variant="h6" sx={{ mt: 3 }}>Ou compose ta grille</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 0.5, my: 2, maxWidth: 520 }}>
        {Array.from({ length: BALLS }, (_, i) => i + 1).map((n) => (
          <Chip
            key={n}
            label={n}
            onClick={() => toggle(n)}
            color={balls.includes(n) ? "primary" : "default"}
            variant={balls.includes(n) ? "filled" : "outlined"}
          />
        ))}
      </Box>
      <Stack direction="row" spacing={1} sx={{ mb: 2, alignItems: "center" }}>
        <Typography variant="body2">Dream :</Typography>
        {Array.from({ length: DREAMS }, (_, i) => i + 1).map((n) => (
          <Chip
            key={n}
            label={n}
            onClick={() => setDream(n)}
            color={dream === n ? "secondary" : "default"}
            variant={dream === n ? "filled" : "outlined"}
          />
        ))}
      </Stack>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <Button variant="contained" onClick={generate}>Générer une grille</Button>
        <Button onClick={() => { setBalls([]); setDream(null); }}>Effacer</Button>
      </Stack>

      {traits.length > 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Grille populaire : {traits.join(", ")}. Même chance de gagner, mais des gains souvent partagés.
        </Alert>
      )}

      {result && (
        <>
          <Typography variant="h6" gutterBottom>
            Si tu avais joué cette grille aux {draws.length} derniers tirages
          </Typography>
          <Table size="small" sx={{ maxWidth: 520, mb: 2 }}>
            <TableHead>
              <TableRow>
                <TableCell>Rang</TableCell>
                <TableCell align="right">Fois</TableCell>
                <TableCell align="right">Gains</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {result.byRank.length === 0 && (
                <TableRow><TableCell colSpan={3}>Aucun gain</TableCell></TableRow>
              )}
              {result.byRank.map(([rank, r]) => (
                <TableRow key={rank}>
                  <TableCell>{rank}</TableCell>
                  <TableCell align="right">{r.count}</TableCell>
                  <TableCell align="right">{eur(r.total)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Alert severity={result.won >= result.spent ? "success" : "error"}>
            Misé {eur(result.spent)} · Gagné {eur(result.won)} · Bilan {eur(result.won - result.spent)}
          </Alert>
        </>
      )}
    </Paper>
  );
}
