const form = document.querySelector("#observation-form");
const message = document.querySelector("#form-message");
const list = document.querySelector("#observations-list");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());

  if (data.percent === "") {
    delete data.percent;
  } else {
    data.percent = Number(data.percent);
  }

  try {
    const response = await fetch("/observations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      message.textContent = result.error || "Could not add observation.";
      return;
    }

    const item = document.createElement("li");
    item.id = `observation-${result.id}`;
    item.className = "observation-row";

    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = result.treeId;

    const phase = document.createElement("span");
    phase.className = "phenophase-badge";
    phase.textContent = result.phenophase;

    const date = document.createElement("span");
    date.textContent = result.date;

    const percent = document.createElement("span");
    percent.textContent = `${result.percent ?? "N/A"}%`;

    details.append(name, " ", phase, " ", date, " ", percent);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "confirm-button";
    button.textContent = "Confirm";
    button.setAttribute("hx-put", `/observations/${result.id}/confirm`);
    button.setAttribute("hx-target", "closest li");
    button.setAttribute("hx-swap", "outerHTML");

    item.append(details, button);
    list.prepend(item);

    // HTMX must process elements added with JavaScript.
    if (window.htmx) {
      window.htmx.process(item);
    }

    message.textContent = "Observation added successfully!";
    form.reset();
  } catch (error) {
    message.textContent = "Something went wrong. Please try again.";
  }
});
