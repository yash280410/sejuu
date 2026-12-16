
/* =====================================================
   A LITTLE BIRTHDAY SURPRISE
   Main JavaScript
   ===================================================== */

"use strict";


/* =====================================================
   01. ELEMENT REFERENCES
   ===================================================== */

const chapters = Array.from(
    document.querySelectorAll(".chapter")
);

const railDots = Array.from(
    document.querySelectorAll(".rail-dot")
);

const chapterCount = document.getElementById("chapterCount");

const prevButton = document.getElementById("prevButton");

const nextButton = document.getElementById("nextButton");

const chapterMenuButton = document.getElementById("chapterMenuButton");

const chapterModal = document.getElementById("chapterModal");

const closeModal = document.getElementById("closeModal");

const themeToggle = document.getElementById("themeToggle");

const themeIcon = document.getElementById("themeIcon");

const giftButton = document.getElementById("giftButton");

const giftMessage = document.getElementById("giftMessage");

const restartButton = document.getElementById("restartButton");

const toast = document.getElementById("toast");

const confettiCanvas = document.getElementById("confettiCanvas");

const ctx = confettiCanvas.getContext("2d");


/* =====================================================
   02. APPLICATION STATE
   ===================================================== */

const TOTAL_CHAPTERS = chapters.length;

let currentChapter = 0;

let toastTimer = null;

let confettiAnimation = null;

let confettiParticles = [];

let confettiRunning = false;


/* =====================================================
   03. SAFETY CHECK
   ===================================================== */

if (TOTAL_CHAPTERS !== 7) {
    console.warn(
        "Expected 7 chapters. Found:",
        TOTAL_CHAPTERS
    );
}


/* =====================================================
   04. CHAPTER NAVIGATION
   ===================================================== */

function showChapter(index) {

    if (!Number.isInteger(index)) {
        return;
    }

    if (index < 0 || index >= TOTAL_CHAPTERS) {
        return;
    }

    currentChapter = index;


    // Show selected chapter.

    chapters.forEach((chapter, i) => {

        const active = i === currentChapter;

        chapter.hidden = !active;

        chapter.classList.toggle("active", active);

    });


    // Update side navigation.

    railDots.forEach((dot, i) => {

        const active = i === currentChapter;

        dot.classList.toggle("active", active);

        if (active) {
            dot.setAttribute("aria-current", "step");
        } else {
            dot.removeAttribute("aria-current");
        }

    });


    // Update chapter counter.

    chapterCount.textContent =
        `${String(currentChapter + 1).padStart(2, "0")} / ${String(TOTAL_CHAPTERS).padStart(2, "0")}`;


    // Update previous button.

    prevButton.disabled = currentChapter === 0;


    // Update next button.

    if (currentChapter === TOTAL_CHAPTERS - 1) {

        nextButton.innerHTML = "Finished <span>✓</span>";

        nextButton.disabled = true;

    } else {

        nextButton.innerHTML = "Next <span>→</span>";

        nextButton.disabled = false;

    }


    // Reset scroll position.

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });


    // Close popup if open.

    closeChapterMenu();

}


/* =====================================================
   05. NEXT AND PREVIOUS
   ===================================================== */

function nextChapter() {

    if (currentChapter < TOTAL_CHAPTERS - 1) {

        showChapter(currentChapter + 1);

    }

}


function previousChapter() {

    if (currentChapter > 0) {

        showChapter(currentChapter - 1);

    }

}


nextButton.addEventListener(
    "click",
    nextChapter
);


prevButton.addEventListener(
    "click",
    previousChapter
);


/* =====================================================
   06. BEGIN BUTTON
   ===================================================== */

document.querySelectorAll("[data-next]").forEach(button => {

    button.addEventListener("click", nextChapter);

});


/* =====================================================
   07. SIDE NAVIGATION DOTS
   ===================================================== */

railDots.forEach(dot => {

    dot.addEventListener("click", () => {

        const index = Number(dot.dataset.go);

        showChapter(index);

    });

});


/* =====================================================
   08. HOME BUTTON
   ===================================================== */

const homeButton = document.getElementById("homeButton");

homeButton.addEventListener("click", event => {

    event.preventDefault();

    showChapter(0);

});


/* =====================================================
   09. CHAPTER POPUP
   ===================================================== */

function openChapterMenu() {

    chapterModal.hidden = false;

    document.body.style.overflow = "hidden";

    closeModal.focus();

}


function closeChapterMenu() {

    chapterModal.hidden = true;

    document.body.style.overflow = "";

}


chapterMenuButton.addEventListener(
    "click",
    openChapterMenu
);


closeModal.addEventListener(
    "click",
    closeChapterMenu
);


// Close popup when clicking outside.

chapterModal.addEventListener("click", event => {

    if (event.target === chapterModal) {

        closeChapterMenu();

    }

});


// Chapter choices inside popup.

document.querySelectorAll("[data-modal-go]").forEach(button => {

    button.addEventListener("click", () => {

        const index = Number(button.dataset.modalGo);

        showChapter(index);

    });

});


// Close popup with Escape.

document.addEventListener("keydown", event => {

    if (
        event.key === "Escape" &&
        !chapterModal.hidden
    ) {

        closeChapterMenu();

        chapterMenuButton.focus();

    }

});


/* =====================================================
   10. THEME SWITCH
   ===================================================== */

function setTheme(theme) {

    const dark = theme === "dark";

    document.documentElement.dataset.theme =
        dark ? "dark" : "light";

    themeIcon.textContent = dark ? "☀" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        dark ? "Switch to light theme" : "Switch to dark theme"
    );

    try {

        localStorage.setItem("birthday-theme", theme);

    } catch (error) {

        console.warn("Theme preference could not be saved.");

    }

}


// Load saved theme.

function loadTheme() {

    let savedTheme = "light";

    try {

        savedTheme =
            localStorage.getItem("birthday-theme") || "light";

    } catch (error) {

        console.warn("Theme preference unavailable.");

    }

    setTheme(savedTheme);

}


themeToggle.addEventListener("click", () => {

    const currentTheme =
        document.documentElement.dataset.theme || "light";

    setTheme(
        currentTheme === "dark" ? "light" : "dark"
    );

});


/* =====================================================
   11. TOAST NOTIFICATION
   ===================================================== */

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2400);

}


/* =====================================================
   12. COPY TEXT
   ===================================================== */

async function copyText(text) {

    if (!text || !text.trim()) {

        showToast("Nothing to copy.");

        return;

    }

    try {

        await navigator.clipboard.writeText(text);

        showToast("Copied successfully!");

    } catch (error) {

        // Fallback for browsers where Clipboard API
        // is unavailable.

        const textarea = document.createElement("textarea");

        textarea.value = text;

        textarea.style.position = "fixed";

        textarea.style.opacity = "0";

        textarea.style.pointerEvents = "none";

        document.body.appendChild(textarea);

        textarea.select();

        let copied = false;

        try {

            copied = document.execCommand("copy");

        } catch (fallbackError) {

            copied = false;

        }

        textarea.remove();

        showToast(
            copied
                ? "Copied successfully!"
                : "Copy unavailable in this browser."
        );

    }

}


// Connect all copy buttons.

document.querySelectorAll("[data-copy]").forEach(button => {

    button.addEventListener("click", () => {

        const targetId = button.dataset.copy;

        const source = document.getElementById(targetId);

        if (!source) {

            showToast("Text not found.");

            return;

        }

        copyText(source.textContent);

    });

});


/* =====================================================
   13. GIFT INTERACTION
   ===================================================== */

let giftOpened = false;


function openGift() {

    if (giftOpened) {
        return;
    }

    giftOpened = true;

    giftButton.classList.add("opened");

    giftButton.setAttribute(
        "aria-label",
        "Birthday gift opened"
    );

    giftMessage.hidden = false;

    showToast("A little birthday magic!");

    launchConfetti(120);

}


giftButton.addEventListener(
    "click",
    openGift
);


/* =====================================================
   14. RESTART WEBSITE
   ===================================================== */

restartButton.addEventListener("click", () => {

    giftOpened = false;

    giftButton.classList.remove("opened");

    giftButton.setAttribute(
        "aria-label",
        "Open the birthday gift"
    );

    giftMessage.hidden = true;

    stopConfetti();

    showChapter(0);

    showToast("Back to the beginning.");

});


/* =====================================================
   15. CONFETTI CANVAS SIZE
   ===================================================== */

function resizeCanvas() {

    const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    confettiCanvas.width =
        Math.floor(window.innerWidth * pixelRatio);

    confettiCanvas.height =
        Math.floor(window.innerHeight * pixelRatio);

    confettiCanvas.style.width =
        `${window.innerWidth}px`;

    confettiCanvas.style.height =
        `${window.innerHeight}px`;

    ctx.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
    );

}


window.addEventListener(
    "resize",
    resizeCanvas
);

resizeCanvas();


/* =====================================================
   16. CONFETTI PARTICLES
   ===================================================== */

const confettiColors = [
    "#e9a0ae",
    "#f2c78e",
    "#c9a8d8",
    "#a9c7d9",
    "#e9d6a5",
    "#d98ca2"
];


function createParticle() {

    const width = window.innerWidth;

    return {

        x: Math.random() * width,

        y: -20 - Math.random() * 100,

        size: 4 + Math.random() * 6,

        speedX: (Math.random() - 0.5) * 3,

        speedY: 1.5 + Math.random() * 3,

        rotation: Math.random() * Math.PI,

        rotationSpeed: (Math.random() - 0.5) * .12,

        color:
            confettiColors[
                Math.floor(Math.random() * confettiColors.length)
            ],

        opacity: 1

    };

}


/* =====================================================
   17. CONFETTI ANIMATION
   ===================================================== */

function drawConfetti() {

    ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );


    confettiParticles.forEach(particle => {

        particle.x += particle.speedX;

        particle.y += particle.speedY;

        particle.rotation += particle.rotationSpeed;


        // Gentle horizontal movement.

        particle.x += Math.sin(particle.y * .02) * .4;


        ctx.save();

        ctx.translate(
            particle.x,
            particle.y
        );

        ctx.rotate(particle.rotation);

        ctx.globalAlpha = particle.opacity;

        ctx.fillStyle = particle.color;

        ctx.fillRect(
            -particle.size / 2,
            -particle.size / 2,
            particle.size,
            particle.size * .65
        );

        ctx.restore();


        if (particle.y > window.innerHeight + 20) {

            particle.opacity = 0;

        }

    });


    confettiParticles = confettiParticles.filter(
        particle => particle.opacity > 0
    );


    if (confettiParticles.length === 0) {

        stopConfetti();

        return;

    }


    confettiAnimation = requestAnimationFrame(
        drawConfetti
    );

}


/* =====================================================
   18. LAUNCH CONFETTI
   ===================================================== */

function launchConfetti(amount = 80) {

    stopConfetti();

    confettiParticles = [];

    for (let i = 0; i < amount; i++) {

        confettiParticles.push(
            createParticle()
        );

    }

    confettiRunning = true;

    drawConfetti();

}


/* =====================================================
   19. STOP CONFETTI
   ===================================================== */

function stopConfetti() {

    if (confettiAnimation !== null) {

        cancelAnimationFrame(confettiAnimation);

        confettiAnimation = null;

    }

    confettiParticles = [];

    confettiRunning = false;

    ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

}


/* =====================================================
   20. KEYBOARD NAVIGATION
   ===================================================== */

document.addEventListener("keydown", event => {

    // Do not interfere with typing.

    if (
        event.target.matches(
            "input, textarea, select, [contenteditable='true']"
        )
    ) {
        return;
    }

    // Do not navigate while the popup is open.

    if (!chapterModal.hidden) {
        return;
    }

    if (event.key === "ArrowRight") {

        nextChapter();

    }

    if (event.key === "ArrowLeft") {

        previousChapter();

    }

});


/* =====================================================
   21. TOUCH SWIPE NAVIGATION
   ===================================================== */

let touchStartX = 0;

let touchStartY = 0;

let touchEndX = 0;

let touchEndY = 0;


document.addEventListener("touchstart", event => {

    if (event.touches.length !== 1) {
        return;
    }

    touchStartX = event.touches[0].clientX;

    touchStartY = event.touches[0].clientY;

}, { passive: true });


document.addEventListener("touchend", event => {

    if (event.changedTouches.length !== 1) {
        return;
    }

    if (!chapterModal.hidden) {
        return;
    }

    touchEndX = event.changedTouches[0].clientX;

    touchEndY = event.changedTouches[0].clientY;


    const differenceX = touchEndX - touchStartX;

    const differenceY = touchEndY - touchStartY;


    // Ignore normal vertical scrolling.

    if (
        Math.abs(differenceX) < 75 ||
        Math.abs(differenceX) < Math.abs(differenceY) * 1.3
    ) {
        return;
    }


    if (differenceX < 0) {

        nextChapter();

    } else {

        previousChapter();

    }

}, { passive: true });


/* =====================================================
   22. INITIALIZE WEBSITE
   ===================================================== */

function initializeWebsite() {

    loadTheme();

    showChapter(0);

    console.log(
        "Birthday website initialized successfully."
    );

}


initializeWebsite();


/* =====================================================
   END OF SCRIPT
   ===================================================== */
