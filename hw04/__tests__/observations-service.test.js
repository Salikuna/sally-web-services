import { jest, test, expect } from "@jest/globals";

jest.unstable_mockModule("../repositories/observations-repository.js", () => ({
  PHENOPHASES: [
    "bud break",
    "leaf development",
    "flowering",
    "leaf color change",
    "leaf fall",
  ],
  isValidId: jest.fn(() => true),
  getAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn((data) => ({
    _id: "fake-id",
    confirmed: false,
    ...data,
  })),
  updateById: jest.fn(),
  removeById: jest.fn(),
  findBudBreaksForTreeInYear: jest.fn(() => []),
}));

const { validateObservation } =
  await import("../services/observations-service.js");

const { findBudBreaksForTreeInYear } =
  await import("../repositories/observations-repository.js");

test("rejects leaf fall before bud break", async () => {
  findBudBreaksForTreeInYear.mockResolvedValueOnce([
    { date: new Date("2023-05-09") },
  ]);

  const result = await validateObservation({
    treeId: "ACRU-01",
    phenophase: "leaf fall",
    date: "2023-04-01",
  });

  expect(result.ok).toBe(false);
});

test("rejects an observation dated in the future", async () => {
  const result = await validateObservation({
    treeId: "ACRU-01",
    phenophase: "bud break",
    date: "2099-01-01",
  });

  expect(result.ok).toBe(false);
  expect(result.error.status).toBe(400);
});

test("accepts leaf fall after bud break", async () => {
  findBudBreaksForTreeInYear.mockResolvedValueOnce([
    { date: new Date("2023-05-09") },
  ]);

  const result = await validateObservation({
    treeId: "ACRU-01",
    phenophase: "leaf fall",
    date: "2023-10-18",
  });

  expect(result.ok).toBe(true);
});

test("accepts leaf fall when no bud break is recorded", async () => {
  findBudBreaksForTreeInYear.mockResolvedValueOnce([]);

  const result = await validateObservation({
    treeId: "ACRU-01",
    phenophase: "leaf fall",
    date: "2023-10-18",
  });

  expect(result.ok).toBe(true);
});
