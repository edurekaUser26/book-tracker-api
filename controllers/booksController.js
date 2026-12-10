const mongoose = require("mongoose");
const Book = require("../models/Book");

// Looks up a book by id. Returns null if the id isn't a valid
// MongoDB ObjectId or no book has that id.
async function findBookById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return Book.findById(id);
}

function notFound(res) {
  return res.status(404).json({ message: "Book not found" });
}

// Mongoose rejected the data (missing field, bad status, etc.)
function isValidationError(err) {
  return err.name === "ValidationError" || err.name === "CastError";
}

// GET /api/books
async function getBooks(req, res) {
  const books = await Book.find().sort({ createdAt: -1 });
  res.json(books);
}

// GET /api/books/:id
async function getBook(req, res) {
  const book = await findBookById(req.params.id);
  if (!book) return notFound(res);
  res.json(book);
}

// POST /api/books
async function createBook(req, res) {
  const { title, author, status } = req.body ?? {};
  try {
    const book = await Book.create({ title, author, status });
    res.status(201).json(book);
  } catch (err) {
    if (isValidationError(err)) {
      return res.status(400).json({ message: err.message });
    }
    throw err; // anything else goes to the error handler in server.js
  }
}

// PATCH /api/books/:id — changes only the fields that are sent
async function updateBook(req, res) {
  const book = await findBookById(req.params.id);
  if (!book) return notFound(res);

  const { title, author, status } = req.body ?? {};
  if (title !== undefined) book.title = title;
  if (author !== undefined) book.author = author;
  if (status !== undefined) book.status = status;

  try {
    await book.save(); // runs the schema's validation
    res.json(book);
  } catch (err) {
    if (isValidationError(err)) {
      return res.status(400).json({ message: err.message });
    }
    throw err;
  }
}

// DELETE /api/books/:id
async function deleteBook(req, res) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) return notFound(res);

  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return notFound(res);
  res.status(204).end();
}

module.exports = { getBooks, getBook, createBook, updateBook, deleteBook };
