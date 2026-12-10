import { NotionNode } from "@/types/notion";
import { TableContainer } from "@mui/material";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";

export function TableBlock({ block }: { block: NotionNode }) {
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