const flashToasts = document.querySelectorAll(".flash-toast");

flashToasts.forEach((toast) => {
  setTimeout(() => {
    toast.classList.add("is-hiding");

    setTimeout(() => {
      const parent = toast.parentElement;
      toast.remove();

      if (parent && parent.classList.contains("flash-stack") && parent.children.length === 0) {
        parent.remove();
      }
    }, 320);
  }, 5000);
});
