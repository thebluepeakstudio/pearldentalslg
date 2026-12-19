(() => {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobilePanel = document.querySelector(".mobile-panel");
  const mobileClose = document.querySelector(".mobile-close");
  const yearEl = document.querySelector("[data-year]");
  const forms = document.querySelectorAll("[data-appointment-form]");
  const bookingModal = document.querySelector("[data-booking-modal]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const heroVideo = document.querySelector("video.hero-tooth");
  if (heroVideo && reduceMotion) {
    heroVideo.pause();
    heroVideo.removeAttribute("autoplay");
  }

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const setMenu = (open) => {
    if (!menuToggle || !mobilePanel) return;
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    mobilePanel.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    setMenu(open);
  });

  mobileClose?.addEventListener("click", () => setMenu(false));

  mobilePanel?.addEventListener("click", (event) => {
    if (event.target === mobilePanel) setMenu(false);
  });

  mobilePanel?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  const BOOKING_DISMISSED_KEY = "pearlBookingDismissed";

  const setBookingOpen = (open, { dismissed } = {}) => {
    if (!bookingModal) return;
    bookingModal.classList.toggle("is-open", open);
    bookingModal.setAttribute("aria-hidden", open ? "false" : "true");
    document.body.style.overflow = open || mobilePanel?.classList.contains("is-open") ? "hidden" : "";
    if (!open && dismissed !== false) {
      sessionStorage.setItem(BOOKING_DISMISSED_KEY, "1");
    }
  };

  document.querySelectorAll("[data-open-booking]").forEach((el) => {
    el.addEventListener("click", (event) => {
      if (!bookingModal) return;
      event.preventDefault();
      setMenu(false);
      setBookingOpen(true, { dismissed: false });
    });
  });

  document.querySelectorAll("[data-close-booking]").forEach((el) => {
    el.addEventListener("click", () => setBookingOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenu(false);
      setBookingOpen(false);
    }
  });

  // Auto-open booking popup on all screen sizes (desktop + mobile)
  if (
    bookingModal &&
    !document.body.dataset.disableAutoBooking &&
    !sessionStorage.getItem(BOOKING_DISMISSED_KEY)
  ) {
    window.setTimeout(() => {
      if (
        !bookingModal.classList.contains("is-open") &&
        !sessionStorage.getItem(BOOKING_DISMISSED_KEY) &&
        !mobilePanel?.classList.contains("is-open")
      ) {
        setBookingOpen(true, { dismissed: false });
      }
    }, 2800);
  }

  document.querySelectorAll(".blog-search").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
    });
  });

  if (!reduceMotion && "IntersectionObserver" in window) {
    const reveals = document.querySelectorAll(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -4% 0px" }
    );

    reveals.forEach((el, index) => {
      // Team cards use CSS column-based L→R delays; don't override with global index
      if (!el.classList.contains("team-card")) {
        el.style.transitionDelay = `${Math.min(index % 6, 5) * 45}ms`;
      }
      observer.observe(el);
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        el.classList.add("is-visible");
        observer.unobserve(el);
      }
    });
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  const formatCount = (value) => value.toLocaleString("en-IN");

  const animateCount = (el) => {
    const target = Number(el.dataset.count || 0);
    if (!Number.isFinite(target)) return;

    if (reduceMotion) {
      el.textContent = formatCount(target);
      return;
    }

    const duration = target > 100 ? 1600 : 1100;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatCount(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            animateCount(entry.target);
            counterObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.45 }
      );
      counters.forEach((el) => counterObserver.observe(el));
    } else {
      counters.forEach(animateCount);
    }
  }

  document.querySelectorAll(".faq-item").forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      if (canHover) return;
      const isOpen = item.classList.contains("is-open");
      document.querySelectorAll(".faq-item.is-open").forEach((openItem) => {
        if (openItem !== item) openItem.classList.remove("is-open");
      });
      item.classList.toggle("is-open", !isOpen);
    });
  });

  document.querySelectorAll(".service-card:not(.service-card-plain)").forEach((card) => {
    card.addEventListener("click", () => {
      if (!window.matchMedia("(max-width: 960px)").matches) return;
      const willOpen = !card.classList.contains("is-open");
      document.querySelectorAll(".service-card.is-open").forEach((openCard) => {
        if (openCard !== card) openCard.classList.remove("is-open");
      });
      card.classList.toggle("is-open", willOpen);
    });
  });

  const initReviewsCarousel = (root) => {
    const track = root.querySelector(".reviews-track");
    const prev = root.querySelector(".reviews-prev");
    const next = root.querySelector(".reviews-next");
    if (!track) return;

    let index = 0;

    const cards = () => [...track.querySelectorAll(".review-card")];
    const perView = () => (window.innerWidth <= 767 ? 1 : 2);
    const maxIndex = () => Math.max(0, cards().length - perView());

    const update = () => {
      const list = cards();
      if (!list.length) return;
      index = Math.min(Math.max(index, 0), maxIndex());
      const cardWidth = list[0].getBoundingClientRect().width;
      const gap = parseFloat(window.getComputedStyle(list[0]).marginRight) || 0;
      track.style.transform = `translateX(-${index * (cardWidth + gap)}px)`;
    };

    prev?.addEventListener("click", () => {
      index = index <= 0 ? maxIndex() : index - perView();
      if (index < 0) index = 0;
      update();
    });

    next?.addEventListener("click", () => {
      index = index >= maxIndex() ? 0 : index + perView();
      update();
    });

    window.addEventListener("resize", update);
    update();
  };

  document.querySelectorAll("[data-reviews-carousel]").forEach(initReviewsCarousel);

  document.querySelectorAll("[data-gallery]").forEach((grid) => {
    const button = document.querySelector("[data-gallery-more]");
    const batch = 20;
    const revealMore = () => {
      const hidden = [...grid.querySelectorAll(".gallery-item[hidden]")].slice(0, batch);
      hidden.forEach((item) => {
        item.hidden = false;
        item.classList.add("is-visible");
        const img = item.querySelector("img[data-src]");
        if (img) {
          img.src = img.dataset.src;
          img.removeAttribute("data-src");
        }
      });
      if (![...grid.querySelectorAll(".gallery-item[hidden]")].length) {
        button?.remove();
      }
    };
    button?.addEventListener("click", revealMore);
  });

  const WA_NUMBER = "917906077326";

  const buildWhatsAppUrl = (form) => {
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const email = String(data.get("email") || "").trim();
    const service = String(data.get("service") || "").trim();
    const message = String(data.get("message") || "").trim();
    const lines = [
      "Hello Pearl Dental,",
      "",
      "I would like to book an appointment.",
      `Name: ${name || "-"}`,
      `Phone: ${phone || "-"}`,
      `Email: ${email || "-"}`,
      `Service: ${service || "-"}`,
      `Message: ${message || "-"}`,
    ];
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  forms.forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const waUrl = buildWhatsAppUrl(form);
      window.open(waUrl, "_blank", "noopener,noreferrer");
      const success = form.querySelector(".form-success");
      form.reset();
      success?.classList.add("is-visible");
      window.setTimeout(() => {
        success?.classList.remove("is-visible");
        if (form.closest("[data-booking-modal]")) setBookingOpen(false);
      }, 1800);
    });
  });
})();
