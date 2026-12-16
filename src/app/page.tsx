import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { NotionBlocks } from "@/components/Notion/NotionBlocks";
import rawData from "@/data/cars.json";
import { addOttoLinks } from "@/lib/otto";
import { withRealSoldTotals } from "@/lib/soldTotals";
import type { NotionPageData } from "@/types/notion";

const raw = rawData as NotionPageData;
const data = { ...raw, sections: raw.sections.map(withRealSoldTotals) };

export default function Home() {
  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
        {data.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 5 }}>
        Dernière synchronisation :{" "}
        {new Date(data.fetchedAt).toLocaleString("fr-FR", {
          dateStyle: "long",
          timeStyle: "short",
        })}
      </Typography>

      <Stack spacing={6}>
        {data.sections.map((section) => (
          <Box key={section.id} component="section">
            {section.title && (
              <Typography
                variant="h4"
                component="h2"
                gutterBottom
                sx={{ fontWeight: 700, borderBottom: 1, borderColor: "divider", pb: 1.5, mb: 2.5 }}
              >
                {section.title}
              </Typography>
            )}
            <NotionBlocks
              blocks={
                /classement/i.test(section.title)
                  ? addOttoLinks(section.blocks, true)
                  : /garder/i.test(section.title)
                    ? addOttoLinks(section.blocks)
                    : section.blocks
              }
            />
          </Box>
        ))}
      </Stack>
    </Container>
  );
}
