import { useEffect, useState, type FormEvent } from "react";
import {
  Briefcase,
  ChartNoAxesColumnIncreasing,
  Download,
  FlaskConical,
  MessagesSquare,
} from "lucide-react";
import {
  interviewQuestions,
  portfolioFields,
  scenarios,
  skills,
  starFields,
  type StarField,
} from "../shared/career";
import type { LearningProgress } from "../shared/knowledge/practice";
import { api } from "./api";
import "./career.css";

type ScenarioId = (typeof scenarios)[number]["id"];
type Simulation = { scenarioId: ScenarioId; choices: number[] };
type Ratings = Record<keyof typeof skills, number>;
type CaseStudy = { id: string } & Record<keyof typeof portfolioFields, string>;
type StarAnswer = Record<StarField, string>;
type Values = {
  simulation: Simulation;
  skills: Ratings;
  portfolio: CaseStudy[];
  interview: StarAnswer[];
};
type Section = keyof Values;
type Saved = { [K in Section]?: { value: Values[K]; version: number } };

const sections = [
  {
    id: "simulation",
    label: "Simulation Lab",
    icon: FlaskConical,
    description:
      "Make decisions in realistic project scenarios and see the trade-offs.",
  },
  {
    id: "skills",
    label: "Skills Dashboard",
    icon: ChartNoAxesColumnIncreasing,
    description: "Track your confidence alongside your practice activity.",
  },
  {
    id: "portfolio",
    label: "Portfolio Builder",
    icon: Briefcase,
    description: "Turn project experience into case studies you can share.",
  },
  {
    id: "interview",
    label: "Interview Demo",
    icon: MessagesSquare,
    description:
      "Rehearse project management questions with a guided STAR walkthrough.",
  },
] as const;

const emptyRatings = { scope: 0, schedule: 0, risk: 0, stakeholders: 0 };
const ratingLabels = [
  "Unrated",
  "Learning",
  "Practising",
  "Independent",
  "Can coach others",
];
const emptyCase = {
  id: "",
  title: "",
  role: "",
  challenge: "",
  actions: "",
  outcome: "",
};
const emptyAnswer = { Situation: "", Task: "", Action: "", Result: "" };
const skillKeys = Object.keys(skills) as (keyof Ratings)[];
const caseKeys = Object.keys(
  portfolioFields,
) as (keyof typeof portfolioFields)[];

export default function CareerStudio({ userId }: { userId: string }) {
  const [section, setSection] = useState<Section>("simulation");
  const [saved, setSaved] = useState<Saved | null>(null);
  const [learning, setLearning] = useState<LearningProgress | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api("/career").then(
      ({ sections, userId: owner }) => {
        if (!active) return;
        if (owner === userId) setSaved(sections);
        else
          setError("The signed-in account changed. Sign in again to continue.");
      },
      (failure: Error) => {
        if (active) setError(failure.message);
      },
    );
    api("/learning").then(
      ({ progress, userId: owner }) => {
        if (active && owner === userId) setLearning(progress);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [userId, attempt]);

  async function save<K extends Section>(key: K, value: Values[K]) {
    if (!saved || saving) return false;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const entry = await api("/career", "PUT", {
        userId,
        version: saved[key]?.version ?? 0,
        data: { section: key, value },
      });
      setSaved((previous) => ({ ...previous, [key]: entry }));
      setMessage("Saved to your account.");
      return true;
    } catch (failure) {
      setError((failure as Error).message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  const current = sections.find(({ id }) => id === section)!;
  return (
    <section className="career">
      <header className="career-intro">
        <div>
          <h1>Career Studio</h1>
          <p>
            Practise project decisions, build evidence of your skills and
            prepare for your next interview.
          </p>
        </div>
      </header>
      <nav className="career-nav" aria-label="Career Studio">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-current={section === id ? "page" : undefined}
            onClick={() => {
              setSection(id);
              setMessage("");
            }}
          >
            <Icon size={19} aria-hidden="true" /> {label}
          </button>
        ))}
      </nav>
      <div className="career-heading">
        <h2>{current.label}</h2>
        <p>{current.description}</p>
      </div>
      {error && (
        <p className="career-alert" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="career-feedback" role="status">
          {message}
        </p>
      )}
      {!saved ? (
        error ? (
          <button
            className="button secondary"
            onClick={() => {
              setError("");
              setAttempt(attempt + 1);
            }}
          >
            Try again
          </button>
        ) : (
          <p role="status">Loading your practice…</p>
        )
      ) : (
        <fieldset className="career-work" disabled={saving} aria-busy={saving}>
          <div hidden={section !== "simulation"}>
            <SimulationLab
              saved={saved.simulation?.value}
              onSave={(value) => save("simulation", value)}
            />
          </div>
          <div hidden={section !== "skills"}>
            <SkillsDashboard
              ratings={saved.skills?.value ?? emptyRatings}
              simulation={saved.simulation?.value}
              learning={learning}
              caseCount={saved.portfolio?.value.length ?? 0}
              interviewCount={saved.interview?.value.length ?? 0}
              onSave={(value) => save("skills", value)}
            />
          </div>
          <div hidden={section !== "portfolio"}>
            <PortfolioBuilder
              cases={saved.portfolio?.value ?? []}
              onSave={(value) => save("portfolio", value)}
            />
          </div>
          <div hidden={section !== "interview"}>
            <InterviewDemo
              answers={saved.interview?.value ?? []}
              onSave={(value) => save("interview", value)}
            />
          </div>
        </fieldset>
      )}
    </section>
  );
}

function SimulationLab({
  saved,
  onSave,
}: {
  saved?: Simulation;
  onSave: (value: Simulation) => Promise<boolean>;
}) {
  const [id, setId] = useState<ScenarioId>(
    saved?.scenarioId ?? scenarios[0].id,
  );
  const [choice, setChoice] = useState<number>();
  const scenario = scenarios.find((item) => item.id === id)!;
  const choices = saved?.scenarioId === id ? saved.choices : [];
  const decision = scenario.decisions[choices.length];
  const score = choices.filter(
    (answer, index) => answer === scenario.decisions[index].best,
  ).length;

  return (
    <div className="career-columns">
      <aside className="career-card">
        <label>
          Scenario
          <select
            value={id}
            onChange={(event) => {
              setId(event.target.value as ScenarioId);
              setChoice(undefined);
            }}
          >
            {scenarios.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
        <p>{scenario.brief}</p>
        <p className="career-note">
          Your account keeps the most recent scenario attempt.
        </p>
      </aside>
      <article className="career-card">
        {decision ? (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              if (
                choice !== undefined &&
                (await onSave({
                  scenarioId: id,
                  choices: [...choices, choice],
                }))
              )
                setChoice(undefined);
            }}
          >
            <fieldset className="career-work">
              <legend>
                Decision {choices.length + 1} of {scenario.decisions.length}
              </legend>
              <h3>{decision.prompt}</h3>
              <div className="career-stack">
                {decision.choices.map(([label], index) => (
                  <label className="career-choice" key={label}>
                    <input
                      type="radio"
                      name="simulation-choice"
                      checked={choice === index}
                      onChange={() => setChoice(index)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <button className="button primary" disabled={choice === undefined}>
              Submit decision
            </button>
          </form>
        ) : (
          <>
            <h3>Scenario complete</h3>
            <p>
              {score} of {scenario.decisions.length} decisions matched the
              recommended response.
            </p>
            <button
              className="button secondary"
              onClick={() => onSave({ scenarioId: id, choices: [] })}
            >
              Restart scenario
            </button>
          </>
        )}
        {choices.length > 0 && (
          <div className="career-review" aria-live="polite">
            <h3>Decision feedback</h3>
            {choices.map((selected, index) => {
              const item = scenario.decisions[index];
              return (
                <div className="career-feedback" key={item.prompt}>
                  <strong>{skills[item.skill]}</strong>
                  <p>{item.choices[selected][1]}</p>
                  {selected !== item.best && (
                    <p>
                      <strong>Recommended:</strong> {item.choices[item.best][0]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </article>
    </div>
  );
}

function SkillsDashboard({
  ratings,
  simulation,
  learning,
  caseCount,
  interviewCount,
  onSave,
}: {
  ratings: Ratings;
  simulation?: Simulation;
  learning: LearningProgress | null;
  caseCount: number;
  interviewCount: number;
  onSave: (value: Ratings) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState(ratings);
  const scenario = scenarios.find(({ id }) => id === simulation?.scenarioId);
  const metrics = [
    [
      "Latest simulation decisions",
      scenario && simulation
        ? `${simulation.choices.length} / ${scenario.decisions.length}`
        : "0",
    ],
    [
      "Knowledge lessons passed",
      learning
        ? Object.values(learning).filter((lesson) => lesson.passed).length
        : "Unavailable",
    ],
    ["Portfolio case studies", caseCount],
    [
      "Interview answers saved",
      `${interviewCount} / ${interviewQuestions.length}`,
    ],
  ] as const;
  return (
    <div className="career-stack">
      <dl className="career-metrics">
        {metrics.map(([label, count]) => (
          <div className="career-card" key={label}>
            <dt>{label}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <form
        className="career-card"
        onSubmit={(event) => {
          event.preventDefault();
          void onSave(draft);
        }}
      >
        <h3>Skill self-assessment</h3>
        <div className="career-skill-grid">
          {skillKeys.map((key) => {
            const index =
              scenario?.decisions.findIndex(({ skill }) => skill === key) ?? -1;
            const selected =
              index >= 0 ? simulation?.choices[index] : undefined;
            const evidence =
              selected === undefined
                ? "No decision in your latest attempt"
                : selected === scenario?.decisions[index].best
                  ? "Matched the recommended response"
                  : "Decision reviewed";
            return (
              <label key={key}>
                {skills[key]}
                <select
                  value={draft[key]}
                  onChange={(event) =>
                    setDraft({ ...draft, [key]: Number(event.target.value) })
                  }
                >
                  {ratingLabels.map((label, value) => (
                    <option key={label} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <small className="career-note">{evidence}</small>
              </label>
            );
          })}
        </div>
        <button className="button primary">Save self-assessment</button>
      </form>
    </div>
  );
}

function PortfolioBuilder({
  cases,
  onSave,
}: {
  cases: CaseStudy[];
  onSave: (value: CaseStudy[]) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState<CaseStudy | null>(null);
  const [removeId, setRemoveId] = useState<string>();
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft || caseKeys.some((key) => !draft[key].trim())) return;
    const next = draft.id
      ? cases.map((item) => (item.id === draft.id ? draft : item))
      : [...cases, { ...draft, id: crypto.randomUUID() }];
    if (await onSave(next)) setDraft(null);
  }
  function download() {
    const content = cases
      .map((item) =>
        [
          item.title,
          ...caseKeys
            .slice(1)
            .map((key) => `${portfolioFields[key]}\n${item[key]}`),
        ].join("\n\n"),
      )
      .join("\n\n---\n\n");
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/plain;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "next-mile-portfolio.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <div className="career-stack">
      <div className="button-group">
        <button
          className="button primary"
          disabled={cases.length >= 12 || !!draft}
          onClick={() => {
            setRemoveId(undefined);
            setDraft(emptyCase);
          }}
        >
          New case study
        </button>
        <button
          className="button secondary"
          disabled={!cases.length}
          onClick={download}
        >
          <Download size={16} /> Download portfolio
        </button>
      </div>
      {cases.length >= 12 && (
        <p>You have 12 saved case studies. Edit or remove one to make room.</p>
      )}
      {draft && (
        <form className="career-card" onSubmit={submit}>
          <h3>{draft.id ? "Edit case study" : "New case study"}</h3>
          <div className="career-stack">
            {caseKeys.map((key) => (
              <label key={key}>
                {portfolioFields[key]}
                {key === "title" || key === "role" ? (
                  <input
                    required
                    maxLength={100}
                    value={draft[key]}
                    onChange={(event) =>
                      setDraft({ ...draft, [key]: event.target.value })
                    }
                  />
                ) : (
                  <textarea
                    required
                    rows={3}
                    maxLength={800}
                    value={draft[key]}
                    onChange={(event) =>
                      setDraft({ ...draft, [key]: event.target.value })
                    }
                  />
                )}
              </label>
            ))}
          </div>
          <div className="button-group">
            <button
              className="button primary"
              disabled={caseKeys.some((key) => !draft[key].trim())}
            >
              Save case study
            </button>
            <button
              className="button secondary"
              type="button"
              onClick={() => setDraft(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {!draft && !cases.length && (
        <p className="career-card">
          Start with a project or simulation you can describe through your role,
          actions and results.
        </p>
      )}
      {cases.map((item) => (
        <article className="career-card" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.role}</p>
          <dl className="career-details">
            {caseKeys.slice(2).map((key) => (
              <div key={key}>
                <dt>{portfolioFields[key]}</dt>
                <dd>{item[key]}</dd>
              </div>
            ))}
          </dl>
          {removeId === item.id ? (
            <div className="button-group">
              <button
                className="button secondary"
                onClick={async () => {
                  if (await onSave(cases.filter(({ id }) => id !== item.id)))
                    setRemoveId(undefined);
                }}
              >
                Confirm removal
              </button>
              <button
                className="button quiet"
                onClick={() => setRemoveId(undefined)}
              >
                Keep case study
              </button>
            </div>
          ) : (
            <div className="button-group">
              <button
                className="button secondary"
                disabled={!!draft}
                onClick={() => {
                  setRemoveId(undefined);
                  setDraft(item);
                }}
              >
                Edit
              </button>
              <button
                className="button quiet"
                disabled={!!draft}
                onClick={() => setRemoveId(item.id)}
              >
                Remove
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}

function InterviewDemo({
  answers,
  onSave,
}: {
  answers: StarAnswer[];
  onSave: (value: StarAnswer[]) => Promise<boolean>;
}) {
  const [index, setIndex] = useState(answers.length);
  const [draft, setDraft] = useState<StarAnswer>(emptyAnswer);
  const question = interviewQuestions[index];
  function goTo(next: number) {
    setIndex(next);
    setDraft(answers[next] ?? emptyAnswer);
  }
  return (
    <div className="career-columns">
      <aside className="career-card">
        <h3>Use the STAR method</h3>
        <p>
          Describe the situation, explain your task, show the action you took
          and finish with the result.
        </p>
        <progress
          aria-label="Interview answers saved"
          value={answers.length}
          max={interviewQuestions.length}
        />
        <p className="career-note">
          {answers.length} of {interviewQuestions.length} answers saved
        </p>
        {answers.map((_, number) => (
          <button
            key={number}
            className="button secondary"
            aria-current={index === number ? "step" : undefined}
            onClick={() => goTo(number)}
          >
            Review answer {number + 1}
          </button>
        ))}
        {index < answers.length && (
          <button className="button quiet" onClick={() => goTo(answers.length)}>
            {answers.length < interviewQuestions.length
              ? "Continue interview"
              : "View completion"}
          </button>
        )}
      </aside>
      <article className="career-card">
        {question ? (
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              if (starFields.some((key) => !draft[key].trim())) return;
              const next = [...answers];
              next[index] = draft;
              if (await onSave(next)) {
                setIndex(index + 1);
                setDraft(next[index + 1] ?? emptyAnswer);
              }
            }}
          >
            <p className="career-note">
              Question {index + 1} of {interviewQuestions.length}
            </p>
            <h3>{question.prompt}</h3>
            <p>{question.hint}</p>
            <div className="career-skill-grid">
              {starFields.map((key) => (
                <label key={key}>
                  {key}
                  <textarea
                    rows={3}
                    required
                    maxLength={800}
                    value={draft[key]}
                    onChange={(event) =>
                      setDraft({ ...draft, [key]: event.target.value })
                    }
                  />
                </label>
              ))}
            </div>
            <button
              className="button primary"
              disabled={starFields.some((key) => !draft[key].trim())}
            >
              Save answer and continue
            </button>
            <details key={index} className="career-feedback">
              <summary>See a sample response</summary>
              <p>{question.example}</p>
            </details>
          </form>
        ) : (
          <>
            <h3>Interview practice complete</h3>
            <p>
              Review your saved answers. Check that each response names your
              contribution and gives a specific outcome.
            </p>
          </>
        )}
      </article>
    </div>
  );
}
