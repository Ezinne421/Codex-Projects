import {
  ArrowRight,
  CalendarRange,
  UsersRound,
  ClipboardCheck,
} from "lucide-react";
import "./home.css";

const features = [
  {
    icon: CalendarRange,
    title: "Plan and track delivery",
    description:
      "Build a schedule with dependencies, set a baseline and compare it with actual progress.",
  },
  {
    icon: UsersRound,
    title: "Coordinate your team",
    description:
      "Assign work, manage project access and keep decisions with the conversations that led to them.",
  },
  {
    icon: ClipboardCheck,
    title: "Keep a record of changes",
    description:
      "Track costs against estimates, review documents and see what changed since the last approval.",
  },
];

export default function PublicHome({
  onStart,
  onLearn,
  onTemplates,
}: {
  onStart: () => void;
  onLearn: () => void;
  onTemplates: () => void;
}) {
  return (
    <main className="home">
      <section className="home-hero">
        <div className="home-hero-copy">
          <h1>
            Turn plans into <em>progress.</em>
          </h1>
          <p>
            Plan projects, track budgets and keep your team up to date in one
            workspace.
          </p>
          <div className="home-actions">
            <button className="button citrus" onClick={onStart}>
              Start your first project{" "}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button className="home-link" onClick={onLearn}>
              Explore the knowledge centre{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
        <figure className="home-photo">
          <img
            src="/assets/project-fieldwork.jpg"
            alt="A construction team coordinating work on a building site"
            width="780"
            height="1000"
            fetchPriority="high"
          />
        </figure>
      </section>

      <section className="home-capabilities">
        <h2>Manage the work from start to finish</h2>
        <div className="home-feature-list">
          {features.map(({ icon: Icon, title, description }) => (
            <article key={title}>
              <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-resources" aria-label="Resources available">
        <article>
          <h2>Knowledge Centre</h2>
          <p>
            Look up unfamiliar terms, work through scenarios and apply what you
            learn to your projects.
          </p>
          <dl>
            <div>
              <dt>Glossary definitions</dt>
              <dd>738</dd>
            </div>
            <div>
              <dt>Practical lessons</dt>
              <dd>24</dd>
            </div>
          </dl>
          <button className="home-link" onClick={onLearn}>
            Open the knowledge centre{" "}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </article>
        <article>
          <h2>Project templates</h2>
          <p>
            Start with an editable charter, work plan, budget, risk register or
            report.
          </p>
          <dl>
            <div>
              <dt>Editable templates</dt>
              <dd>16</dd>
            </div>
          </dl>
          <button className="home-link" onClick={onTemplates}>
            Browse the templates <ArrowRight size={16} aria-hidden="true" />
          </button>
        </article>
      </section>

      <section className="home-closing">
        <h2>Ready to plan your next project?</h2>
        <button className="button primary" onClick={onStart}>
          Create your workspace <ArrowRight size={17} aria-hidden="true" />
        </button>
      </section>
    </main>
  );
}
