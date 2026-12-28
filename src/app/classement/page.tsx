import type { Metadata } from "next";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { RankedCarList } from "@/components/RankedCarList";
import { getRankingCars } from "@/lib/ranking";

export const metadata: Metadata = { title: "Classement – Ma collection de miniatures" };

export default function RankingPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
        Classement
      </Typography>
      <RankedCarList cars={getRankingCars()} />
    </Container>
  );
}
