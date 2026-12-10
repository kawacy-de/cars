import { NotionNode } from "@/types/notion";
import { groupIntoUnits } from "../NotionBlock";
import { Stack } from "@mui/material";
import { NotionBlock } from "./NotionBlock";
import { ListGroup } from "./ListGroup";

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