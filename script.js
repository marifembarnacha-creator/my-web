
"use strict";

document.addEventListener("DOMContentLoaded", () => {

    const menuToggle = document.querySelector(".menu-toggle");
    const navMenu = document.querySelector(".nav-menu");
    const navLinks = [...document.querySelectorAll(".nav-link")];
    const helloButton = document.getElementById("hello-button");
    const helloMessage = document.getElementById("hello-message");
    const yearElement = document.getElementById("year");

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;



    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }


    function closeMenu() {
        if (!navMenu || !menuToggle) return;

        navMenu.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Toggle navigation");
    }

    if (menuToggle && navMenu) {
        menuToggle.addEventListener("click", (event) => {
            event.stopPropagation();

            const isOpen = navMenu.classList.toggle("open");

            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Toggle navigation"
            );
        });

        // Close the menu after choosing a section.
        navLinks.forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        // Close the menu when clicking outside.
        document.addEventListener("click", (event) => {
            if (
                navMenu.classList.contains("open") &&
                !navMenu.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                closeMenu();
            }
        });

        // Keyboard support.
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
                menuToggle.focus();
            }
        });

        // Reset the mobile menu when switching to desktop.
        window.addEventListener("resize", () => {
            if (window.innerWidth > 720) {
                closeMenu();
            }
        });
    }

    // =========================================
    // 4. SCROLL PROGRESS BAR
    // =========================================

    const progressBar = document.createElement("div");

    progressBar.className = "scroll-progress";
    progressBar.setAttribute("aria-hidden", "true");

    Object.assign(progressBar.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "0%",
        height: "3px",
        background: "#667567",
        zIndex: "2000",
        pointerEvents: "none",
        transition: "width 0.08s linear"
    });

    document.body.appendChild(progressBar);

    // =========================================
    // 5. BACK-TO-TOP BUTTON
    // =========================================

    const backToTop = document.createElement("button");

    backToTop.type = "button";
    backToTop.className = "back-to-top";
    backToTop.textContent = "↑";
    backToTop.setAttribute("aria-label", "Back to top");
    backToTop.title = "Back to top";

    Object.assign(backToTop.style, {
        position: "fixed",
        right: "24px",
        bottom: "24px",
        width: "46px",
        height: "46px",
        border: "1px solid #dce2d8",
        borderRadius: "50%",
        background: "#34483d",
        color: "#ffffff",
        fontSize: "23px",
        cursor: "pointer",
        zIndex: "999",
        opacity: "0",
        visibility: "hidden",
        transform: "translateY(10px)",
        transition: "opacity 0.25s, transform 0.25s, visibility 0.25s"
    });

    document.body.appendChild(backToTop);

    backToTop.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? "auto" : "smooth"
        });
    });

    // =========================================
    // 6. HANDLE SCROLL EVENTS
    // =========================================

    let scrollScheduled = false;

    function updateScrollUI() {
        const scrollTop =
            window.scrollY || document.documentElement.scrollTop;

        const scrollableHeight =
            document.documentElement.scrollHeight - window.innerHeight;

        const progress = scrollableHeight > 0
            ? Math.min(100, Math.max(0, (scrollTop / scrollableHeight) * 100))
            : 0;

        progressBar.style.width = `${progress}%`;

        const showButton = scrollTop > 400;

        backToTop.style.opacity = showButton ? "1" : "0";
        backToTop.style.visibility = showButton ? "visible" : "hidden";
        backToTop.style.transform = showButton
            ? "translateY(0)"
            : "translateY(10px)";

        scrollScheduled = false;
    }

    window.addEventListener("scroll", () => {
        if (!scrollScheduled) {
            scrollScheduled = true;
            window.requestAnimationFrame(updateScrollUI);
        }
    }, { passive: true });

    updateScrollUI();

    // =========================================
    // 7. REVEAL ANIMATIONS
    // =========================================

    const revealElements = document.querySelectorAll(".reveal");

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach((element) => {
            element.classList.add("visible");
        });
    } else {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -30px 0px"
            }
        );

        revealElements.forEach((element) => {
            revealObserver.observe(element);
        });
    }

    // =========================================
    // 8. ACTIVE NAVIGATION ON SCROLL
    // =========================================

    const sections = document.querySelectorAll("main section[id]");

    function setActiveLink(sectionId) {
        navLinks.forEach((link) => {
            const isActive =
                link.getAttribute("href") === `#${sectionId}`;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    }

    if ("IntersectionObserver" in window) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                const visibleSections = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visibleSections.length > 0) {
                    setActiveLink(visibleSections[0].target.id);
                }
            },
            {
                rootMargin: "-20% 0px -60% 0px",
                threshold: [0, 0.1, 0.25, 0.5]
            }
        );

        sections.forEach((section) => {
            sectionObserver.observe(section);
        });
    }

    // Update the active link when a navigation link is selected.
    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            const sectionId = link.getAttribute("href")?.slice(1);

            if (sectionId) {
                setActiveLink(sectionId);
            }
        });
    });

    // =========================================
    // 9. PERSONALIZED GREETING BUTTON
    // =========================================

    if (helloButton && helloMessage) {
        const greetings = [
            "Hello! Thank you for visiting my portfolio. Have a wonderful day! ✦",
            "Thanks for stopping by! I hope you enjoyed exploring my journey. ♡",
            "Your visit means a lot. Keep learning, dreaming, and growing! ✨"
        ];

        let greetingIndex = 0;

        helloButton.addEventListener("click", () => {
            helloMessage.textContent = greetings[greetingIndex];

            greetingIndex = (greetingIndex + 1) % greetings.length;

            helloButton.textContent = "Say Hello Again ♡";
            helloMessage.classList.add("visible");
        });
    }

    // =========================================
    // 10. OPTIONAL EMAIL COPY BUTTON
    // =========================================
    // To enable this feature, add a button to your HTML:
    //
    // <button type="button" data-copy-email="your@email.com">
    //     Copy Email
    // </button>

    document.querySelectorAll("[data-copy-email]").forEach((button) => {
        button.addEventListener("click", async () => {
            const email = button.dataset.copyEmail;

            if (!email) return;

            try {
                await navigator.clipboard.writeText(email);

                const originalText = button.textContent;
                button.textContent = "Email Copied! ✓";

                window.setTimeout(() => {
                    button.textContent = originalText;
                }, 2000);
            } catch (error) {
                // Clipboard access may require HTTPS or localhost.
                window.prompt("Copy this email address:", email);
            }
        });
    });

    // =========================================
    // 11. IMAGE FALLBACK
    // =========================================
    // Show a neutral placeholder if the portrait is missing.

    document.querySelectorAll(".profile-image").forEach((image) => {
        image.addEventListener("error", () => {
            image.style.display = "none";

            const frame = image.parentElement;

            if (frame && !frame.querySelector(".image-placeholder")) {
                const placeholder = document.createElement("div");

                placeholder.className = "image-placeholder";
                placeholder.textContent = "✦ Marife";
                placeholder.setAttribute("role", "img");
                placeholder.setAttribute(
                    "aria-label",
                    "Portrait placeholder for Marife"
                );

                Object.assign(placeholder.style, {
                    width: "100%",
                    height: "100%",
                    display: "grid",
                    placeItems: "center",
                    background: "#e9ece3",
                    color: "#34483d",
                    fontFamily: "Georgia, serif",
                    fontSize: "28px"
                });

                frame.appendChild(placeholder);
            }
        }, { once: true });
    });

    // =========================================
    // 12. EXTERNAL LINK SAFETY
    // =========================================

    document.querySelectorAll('a[target="_blank"]').forEach((link) => {
        link.rel = "noopener noreferrer";
    });

    console.info("Marife's portfolio is ready! ✦");
});