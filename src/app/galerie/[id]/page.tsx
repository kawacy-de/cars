import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { getGalleryCar, getGalleryCars } from "@/lib/gallery";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return getGalleryCars().map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: getGalleryCar(id)?.name ?? "Véhicule introuvable" };
}

export default async function CarPage({ params }: Props) {
  const { id } = await params;
  const car = getGalleryCar(id);
  if (!car) notFound();

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Link href="/galerie">← Retour à la collection</Link>
      <Typography variant="h3" component="h1" sx={{ fontWeight: 700, my: 2 }}>
        {car.name}
      </Typography>

      <p>{car.soldYear}</p>

      {car.otto?.image && (
        <Box sx={{ position: "relative", aspectRatio: "768 / 504", bgcolor: "#fff" }}>
          <Image src={car.otto.image} alt={car.name} fill unoptimized style={{ objectFit: "contain" }} />
        </Box>
      )}

      <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1, my: 2 }}>
        <Chip label={car.soldYear ? `Vendue en ${car.soldYear}` : car.status} />
        {car.bodyTypes.map((type) => (
          <Chip key={type} variant="outlined" label={type} />
        ))}
      </Stack>

      {car.otto && (
        <Button href={car.otto.url} target="_blank" rel="noopener noreferrer" variant="contained">
          Voir chez {car.otto.source}
        </Button>
      )}
    </Container>
  );
}