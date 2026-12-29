(() => {
    'use strict'
    const forms = document.querySelectorAll('.needs-validation');
    Array.from(forms).forEach((form) => {
        form.addEventListener('submit', (event) => {
            if (!form.checkValidity()) {
                event.preventDefault();
                event.stopPropagation();
            }
            form.classList.add('was-validated');
        }, false);
    });
})();

const taxSwitch = document.getElementById("switchCheckDefault");
if (taxSwitch) {
    taxSwitch.addEventListener("change", () => {
        document.querySelectorAll(".tax-info").forEach((el) => {
            el.style.display = taxSwitch.checked ? "inline" : "none";
        });
    });
}

document.addEventListener("click", (e) => {
    const menu = document.getElementById("navbarNavAltMarkup");
    const toggler = document.querySelector(".navbar-toggler");
    if (menu && toggler && menu.classList.contains("show") &&
        !menu.contains(e.target) && !toggler.contains(e.target)) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
});