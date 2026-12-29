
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

    const fontSizeOptions = document.querySelectorAll("[data-font-size]");
    const fontSizes = {
        small: "14px",
        medium: "16px",
        large: "18px",
        XL: "20px"
    };

    function applyFontSize(sizeName) {
        const fontSize = fontSizes[sizeName];

        if (!fontSize) return;

        document.documentElement.style.fontSize = fontSize;
        localStorage.setItem("fontSize", sizeName);
    }

    const savedFontSize = localStorage.getItem("fontSize");
    if (savedFontSize && fontSizes[savedFontSize]) {
        applyFontSize(savedFontSize);
    }

    fontSizeOptions.forEach((option) => {
        option.addEventListener("click", () => {
            applyFontSize(option.dataset.fontSize);
        });
    });

    const backToTopBtn = document.querySelector('#backToTopBtn');

    if (backToTopBtn) {
        function updateBackToTopButton() {
            if (window.scrollY > 300) {
                backToTopBtn.classList.add("show");
            } else {
                backToTopBtn.classList.remove("show");
            }
        }
    }

    window.addEventListener("scroll", updateBackToTopButton);
    backToTopBtn.addEventListener("click", ()  => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

    updateBackToTopButton();


    console.log('DOM fully loaded and parsed');

});

