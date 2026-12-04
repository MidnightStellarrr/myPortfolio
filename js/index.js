// Loads components/navbar.html into <div data-include="navbar">.
// The placeholder is replaced (not wrapped) so the <header> sits directly
// inside <body> — position: sticky only works across the whole page that way.
async function loadNavbar() {
    const slot = document.querySelector('[data-include="navbar"]');
    if (!slot) return;
    try {
        const res = await fetch("components/navbar.html");
        if (!res.ok) throw new Error(res.status);
        slot.outerHTML = await res.text();
    } catch (err) {
        console.error("Could not load navbar. Open the site through a local server (not file://).", err);
    }
}
loadNavbar();