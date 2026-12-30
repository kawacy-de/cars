"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Image from "next/image";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { fold } from "@/lib/carName";
import { STATUSES, type CarStatus, type GalleryCar } from "@/types/gallery";
import NextLink from "next/link";
import Link from "@mui/material/Link";

const PAGE_SIZE = 48;
const ALL = "all";

const uniqueSorted = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b, "fr"));

function CarCard({ car }: { car: GalleryCar }) {
  const { otto } = car;

  return (
    <Card variant="outlined" sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box
        sx={{
          position: "relative",
          aspectRatio: "768 / 504",
          bgcolor: otto?.image ? "#fff" : "action.hover",
          display: "grid",
          placeItems: "center",
        }}
      >
        {otto?.image ? (
          <Image src={otto.image} alt="" fill unoptimized style={{ objectFit: "contain" }} />
        ) : (
          <DirectionsCarIcon sx={{ fontSize: 64, color: "text.disabled" }} />
        )}
        {otto?.image && !otto.exact && (
          <Chip
            label="Photo indicative"
            size="small"
            sx={{ position: "absolute", left: 8, bottom: 8, bgcolor: "rgba(0,0,0,.65)", color: "#fff" }}
          />
        )}
        {car.count > 1 && (
          <Chip
            label={`× ${car.count}`}
            size="small"
            color="primary"
            sx={{ position: "absolute", right: 8, top: 8 }}
          />
        )}
        <Link 
          component={NextLink}
          href={`/galerie/${car.id}`}
          color="inherit"
          underline="none"
          sx={{ "&::after": { content: '""', position: "absolute", inset: 0 } }}
        >
          {car.name}
        </Link>
      </Box>
      <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", gap: 1 }}>
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
          {car.name}
        </Typography>
        <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 0.5 }}>
          <Chip size="small" label={car.soldYear ? `Vendue en ${car.soldYear}` : car.status} />
          {car.bodyTypes.map((type) => (
            <Chip key={type} size="small" variant="outlined" label={type} />
          ))}
        </Stack>
        {otto && (
          <Button
            href={otto.url}
            target="_blank"
            rel="noopener noreferrer"
            size="small"
            endIcon={<OpenInNewIcon fontSize="inherit" />}
            aria-label={`Voir ${car.name} chez ${otto.source}`}
            sx={{ mt: "auto", alignSelf: "flex-start" }}
          >
            {otto.price ? `${otto.source} · ${otto.price}` : otto.source}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function CarGallery({ cars }: { cars: GalleryCar[] }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CarStatus | typeof ALL>("À garder");
  const [brand, setBrand] = useState(ALL);
  const [bodyType, setBodyType] = useState(ALL);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const deferredSearch = useDeferredValue(search);

  const brands = useMemo(() => uniqueSorted(cars.map((car) => car.brand)), [cars]);
  const bodyTypes = useMemo(() => uniqueSorted(cars.flatMap((car) => car.bodyTypes)), [cars]);

  const results = useMemo(() => {
    const words = fold(deferredSearch).split(/\s+/).filter(Boolean);
    return cars.filter((car) => {
      if (status !== ALL && car.status !== status) return false;
      if (brand !== ALL && car.brand !== brand) return false;
      if (bodyType !== ALL && !car.bodyTypes.includes(bodyType)) return false;
      const text = fold(`${car.brand} ${car.name}`);
      return words.every((word) => text.includes(word));
    });
  }, [cars, deferredSearch, status, brand, bodyType]);

  const total = results.reduce((sum, car) => sum + car.count, 0);

  /** Wraps a filter setter so that changing a filter goes back to the first page. */
  const filter =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setLimit(PAGE_SIZE);
    };

  return (
    <Stack spacing={3}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={status}
        onChange={(_, value: CarStatus | typeof ALL | null) => value && filter(setStatus)(value)}
        aria-label="Statut"
        sx={{
          alignSelf: "flex-start",
          p: 0.5,
          gap: 0.5,
          bgcolor: "action.hover",
          borderRadius: "999px",
          "& .MuiToggleButton-root": {
            border: 0,
            m: 0,
            px: { xs: 1.25, sm: 2 },
            whiteSpace: "nowrap",
            borderRadius: "999px",
            textTransform: "none",
            color: "text.secondary",
            transition: "background-color .2s, color .2s",
            "&.Mui-selected, &.Mui-selected:hover": {
              bgcolor: "primary.main",
              color: "primary.contrastText",
            },
          },
        }}
      >
        {STATUSES.map((value) => (
          <ToggleButton key={value} value={value}>
            {value}
          </ToggleButton>
        ))}
        <ToggleButton value={ALL}>Toutes</ToggleButton>
      </ToggleButtonGroup>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField
          label="Rechercher"
          sx={{
            flexGrow: 1,
            "& .MuiOutlinedInput-root": { borderRadius: "62.4375rem" },
            "&::before": {
              content: '""',
              position: "absolute",
              inset: "-.125rem",
              borderRadius: "62.4375rem",
              padding: "1px",
              pointerEvents: "none",
              zIndex: 2,
              background:
                "conic-gradient(from var(--hs-a), transparent 0deg 250deg, rgba(255, 255, 255, .1) 290deg, rgba(255, 255, 255, .8) 328deg, rgba(255, 255, 255, .1) 350deg, transparent 360deg)",
              WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMaskComposite: "xor",
              mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
              opacity: 0.65,
              animation: "hs-shine 7s linear infinite",
              transition: "opacity .3s ease",
            },
          }}
          placeholder="M3 E46, Clio RS, bleu…"
          type="search"
          size="small"
          value={search}
          onChange={(event) => filter(setSearch)(event.target.value)}
        />
        <TextField
          select
          label="Marque"
          size="small"
          value={brand}
          onChange={(event) => filter(setBrand)(event.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value={ALL}>Toutes</MenuItem>
          {brands.map((value) => (
            <MenuItem key={value} value={value}>
              {value}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Carrosserie"
          size="small"
          value={bodyType}
          onChange={(event) => filter(setBodyType)(event.target.value)}
          sx={{ minWidth: 180 }}
        >
          <MenuItem value={ALL}>Toutes</MenuItem>
          {bodyTypes.map((value) => (
            <MenuItem key={value} value={value}>
              {value}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Typography variant="body2" color="text.secondary" role="status">
        {total === 0 ? "Aucune voiture ne correspond." : `${total} voiture${total > 1 ? "s" : ""}`}
      </Typography>

      <Grid container spacing={2}>
        {results.slice(0, limit).map((car) => (
          <Grid key={car.id} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
            <CarCard car={car} />
          </Grid>
        ))}
      </Grid>

      {results.length > limit && (
        <Button variant="outlined" onClick={() => setLimit(limit + PAGE_SIZE)} sx={{ alignSelf: "center" }}>
          Afficher plus
        </Button>
      )}
    </Stack>
  );
}
