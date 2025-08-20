import React, { useState, useEffect } from "react";
import { loadAll, removeByCode } from "../utils/storage";
import {Table, TableHead, TableRow, TableCell, TableBody, Button,Dialog, DialogTitle, DialogContent, List, ListItem, Typography
} from "@mui/material";
import { fmt } from "../utils/helpers";
import { Log } from "../utils/logger";
export default function StatsPage() {
const [records, setRecords] = useState([]);
 const [showDialog, setShowDialog] = useState(false);
 const [activeLink, setActiveLink] = useState(null);
useEffect(() => {
    setRecords(loadAll());
Log("info", "page", "StatsPage mounted and loaded data");
  }, []);

  const reloadData = () => setRecords(loadAll());
  const handleViewDetails = (link) => {
  setActiveLink(link);
  setShowDialog(true);
Log("debug", "component", `Opened details for ${link.code}`);
  };

  const handleDelete = (code) => {
removeByCode(code);
reloadData();
 Log("info", "component", `Deleted short link with code: ${code}`);
  };
  const renderCell = (label, value) => (
    <div><strong>{label}:</strong> {value}</div>
  );

  return (
    <>
<Typography variant="h6" gutterBottom>
Shortened Links Overview
      </Typography>

 <Table>
        <TableHead>
    <TableRow>
    {["Short URL", "Original Link", "Created On", "Expiry", "Total Clicks", "Manage"].map(h => (
              <TableCell key={h}>{h}</TableCell>
            ))}
</TableRow>
        </TableHead>
<TableBody>
    {records.map(link => (
            <TableRow key={link.code}>
              <TableCell>
                <a href={`/${link.code}?src=stats`} target="_self" rel="noreferrer">
                  {window.location.origin}/{link.code}
                </a>
              </TableCell>
      <TableCell style={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis" }}>
                {link.url}
     </TableCell>
    <TableCell>{fmt(link.createdAt)}</TableCell>
    <TableCell>{fmt(link.expireAt)}</TableCell>
    <TableCell>{(link.clicks || []).length}</TableCell>
    <TableCell>
        <Button onClick={() => handleViewDetails(link)}>Details</Button>
        <Button color="error" onClick={() => handleDelete(link.code)}>Delete</Button>
        </TableCell>
    </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={showDialog} onClose={() => setShowDialog(false)} fullWidth maxWidth="md">
        <DialogTitle>Click Activity – {activeLink?.code}</DialogTitle>
        <DialogContent>
          {!(activeLink?.clicks || []).length ? (
            <Typography>No clicks recorded yet.</Typography>
          ) : (
            <List>
    {activeLink.clicks.map((c, i) => (
                  <ListItem key={i}>
         <div>
    {renderCell("Time", fmt(c.ts))}
             {renderCell("Source", c.source)}
         {renderCell("Location", c.location)}
    {renderCell("User Agent", c.ua)}
    </div>
                </ListItem>
      ))}
            </List>
)}</DialogContent>
      </Dialog>
    </>
  );
}
