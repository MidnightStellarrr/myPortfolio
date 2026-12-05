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