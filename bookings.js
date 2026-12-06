// Stage 2: Bookings API
//
// Endpoints in this file:
//   GET    /api/bookings       -> return the full list of bookings
//   POST   /api/bookings       -> create a new booking, save it to bookings.json
//   PUT    /api/bookings/:id   -> edit an existing booking (stretch goal)
//   DELETE /api/bookings/:id   -> remove a booking by id
//
// A booking object looks like this:
// {
//   "id": "1735689600000",
//   "roomId": "r1",
//   "clubName": "Chess Club",
//   "bookedBy": "Alex",        // optional (stretch goal)
//   "date": "2026-10-01",
//   "startTime": "14:00",
//   "endTime": "15:00",
//   "purpose": "Weekly meeting"
// }

const express = require("express");
const router = express.Router();
const { readData, writeData } = require("../utils/jsonStore");

const REQUIRED_FIELDS = ["roomId", "clubName", "date", "startTime", "endTime"];

// Checks one booking's data. Returns an error message string,
// or null if everything looks good.
function validateBooking(data, ignoreId) {
  for (const field of REQUIRED_FIELDS) {
    if (!data[field] || String(data[field]).trim() === "") {
      return `Missing required field: ${field}`;
    }
  }

  const rooms = readData("rooms.json");
  if (!rooms.some((room) => room.id === data.roomId)) {
    return "That room does not exist";
  }

  // "HH:MM" strings compare correctly with < and > as plain text
  if (data.endTime <= data.startTime) {
    return "End time must be after start time";
  }

  // Stretch goal: stop double-booking. Two bookings overlap when the
  // room and date match and each one starts before the other ends.
  const bookings = readData("bookings.json");
  const conflict = bookings.find(
    (b) =>
      b.id !== ignoreId &&
      b.roomId === data.roomId &&
      b.date === data.date &&
      data.startTime < b.endTime &&
      b.startTime < data.endTime
  );
  if (conflict) {
    return `That room is already booked from ${conflict.startTime} to ${conflict.endTime} by ${conflict.clubName}`;
  }

  return null;
}

// Builds a clean booking object so we only save fields we expect
function cleanBooking(data, id) {
  return {
    id: id,
    roomId: data.roomId,
    clubName: String(data.clubName).trim(),
    bookedBy: data.bookedBy ? String(data.bookedBy).trim() : "",
    date: data.date,
    startTime: data.startTime,
    endTime: data.endTime,
    purpose: data.purpose ? String(data.purpose).trim() : "",
  };
}

// GET /api/bookings
router.get("/", (req, res) => {
  res.json(readData("bookings.json"));
});

// POST /api/bookings
router.post("/", (req, res) => {
  const data = req.body || {};

  const errorMessage = validateBooking(data, null);
  if (errorMessage) {
    // 409 for a double-booking, 400 for everything else
    const status = errorMessage.includes("already booked") ? 409 : 400;
    return res.status(status).json({ error: errorMessage });
  }

  const bookings = readData("bookings.json");

  // Date.now() is unique enough for this project. We add a counter
  // check so two requests in the same millisecond can't share an id.
  let id = Date.now().toString();
  while (bookings.some((b) => b.id === id)) {
    id = (Number(id) + 1).toString();
  }

  const newBooking = cleanBooking(data, id);
  bookings.push(newBooking);
  writeData("bookings.json", bookings);

  res.status(201).json(newBooking);
});

// PUT /api/bookings/:id  (stretch goal)
router.put("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const index = bookings.findIndex((b) => b.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Booking not found" });
  }

  // Start with the old values so the client only has to send what changed
  const merged = { ...bookings[index], ...(req.body || {}) };

  const errorMessage = validateBooking(merged, req.params.id);
  if (errorMessage) {
    const status = errorMessage.includes("already booked") ? 409 : 400;
    return res.status(status).json({ error: errorMessage });
  }

  bookings[index] = cleanBooking(merged, req.params.id);
  writeData("bookings.json", bookings);

  res.json(bookings[index]);
});

// DELETE /api/bookings/:id
router.delete("/:id", (req, res) => {
  const bookings = readData("bookings.json");
  const remaining = bookings.filter((b) => b.id !== req.params.id);

  if (remaining.length === bookings.length) {
    return res.status(404).json({ error: "Booking not found" });
  }

  writeData("bookings.json", remaining);
  res.status(200).json({ message: "Booking canceled" });
});

module.exports = router;
