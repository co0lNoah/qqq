// Simple server to serve the React application
const express = require('express');
const path = require('path');
const app = express();

// Serve static files from the client build directory
app.use(express.static(path.join(__dirname, 'client', 'build')));

// For any route that doesn't match a static file, serve the React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'build', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});