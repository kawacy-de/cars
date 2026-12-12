import type { Metadata } from "next";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import CodeForm from "@/components/CodeForm";
import { safeNext } from "@/lib/access";

export const metadata: Metadata = { title: "Accès protégé" };

export default async function CodePage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h5" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
          Accès protégé
        </Typography>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Tape le code pour accéder à cette page.
        </Typography>
        <CodeForm next={safeNext(next)} />
      </Paper>
    </Container>
  );
}
