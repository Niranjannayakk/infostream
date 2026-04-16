// ===== Modal controls =====
const authOpenTriggers = document.querySelectorAll(
  "#subscribe-btn, [data-open-auth]"
);
const authOverlay = document.getElementById("auth-overlay");
const closeAuthModal = document.getElementById("close-auth-modal");

const subscribeForm = document.getElementById("subscribe-form");
const newsletterForm = document.querySelector(".newsletter-form");

// Open modal
function openModal() {
  if (!authOverlay) return;
  authOverlay.classList.add("show");
  document.body.classList.add("modal-open");
}

// Close modal
function closeModal() {
  if (!authOverlay) return;
  authOverlay.classList.remove("show");
  document.body.classList.remove("modal-open");
}

// Open button
authOpenTriggers.forEach(btn => btn.addEventListener("click", openModal));

// Close button
closeAuthModal?.addEventListener("click", closeModal);

// Click outside closes
authOverlay?.addEventListener("click", e => {
  if (e.target === authOverlay) closeModal();
});

// ESC closes
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});


// ===== IMPORTANT PART =====
// DO NOT block form submission

subscribeForm?.addEventListener("submit", () => {
  closeModal();   // allow POST to Flask
});

newsletterForm?.addEventListener("submit", () => {
  // allow POST normally
});
