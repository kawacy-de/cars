import type { Metadata } from "next";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import CarGallery from "@/components/CarGallery";
import { getGalleryCars } from "@/lib/gallery";

export const metadata: Metadata = { title: "Galerie – Ma collection de miniatures" };

export default function GalleryPage() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
        Collection
      </Typography>
      <CarGallery cars={getGalleryCars()} />
    </Container>
  );
}
