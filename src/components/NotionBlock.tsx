
import { RichText } from "./Notion/RichText";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import type { NotionNode } from "@/types/notion";
import { NotionBlock } from "./Notion/NotionBlock";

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
          {item.ottoUrl && (
            <Button
              href={item.ottoUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              variant="outlined"
              endIcon={<OpenInNewIcon fontSize="inherit" />}
              sx={{ ml: 1, py: 0, verticalAlign: "baseline" }}
            >
              Otto
            </Button>
          )}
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
