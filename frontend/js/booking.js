// booking.js
//
// Handles the "Book a Room" form on booking.html.

async function populateRoomSelect() {
  const select = document.getElementById("room-select");

  try {
    const rooms = await getRooms();

    rooms.forEach((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = `${room.name} (up to ${room.capacity} people)`;
      select.appendChild(option);
    });
  } catch (error) {
    showStatus("Could not load rooms. Is the server running?", "error");
  }
}

// Shows a message under the form. type is "success" or "error".
function showStatus(message, type) {
  const statusEl = document.getElementById("form-status");
  statusEl.textContent = message;
  statusEl.className = "status-message " + type;
}

async function handleBookingSubmit(event) {
  event.preventDefault();

  // 1. Read the form values
  const bookingData = {
    roomId: document.getElementById("room-select").value,
    clubName: document.getElementById("club-name").value.trim(),
    bookedBy: document.getElementById("booked-by").value.trim(),
    date: document.getElementById("date").value,
    startTime: document.getElementById("start-time").value,
    endTime: document.getElementById("end-time").value,
    purpose: document.getElementById("purpose").value.trim(),
  };

  // Log it so it's easy to see what is being sent (handy for debugging)
  console.log("Submitting booking:", bookingData);

  // 2. Simple client-side validation (stretch goal)
  if (bookingData.endTime <= bookingData.startTime) {
    showStatus("End time must be after the start time.", "error");
    return;
  }

  // 3. Send it to the backend
  try {
    await createBooking(bookingData);
    showStatus("Booking saved! You can see it on the My Bookings page.", "success");
    event.target.reset();
  } catch (error) {
    showStatus(error.message, "error");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  // Don't let people pick a date in the past
  document.getElementById("date").min = new Date().toISOString().split("T")[0];

  populateRoomSelect();
  document
    .getElementById("booking-form")
    .addEventListener("submit", handleBookingSubmit);
});
