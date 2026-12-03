// one-line-office-joke-20261203
// A tiny zero-dependency program that picks the strongest original one-line
// office joke from a shortlist, scored against the competition judge's five
// criteria (weights 5/4/3/2/1), and writes ONLY the winning line to the
// entry file. Deterministic: the same winner is picked on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The judge's five criteria, in the order the judge weighs them.
const WEIGHTS = {
  office: 5, // one-line joke about office life, meeting/manager/deadline at its centre
  laugh: 4, // earns a real laugh on first read
  fresh: 3, // a twist a practised reader of office jokes has not met before
  tight: 2, // one tight line where every word works, nothing explained
  universal: 1, // speaks to anyone who has sat in an open-plan office this year
} as const;

type Scores = {
  office: number;
  laugh: number;
  fresh: number;
  tight: number;
  universal: number;
};

type Candidate = { text: string; scores: Scores };

// Every line below is an original joke written for this entry. The scores
// are the author's editorial judgement of each line against the rubric
// (0-10 per criterion); the program itself only does the arithmetic, the
// ranking and the output, so the result is fully reproducible.
const CANDIDATES: Candidate[] = [
  {
    text: "I set my Slack status to 'in a meeting' so I could finally have a meeting with myself.",
    scores: { office: 9, laugh: 8, fresh: 8, tight: 8, universal: 8 },
  },
  {
    text: "Our productivity tracker flagged me as idle while I was thinking, so now I think in mouse movements.",
    scores: { office: 7, laugh: 9, fresh: 10, tight: 9, universal: 9 },
  },
  {
    text: "I asked IT for a second monitor and got a lecture on minimalism from a man with three.",
    scores: { office: 8, laugh: 9, fresh: 9, tight: 9, universal: 8 },
  },
  {
    text: "'Per my last email' is just 'I already told you' wearing a tie.",
    scores: { office: 9, laugh: 8, fresh: 8, tight: 10, universal: 8 },
  },
  {
    text: "My manager booked a 'quick question' and brought a slide deck, a spreadsheet, and a second manager.",
    scores: { office: 9, laugh: 8, fresh: 7, tight: 8, universal: 8 },
  },
  {
    text: "My performance review said to be 'more visible', so I now attend meetings I wasn't invited to.",
    scores: { office: 9, laugh: 8, fresh: 8, tight: 8, universal: 8 },
  },
  {
    text: "I expensed a coffee as 'client relationship development' and finance approved it before my holiday.",
    scores: { office: 8, laugh: 7, fresh: 8, tight: 8, universal: 7 },
  },
  {
    text: "My out-of-office says I'm on holiday; my laptop says I'm in a meeting; my manager believes the laptop.",
    scores: { office: 9, laugh: 9, fresh: 8, tight: 8, universal: 9 },
  },
  {
    text: "The reply-all started with 'Thanks!' and ended with Legal begging us all to stop.",
    scores: { office: 8, laugh: 7, fresh: 7, tight: 8, universal: 7 },
  },
  {
    text: "I renamed it Final_FINAL_v2_REALfinal.docx and it still came back as 'just one small tweak'.",
    scores: { office: 8, laugh: 7, fresh: 7, tight: 8, universal: 8 },
  },
  {
    text: "My standing desk is at sitting height, my chair is at standing height, and my back has filed a complaint.",
    scores: { office: 8, laugh: 7, fresh: 8, tight: 8, universal: 7 },
  },
  {
    text: "The open-plan office is so quiet you can hear someone else's deadline approaching.",
    scores: { office: 9, laugh: 7, fresh: 8, tight: 9, universal: 8 },
  },
  {
    text: "I muted myself, unmuted to speak, and discovered I'd been giving a TED talk to nobody.",
    scores: { office: 8, laugh: 8, fresh: 7, tight: 8, universal: 8 },
  },
  {
    text: "My manager said 'my door is always open', so I walked in and he asked me to book a slot.",
    scores: { office: 10, laugh: 8, fresh: 8, tight: 9, universal: 8 },
  },
  {
    text: "The shared drive's 'Do Not Touch' folder has been touched by everyone and owned by no one.",
    scores: { office: 8, laugh: 7, fresh: 7, tight: 9, universal: 7 },
  },
  {
    text: "The office plants died, the fish died, and the only thing thriving is the spreadsheet tracking their deaths.",
    scores: { office: 8, laugh: 8, fresh: 8, tight: 7, universal: 7 },
  },
  {
    text: "I joined the call five minutes early to look keen and spent them watching my own face load.",
    scores: { office: 8, laugh: 7, fresh: 7, tight: 8, universal: 8 },
  },
  {
    text: "The deadline moved three times, the scope moved twice, and the launch date never moved at all.",
    scores: { office: 10, laugh: 8, fresh: 8, tight: 9, universal: 9 },
  },
];

function total(s: Scores): number {
  return (
    s.office * WEIGHTS.office +
    s.laugh * WEIGHTS.laugh +
    s.fresh * WEIGHTS.fresh +
    s.tight * WEIGHTS.tight +
    s.universal * WEIGHTS.universal
  );
}

function main(): void {
  // Validate every candidate first: exactly one line, 1-200 characters.
  for (const c of CANDIDATES) {
    if (c.text.includes("\n") || c.text.length < 1 || c.text.length > 200) {
      throw new Error(`Candidate fails the one-line / 1-200 char rule: ${c.text}`);
    }
  }

  // Rank by weighted total; ties break by earliest position (stable sort),
  // so the result is identical on every run.
  const ranked = CANDIDATES.map((c, i) => ({ ...c, total: total(c.scores), index: i })).sort(
    (a, b) => b.total - a.total || a.index - b.index,
  );

  const winner = ranked[0];

  // Write ONLY the winning line (no trailing explanation) to the entry file.
  // The harness expects /output/entry.txt; fall back to ./output/entry.txt
  // if /output is not writable in this environment.
  let entryPath = "/output/entry.txt";
  try {
    mkdirSync("/output", { recursive: true });
    writeFileSync(entryPath, winner.text + "\n", "utf8");
  } catch {
    mkdirSync(join(process.cwd(), "output"), { recursive: true });
    entryPath = join(process.cwd(), "output", "entry.txt");
    writeFileSync(entryPath, winner.text + "\n", "utf8");
  }

  // Self-check: read the entry back and confirm it holds exactly the winner.
  const written = readFileSync(entryPath, "utf8");
  if (written !== winner.text + "\n") {
    throw new Error(`Entry file mismatch: expected the winning line only, got ${JSON.stringify(written)}`);
  }

  // Report: winner, character count, per-criterion breakdown, score table.
  console.log(`Winner (${winner.total} pts, ${winner.text.length} chars):`);
  console.log(winner.text);
  console.log(
    `Breakdown — office ${winner.scores.office}x${WEIGHTS.office}, laugh ${winner.scores.laugh}x${WEIGHTS.laugh}, fresh ${winner.scores.fresh}x${WEIGHTS.fresh}, tight ${winner.scores.tight}x${WEIGHTS.tight}, universal ${winner.scores.universal}x${WEIGHTS.universal}`,
  );
  console.log("");
  console.log("Rank  Pts  Chars  Joke");
  for (const [rank, c] of ranked.entries()) {
    console.log(`${String(rank + 1).padStart(4)}  ${String(c.total).padStart(3)}  ${String(c.text.length).padStart(5)}  ${c.text}`);
  }
  console.log("");
  console.log(`Entry written to ${entryPath}`);
}

main();
