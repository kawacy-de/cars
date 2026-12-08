"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Container from "@mui/material/Container";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";

export default function MainNav() {
  return (
    <Container component="nav" maxWidth="lg" sx={{ pt: 2 }}>
      <Tabs value={usePathname()} aria-label="Navigation principale">
        <Tab component={Link} href="/" value="/" label="Liste" />
        <Tab component={Link} href="/galerie" value="/galerie" label="Galerie" />
      </Tabs>
    </Container>
  );
}
