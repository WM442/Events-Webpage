/*
function buildCard(id, title, imageURL){
    return `
    <div class="card bg-base-100 w-96 shadow-sm">
        <figure>
            <img src="${imageURL}" alt="${title}" />
        </figure>
        <div class="card-body">
            <h2 class="card-title">${title}</h2>
        </div>
    </div>
    `;
}


function buildAPICards() {
    fetch("https://jsonplaceholder.typicode.com/photos")
    .then((response) => response.json())
    .then((images) => {
    for (let i = 0; i < 20; i++) {
        let id = images[i].id;
        let title = images[i].title;
        let imageUrl = images[i].thumbnailUrl;
        let cardHtml = buildCard(id, title, imageUrl);
        dynamicContent.innerHTML += cardHtml;
    }
    })
    .catch((error) => {
        console.log("Something went wrong");
    });
}



let dynamicContent = document.querySelector('#dynamic-content');
buildAPICards();
*/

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
