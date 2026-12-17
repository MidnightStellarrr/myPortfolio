// Loads components/<name>.html into every <div data-include="<name>">.
// The placeholder is replaced (not wrapped) so sticky and full-width
// layouts keep working.
async function loadIncludes() {
    const slots = document.querySelectorAll("[data-include]");
    await Promise.all([...slots].map(async (slot) => {
        const name = slot.dataset.include;
        try {
        const res = await fetch(`components/${name}.html`);
        if (!res.ok) throw new Error(res.status);
        slot.outerHTML = await res.text();
        } catch (err) {
        console.error(`Could not load components/${name}.html. Use a local server (not file://).`, err);
        }
    }));
}
loadIncludes();

const contactForm = document.getElementById("contact-form");
if (contactForm) {
    const status = document.getElementById("form-status");
    const button = contactForm.querySelector('button[type="submit"]');

    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        button.disabled = true;
        status.textContent = "Sending...";

        try {
        const res = await fetch(contactForm.action, {
            method: "POST",
            body: new FormData(contactForm),
            headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(res.status);
        contactForm.reset();
        status.textContent = "Thanks! Your message was sent.";
        } catch (err) {
        status.textContent = "Something went wrong. Please email me directly.";
        } finally {
        button.disabled = false;
        }
    });
}

// ---------- About: flip card ----------
// Mouse: flips on hover (CSS). Touch and keyboard: tap or press Enter/Space.
const flipCard = document.getElementById("flip-card");
if (flipCard) {
    const toggle = () => flipCard.classList.toggle("is-flipped");

    flipCard.addEventListener("click", () => {
        if (matchMedia("(hover: none)").matches) toggle();   // taps only, so a mouse click doesn't fight the hover
    });

    flipCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
        }
    });
}

// ---------- Projects: click accordion ----------
const projectList = document.getElementById("projects-list");
if (projectList) {
    const rows = [...projectList.children];

    rows.forEach((row) => {
        row.addEventListener("click", (e) => {
        // closed row: the first click opens it (and the previous one closes)
        if (!row.classList.contains("is-open")) {
            e.preventDefault();
            rows.forEach((r) => r.classList.toggle("is-open", r === row));
        }
        // open row: the click follows the link to the project page
        });
    });
}