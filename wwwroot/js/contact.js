const API_BASE = "/api";
const form = document.querySelector("#contact-form");
const statusElement = document.querySelector("#form-status");
const messagesList = document.querySelector("#messages-list");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const formData = new FormData(form);
    const message = {
        fullname: formData.get("fullname"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        content: formData.get("content")
    };

    const response = await fetch(`${API_BASE}/messages`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(message)
    });
});

async function loadMessages() {
    const response = await fetch(`${API_BASE}/messages`);

    const messages = await response.json();
    messagesList.replaceChildren();

    for (const message of messages) {

        const article = document.createElement("article");
        article.className = "card bg-base-100 shadow mb-4";

        const body = document.createElement("div");
        body.className = "card-body";

        const name = document.createElement("h3");
        name.className = "card-title";
        name.textContent = message.fullname ?? "";

        const email = document.createElement("p");
        email.textContent = message.email ?? "";

        const phone = document.createElement("p");
        phone.textContent = message.phone ?? "";

        const content = document.createElement("p");
        content.textContent = message.content ?? "";

        body.append(name, email, phone, content);
        article.append(body);
        messagesList.append(article);
    }
}

loadMessages();