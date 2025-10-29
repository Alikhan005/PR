(function () {
    document.body.classList.remove("no-js");

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const navToggle = document.querySelector(".nav-toggle");
    const siteNav = document.querySelector(".site-nav");

    if (navToggle && siteNav) {
        navToggle.addEventListener("click", () => {
            const isOpen = navToggle.classList.toggle("is-open");
            siteNav.classList.toggle("is-open", isOpen);
            navToggle.setAttribute("aria-expanded", String(isOpen));
            document.body.style.overflow = isOpen && window.innerWidth < 992 ? "hidden" : "";
        });

        siteNav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navToggle.classList.remove("is-open");
                siteNav.classList.remove("is-open");
                navToggle.setAttribute("aria-expanded", "false");
                document.body.style.overflow = "";
            });
        });
    }

    const animatedItems = document.querySelectorAll(
        ".fade-in-up, .masonry__item, .card, .text-block, .video-wrapper"
    );

    if (!prefersReducedMotion && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.18 }
        );

        animatedItems.forEach((item) => observer.observe(item));
    } else {
        animatedItems.forEach((item) => item.classList.add("is-visible"));
    }

    const parallaxSections = prefersReducedMotion
        ? []
        : Array.from(document.querySelectorAll("[data-parallax]"));

    if (parallaxSections.length) {
        const layersCache = new WeakMap();

        const getLayers = (section) => {
            if (!layersCache.has(section)) {
                const layers = section.querySelectorAll(
                    ".background-splatter, .hero__splatter, .hero__figure, .hero__bg"
                );
                layersCache.set(section, layers);
            }
            return layersCache.get(section);
        };

        let ticking = false;

        const updateParallax = () => {
            ticking = false;
            const viewportHeight = window.innerHeight;

            parallaxSections.forEach((section) => {
                const rect = section.getBoundingClientRect();
                const sectionCenter = rect.top + rect.height / 2;
                const distanceFromCenter = sectionCenter - viewportHeight / 2;
                const baseOffset = distanceFromCenter * -0.06;

                getLayers(section).forEach((layer) => {
                    const speed = layer.classList.contains("hero__bg")
                        ? 0.18
                        : layer.classList.contains("hero__figure")
                        ? 0.35
                        : 0.55;
                    layer.style.transform = `translate3d(0, ${baseOffset * speed}px, 0)`;
                });
            });
        };

        const requestTick = () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        };

        window.addEventListener("scroll", requestTick, { passive: true });
        window.addEventListener("resize", requestTick);
        requestTick();
    }

    const lightboxNode = document.querySelector(".lightbox");
    const lightboxImage = document.getElementById("lightbox-image");
    const lightboxTitle = document.getElementById("lightbox-title");
    const lightboxDescription = document.getElementById("lightbox-description");
    const galleryButtons = Array.from(document.querySelectorAll(".masonry__button"));

    const lightboxData = galleryButtons.map((button) => {
        const figure = button.closest("figure");
        return {
            src: button.querySelector("img").getAttribute("src"),
            alt: button.querySelector("img").getAttribute("alt"),
            title: figure.querySelector("h3").textContent.trim(),
            description: figure.querySelector("p").textContent.trim(),
        };
    });

    let activeIndex = 0;

    const openLightbox = (index) => {
        if (!lightboxNode) return;
        activeIndex = (index + lightboxData.length) % lightboxData.length;
        const item = lightboxData[activeIndex];
        lightboxImage.src = item.src;
        lightboxImage.alt = item.alt;
        lightboxTitle.textContent = item.title;
        lightboxDescription.textContent = item.description;
        lightboxNode.hidden = false;
        document.body.style.overflow = "hidden";
        lightboxImage.focus?.();
    };

    const closeLightbox = () => {
        if (!lightboxNode) return;
        lightboxNode.hidden = true;
        document.body.style.overflow = "";
        lightboxImage.src = "";
    };

    galleryButtons.forEach((button, index) => {
        button.addEventListener("click", () => openLightbox(index));
        button.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openLightbox(index);
            }
        });
    });

    if (lightboxNode) {
        lightboxNode.addEventListener("click", (event) => {
            if (event.target === lightboxNode) {
                closeLightbox();
            }
        });

        lightboxNode.querySelector(".lightbox__close")?.addEventListener("click", closeLightbox);
        lightboxNode
            .querySelector(".lightbox__nav--next")
            ?.addEventListener("click", () => openLightbox(activeIndex + 1));
        lightboxNode
            .querySelector(".lightbox__nav--prev")
            ?.addEventListener("click", () => openLightbox(activeIndex - 1));

        window.addEventListener("keydown", (event) => {
            if (lightboxNode.hidden) return;
            if (event.key === "Escape") {
                closeLightbox();
            } else if (event.key === "ArrowRight") {
                openLightbox(activeIndex + 1);
            } else if (event.key === "ArrowLeft") {
                openLightbox(activeIndex - 1);
            }
        });
    }

    const contactForm = document.querySelector(".contact-form");
    const statusNode = contactForm ? contactForm.querySelector(".form-status") : null;

    if (statusNode) {
        const params = new URLSearchParams(window.location.search);
        if (params.get("status") === "success") {
            statusNode.textContent = "Спасибо! Ваше письмо отправлено.";
            statusNode.classList.remove("is-error");
            params.delete("status");
            const query = params.toString();
            const newUrl = window.location.pathname + (query ? `?${query}` : "") + window.location.hash;
            window.history.replaceState({}, "", newUrl);
        }
    }

    if (contactForm && window.fetch) {
        const submitButton = contactForm.querySelector("button[type='submit']");

        const setStatus = (message, isError = false) => {
            if (!statusNode) return;
            statusNode.textContent = message || "";
            statusNode.classList.toggle("is-error", Boolean(isError));
        };

        contactForm.addEventListener("submit", async (event) => {
            event.preventDefault();
            const formData = new FormData(contactForm);
            const payload = {
                name: (formData.get("name") || "").trim(),
                email: (formData.get("email") || "").trim(),
                message: (formData.get("message") || "").trim(),
            };

            if (!payload.name || !payload.email || !payload.message) {
                setStatus("Пожалуйста, заполните все поля формы.", true);
                return;
            }

            setStatus("Отправляем...", false);
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Отправка...";
            }

            try {
                const response = await fetch("/api/contact", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });

                const raw = await response.text();
                const data = raw ? JSON.parse(raw) : {};

                if (!response.ok || !data.success) {
                    throw new Error(data.error || "Не удалось отправить сообщение.");
                }

                setStatus("Спасибо! Ваше письмо отправлено.");
                contactForm.reset();
            } catch (error) {
                console.error(error);
                setStatus(error.message || "Произошла ошибка. Попробуйте позже.", true);
            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "Отправить";
                }
            }
        });
    }
})();
