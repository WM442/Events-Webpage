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
        "https://paulkneen.co.uk/wp-content/uploads/2026/07/what-makes-good-art-people-staring-at-art-in-a-gallery.webp",
    ],
    music: [
        "https://media.istockphoto.com/id/1199091558/photo/live-music-crowd.jpg?s=612x612&w=0&k=20&c=2Al-gAAFaG4_fJ2ef7c9K4I4lDyySXGUrNGqv8aNtf4=",
        "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
        "https://media.istockphoto.com/id/1344233773/photo/live-concert-inside-the-arena-with-people-and-stage.jpg?s=612x612&w=0&k=20&c=qI_ZNgYu09M0DjR0BL3CUizqmXVNs_hb-r_zncSKb6Q=",
        "https://img.magnific.com/premium-photo/crowd-with-hands-raised-music-concert-arena_1647108-506.jpg?semt=ais_hybrid&w=740&q=80",
        "https://t4.ftcdn.net/jpg/06/45/64/77/360_F_645647710_5pC2pVcRH06HEuXFONoz65E3jT6dJNrS.jpg",
        "https://media.istockphoto.com/id/2150389368/photo/back-view-of-person-forming-heart-shape-with-hands-at-music-fest-surrounded-by-cheering-crowd.jpg?s=612x612&w=0&k=20&c=MV7xNxpaS5FRmEHT_8PfFLaY006Yw0aqywX9Bt_mBO8=",
    ],
    health: [
        "https://media.istockphoto.com/id/168853655/photo/medical-female.jpg?s=612x612&w=0&k=20&c=M7xViHj0dyLfODUG6kQBo9AbGaeSf-QhIDKnZ-9iKmQ=",
        "https://media.istockphoto.com/id/184377448/photo/medicine-pills.jpg?s=612x612&w=0&k=20&c=VqMkrcTd3zlxMTLR5ErJUumkGNNKYMDid7yODfQtmmU=",
        "https://media.istockphoto.com/id/1319031310/photo/doctor-writing-a-medical-prescription.jpg?s=612x612&w=0&k=20&c=DWZGM8lBb5Bun7cbxhKT1ruVxRC_itvFzA9jxgoA0N8=",
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Inside_the_Ether_Dome_at_Massachusetts_General_Hospital.jpg/1280px-Inside_the_Ether_Dome_at_Massachusetts_General_Hospital.jpg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=thumbnail",
        "https://image.bastillepost.com/1200x/wp-content/uploads/global/2025/08/media2_2761456_Close_to_300_people_attended_the_Men_s_Health_Forum_organised_by_Sengkang_General_Hospital_on_30_Aug_FB.jpg.webp",
        "https://media.istockphoto.com/id/855680246/photo/building-with-large-h-sign-for-hospital.jpg?s=612x612&w=0&k=20&c=IspfscB43a6AjsTTcXbOCmcxLiTG4DVW4HSO9i5IycA=",
    ],
    food: [
        "https://media.istockphoto.com/id/2004635695/photo/chef-preparing-food-in-restaurant-kitchen.jpg?s=612x612&w=0&k=20&c=jAGQtFawn534LND5Dn5qOS8Fiw0oSpoSKoxvF5215Ek=",
        "https://img.magnific.com/free-photo/top-view-cropped-hands-senior-cook-unrecognizable-cutting-carrot-cooking-vegetable-stew_1098-20510.jpg",
        "https://img.magnific.com/free-photo/woman-her-kitchen-surrounded-by-fresh-ingredients-expertly-flips-vegetables-wok-delicious-stir-fry_73899-27528.jpg?semt=ais_hybrid&w=740&q=80",
        "https://thumbs.dreamstime.com/b/asian-food-cooking-wok-noodles-chicken-stir-fry-vegetables-ingredients-spices-sauces-chopsticks-dark-rustic-83701227.jpg",
        "https://img.magnific.com/free-photo/healthy-sandwiches-ingredients_23-2148433231.jpg?semt=ais_hybrid&w=740&q=80",
        "https://media.istockphoto.com/id/157612198/photo/kitchen-staff-and-chef-preparing-gourmet-meals-for-a-party.jpg?s=612x612&w=0&k=20&c=dBcmaQzNZU7qPCEBmO2DAABCfEYgPmKCi9hx5W8-ufs=",
    ],
    travel: [
        "https://media.istockphoto.com/id/2217360610/photo/businesswoman-smiling-and-holding-tablet-during-a-business-conference.jpg?s=612x612&w=0&k=20&c=fJf1FBKICU-p85JRWTVaNew5Zm9UDey5vsIl0JOcLZ8=",
        "https://airsideint.com/wp-content/uploads/sites/29/2023/09/Generic-airport-photo-2-Adobe-stock-scaled.jpeg",
        "https://djx5h8pabpett.cloudfront.net/wp-content/uploads/sites/4/2023/04/flight_plane_travel_generic_cover.jpg",
        "https://media.istockphoto.com/id/930810564/photo/mountain-on-pages.jpg?s=612x612&w=0&k=20&c=eOTo5yyNK9lK8C59LaT3-mJQ_Ry6b_MBppcSikx90WQ=",
        "https://thumbs.dreamstime.com/b/travel-concept-vector-airplane-passport-boarding-pass-world-map-background-perfect-vacation-tourism-global-journey-412159211.jpg",
        "https://thomasbruce.com/wp-content/uploads/2025/02/Multiple-Generic-Passport-Photo_AdobeStock_422528645-scaled-e1746628611494.jpeg",
    ],
    fashion: [
        "https://cloudfront-eu-central-1.images.arcpublishing.com/businessoffashion/SH3X5THR6JGYRBWGOQYIW7OHSI.jpg",
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRwaKTOP0MHkSDQV3A4tighBNlR9kt4U-DytmDOldkJdnhiwSXZ3Jd5h6E&s=10",
        "https://images.foxtv.com/static.foxla.com/www.foxla.com/content/uploads/2022/09/932/524/2daade1c-GENERIC-WEB-MAIN-7.jpg?ve=1&tl=1",
        "https://cloudfront-eu-central-1.images.arcpublishing.com/businessoffashion/T2H3AC2TQBCBJOAC2FGDYMHTJ4.jpg",
        "https://media.vogue.co.uk/photos/6a56563a34ef5c5b296a7394/16:9/w_2800,h_1575,c_limit/v2%20fashion%20trends%20lead%20holding.jpg",
        "https://www.fashioncapital.co.uk/wp-content/uploads/2021/02/generic_stand_showroom_shot.jpg"
    ]
};

loadEvent();