import type { Express, RequestHandler } from "express";
import { z } from "zod";
import { interviewQuestions, scenarios } from "../shared/career.js";
import { authDb } from "./db.js";
import { fail } from "./workspace.js";

const rating = z.number().int().min(0).max(4);
const answer = z.string().trim().min(1).max(800);
const star = z.object({
  Situation: answer,
  Task: answer,
  Action: answer,
  Result: answer,
});
const caseStudy = z.object({
  id: z.uuid(),
  title: z.string().trim().min(1).max(100),
  role: z.string().trim().min(1).max(100),
  challenge: answer,
  actions: answer,
  outcome: answer,
});
const scenarioId = z.enum(scenarios.map((scenario) => scenario.id));
const state = z.discriminatedUnion("section", [
  z.object({
    section: z.literal("simulation"),
    value: z.object({
      scenarioId,
      choices: z.array(z.number().int().min(0)).max(2),
    }),
  }),
  z.object({
    section: z.literal("skills"),
    value: z.object({
      scope: rating,
      schedule: rating,
      risk: rating,
      stakeholders: rating,
    }),
  }),
  z.object({
    section: z.literal("portfolio"),
    value: z
      .array(caseStudy)
      .max(12)
      .refine(
        (items) => new Set(items.map((item) => item.id)).size === items.length,
      ),
  }),
  z.object({
    section: z.literal("interview"),
    value: z.array(star).max(interviewQuestions.length),
  }),
]);

export function registerCareerRoutes(
  app: Express,
  requireAuth: RequestHandler,
) {
  app.get("/api/career", requireAuth, async (req, res) => {
    const rows = await authDb
      .prepare(
        "SELECT section,state,version FROM career_progress WHERE user_id=?",
      )
      .all(req.user.id);
    res.json({
      userId: req.user.id,
      sections: Object.fromEntries(
        rows.map((row) => [
          row.section,
          { value: JSON.parse(row.state), version: row.version },
        ]),
      ),
    });
  });

  app.put("/api/career", requireAuth, async (req, res) => {
    const { version, userId, data } = z
      .object({
        version: z.number().int().min(0),
        userId: z.uuid(),
        data: state,
      })
      .parse(req.body);
    if (userId !== req.user.id)
      fail(409, "The signed-in account changed. Sign in again before saving.");

    const { section, value } = data;
    if (data.section === "simulation") {
      const scenario = scenarios.find(
        (item) => item.id === data.value.scenarioId,
      )!;
      if (
        data.value.choices.some(
          (choice, index) =>
            choice >= (scenario.decisions[index]?.choices.length ?? 0),
        )
      )
        fail(400, "Choose an available simulation response.");
    }
    const serialized = JSON.stringify(value);
    const result =
      version === 0
        ? await authDb
            .prepare(
              "INSERT INTO career_progress(user_id,section,state) VALUES(?,?,?) ON CONFLICT(user_id,section) DO NOTHING",
            )
            .run(userId, section, serialized)
        : await authDb
            .prepare(
              "UPDATE career_progress SET state=?,version=version+1 WHERE user_id=? AND section=? AND version=?",
            )
            .run(serialized, userId, section, version);
    if (result.changes !== 1)
      fail(
        409,
        "This activity changed on another device. Reload Career Studio to see the latest version.",
      );
    res.json({ value, version: version + 1 });
  });
}
