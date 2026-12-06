// api.js
//
// This file is the ONLY place that talks to the backend.
// rooms.js / booking.js / my-bookings.js all call the functions below -
// they never use fetch() directly.
//
// FINAL VERSION (Stage 3): every function now uses fetch() to talk to
// the Express server at the same origin (http://localhost:3000).
// The function names and return values match the Stage 1 mock version,
// so the other frontend files did not need to change.

// Helper: turns a fetch response into JSON, or throws an Error with
// the message the server sent back (like "End time must be after start time").
async function handleResponse(response) {
  let body = null;
  try {
    body = await response.json();
  } catch (err) {
    // response had no JSON body - that's okay, body stays null
  }

  if (!response.ok) {
    const message = body && body.error ? body.error : "Something went wrong";
    throw new Error(message);
  }
  return body;
}

// ---------- Rooms ----------

async function getRooms() {
  const response = await fetch("/api/rooms");
  return await handleResponse(response);
}

async function getRoomById(id) {
  const response = await fetch(`/api/rooms/${id}`);
  return await handleResponse(response);
}

// ---------- Bookings ----------

async function getBookings() {
  const response = await fetch("/api/bookings");
  return await handleResponse(response);
}

async function createBooking(bookingData) {
  // bookingData looks like:
  // { roomId, clubName, bookedBy, date, startTime, endTime, purpose }
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });
  return await handleResponse(response);
}

async function deleteBooking(id) {
  const response = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
  return await handleResponse(response);
}
