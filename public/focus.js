let focusedBefore = null;

document.addEventListener("htmx:beforeRequest", () => {
  focusedBefore = document.activeElement;
});

document.addEventListener("htmx:afterRequest", (event) => {
  if (document.activeElement !== document.body) return;
  if (!focusedBefore) return;

  // Restore focus after a failed request.
  if (focusedBefore.isConnected) {
    focusedBefore.focus();
    return;
  }

  // Restore focus to a replaced button, such as Favorite.
  const copy = focusedBefore.id && document.getElementById(focusedBefore.id);

  if (copy) {
    copy.focus();
    return;
  }

  // After deletion, move focus to the entries list.
  if (event.detail.requestConfig.verb === "delete") {
    document.querySelector("#entries")?.focus();
  }
});

// Alt+Shift+N jumps directly to the Title field.
document.addEventListener("keydown", (event) => {
  if (event.altKey && event.shiftKey && event.code === "KeyN") {
    event.preventDefault();
    document.querySelector("#entry-title")?.focus();
  }
});
