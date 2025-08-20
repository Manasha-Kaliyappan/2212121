import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import { AppBar, Toolbar, Button, Typography, Container } from "@mui/material";
import Shortener from "./pages/ShortenerPage";
import Statistics from "./pages/StatsPage";
import Redirect from "./pages/RedirectPage";

export default function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
  <Typography variant="h6" sx={{ flexGrow: 1 }}>
  Smart URL Shortener
          </Typography>
          {[
            { label: "Shorten Link", path: "/" },
            { label: "View Statistics", path: "/stats" },
          ].map((item) => (
            <Button key={item.path} color="inherit" component={Link} to={item.path}>
              {item.label}
            </Button>
          ))}
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Routes>
          <Route path="/" element={<Shortener />} />
          <Route path="/stats" element={<Statistics />} />
          <Route path="/:code" element={<Redirect />} />
        </Routes>
      </Container>
    </>
  );
}
