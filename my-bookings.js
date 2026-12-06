// my-bookings.js
//
// Renders the list of bookings on my-bookings.html and lets the
// user cancel a booking.

// Makes text safe to put inside HTML so a club name like
// "<b>hi</b>" can't mess up the page.
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function bookingToHtml(booking, roomNames) {
  const roomName = roomNames[booking.roomId] || booking.roomId;
  const bookedBy = booking.bookedBy
    ? `<p><strong>Booked by:</strong> ${escapeHtml(booking.bookedBy)}</p>`
    : "";
  const purpose = booking.purpose
    ? `<p><strong>Purpose:</strong> ${escapeHtml(booking.purpose)}</p>`
    : "";

  return `
    <div class="booking-item">
      <div>
        <h3>${escapeHtml(roomName)}</h3>
        <p><strong>Club:</strong> ${escapeHtml(booking.clubName)}</p>
        ${bookedBy}
        <p><strong>When:</strong> ${escapeHtml(booking.date)},
           ${escapeHtml(booking.startTime)} - ${escapeHtml(booking.endTime)}</p>
        ${purpose}
      </div>
      <button class="cancel-btn" data-id="${escapeHtml(booking.id)}">Cancel</button>
    </div>
  `;
}

async function renderBookings() {
  const container = document.getElementById("bookings-list");

  try {
    const bookings = await getBookings();
    const rooms = await getRooms();

    // Make a lookup like { r1: "Bayou City Room", ... }
    const roomNames = {};
    rooms.forEach((room) => {
      roomNames[room.id] = room.name;
    });

    if (!bookings || bookings.length === 0) {
      container.innerHTML =
        "<p>No bookings yet. Head over to the Book a Room page to make one!</p>";
      return;
    }

    // Show the soonest bookings first
    bookings.sort((a, b) =>
      (a.date + a.startTime).localeCompare(b.date + b.startTime)
    );

    container.innerHTML = bookings
      .map((booking) => bookingToHtml(booking, roomNames))
      .join("");

    container.querySelectorAll(".cancel-btn").forEach((button) => {
      button.addEventListener("click", () =>
        handleCancelClick(button.dataset.id)
      );
    });
  } catch (error) {
    container.innerHTML = "<p class='status-message error'>Could not load bookings. Is the server running?</p>";
  }
}

async function handleCancelClick(bookingId) {
  if (!confirm("Are you sure you want to cancel this booking?")) {
    return;
  }

  try {
    await deleteBooking(bookingId);
    await renderBookings();
  } catch (error) {
    alert("Could not cancel booking: " + error.message);
  }
}

document.addEventListener("DOMContentLoaded", renderBookings);
