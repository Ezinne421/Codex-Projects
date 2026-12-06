export const skills = {
  scope: "Scope and change control",
  schedule: "Schedule planning",
  risk: "Risk management",
  stakeholders: "Stakeholder communication",
} as const;

export const scenarios = [
  {
    id: "clinic",
    title: "Open a community clinic",
    brief:
      "A rural clinic must open in six weeks. You are coordinating equipment delivery, staff training and a donor demonstration.",
    decisions: [
      {
        skill: "schedule",
        prompt:
          "The equipment delivery slips by a week. Staff training depends on it. What do you do first?",
        choices: [
          [
            "Move every milestone by one week.",
            "Some work may be independent. Identify the affected dependencies before changing the baseline.",
          ],
          [
            "Trace the affected dependencies and check which training can start safely with demo equipment.",
            "This identifies the impact on the opening date and gives the team a recovery option.",
          ],
          [
            "Keep the dates and ask the trainer to catch up.",
            "This leaves the dependency unresolved and hides the schedule risk.",
          ],
        ],
        best: 1,
      },
      {
        skill: "scope",
        prompt:
          "The donor requests an extra consultation room before opening. How do you respond?",
        choices: [
          [
            "Document the request, assess its impact and bring options to the sponsor.",
            "This gives the sponsor a transparent decision on cost, schedule and scope.",
          ],
          [
            "Approve it to keep the donor happy.",
            "A verbal approval can commit the team to work without funding or time.",
          ],
          [
            "Decline the request immediately.",
            "Assessing the request could uncover a feasible later phase.",
          ],
        ],
        best: 0,
      },
    ],
  },
  {
    id: "distribution",
    title: "Deliver a farming supplies rollout",
    brief:
      "Three cooperatives expect seed deliveries before planting season. A supplier delay and uncertain road access threaten the rollout.",
    decisions: [
      {
        skill: "risk",
        prompt:
          "Heavy rain may cut access to two villages. What belongs in your risk response?",
        choices: [
          [
            "Wait until a road closes to contact the logistics team.",
            "Waiting shortens the time available to secure transport or a staging location.",
          ],
          [
            "Add a general schedule buffer and move on.",
            "A buffer helps but leaves the trigger, response and owner unclear.",
          ],
          [
            "Assign an owner, set a rainfall trigger and stage supplies at an alternate pickup point.",
            "An owner, a trigger and a feasible fallback make the response actionable.",
          ],
        ],
        best: 2,
      },
      {
        skill: "stakeholders",
        prompt:
          "Only one vehicle is available. How do you communicate the revised delivery plan?",
        choices: [
          [
            "Inform every cooperative that deliveries will be late.",
            "A general alert gives communities little basis for planning or raising urgent needs.",
          ],
          [
            "Explain the prioritisation criteria, share confirmed windows and name the next update time.",
            "This makes the trade-off clear and gives recipients a dependable point of contact.",
          ],
          [
            "Wait until every date is guaranteed.",
            "Early, clearly labelled information lets recipients plan while details are still changing.",
          ],
        ],
        best: 1,
      },
    ],
  },
] as const;

export const interviewQuestions = [
  {
    prompt: "Tell me about a time a project milestone was at risk.",
    hint: "Name the dependency, your responsibility and the trade-off you made.",
    example:
      "A vendor shipment threatened our launch. I mapped the affected tasks, split training into classroom and hands-on sessions, and protected the launch date without cutting training hours.",
  },
  {
    prompt: "Describe a time you handled competing stakeholder priorities.",
    hint: "Show how you made the decision transparent and followed up with the people affected.",
    example:
      "Two teams needed the same field vehicle. I agreed on urgency criteria with both leads, shared the revised schedule, and checked in the next day so both teams could complete their highest-priority visits.",
  },
  {
    prompt: "How did you know a project delivered value?",
    hint: "Connect a result to a baseline or target, and explain how you measured it.",
    example:
      "Our target was to cut invoice processing from five days to three. I compared turnaround times for a month before and after launch. The median fell to two days, and we used exceptions to prioritise follow-up fixes.",
  },
] as const;

export const starFields = ["Situation", "Task", "Action", "Result"] as const;
export type StarField = (typeof starFields)[number];
export const portfolioFields = {
  title: "Project title",
  role: "Your role",
  challenge: "Challenge",
  actions: "What you did",
  outcome: "Outcome",
} as const;
