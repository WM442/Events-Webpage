const API_BASE = "/api";
const container = document.querySelector("#dynamic-content");

async function getToken(){
    let token = sessionStorage.getItem("apiToken");

    if (!token){
        const response = await fetch(`${API_BASE}/auth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fullname: "Events page" })
        });

    if (!response.ok) throw new Error("Couldn't get API token");

    const data = await response.json();
    token = data.token;
    sessionStorage.setItem("apiToken", token);
    }

    return token;
}

const categoryImages = {
    music: "https://www.theupcoming.co.uk/wp-content/uploads/2012/05/pexels-generic-live-music-audience-celebration-concert-1190297.jpg",
    food: "https://www.tastingtable.com/img/gallery/is-there-a-real-difference-between-name-brand-and-generic-canned-goods/intro-1704758737.jpg"
};

function renderEvents(events) {
  const template = document.querySelector("#event-card-template");
  container.replaceChildren();

  if (events.length === 0) {
    container.textContent = "No events found.";
    return;
  }

  for (const event of events) {
    const card = template.content.cloneNode(true);

    card.querySelector("[data-category]").textContent = event.category ?? "";
    card.querySelector("[data-title]").textContent = event.title ?? "";
    card.querySelector("[data-description]").textContent = event.description ?? "";
    card.querySelector("[data-location]").textContent = event.location ?? "";
    card.querySelector("[data-date]").textContent = event.eventDate ?? "";

    const category = event.category?.trim().toLowerCase();
    const categoryImage = categoryImages[category];

    const imageUrl = categoryImage
    ?? event.images?.[0]
    ?? event.imageUrls;

    if (imageUrl) {
        const image = card.querySelector("[data-image]");
        image.src = imageUrl;
        image.alt = event.title ?? "Event image";
    }

    container.append(card);
  }
}

async function loadEvents(){
    try {
        const token = await getToken();
        const response = await fetch(`${API_BASE}/events`, {
            headers: {Authorization: `Bearer ${token}`}
        });

        if (!response.ok) throw new Error(`Events request failed (${response.status})`);

        const events = await response.json();
        renderEvents(events);
        } catch(error){
            console.error(error);
            container.textContent = "Could not load events.";
        }
    }

async function addEvent() {
  const token = await getToken();

  const eventResponse = await fetch(`${API_BASE}/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      category: "Music",
      title: "Generic Music Concert",
      description: "Local music concert",
      location: "Nottingham",
      eventDate: "2026-12-14"
    })
  });

  if (!eventResponse.ok) {
    throw new Error(
      `Event creation failed: ${eventResponse.status} ${await eventResponse.text()}`
    );
  }

  return eventResponse.json();
}

loadEvents();

/*addEvent()
    .then(event => console.log("Created event:", event))
    .catch(error => console.error(error));
*/
