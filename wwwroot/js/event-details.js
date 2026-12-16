const API_BASE = "/api";
const container = document.querySelector("#event-details");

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

function renderEvent(event){
    const template = document.querySelector("#event-card-template");
    container.replaceChildren();

    if (event.length === 0) {
    container.textContent = "Event not found.";
    return;
  }

   for (const event of event) {
    const card = template.content.cloneNode(true);

    card.querySelector("[data-event-category]").textContent = event.category ?? "";
    card.querySelector("[data-event-title]").textContent = event.title ?? "";
    card.querySelector("[data-event-description]").textContent = event.description ?? "";
    card.querySelector("[data-event-location]").textContent = event.location ?? "";
    card.querySelector("[data-event-date]").textContent = event.eventDate ?? "";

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

    const cardElement = card.querySelector(".card");
    cardElement.addEventListener("click", () => {
    window.location.href = `/event-details.html?id=${event.id}`;
    });

    container.append(card);
  }
}

async function loadEvent(){
    try {
        const token = await getToken();
        const response = await fetch(`${API_BASE}/events`, {
            headers: {Authorization: `Bearer ${token}`}
        });

        if (!response.ok) throw new Error(`Event not found (${response.status})`);

        const event = await response.json();
        renderEvents(event);
        } catch(error){
            console.error(error);
            container.textContent = "Could not load event.";
        }
    }



loadEvent().catch(error => {
    console.error(error);
    container.textContent = error.message;
});