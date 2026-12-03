import * as repo from "../repositories/observations-repository.js";
import { toObservationDTO } from "../dtos/observation-dto.js";
import { Ok, Err } from "../result.js";

export const validateObservation = async (data) => {
  if (!data.treeId || typeof data.treeId !== "string") {
    return Err(400, "treeId is required");
  }

  if (!repo.PHENOPHASES.includes(data.phenophase)) {
    return Err(400, "Invalid phenophase");
  }

  const date = new Date(data.date);
  if (!data.date || Number.isNaN(date.getTime())) {
    return Err(400, "A valid date is required");
  }

  if (date > new Date()) {
    return Err(400, "Observation date cannot be in the future");
  }

  if (data.phenophase === "leaf fall") {
    const budBreaks = await repo.findBudBreaksForTreeInYear(
      data.treeId,
      date.getUTCFullYear(),
    );

    if (budBreaks.some((bud) => date < new Date(bud.date))) {
      return Err(400, "Leaf fall cannot occur before bud break");
    }
  }

  if (
    data.percent !== undefined &&
    data.percent !== null &&
    (!Number.isFinite(Number(data.percent)) ||
      Number(data.percent) < 0 ||
      Number(data.percent) > 100)
  ) {
    return Err(400, "Percent must be between 0 and 100");
  }

  return Ok({
    treeId: data.treeId,
    phenophase: data.phenophase,
    date,
    percent: data.percent == null ? null : Number(data.percent),
  });
};

export const listObservations = async (treeId) => {
  const observations = await repo.getAll();
  const filtered = treeId
    ? observations.filter((observation) => observation.treeId === treeId)
    : observations;

  return Ok(filtered.map(toObservationDTO));
};

export const createObservation = async (data) => {
  const validation = await validateObservation(data);
  if (!validation.ok) return validation;

  const created = await repo.create(validation.value);
  return Ok(toObservationDTO(created));
};

export const updateObservation = async (id, data) => {
  if (!repo.isValidId(id)) return Err(400, "Invalid observation id");

  const existing = await repo.findById(id);
  if (!existing) return Err(404, "Observation not found");

  const validation = await validateObservation({
    ...existing,
    ...data,
  });
  if (!validation.ok) return validation;

  const updated = await repo.updateById(id, validation.value);
  if (!updated) return Err(404, "Observation not found");

  return Ok(toObservationDTO(updated));
};

export const deleteObservation = async (id) => {
  if (!repo.isValidId(id)) return Err(400, "Invalid observation id");

  const existing = await repo.findById(id);
  if (!existing) return Err(404, "Observation not found");

  await repo.removeById(id);
  return Ok(null);
};

export const confirmObservation = async (id) => {
  if (!repo.isValidId(id)) return Err(400, "Invalid observation id");

  const updated = await repo.updateById(id, { confirmed: true });
  if (!updated) return Err(404, "Observation not found");

  return Ok(toObservationDTO(updated));
};
