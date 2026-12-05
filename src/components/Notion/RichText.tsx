import { NotionRichText } from "@/types/notion";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";

export function RichText({ richText, fallback }: { richText?: NotionRichText[]; fallback?: string }) {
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