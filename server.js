require("node:dns").setServers(["8.8.8.8", "1.1.1.1"]);
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const booksRouter = require('./routes/books');

const app = express();
const PORT = process.env.PORT || 3000;

// Only allow cross-origin requests from the frontend in CLIENT_URL
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use('/api/books', booksRouter);

// 404 handler for routes that don't exist
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
});

// Error handler (4 arguments tells Express this handles errors)
app.use((err, req, res, next) => {
  // Errors such as malformed JSON carry their own status (e.g. 400)
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);

  res.status(status).json({
    message: status >= 500 ? 'Internal server error' : err.message,
  });
});

// Connect to MongoDB first, then start the server
async function start() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(`Book Tracker API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();
