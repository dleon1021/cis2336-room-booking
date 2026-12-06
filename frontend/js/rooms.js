// rooms.js
//
// Renders the list of rooms on index.html, with a capacity filter.

let allRooms = [];

async function renderRooms() {
  const container = document.getElementById("room-list");

  try {
    allRooms = await getRooms();
  } catch (error) {
    container.innerHTML = "<p class='status-message error'>Could not load rooms. Is the server running?</p>";
    return;
  }

  showRooms();
}

// Shows only rooms that fit the number typed into the filter box
function showRooms() {
  const container = document.getElementById("room-list");
  const filterInput = document.getElementById("capacity-filter");
  const minCapacity = filterInput ? Number(filterInput.value) || 0 : 0;

  const filtered = allRooms.filter((room) => room.capacity >= minCapacity);

  if (filtered.length === 0) {
    container.innerHTML = "<p>No rooms match that capacity.</p>";
    return;
  }

  container.innerHTML = filtered.map(roomToCardHtml).join("");
}

function roomToCardHtml(room) {
  const equipmentList = room.equipment
    .map((item) => `<li>${item}</li>`)
    .join("");

  const foodBadge = room.foodAllowed
    ? `<span class="badge food-yes">Food Allowed</span>`
    : `<span class="badge food-no">No Food</span>`;

  return `
    <div class="room-card">
      <h3>${room.name}</h3>
      <p><strong>Capacity:</strong> ${room.capacity} people</p>
      <p><strong>Equipment:</strong></p>
      <ul>${equipmentList}</ul>
      ${foodBadge}
    </div>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  renderRooms();

  const filterInput = document.getElementById("capacity-filter");
  if (filterInput) {
    filterInput.addEventListener("input", showRooms);
  }
});
