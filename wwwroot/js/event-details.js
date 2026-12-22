const API_BASE = "/api";
const container = document.querySelector("#event-details");

const parameters = new URLSearchParams(window.location.search);
const eventID = parameters.get("id");

async function getToken(){
    let token = sessionStorage.getItem("apiToken");

    if (!token){
        const response = await fetch(`${API_BASE}/auth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fullname: "Event details page" })
        });

    if (!response.ok) throw new Error("Couldn't get API token");

    const data = await response.json();
    token = data.token;
    sessionStorage.setItem("apiToken", token);
    }

    return token;
}

function renderEventImages(images){
    const carousel = document.querySelector("#event-image-carousel");
    carousel.replaceChildren();

    for (let copy = 0; copy < 2; copy++){
        const group = document.createElement("div");
        group.className = "group";

        for (const imageUrl of images) {
            const card = document.createElement("div");
            card.className = "event-image-carousel-card";

            const image = document.createElement("img");
            image.src = imageUrl;
            image.alt = "Event image";

            card.append(image);
            group.append(card);
        }
        carousel.append(group);
    }
    
}

function renderEvent(event){
    container.querySelector("[data-event-category]").textContent = event.category ?? "";
    container.querySelector("[data-event-title]").textContent = event.title ?? "";
    container.querySelector("[data-event-description]").textContent = event.description ?? "";
    container.querySelector("[data-event-location]").textContent = event.location ?? "";
    container.querySelector("[data-event-date]").textContent = event.eventDate ?? "";
    container.querySelector("[data-event-organizer]").textContent = event.organizer?.fullname ?? "No organizer";

    const commentsContainer = container.querySelector("[data-event-comments]");

    commentsContainer.replaceChildren();

    const category = event.category?.trim().toLowerCase();
    const images = categoryImageSets[category] ?? [];
    renderEventImages(images);

    if (!event.comments?.length){
        commentsContainer.textContent = "No comments.";
        return;
    }

    for (const comment of event.comments){
        const commentElement = document.createElement("p");
        commentElement.textContent = comment.text ?? comment.content ?? comment.comment ?? "";
        commentsContainer.append(commentElement);
    }
}

async function loadEvent(){
    if (!eventID){
        container.textContent = "No event selected.";
        return;
    }

    try {
        const token = await getToken();
        const response = await fetch(`${API_BASE}/events/${eventID}`, {
            headers: {Authorization: `Bearer ${token}`}
        });

        if (!response.ok) throw new Error(`Event not found (${response.status})`);

        const event = await response.json();
        renderEvent(event);
        } catch(error){
            console.error(error);
            container.textContent = "Could not load event.";
        }
    }

loadEvent();