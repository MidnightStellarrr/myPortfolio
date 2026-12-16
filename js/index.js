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
const flipCard = document.getElementById("flip-card");
if (flipCard) {
    const btn = flipCard.querySelector(".flip-card__btn");
    const front = flipCard.querySelector(".flip-card__front");
    const back = flipCard.querySelector(".flip-card__back");

    btn.addEventListener("click", () => {
        const flipped = flipCard.classList.toggle("is-flipped");
        btn.setAttribute("aria-pressed", String(flipped));
        front.setAttribute("aria-hidden", String(flipped));
        back.setAttribute("aria-hidden", String(!flipped));
    });
}