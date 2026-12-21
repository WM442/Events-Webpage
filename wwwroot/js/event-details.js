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

const categoryImageSets = {
    art: [
        "https://thumbs.dreamstime.com/b/lots-empty-blank-cut-out-white-gold-painting-frames-hanging-wall-inside-modern-museum-art-gallery-generic-interior-many-338199498.jpg",
        "https://westcountrychronicle.co.uk/media/2026/10/art-fund-secures-815000-modernist-collection-for-devon-museums.webp",
        "https://media.istockphoto.com/id/858747448/photo/urban-street-artists-painting-colorful-graffiti-on-generic-wall-modern-art-concept-with-guys.jpg?s=612x612&w=0&k=20&c=3UIVPfLOcdAu3y9JzpqAkmVfkaoPSJqDFaAS1fA8WlY=",
        "https://images.squarespace-cdn.com/content/v1/5e30b4c769dcbf426b421101/af7dfbe5-b59f-4b0f-9451-3a44468bd1af/mark+rothko+at+fondation+louis+vuitton.png",
        "https://www.nationalgallery.sg/content/dam/whats-on/exhibitions/pop-after-pop/pop-after-pop-art-around-us-web-banner.jpg",
        "https://paulkneen.co.uk/wp-content/uploads/2026/07/what-makes-good-art-people-staring-at-art-in-a-gallery.webp"
    ]
};

loadEvent();