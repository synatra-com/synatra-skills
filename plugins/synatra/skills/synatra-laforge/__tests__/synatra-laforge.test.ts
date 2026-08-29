import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const skill = fs.readFileSync(SKILL_PATH, "utf8");

/**
 * Forward tests for the LaForge dispatch contract. Each case locks prose that a
 * later edit could quietly soften into a guess, a silent fallback, an
 * unobserved requeue, or an autonomous merge. The skill has no helper script,
 * so the SKILL.md body is the whole behavioural surface an assistant reads.
 *
 * These assertions track the real backend contract: dispatch transmits only
 * `{taskId, stageId?}`, `laforge.workers.list` carries no model/runner
 * catalogue, answering has three distinct outcomes, retry is unbounded and has
 * no status precondition, and listing scans a bounded recency window.
 */
describe("synatra-laforge destination contract", () => {
  it("resolves the workspace through discovery and stops on ambiguity", () => {
    expect(skill).toMatch(/never inferred from a cached routing alias/i);
    expect(skill).toMatch(/ambiguity, not a ranking problem/i);
    expect(skill).toMatch(/present the smallest distinguishing set and ask the user to choose/i);
    // A guess must never be reachable by loosening the search.
    expect(skill).toMatch(/never widen or relax a search until a guess fits/i);
  });

  it("requires a canonical project and treats duplicates as a question", () => {
    expect(skill).toMatch(/Duplicate or near-duplicate project names require the user to pick/i);
    expect(skill).toContain("synatra-projects");
  });

  it("constrains an explicit dispatch stage to the task's own pipeline", () => {
    // stageId is optional, so the skill must not claim the task's own stage gates dispatch.
    expect(skill).not.toMatch(/must already sit in a stage that dispatches to an agent/i);
    expect(skill).toMatch(/Left unset, the server resolves it from the task/i);
    // An explicit stage is scoped to the task's pipeline, not free choice.
    expect(skill).toMatch(/must be a dispatch stage in the task's own pipeline/i);
    expect(skill).toMatch(/a stage from an unrelated pipeline is refused/i);
    expect(skill).toMatch(/may differ from the stage the task currently sits in/i);
    expect(skill).toMatch(/name it in the receipt and confirm it/i);
  });
});

describe("synatra-laforge server-owned execution configuration", () => {
  it("states that dispatch transmits only the task and optional stage", () => {
    expect(skill).toMatch(
      /Dispatch transmits a task and, optionally, the stage to dispatch through\. Nothing else reaches the server/i,
    );
    expect(skill).toMatch(/The dispatch input is a closed shape/i);
    expect(skill).toMatch(
      /Do not attempt to smuggle a repository, branch, plan path, model, or runner into it/i,
    );
  });

  it("never invents repository, branch, model, or runner values", () => {
    expect(skill).toMatch(
      /resolved server-side from the task's stored brief, the job template behind the dispatch stage, and the worker's own configuration/i,
    );
    expect(skill).toMatch(/never invent, assume, or report a value for it/i);
    // A user asking for a model must get a straight "not on this surface".
    expect(skill).toMatch(/this surface does not accept those/i);
  });

  it("routes agent-facing detail into the task brief rather than a dispatch parameter", () => {
    expect(skill).toMatch(/goes into the task brief through `synatra-tasks` before dispatch/i);
    expect(skill).toMatch(/repository-relative Markdown link/i);
    expect(skill).toMatch(/absolute path or a parent-directory traversal is wrong in task content/i);
  });

  it("keeps workers.list to health and grant health, not a model catalogue", () => {
    expect(skill).toContain("laforge.workers.list");
    expect(skill).toMatch(/capability strings, heartbeat and health, and the derived grant health/i);
    expect(skill).toMatch(/does not advertise models or runners/i);
    expect(skill).toMatch(/do not read a model catalogue out of it/i);
    // The old, wrong instruction must not come back.
    expect(skill).not.toMatch(/before proposing a model, runner, or worker target/i);
  });

  it("treats an offline or stale worker as offline with no silent fallback", () => {
    expect(skill).toMatch(/Treat a stale heartbeat as offline/i);
    expect(skill).toMatch(/nothing healthy is available, say so/i);
    expect(skill).toMatch(/never silently becomes a different one/i);
  });
});

describe("synatra-laforge dispatch receipt and aftermath", () => {
  it("mandates exactly the receipt fields the surface can actually honour", () => {
    for (const field of [
      "workspace and project",
      "task identifier and title",
      "dispatch stage",
      "execution configuration is server-owned",
    ]) {
      expect(skill).toContain(field);
    }
    expect(skill).toMatch(/stop for confirmation, unless the user's instruction already authorised/i);
    expect(skill).toMatch(/the receipt is not ready\. Ask first/i);
  });

  it("forbids stating uncontrolled execution values in the receipt", () => {
    expect(skill).toMatch(
      /Do not put a repository, branch, model, or runner in the receipt/i,
    );
    expect(skill).toMatch(/a guess dressed as a confirmation/i);
  });

  it("reads dispatched/parked/reason before claiming a run was queued", () => {
    expect(skill).toMatch(/A successful HTTP response is not a queued run/i);
    expect(skill).toMatch(/`dispatched: false` is a no-op/i);
    expect(skill).toMatch(/never describe the run as queued/i);
    expect(skill).toMatch(/`parked: true`/);
  });

  it("reports stable IDs rather than fabricated links", () => {
    expect(skill).toMatch(/`runId` and `stageId`/);
    expect(skill).toMatch(/Do not construct or promise a run link or a blocked-inbox link/i);
    // The earlier draft mandated links the response does not carry.
    expect(skill).not.toMatch(/links to the run and blocked-question inbox/i);
  });
});

describe("synatra-laforge status and watch", () => {
  it("surfaces the bounded listing window instead of concluding absence", () => {
    expect(skill).toMatch(/bounded recency window and returns `truncated` and `scanned`/i);
    expect(skill).toMatch(/the listing window is bounded and older runs may not appear/i);
    expect(skill).toMatch(/Never conclude from a truncated listing that a run does not exist/i);
  });

  it("treats artifacts as identified records, never filesystem paths", () => {
    expect(skill).toMatch(/Artifacts on a run carry a stable identity and type/i);
    expect(skill).toMatch(
      /`url` that is populated only for genuinely external artifacts/i,
    );
    expect(skill).toMatch(/A null `url` means the artifact is not externally fetchable/i);
    expect(skill).toMatch(/Artifacts are not filesystem paths/i);
    expect(skill).toMatch(/never offer to open, read, or download one from disk/i);
  });

  it("bounds watching so it yields rather than polling forever", () => {
    expect(skill).toMatch(/bounded polling, not a background job/i);
    expect(skill).toMatch(/Yield immediately when the run completes, fails/i);
    expect(skill).toMatch(/Never poll indefinitely, and never convert a timeout into a retry/i);
  });
});

describe("synatra-laforge human-in-the-loop semantics", () => {
  it("reports the answer branch the server actually returned", () => {
    expect(skill).toContain("laforge.questions.answer");
    expect(skill).toMatch(/read `runStatus` and `remainingOpen` from the response/i);
    expect(skill).toMatch(/Never report a requeue you did not observe in `runStatus`/i);
  });

  it("distinguishes requeued, still-blocked, and still-parked outcomes", () => {
    // Requeue is conditional on the observed status, not on having answered.
    expect(skill).toMatch(/only when `runStatus` became `queued`/i);
    expect(skill).toMatch(/lease was released and it has been requeued/i);
    // Remaining questions keep the lease and the awaiting_human status.
    expect(skill).toMatch(
      /when `remainingOpen` is greater than zero the run stays `awaiting_human` and keeps its lease/i,
    );
    expect(skill).toMatch(/answering the last open question is what releases the run/i);
    // Answering never un-parks.
    expect(skill).toMatch(/a parked run stays parked/i);
    expect(skill).toMatch(/answering never un-parks a run/i);
    expect(skill).toMatch(/un-parking is a separate explicit action/i);
  });

  it("does not claim the same live process continues after a requeue", () => {
    expect(skill).toMatch(/awaiting_human/);
    expect(skill).toMatch(/fresh worker claim then resumes from the stored resume context/i);
    expect(skill).toMatch(/do not describe the run as immediately running again/i);
    expect(skill).toMatch(/the same live process does not pick up where it left off/i);
  });

  it("reports an unresolvable acting user rather than retrying the answer", () => {
    expect(skill).toMatch(/LAFORGE_ACTOR_REQUIRED/);
    expect(skill).toMatch(/no acting user that resolves to a workspace user/i);
    expect(skill).toMatch(/Report that rather than retrying/i);
    expect(skill).toMatch(/repeating the call cannot supply an actor/i);
  });

  it("presents the question faithfully and does not answer on the user's behalf", () => {
    expect(skill).toMatch(/Do not paraphrase away a distinction the agent asked about/i);
    expect(skill).toMatch(/do not answer on the user's behalf when the question turns on intent/i);
  });
});

describe("synatra-laforge control", () => {
  it("reports a server-refused control action instead of routing around it", () => {
    expect(skill).toMatch(/LAFORGE_RUN_STATE_REFUSED/);
    expect(skill).toMatch(/naming the states it would have allowed/i);
    expect(skill).toMatch(/Report that reason and those allowed states to the user/i);
    expect(skill).toMatch(/Never repeat the refused call/i);
    expect(skill).toMatch(
      /never cycle through the other control operations hoping one is accepted/i,
    );
    expect(skill).toMatch(/never park or cancel a run just to make it retryable/i);
  });

  it("still checks run status first even though the server now refuses bad states", () => {
    expect(skill).toMatch(/Read the run with `laforge\.runs\.get` before a control action anyway/i);
    expect(skill).toMatch(/it does not tell the user what they are about to act on/i);
    // The precondition is enforced server-side now; the old "nothing will stop a
    // mistake" framing and the retry-yanks-a-live-run claim are both false.
    expect(skill).not.toMatch(/no status precondition/i);
    expect(skill).not.toMatch(/nothing downstream will stop a mistake/i);
    expect(skill).not.toMatch(/yanks it off a live worker/i);
  });

  it("names the accepted states for each control action", () => {
    expect(skill).toMatch(/Retry accepts a run that has failed, is parked, or was cancelled/i);
    expect(skill).toMatch(
      /Park accepts a run that is pending, queued, or currently owned by a worker/i,
    );
    expect(skill).toMatch(/refuses a finished run and one that is already parked/i);
    expect(skill).toMatch(/Cancel accepts everything park accepts, plus an already-parked run/i);
    expect(skill).toMatch(/interrupts work in flight/i);
  });

  it("keeps the never-loop rule because retries are still uncapped", () => {
    expect(skill).toMatch(/There is no attempt cap on a genuinely retryable run/i);
    expect(skill).toMatch(/nothing bounds a loop except you/i);
    expect(skill).toMatch(/never loop retries/i);
    // The earliest draft wrongly promised a server-side bound.
    expect(skill).not.toMatch(/Retry is bounded by server policy/i);
  });

  it("keeps run control explicit and cleanup server-side", () => {
    expect(skill).toMatch(/only on an explicit request for that action/i);
    expect(skill).toMatch(/Do not treat control as a recovery reflex/i);
    expect(skill).toMatch(/never propose deleting a worktree or run directory yourself/i);
  });
});

describe("synatra-laforge terminal receipt and authority limits", () => {
  it("reports the pull request as the terminal receipt", () => {
    expect(skill).toMatch(/reports a Forgejo pull request plus its verification evidence/i);
    expect(skill).toMatch(/terminal receipt for this skill/i);
  });

  it("never merges, deploys, or presents a green run as shipped", () => {
    expect(skill).toMatch(/Never merge, approve, tag, or deploy anything/i);
    expect(skill).toMatch(/never present a green run as shipped work/i);
    expect(skill).toMatch(/never claims a run, edits a worktree, merges a pull request, deploys/i);
  });

  it("does not leak transport, credentials, or a permission inventory", () => {
    expect(skill).not.toMatch(/\bsynatra:[a-z]/i);
    expect(skill).not.toMatch(/^\s*curl\b/m);
    expect(skill).not.toMatch(/`(?:GET|POST|PATCH|PUT|DELETE)\s+\//);
    expect(skill).toMatch(/Do not maintain a parallel endpoint or permission inventory here/i);
    expect(skill).toMatch(/Possession of a run identifier is never authority/i);
  });

  it("preserves the three capability-generator gate strings", () => {
    expect(skill).toContain("<!-- synatra-capability-source -->");
    expect(skill).toContain(
      '"$SYNATRA_CLI" capabilities list --available --env "$SYNATRA_WORKSPACE" --skill synatra-laforge --json',
    );
    expect(skill).toContain(
      "[references/operations.generated.md](references/operations.generated.md)",
    );
  });
});
