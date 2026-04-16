(() => {
  // Stores cleanup for re-init calls from dynamic rendering.
  let activeCleanup = null;
  const trackTransition = "transform 0.55s cubic-bezier(0.22, 0.61, 0.36, 1)";

  function initHeroSlider() {
    // Remove old listeners/timers before binding again.
    activeCleanup?.();

    const slider = document.getElementById("hero-slider");
    if (!slider) {
      activeCleanup = null;
      return;
    }

    const track = slider.querySelector(".hero-track");
    const nextButton = slider.querySelector(".hero-next");

    if (!track) {
      activeCleanup = null;
      return;
    }

    // Remove stale clones from previous init runs.
    track.querySelectorAll(".hero-slide[data-clone='true']").forEach((node) => {
      node.remove();
    });

    const slides = Array.from(track.querySelectorAll(".hero-slide"));
    if (slides.length === 0) {
      activeCleanup = null;
      return;
    }

    if (slides.length === 1) {
      slides[0].classList.add("is-active");
      activeCleanup = null;
      return;
    }

    // Clone first slide to create a seamless forward loop.
    const firstClone = slides[0].cloneNode(true);
    firstClone.dataset.clone = "true";
    firstClone.classList.remove("is-active");
    track.appendChild(firstClone);

    let currentIndex = 0;
    let timerId = null;
    let isTransitioning = false;
    const intervalMs = 6000;

    function render(useTransition = true) {
      track.style.transition = useTransition ? trackTransition : "none";
      track.style.transform = `translateX(-${currentIndex * 100}%)`;
      isTransitioning = useTransition;

      const visibleIndex = currentIndex === slides.length ? 0 : currentIndex;
      slides.forEach((slide, index) => {
        slide.classList.toggle("is-active", index === visibleIndex);
      });
    }

    function goNext() {
      if (isTransitioning) {
        return;
      }
      currentIndex += 1;
      if (currentIndex > slides.length) {
        currentIndex = slides.length;
      }
      render(true);
    }

    function stopAutoSlide() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startAutoSlide() {
      // Restart interval so manual navigation feels consistent.
      stopAutoSlide();
      timerId = setInterval(goNext, intervalMs);
    }

    function handleNextClick() {
      goNext();
      startAutoSlide();
    }

    function handleTrackTransitionEnd(event) {
      if (event.propertyName !== "transform") {
        return;
      }
      isTransitioning = false;

      // After sliding to the cloned first slide, jump to real first slide without animation.
      if (currentIndex === slides.length) {
        currentIndex = 0;
        render(false);
        track.getBoundingClientRect();
        track.style.transition = trackTransition;
      }
    }

    nextButton?.addEventListener("click", handleNextClick);
    slider.addEventListener("mouseenter", stopAutoSlide);
    slider.addEventListener("mouseleave", startAutoSlide);
    slider.addEventListener("focusin", stopAutoSlide);
    slider.addEventListener("focusout", startAutoSlide);
    track.addEventListener("transitionend", handleTrackTransitionEnd);

    activeCleanup = () => {
      stopAutoSlide();
      nextButton?.removeEventListener("click", handleNextClick);
      slider.removeEventListener("mouseenter", stopAutoSlide);
      slider.removeEventListener("mouseleave", startAutoSlide);
      slider.removeEventListener("focusin", stopAutoSlide);
      slider.removeEventListener("focusout", startAutoSlide);
      track.removeEventListener("transitionend", handleTrackTransitionEnd);
      firstClone.remove();
    };

    render(false);
    startAutoSlide();
  }

  window.InfoStreamInitHeroSlider = initHeroSlider;
  // Exposed globally so `news-layout.js` can rebind after DOM replacements.
  // Initialize immediately for the default homepage view.
  initHeroSlider();
})();
