const API_BASE = '/api';

const organizerForm = document.querySelector('#organizer-form');
const eventForm = document.querySelector('#event-form');
const commentForm = document.querySelector('#comment-form');

const organizerStatus = document.querySelector('#organizer-status');
const eventStatus = document.querySelector('#event-status');
const commentStatus = document.querySelector('#comment-status');

function showStatus(element, message, isError = false) {
    element.textContent = message;
    element.className = isError ? "text-error" : "text-success";
}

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

async function postToApi(endpoint, payload) {
    const token = await getToken();

    const response = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error (
            `Request failed (${response.status}): ${errorText}`
        );
    }
    return response.json();
}

organizerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!organizerForm.checkValidity()) {
        organizerForm.reportValidity();
        return;
    }

    const formData = new FormData(organizerForm);
    const payload = {
        fullname: String(formData.get("fullname") ?? "").trim(),
        email: String(formData.get("email") ?? "").trim()
    };

    const imageUrl = String(formData.get("imageUrl") ?? "").trim();
    if (imageUrl) {
        payload.imageUrl = imageUrl;
    }

    try {
        await postToApi("/organizers", payload);
        organizerForm.reset();
        showStatus(organizerStatus, "Organizer created successfully.")
    } catch(error) {
        console.error(error);
        showStatus(organizerStatus, error.message, true);
    }
});

eventForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!eventForm.checkValidity()) {
        eventForm.reportValidity();
        return;
    }

    const formData = new FormData(eventForm);

    const payload = {
        category: String(formData.get("category") ?? "").trim(),
        title: String(formData.get("title") ?? "").trim(),
        description: String(formData.get("description") ?? "").trim(),
        location: String(formData.get("location") ?? "").trim()
    };
    const eventDate = String(formData.get("eventDate") ?? "").trim();
    const organizerId = String(formData.get("organizerId") ?? "").trim();
    const imageUrls = String(formData.get("imageUrls") ?? "").trim();

    if (eventDate) {
        payload.eventDate = new Date(eventDate).toISOString();
    }

    if (organizerId) {
        payload.organizerId = Number(organizerId);
    }

    if (imageUrls) {
        payload.imageUrls = imageUrls;
    }

    try {
        await postToApi("/events", payload);
        eventForm.reset();
        showStatus(eventStatus, "Event created successfully.")
    } catch(error) {
        console.error(error);
        showStatus(eventStatus, error.message, true);
    }
});

commentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!commentForm.checkValidity()) {
        commentForm.reportValidity();
        return;
    }

    const formData = new FormData(commentForm);

    const payload = {
        eventId: Number(formData.get("eventId")),
        author: String(formData.get("author") ?? "").trim(),
        content: String(formData.get("content") ?? "").trim()
    };

    try {
        await postToApi("/comments", payload);
        commentForm.reset();
        showStatus(commentStatus, "Comment added successfully.")
    } catch(error) {
        console.error(error);
        showStatus(commentStatus, error.message, true);
    }
})