
document.addEventListener('DOMContentLoaded', function () {
    const themeToggle = document.querySelector("#theme-toggle");

    if (themeToggle){
        const savedTheme = localStorage.getItem("theme") || "light";
        document.documentElement.setAttribute("data-theme", savedTheme);
        themeToggle.checked = savedTheme === "dark";
        themeToggle.addEventListener("change", () => {
            const theme = themeToggle.checked ? "dark" : "light";
            document.documentElement.setAttribute("data-theme", theme);
            localStorage.setItem("theme", theme);
        });
    }

    console.log('DOM fully loaded and parsed');

});

