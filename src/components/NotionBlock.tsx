import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import Box from "@mui/material/Box";
import Checkbox from "@mui/material/Checkbox";
import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { NotionNode, NotionRichText } from "@/types/notion";

function RichText({ richText, fallback }: { richText?: NotionRichText[]; fallback?: string }) {
  if (!richText || richText.length === 0) {
    return <>{fallback}</>;
  }

  return (
    <>
      {richText.map((rt, i) => {
        let node: React.ReactNode = rt.text;

        if (rt.code) {
          node = (
            <Box
              component="code"
              sx={{
                fontFamily: "monospace",
                bgcolor: "action.hover",
                px: 0.5,
                borderRadius: 0.5,
              }}
            >
              {node}
            </Box>
          );
        }
        if (rt.href) {
          node = (
            <Link href={rt.href} target="_blank" rel="noopener noreferrer">
              {node}
            </Link>
          );
        }

        return (
          <Box
            key={i}
            component="span"
            sx={{
              fontWeight: rt.bold ? 700 : undefined,
              fontStyle: rt.italic ? "italic" : undefined,
              textDecoration: rt.strikethrough ? "line-through" : undefined,
              color: rt.color,
            }}
          >
            {node}
          </Box>
        );
      })}
    </>
  );
}

type ListUnit = { kind: "list"; listType: string; items: NotionNode[] };
type SingleUnit = { kind: "block"; block: NotionNode };
type RenderUnit = ListUnit | SingleUnit;

function groupIntoUnits(blocks: NotionNode[]): RenderUnit[] {
  const units: RenderUnit[] = [];

  for (const block of blocks) {
    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      const last = units[units.length - 1];
      if (last && last.kind === "list" && last.listType === block.type) {
        last.items.push(block);
        continue;
      }
      units.push({ kind: "list", listType: block.type, items: [block] });
    } else {
      units.push({ kind: "block", block });
    }
  }

  return units;
}

function ListGroup({ listType, items }: { listType: string; items: NotionNode[] }) {
  const ordered = listType === "numbered_list_item";

  return (
    <Box component={ordered ? "ol" : "ul"} sx={{ m: 0, pl: 3 }}>
      {items.map((item) => (
        <Box component="li" key={item.id} sx={{ mb: 0.5 }}>
          <Typography variant="body1" component="span">
            <RichText richText={item.richText} fallback={item.text} />
          </Typography>
          {item.children && item.children.length > 0 && (
            <Box sx={{ mt: 0.5 }}>
              <NotionBlocks blocks={item.children} />
            </Box>
          )}
        </Box>
      ))}
    </Box>
  );
}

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

function NotionBlock({ block }: { block: NotionNode }) {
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
            <Grid key={column.id} size="grow" sx={{ minWidth: 0 }}>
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

export function NotionBlocks({ blocks }: { blocks: NotionNode[] }) {
  const units = groupIntoUnits(blocks);

  return (
    <Stack spacing={1.5}>
      {units.map((unit) =>
        unit.kind === "list" ? (
          <ListGroup key={unit.items[0].id} listType={unit.listType} items={unit.items} />
        ) : (
          <NotionBlock key={unit.block.id} block={unit.block} />
        )
      )}
    </Stack>
  );
}
