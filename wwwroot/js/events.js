const API_BASE = "/api";
const container = document.querySelector("#dynamic-content");
let allEvents = [];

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
    food: "https://www.tastingtable.com/img/gallery/is-there-a-real-difference-between-name-brand-and-generic-canned-goods/intro-1704758737.jpg",
    art: "https://img.magnific.com/free-photo/frame-stationary-items-creativity-art-studio_23-2148660932.jpg?semt=ais_hybrid&w=740&q=80",
    health: "https://images.pexels.com/photos/12585206/pexels-photo-12585206.jpeg?auto=compress&w=1260&h=750&dpr=1",
    travel: "https://nova-live.imgix.net//migration-SurvivingBusinessTravelIMGT.jpg?w=900&fit=crop&fill=solid&fill-color=transparent",
    fashion: "https://assets.simpleviewinc.com/simpleview/image/upload/c_fill,f_jpg,h_676,q_65,w_599/v1/clients/fortworth/pexels_karolina_grabowska_5706277_ed822a51-5515-4ccb-b82d-7caf4e56c947.jpg"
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

    const cardElement = card.querySelector(".card");
    cardElement.addEventListener("click", () => {
    window.location.href = `/event-details.html?id=${event.id}`;
    });

    container.append(card);
  }
}

function fillCategoryFilter(events) {
  const filter = document.querySelector("#category-filter");

  if (!filter) {
    return;
  }

  const categories = [
    ...new Set(
      events
            .map((event) => event.category?.trim())
            .filter(Boolean)
    )
  ].sort();

  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category.toLowerCase();
    option.textContent = category;
    filter.append(option);
  }
}

function sortByCategory(events) {
  const sort = document.querySelector("#category-sort").value;

  if (sort === "category-az") {
    return [...events].sort((eventA, eventB) => 
    (eventA.category ?? "").localeCompare(eventB.category ?? ""));
  }

  if (sort === "category-za") {
    return [...events].sort((eventA, eventB) =>
    (eventB.category ?? "").localeCompare(eventA.category ?? ""));
  }
  return [...events];
}

function applyCategoryAndSort() {
  const filter = document.querySelector("#category-filter");
  const selectedCategory = filter.value;

  const filteredEvents = selectedCategory === "all"
      ? allEvents
      : allEvents.filter((event) => 
          event.category?.trim().toLowerCase() === selectedCategory);
    
  const sortedEvents = sortByCategory(filteredEvents);
  renderEvents(sortedEvents);
}

async function loadEvents(){
    try {
        const token = await getToken();
        const response = await fetch(`${API_BASE}/events`, {
            headers: {Authorization: `Bearer ${token}`}
        });

        if (!response.ok) throw new Error(`Events request failed (${response.status})`);

        const events = await response.json();
        allEvents = events;
        fillCategoryFilter(events);
        renderEvents(events);
        } catch(error){
            console.error(error);
            container.textContent = "Could not load events.";
        }
    }

const categoryFilter = document.querySelector("#category-filter");
if (categoryFilter) {
  categoryFilter.addEventListener("change", applyCategoryAndSort);
}

const categorySort = document.querySelector("#category-sort");
if (categorySort) {
  categorySort.addEventListener("change", applyCategoryAndSort);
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
