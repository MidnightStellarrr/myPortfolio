// Loads components/<name>.html into every <div data-include="<name>">.
// The placeholder is replaced (not wrapped) so sticky and full-width
// layouts keep working.
/* ---------- 1. Navbar and footer (components) ---------- */
// data-root on <body> says where the site root is: "" on top-level pages, "../" inside /blog/.
async function loadIncludes() {
  const ROOT = document.body.dataset.root || "";
  const slots = document.querySelectorAll("[data-include]");

  await Promise.all([...slots].map(async (slot) => {
    const name = slot.dataset.include;
    try {
      const res = await fetch(`${ROOT}components/${name}.html`, { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);

      const tpl = document.createElement("template");
      tpl.innerHTML = await res.text();

      // point the component's relative links and images at the site root
      if (ROOT) {
        tpl.content.querySelectorAll("[href], [src]").forEach((el) => {
          ["href", "src"].forEach((attr) => {
            const v = el.getAttribute(attr);
            if (v && !/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(v)) el.setAttribute(attr, ROOT + v);
          });
        });
      }

      slot.replaceWith(tpl.content);
    } catch (err) {
      console.error(`Could not load ${ROOT}components/${name}.html. Use a local server (not file://).`, err);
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

// ---------- Navbar: dropdowns + mobile burger ----------
(() => {
    const closeDropdowns = (except) => {
        document.querySelectorAll(".nav-dropdown.is-open").forEach((dd) => {
            if (dd !== except) {
                dd.classList.remove("is-open");
                const b = dd.querySelector(".nav-dropdown__btn");
                if (b) b.setAttribute("aria-expanded", "false");
            }
        });
    };

    const setMenu = (open) => {
        const nav = document.getElementById("site-nav");
        if (!nav) return;
        const btn = nav.querySelector(".site-nav__toggle");
        nav.classList.toggle("is-menu-open", open);
        if (btn) {
            btn.setAttribute("aria-expanded", String(open));
            btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        }
        if (!open) closeDropdowns();
    };

    // listens on document, so it works even though the navbar is injected later
    document.addEventListener("click", (e) => {
        const nav = document.getElementById("site-nav");

        // dropdown buttons (Projects, Other Portfolios)
        const ddBtn = e.target.closest(".nav-dropdown__btn");
        if (ddBtn) {
            const dd = ddBtn.closest(".nav-dropdown");
            const open = dd.classList.toggle("is-open");
            ddBtn.setAttribute("aria-expanded", String(open));
            closeDropdowns(dd);
            return;
        }

        // burger button
        if (nav && e.target.closest(".site-nav__toggle")) {
            setMenu(!nav.classList.contains("is-menu-open"));
            return;
        }

        // a link was tapped, or the tap was outside the navbar: close the menu
        if (
            nav &&
            nav.classList.contains("is-menu-open") &&
            (e.target.closest(".site-nav__links a") || !e.target.closest("#site-nav"))
        ) {
            setMenu(false);
            return;
        }

        // a click outside any dropdown closes the open one
        if (!e.target.closest(".nav-dropdown")) closeDropdowns();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            setMenu(false);
            closeDropdowns();
        }
    });

    // if the window grows back to desktop size, reset the menu
    window.matchMedia("(min-width: 1101px)").addEventListener("change", (e) => {
        if (e.matches) setMenu(false);
    });
})();

/* ---------- Blog post: share link ---------- */
(() => {
  const fb = document.querySelector('[data-share="facebook"]');
  if (fb) fb.href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(location.href);
})();