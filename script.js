const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("portfolio-theme");
let currentTheme = savedTheme === "dark" ? "dark" : "light";

const applyTheme = (theme) => {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  const action = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  themeToggle.setAttribute("aria-label", action);
  themeToggle.title = action;
};

applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
  applyTheme(currentTheme === "dark" ? "light" : "dark");
  localStorage.setItem("portfolio-theme", currentTheme);
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  navLinks.classList.toggle("open", !isOpen);
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.querySelectorAll("[data-dialog-open]").forEach((button) => {
  const dialog = document.getElementById(button.dataset.dialogOpen);
  if (!(dialog instanceof HTMLDialogElement)) {
    throw new Error(`Project dialog "${button.dataset.dialogOpen}" was not found.`);
  }
  button.addEventListener("click", () => {
    dialog.showModal();
    document.body.classList.add("modal-open");
  });
});

document.querySelectorAll(".project-dialog").forEach((dialog) => {
  const closeButton = dialog.querySelector("[data-dialog-close]");
  if (!(closeButton instanceof HTMLButtonElement)) {
    throw new Error(`Project dialog "${dialog.id}" is missing its close button.`);
  }
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (!document.querySelector(".project-dialog[open]")) {
      document.body.classList.remove("modal-open");
    }
  });
});

const contactForm = document.querySelector("#contact-form");
const contactFormStatus = document.querySelector("#contact-form-status");
const contactFormSubmit = contactForm.querySelector('button[type="submit"]');
const contactEmail = contactForm.querySelector("#contact-email");

contactEmail.addEventListener("input", () => {
  contactEmail.setCustomValidity("");
  if (contactFormStatus.textContent === "Please verify your email address before sending.") {
    contactFormStatus.textContent = "";
  }
});

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  contactEmail.value = contactEmail.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(contactEmail.value)) {
    contactEmail.setCustomValidity("Enter a valid email address, such as name@example.com.");
    contactEmail.reportValidity();
    contactFormStatus.textContent = "Please verify your email address before sending.";
    return;
  }
  contactEmail.setCustomValidity("");

  if (!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(contactForm.action)) {
    contactFormStatus.textContent = "Message delivery is not set up yet. Add your Formspree form ID to the contact form.";
    return;
  }

  contactFormSubmit.disabled = true;
  contactFormStatus.textContent = "Sending your message...";

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      let errorMessage = "";
      try {
        const result = await response.json();
        if (Array.isArray(result.errors)) {
          errorMessage = result.errors.map((error) => error.message).join(" ");
        }
      } catch (error) {
        console.error("Could not read the Formspree error response:", error);
      }
      contactFormStatus.textContent = errorMessage || "Your message could not be sent. Please try again or email me directly.";
      return;
    }

    contactForm.reset();
    contactFormStatus.textContent = "Thanks! Your message has been sent.";
  } catch (error) {
    console.error("Contact form submission failed:", error);
    contactFormStatus.textContent = "Your message could not be sent. Check your connection and try again, or email me directly.";
  } finally {
    contactFormSubmit.disabled = false;
  }
});

const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".nav-links a");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });

sections.forEach((section) => observer.observe(section));
