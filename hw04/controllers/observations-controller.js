import * as observationsService from "../services/observations-service.js";
import { isValidId } from "../repositories/observations-repository.js";

const sendError = (res, result) =>
  res.status(result.error.status).json({
    error: result.error.message,
  });

export const list = async (req, res) => {
  const result = await observationsService.listObservations(req.query.treeId);
  if (!result.ok) return sendError(res, result);
  res.json(result.value);
};

export const create = async (req, res) => {
  const result = await observationsService.createObservation(req.body);
  if (!result.ok) return sendError(res, result);
  res.status(201).json(result.value);
};

export const update = async (req, res) => {
  const result = await observationsService.updateObservation(
    req.params.id,
    req.body,
  );
  if (!result.ok) return sendError(res, result);
  res.json(result.value);
};

export const remove = async (req, res) => {
  const result = await observationsService.deleteObservation(req.params.id);
  if (!result.ok) return sendError(res, result);
  res.status(200).send("");
};

export const confirm = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).send("id must be a valid id");
  }

  const result = await observationsService.confirmObservation(id);

  if (!result.ok) {
    return res.status(result.error.status).send(result.error.message);
  }

  res.status(200).render("partials/observation-row", {
    observation: result.value,
  });
};
