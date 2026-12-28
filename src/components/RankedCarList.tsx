"use client";

import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Rating from "@mui/material/Rating";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { NotionBlocks } from "@/components/Notion/NotionBlocks";
import { RichText } from "@/components/Notion/RichText";
import { SaveRatingsBar } from "@/components/SaveRatingsBar";
import { globalRating, rateCar, useRatings } from "@/lib/ratings";
import type { NotionNode } from "@/types/notion";
import { CRITERIA, type CarRating } from "@/types/rating";

const formatNote = (note?: number) => note?.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) ?? "–";

function RankedCar({ car, rank, rating = {} }: { car: NotionNode; rank: number; rating?: CarRating }) {
  const global = globalRating(rating);

  return (
    <Stack
      component="li"
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      sx={{ alignItems: { sm: "center" }, py: 2, borderBottom: 1, borderColor: "divider" }}
    >
      <Avatar
        variant="rounded"
        src={car.ottoImage}
        alt={car.text}
        sx={{ width: 250, height: "auto", minHeight: 60, flexShrink: 0, bgcolor: "action.hover" }}
      >
        <DirectionsCarIcon color="action" />
      </Avatar>

      <Stack spacing={1} sx={{ minWidth: 0, flexGrow: 1 }}>
        <Typography variant="body1" sx={{ fontWeight: 600 }}>
          {rank}. <RichText richText={car.richText} fallback={car.text} />
        </Typography>

        {CRITERIA.map(({ key, label }) => (
          <Stack key={key} direction="row" useFlexGap sx={{ alignItems: "center", flexWrap: "wrap", columnGap: 1 }}>
            <Typography variant="body2" sx={{ width: 100 }}>
              {label}
            </Typography>
            <Rating
              name={`${car.id}-${key}`}
              aria-label={`${label} : ${car.text}`}
              max={10}
              size="small"
              value={rating[key] ?? null}
              getLabelText={(value) => `${value} sur 10`}
              // clicking the selected star again gives null: that is how a 0 is set
              onChange={(_, value) => rateCar(car.id, { ...rating, [key]: value ?? 0 })}
            />
            <Typography variant="body2" color="text.secondary">
              {formatNote(rating[key])}/10
            </Typography>
          </Stack>
        ))}

        <Stack direction="row" useFlexGap sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}>
          <Chip
            size="small"
            color={global === undefined ? "default" : "primary"}
            label={`Note globale : ${formatNote(global)}/10`}
          />
          {car.ottoUrl && (
            <Button
              href={car.ottoUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              variant="outlined"
              endIcon={<OpenInNewIcon fontSize="inherit" />}
              sx={{ py: 0 }}
            >
              {car.ottoSource ?? "Otto"}
            </Button>
          )}
          {Object.keys(rating).length > 0 && (
            <Button size="small" color="inherit" sx={{ py: 0 }} onClick={() => rateCar(car.id, {})}>
              Effacer
            </Button>
          )}
        </Stack>

        {car.children && car.children.length > 0 && <NotionBlocks blocks={car.children} />}
      </Stack>
    </Stack>
  );
}

/** Cars sorted by global rating; those not fully rated follow, in the Notion order. */
export function RankedCarList({ cars }: { cars: NotionNode[] }) {
  const { ratings, changes } = useRatings();
  const score = (car: NotionNode) => globalRating(ratings[car.id]) ?? -1;
  const ranked = [...cars].sort((a, b) => score(b) - score(a));

  return (
    <Box>
      <Typography variant="body2" color="text.secondary">
        Une voiture est classée dès que toutes ses notes sont données. Recliquez sur l&apos;étoile choisie pour mettre 0.
      </Typography>
      <SaveRatingsBar changes={changes} />
      <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none" }}>
        {ranked.map((car, index) => (
          <RankedCar key={car.id} car={car} rank={index + 1} rating={ratings[car.id]} />
        ))}
      </Box>
    </Box>
  );
}
