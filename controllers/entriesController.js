import * as entriesService from "../services/entriesService.js";
import { isValidId } from "../repositories/entriesRepository.js";

const fromHtmx = (req) => req.get("HX-Request") === "true";

// Return HTML-friendly errors for HTMX and JSON for API clients.
const sendError = (req, res, { status, message }) => {
  if (fromHtmx(req)) {
    return res.status(status).send(message);
  }

  return res.status(status).json({ error: message });
};

const sendResult = (res, result, successStatus = 200) => {
  if (!result.ok) {
    return res.status(result.error.status).json({
      error: result.error.message,
    });
  }
  return res.status(successStatus).json(result.value);
};

export const index = async (req, res) => {
  const entries = await entriesService.listEntries();

  res.set("Cache-Control", "public, max-age=60");
  res.set("X-Total-Count", entries.length);

  res.status(200).render("layout", {
    title: "My Notes",
    page: "entries",
    entries,
  });
};

export const show = async (req, res) => {
  const { id } = req.params;

  const result = isValidId(id)
    ? await entriesService.getEntry(id)
    : { ok: false };

  if (!result.ok) {
    if (fromHtmx(req)) {
      return sendError(req, res, {
        status: 404,
        message: "Entry not found",
      });
    }

    return res.status(404).render("layout", {
      title: "Error",
      page: "error",
      message: "Entry not found.",
    });
  }

  if (fromHtmx(req)) {
    return res.status(200).render("partials/entry", {
      entry: result.value,
    });
  }

  return res.status(200).render("layout", {
    title: result.value.title,
    page: "entry",
    entry: result.value,
  });
};

export const edit = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return sendError(req, res, {
      status: 400,
      message: "id must be a valid id",
    });
  }

  const result = await entriesService.getEntry(id);

  if (!result.ok) {
    return sendError(req, res, result.error);
  }

  return res.status(200).render("partials/entry-edit", {
    entry: result.value,
  });
};

export const create = async (req, res) => {
  const result = await entriesService.createEntry(req.body);

  if (!result.ok) {
    return sendError(req, res, result.error);
  }

  if (fromHtmx(req)) {
    return res.status(201).render("partials/entry-created", {
      entry: result.value,
    });
  }

  return res.status(201).json(result.value);
};

export const createClassic = async (req, res) => {
  const result = await entriesService.createEntry(req.body);

  if (!result.ok) {
    return res.status(result.error.status).send(result.error.message);
  }

  return res.redirect("/entries");
};

export const update = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return sendError(req, res, {
      status: 400,
      message: "id must be a valid id",
    });
  }

  const result = await entriesService.updateEntry(id, req.body);

  if (!result.ok) {
    return sendError(req, res, result.error);
  }

  if (fromHtmx(req)) {
    return res.status(200).render("partials/entry-saved", {
      entry: result.value,
    });
  }

  return res.status(200).json(result.value);
};

export const pin = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ error: "id must be a valid id" });
  }

  const result = await entriesService.pinEntry(id, req.body?.pinned);
  return sendResult(res, result);
};

export const destroy = async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return sendError(req, res, {
      status: 400,
      message: "id must be a valid id",
    });
  }
  const result = await entriesService.deleteEntry(id);
  if (!result.ok) return sendError(req, res, result.error);

  if (fromHtmx(req)) {
    res.status(200).render("partials/entry-deleted");
    return;
  }
  res.status(200).send("");
};

export const toggleFavorite = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return sendError(req, res, {
      status: 400,
      message: "id must be a valid id",
    });
  }

  const result = await entriesService.toggleFavorite(id);

  if (!result.ok) {
    return sendError(req, res, result.error);
  }

  if (fromHtmx(req)) {
    return res.status(200).render("partials/entry", {
      entry: result.value,
    });
  }

  return res.status(200).json(result.value);
};
