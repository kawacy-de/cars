import type { Metadata } from "next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import GameSimulator from "@/components/GameSimulator";
import {
  BALLS, DREAMS, PICK, getBestGrids, getDraws, getEuroDreamsStats, getJackpotDraws, type NumberStat,
} from "@/lib/eurodreams";
import { TICKET_PRICE } from "@/lib/eurodreamsRules";

export const metadata: Metadata = { title: "Game – Statistiques EuroDreams" };

const fmt = (n: number) => Math.round(n).toLocaleString("fr-FR");
const fmtDate = (d: string) => new Date(d).toLocaleDateString("fr-FR");
const pct = (n: number) => `${(n * 100).toFixed(1)} %`;
const eur = (n: number) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

function pickTop(stats: NumberStat[], key: (s: NumberStat) => number, n: number): number[] {
  return [...stats].sort((a, b) => key(b) - key(a)).slice(0, n).map((s) => s.value).sort((a, b) => a - b);
}

function Combination({ title, hint, balls, dream }: { title: string; hint: string; balls: number[]; dream: number }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, flex: 1 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{title}</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>{hint}</Typography>
      <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", rowGap: 1 }}>
        {balls.map((b) => <Chip key={b} label={b} color="primary" />)}
        <Chip label={`Dream ${dream}`} color="secondary" />
      </Stack>
    </Paper>
  );
}

export default function GamePage() {
  const s = getEuroDreamsStats();
  const expected = PICK / BALLS;
  const maxShare = Math.max(...s.balls.map((b) => b.share));
  const topDream = (key: (d: NumberStat) => number) => pickTop(s.dreams, key, 1)[0];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
        EuroDreams
      </Typography>
      <Typography color="text.secondary" gutterBottom>
        {s.draws} tirages analysés, du {fmtDate(s.first)} au {fmtDate(s.last)}.
      </Typography>

      <Alert severity="warning" sx={{ my: 3 }}>
        Chaque tirage est indépendant : toutes les combinaisons ont exactement la même probabilité de sortir
        (1 sur {fmt(s.odds[0].oneIn)} pour le rang 1). Les statistiques ci-dessous décrivent le passé et ne
        prédisent pas les prochains tirages.
      </Alert>

      <GameSimulator draws={getDraws()} />

      <Typography variant="h5" component="h2" gutterBottom>Probabilités par rang</Typography>
      <Paper variant="outlined" sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Rang</TableCell>
              <TableCell>Combinaison</TableCell>
              <TableCell align="right">Chance de gain</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {s.odds.map((o) => (
              <TableRow key={o.rank}>
                <TableCell>{o.rank}</TableCell>
                <TableCell>{o.label}</TableCell>
                <TableCell align="right">1 sur {fmt(o.oneIn)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Typography variant="h5" component="h2" gutterBottom>Combinaisons inspirées de l&apos;historique</Typography>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mb: 4 }}>
        <Combination
          title="Les plus fréquents"
          hint="Numéros sortis le plus souvent"
          balls={pickTop(s.balls, (b) => b.count, PICK)}
          dream={topDream((d) => d.count)}
        />
        <Combination
          title="Les plus en retard"
          hint="Numéros absents depuis le plus de tirages"
          balls={pickTop(s.balls, (b) => b.gap, PICK)}
          dream={topDream((d) => d.gap)}
        />
        <Combination
          title="Les moins fréquents"
          hint="Numéros sortis le moins souvent"
          balls={pickTop(s.balls, (b) => -b.count, PICK)}
          dream={topDream((d) => -d.count)}
        />
      </Stack>

      <Typography variant="h5" component="h2" gutterBottom>Grilles qui auraient le plus rapporté</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Les {PICK} numéros parmi les 3 838 380 grilles possibles qui, joués à chacun des {s.draws} tirages
        (mise totale : {eur(s.draws * TICKET_PRICE)}), auraient le plus gagné aux rangs 3 à 6.
      </Typography>
      <Alert severity="info" sx={{ mb: 1 }}>
        Classement fait après coup : parmi des millions de grilles, certaines ont forcément eu de la chance.
        Elles n&apos;ont pas plus de chances que les autres aux prochains tirages.
      </Alert>
      <Paper variant="outlined" sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Grille</TableCell>
              <TableCell align="right">Gagné</TableCell>
              <TableCell align="right">Tirages gagnants</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {getBestGrids().map((g) => (
              <TableRow key={g.balls.join("-")}>
                <TableCell>{g.balls.join(" · ")}</TableCell>
                <TableCell align="right">{eur(g.won)}</TableCell>
                <TableCell align="right">{g.wins}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Typography variant="h5" component="h2" gutterBottom>Combinaisons gagnantes du rang 1</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Tirages où au moins un joueur en Europe a trouvé les {PICK} numéros et le Dream.
      </Typography>
      <Paper variant="outlined" sx={{ mb: 4, maxHeight: 420, overflow: "auto" }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Numéros</TableCell>
              <TableCell align="right">Dream</TableCell>
              <TableCell align="right">Gagnants France</TableCell>
              <TableCell align="right">Gagnants Europe</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {getJackpotDraws().map((d) => (
              <TableRow key={d.date}>
                <TableCell>{fmtDate(d.date)}</TableCell>
                <TableCell>{d.balls.join(" · ")}</TableCell>
                <TableCell align="right">{d.dream}</TableCell>
                <TableCell align="right">{d.jackpotWinners.fr}</TableCell>
                <TableCell align="right">{d.jackpotWinners.eu}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Typography variant="h5" component="h2" gutterBottom>Fréquence des numéros (1 à {BALLS})</Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Fréquence théorique : {pct(expected)} des tirages. « Retard » = nombre de tirages depuis la dernière sortie.
      </Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 1.5, mb: 4 }}>
        {s.balls.map((b) => (
          <Paper key={b.value} variant="outlined" sx={{ p: 1.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{b.value}</Typography>
            <LinearProgress
              variant="determinate"
              value={(b.share / maxShare) * 100}
              color={b.share >= expected ? "primary" : "inherit"}
              sx={{ my: 1 }}
            />
            <Typography variant="body2">{b.count} fois · {pct(b.share)}</Typography>
            <Typography variant="body2" color="text.secondary">Retard : {b.gap}</Typography>
          </Paper>
        ))}
      </Box>

      <Stack direction={{ xs: "column", md: "row" }} spacing={4}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" component="h2" gutterBottom>Numéro Dream (1 à {DREAMS})</Typography>
          <Paper variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Dream</TableCell>
                  <TableCell align="right">Sorties</TableCell>
                  <TableCell align="right">Fréquence</TableCell>
                  <TableCell align="right">Retard</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {s.dreams.map((d) => (
                  <TableRow key={d.value}>
                    <TableCell>{d.value}</TableCell>
                    <TableCell align="right">{d.count}</TableCell>
                    <TableCell align="right">{pct(d.share)}</TableCell>
                    <TableCell align="right">{d.gap}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" component="h2" gutterBottom>Paires les plus fréquentes</Typography>
          <Paper variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Paire</TableCell>
                  <TableCell align="right">Sorties ensemble</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {s.pairs.map(({ pair, count }) => (
                  <TableRow key={pair.join("-")}>
                    <TableCell>{pair[0]} – {pair[1]}</TableCell>
                    <TableCell align="right">{count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Box>
      </Stack>
    </Container>
  );
}
