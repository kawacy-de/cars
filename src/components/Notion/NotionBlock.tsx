import { NotionNode } from "@/types/notion";
import {
  Box,
  Divider,
  Grid,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { RichText } from "./RichText";
import { Stack } from "@mui/material";
import { Checkbox } from "@mui/material";
import { Accordion } from "@mui/material";
import { AccordionSummary } from "@mui/material";
import { AccordionDetails } from "@mui/material";
import { NotionBlocks } from "../NotionBlock";

function TableBlock({ block }: { block: NotionNode }) {
  const rows = block.children ?? [];
  const [headerRow, ...bodyRows] = block.hasColumnHeader ? rows : [undefined, ...rows];

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        {headerRow && (
          <TableHead>
            <TableRow>
              {headerRow.cells?.map((cell, i) => (
                <TableCell key={i} sx={{ fontWeight: 700 }}>
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
        )}
        <TableBody>
          {bodyRows.map((row) =>
            row ? (
              <TableRow key={row.id}>
                {row.cells?.map((cell, i) => <TableCell key={i}>{cell}</TableCell>)}
              </TableRow>
            ) : null
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export function NotionBlock({ block }: { block: NotionNode }) {
    switch (block.type) {
      case "heading_1":
      case "heading_2":
      case "heading_3": {
        const variant = { heading_1: "h5", heading_2: "h6", heading_3: "subtitle1" } as const;
        return (
          <Typography variant={variant[block.type]} component="h3" sx={{ fontWeight: 700, mt: 1 }}>
            <RichText richText={block.richText} fallback={block.text} />
          </Typography>
        );
      }
  
      case "paragraph":
        if (!block.text && (!block.children || block.children.length === 0)) return null;
        return (
          <Typography variant="body1">
            <RichText richText={block.richText} fallback={block.text} />
          </Typography>
        );
  
      case "to_do":
        return (
          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
            <Checkbox checked={!!block.checked} disabled size="small" sx={{ p: 0.5 }} />
            <Typography
              variant="body1"
              sx={{ textDecoration: block.checked ? "line-through" : undefined, color: block.checked ? "text.secondary" : undefined }}
            >
              <RichText richText={block.richText} fallback={block.text} />
            </Typography>
          </Stack>
        );
  
      case "toggle":
        return (
          <Accordion disableGutters variant="outlined" sx={{ "&:before": { display: "none" } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                <RichText richText={block.richText} fallback={block.text} />
                {block.children?.length ? ` (${block.children.length})` : ""}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              {block.children && <NotionBlocks blocks={block.children} />}
            </AccordionDetails>
          </Accordion>
        );
  
      case "quote":
        return (
          <Box
            sx={{
              borderLeft: 3,
              borderColor: "divider",
              pl: 2,
              fontStyle: "italic",
              color: "text.secondary",
            }}
          >
            <Typography variant="body1">
              <RichText richText={block.richText} fallback={block.text} />
            </Typography>
          </Box>
        );
  
      case "callout":
        return (
          <Paper variant="outlined" sx={{ p: 2, display: "flex", gap: 1.5, alignItems: "flex-start" }}>
            {block.icon && <Box component="span">{block.icon}</Box>}
            <Typography variant="body1">
              <RichText richText={block.richText} fallback={block.text} />
            </Typography>
          </Paper>
        );
  
      case "code":
        return (
          <Box
            component="pre"
            sx={{
              fontFamily: "monospace",
              fontSize: 14,
              bgcolor: "grey.900",
              color: "grey.100",
              p: 2,
              borderRadius: 1,
              overflowX: "auto",
            }}
          >
            {block.text}
          </Box>
        );
  
      case "divider":
        return <Divider />;
  
      case "image": {
        // eslint-disable-next-line @next/next/no-img-element
        return block.url ? (
          <Box component="figure" sx={{ m: 0 }}>
            <Box
              component="img"
              src={block.url}
              alt={block.caption || ""}
              sx={{ maxWidth: "100%", borderRadius: 1, display: "block" }}
            />
            {block.caption && (
              <Typography variant="caption" color="text.secondary" component="figcaption">
                {block.caption}
              </Typography>
            )}
          </Box>
        ) : null;
      }
  
      case "bookmark":
      case "embed":
      case "link_preview":
        return block.url ? (
          <Link href={block.url} target="_blank" rel="noopener noreferrer">
            {block.url}
          </Link>
        ) : null;
  
      case "equation":
        return (
          <Box component="code" sx={{ fontFamily: "monospace" }}>
            {block.expression}
          </Box>
        );
  
      case "child_page":
        return (
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {block.title}
          </Typography>
        );
  
      case "table":
        return <TableBlock block={block} />;
  
      case "column_list":
        return (
          <Grid container spacing={3}>
            {block.children?.map((column) => (
              <Grid key={column.id} size={{ xs: 6, md: "grow" }} sx={{ minWidth: 0 }}>
                {column.children && <NotionBlocks blocks={column.children} />}
              </Grid>
            ))}
          </Grid>
        );
  
      default:
        if (block.text) {
          return (
            <Typography variant="body1">
              <RichText richText={block.richText} fallback={block.text} />
            </Typography>
          );
        }
        if (block.children && block.children.length > 0) {
          return <NotionBlocks blocks={block.children} />;
        }
        return null;
    }
  }