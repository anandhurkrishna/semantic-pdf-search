import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  List,
  ListItem,
  ListItemText,
  Divider,
  Paper,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";

function App() {
  const [file, setFile] = useState(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Snackbar states
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      await fetch("http://127.0.0.1:8000/upload", {
        method: "POST",
        body: formData,
      });
      setSnackbar({
        open: true,
        message: "✅ PDF Uploaded & Indexed!",
        severity: "success",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: "❌ Upload failed: " + err.message,
        severity: "error",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults([]);

    try {
      const res = await fetch("http://127.0.0.1:8000/search", {
        method: "POST",
        body: new URLSearchParams({ query }),
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      const data = await res.json();
      setResults(data.results || []);
      setSnackbar({
        open: true,
        message: "🔍 Search complete!",
        severity: "info",
      });
    } catch (err) {
      setSnackbar({
        open: true,
        message: "❌ Search failed: " + err.message,
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setQuery("");
    setResults([]);
    setFile(null);
    setSnackbar({
      open: true,
      message: "🔄 Refreshed!",
      severity: "info",
    });
  };

  return (
    <>
      {/* AppBar */}
      <AppBar position="static" color="primary" elevation={3}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            📑 Semantic PDF Search
          </Typography>
          <Button color="inherit" onClick={handleRefresh}>
            Refresh
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: 5 }}>
        {/* Upload Section */}
        <Card sx={{ mb: 4, borderRadius: 3, boxShadow: 6 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Upload PDF
            </Typography>
            <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
              <Button variant="contained" component="label">
                Select File
                <input
                  type="file"
                  hidden
                  accept="application/pdf"
                  onChange={(e) => setFile(e.target.files[0])}
                />
              </Button>
              <Button
                variant="contained"
                color="success"
                onClick={handleUpload}
                disabled={!file || uploading}
              >
                {uploading ? (
                  <CircularProgress size={24} sx={{ color: "white" }} />
                ) : (
                  "Upload & Index"
                )}
              </Button>
              {file && (
                <Typography variant="body2" sx={{ alignSelf: "center" }}>
                  Selected: {file.name}
                </Typography>
              )}
            </Box>
          </CardContent>
        </Card>

        {/* Search Section */}
        <Card sx={{ mb: 4, borderRadius: 3, boxShadow: 6 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Search
            </Typography>
            <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
              <TextField
                fullWidth
                label="Ask a question..."
                variant="outlined"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Button
                variant="contained"
                color="primary"
                onClick={handleSearch}
                disabled={loading}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "green" }} />
                ) : (
                  "Search"
                )}
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleRefresh}>
                Clear
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Paper elevation={6} sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" gutterBottom>
            Results
          </Typography>
          <List>
            {loading ? (
              <Box display="flex" justifyContent="center" p={2}>
                <CircularProgress sx={{ color: "green" }} />
              </Box>
            ) : results.length > 0 ? (
              results.map((r, idx) => (
                <Box key={idx}>
                  <ListItem alignItems="flex-start">
                    <ListItemText
                      primary={
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {r.text}
                        </Typography>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary">
                          Relevance:{" "}
                          {r.score ? (r.score * 100).toFixed(2) : "N/A"}%
                        </Typography>
                      }
                    />
                  </ListItem>
                  <Divider />
                </Box>
              ))
            ) : (
              <Typography color="text.secondary">
                No results yet. Try searching.
              </Typography>
            )}
          </List>
        </Paper>
      </Container>

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default App;