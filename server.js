const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8080;

// Create a directory for saved JSON payloads if it doesn't exist
const PAYLOADS_DIR = path.join(__dirname, 'payloads');
if (!fs.existsSync(PAYLOADS_DIR)) {
  fs.mkdirSync(PAYLOADS_DIR, { recursive: true });
}

// Middleware to parse JSON bodies with increased size limit
app.use(express.json({
  limit: '50mb'
}));

// Middleware to log headers and save JSON payloads
app.use((req, res, next) => {
  // Log request headers
  console.log('\n=== Request Headers ===');
  console.log(JSON.stringify(req.headers, null, 2));
  console.log('======================\n');

  // Check if request has JSON content type
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('application/json') && req.body && Object.keys(req.body).length > 0) {
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `payload-${timestamp}.json`;
    const filepath = path.join(PAYLOADS_DIR, filename);

    // Save JSON payload to file
    fs.writeFileSync(filepath, JSON.stringify(req.body, null, 2), 'utf8');
    console.log(`✓ JSON payload saved to: ${filepath}\n`);
  }

  next();
});

// Handle all routes
app.all('*', (req, res) => {
  res.status(200).json({
    message: 'Request received',
    method: req.method,
    path: req.path,
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
  console.log(`JSON payloads will be saved to: ${PAYLOADS_DIR}`);
});

