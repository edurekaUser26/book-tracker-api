const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    author: {
      type: String,
      required: [true, "Author is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ["To Read", "Reading", "Finished"],
        message: "Status must be To Read, Reading or Finished",
      },
      default: "To Read",
    },
  },
  { timestamps: true } // adds createdAt and updatedAt
);

module.exports = mongoose.model("Book", bookSchema);
