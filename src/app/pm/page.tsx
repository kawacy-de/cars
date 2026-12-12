import type { Metadata } from "next";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import BetCalculator from "@/components/BetCalculator";

export const metadata: Metadata = { title: "PM – Mieux jouer au PMU" };

const BETS = [
  ["Simple placé", "Ton cheval finit dans les 3 premiers (2 s'il y a moins de 8 partants)", "La plus facile, petits gains"],
  ["Simple gagnant", "Ton cheval finit 1er", "Moyenne"],
  ["Couplé", "2 chevaux dans les 2 premiers (gagnant) ou les 3 premiers (placé)", "Moyenne à difficile"],
  ["Trio", "Les 3 premiers, dans n'importe quel ordre", "Difficile"],
  ["Quarté+ / Quinté+", "Les 4 ou 5 premiers, bonus si l'ordre est exact", "Très difficile, gros gains"],
];

const SECTIONS: { title: string; items: [string, string][] }[] = [
  {
    title: "1. Comprendre le jeu",
    items: [
      ["C'est un pari mutuel", "Tu joues contre les autres parieurs. Le PMU prélève sa part (environ 15 à 30 % selon le pari) puis redistribue le reste."],
      ["La cote est une probabilité", "Une cote de 5 veut dire que les parieurs donnent environ 1 chance sur 5 au cheval."],
      ["Les favoris rapportent peu", "Jouer tous les favoris fait perdre en moyenne à peu près le prélèvement du PMU."],
    ],
  },
  {
    title: "2. Analyser une course",
    items: [
      ["La forme récente", "Les dernières performances (la « musique ») : 1a2a3a = 1er, 2e, 3e en attelé. Méfie-toi des disqualifications (D) et des chutes (T)."],
      ["La distance et le terrain", "Un cheval peut briller sur 2 100 m et échouer sur 2 850 m, ou n'aimer que le terrain sec."],
      ["Le jockey et l'entraîneur", "Regarde leur réussite récente et s'ils ont l'habitude de travailler ensemble."],
      ["La corde et le départ", "Au galop sur piste courte, une corde intérieure aide. Au trot, le départ à l'autostart ou à la volte change tout."],
      ["Le poids et le recul", "Au galop, le poids porté ; au trot, le recul de 25 m pénalisent les meilleurs."],
    ],
  },
  {
    title: "3. Ne jouer que les paris « value »",
    items: [
      ["Estime ta propre chance", "Avant de regarder la cote, estime la chance du cheval avec ton analyse."],
      ["Compare à la cote", "Ne joue que si ta chance est plus grande que celle donnée par la cote. Le calculateur ci-dessous le fait pour toi."],
      ["Évite les cotes qui s'effondrent", "Les cotes baissent quand beaucoup d'argent arrive : le « bon prix » a souvent disparu au départ."],
    ],
  },
  {
    title: "4. Gérer son budget",
    items: [
      ["Un budget fixe", "Décide d'une somme pour le mois, que tu acceptes de perdre, et n'y ajoute jamais rien."],
      ["Une mise proportionnelle", "Mise 1 à 5 % de ton budget par pari, jamais plus, même quand tu es « sûr »."],
      ["Ne cours pas après tes pertes", "Doubler la mise pour se refaire est le moyen le plus rapide de tout perdre."],
      ["Note tous tes paris", "Mise, cote, résultat : c'est le seul moyen de savoir si ta méthode marche sur la durée."],
    ],
  },
  {
    title: "5. Choisir les bons paris",
    items: [
      ["Commence simple", "Simple gagnant et simple placé : les prélèvements sont les plus bas et les résultats plus réguliers."],
      ["Limite les combinés", "Quarté+ et Quinté+ coûtent vite cher en champ réduit et prélèvent davantage."],
      ["Spécialise-toi", "Un hippodrome, une discipline (trot ou galop) : tu les connaîtras mieux que la moyenne des parieurs."],
    ],
  },
];

export default function PmPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
        Mieux jouer au PMU
      </Typography>
      <Alert severity="warning" sx={{ my: 3 }}>
        Aucune méthode ne garantit de gagner : la plupart des parieurs perdent sur la durée à cause du prélèvement
        du PMU. Ces conseils aident à perdre moins et à repérer les rares paris intéressants. Besoin d&apos;aide :
        Joueurs Info Service, 09 74 75 13 13.
      </Alert>

      <Typography variant="h5" component="h2" gutterBottom>Les principaux paris</Typography>
      <Paper variant="outlined" sx={{ mb: 4 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Pari</TableCell>
              <TableCell>But</TableCell>
              <TableCell>Difficulté</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {BETS.map(([name, goal, level]) => (
              <TableRow key={name}>
                <TableCell sx={{ fontWeight: 700 }}>{name}</TableCell>
                <TableCell>{goal}</TableCell>
                <TableCell>{level}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 2, mb: 4 }}>
        {SECTIONS.map((section) => (
          <Paper key={section.title} variant="outlined" sx={{ p: 2 }}>
            <Typography variant="h6" component="h2">{section.title}</Typography>
            <List dense>
              {section.items.map(([primary, secondary]) => (
                <ListItem key={primary} disableGutters>
                  <ListItemText primary={primary} secondary={secondary} />
                </ListItem>
              ))}
            </List>
          </Paper>
        ))}
      </Box>

      <BetCalculator />
    </Container>
  );
}
