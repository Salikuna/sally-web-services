export const toObservationDTO = (observation) => {
  if (!observation) return null;

  return {
    id: observation._id.toString(),
    treeId: observation.treeId,
    phenophase: observation.phenophase,
    date: new Date(observation.date).toISOString().slice(0, 10),
    percent: observation.percent ?? null,
    confirmed: observation.confirmed ?? false,
  };
};
