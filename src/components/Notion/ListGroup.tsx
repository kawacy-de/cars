import { NotionNode } from "@/types/notion";
import { Box } from "@mui/material";
import { Typography } from "@mui/material"; 
import { RichText } from "@/components/Notion/RichText";
import { Button } from "@mui/material";
import Avatar from "@mui/material/Avatar";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar";
import { NotionBlocks } from "./NotionBlocks";

export function ListGroup({ listType, items }: { listType: string; items: NotionNode[] }) {
    const ordered = listType === "numbered_list_item";
  
    return (
      <Box component={ordered ? "ol" : "ul"} sx={{ m: 0, pl: 3 }}>
        {items.map((item) => (
          <Box component="li" key={item.id} sx={{ mb: 0.5 }} className="flex items-center">
            {item.showImage && (
              <Avatar
                variant="rounded"
                src={item.ottoImage}
                alt={item.text}
                sx={{ width: 250, height: "auto", mr: 1.5, display: "inline-flex", verticalAlign: "middle", bgcolor: "action.hover" }}
              >
                <DirectionsCarIcon color="action" />
              </Avatar>
            )}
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
                {item.ottoSource ?? "Otto"}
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