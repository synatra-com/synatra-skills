import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const SCRIPT_PATH = path.resolve(
  __dirname,
  "../scripts/synatra-calendar.sh",
);
const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const RESOLVE_ENV_PATH = [
  path.resolve(__dirname, "../../shared/resolve-env.sh"),
  path.resolve(__dirname, "../../.shared/resolve-env.sh"),
].find((candidate) => fs.existsSync(candidate));

describe("synatra-calendar helper surface", () => {
  it("keeps empty attendee arrays safe under set -u", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");

    expect(source).toContain('set -euo pipefail');
    expect(source).toContain('json_string_array_from_args "${required_attendees[@]-}"');
    expect(source).toContain('json_string_array_from_args "${optional_attendees[@]-}"');
  });

  it("documents and calls the assistant calendar targets and write endpoints", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");
    const skill = fs.readFileSync(SKILL_PATH, "utf8");

    expect(source).toContain("targets           List accessible calendar mailboxes and calendars");
    expect(source).toContain('"/api/v1/synatra/calendar/targets"');
    expect(source).toContain('"/api/v1/synatra/calendar/events"');
    expect(source).toContain("--show-as <status>");
    expect(source).toContain("workingElsewhere");
    expect(skill).toContain("All-day events and free/busy status (`showAs`)");
    expect(skill).toContain("defaults to `showAs: \"free\"`");
    expect(skill).toContain("2026-11-30T00:00:00Z");
    expect(skill).toContain("2026-12-01T00:00:00Z");
  });

  it("preserves the API error instead of piping a missing item array into jq", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");

    expect(source).toContain(".data.items | type == \"array\"");
    expect(source).toContain('if [[ "$HTTP_CODE" -lt 200 || "$HTTP_CODE" -ge 300 ]]');
  });

  it("uses canonical operation execution and preserves explicit run IDs for deletes", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");
    const skill = fs.readFileSync(SKILL_PATH, "utf8");

    expect(source).toContain("--run-id <token>");
    expect(source).toContain('EXPLICIT_RUN_ID="$2"');
    expect(source).toContain('request_canonical_operation "calendar.events.delete"');
    expect(source).toContain('--run-id "$RUN_ID"');
    expect(source).toContain('--operation "$operation"');
    expect(skill).toContain('"$SYNATRA_CLI" request \\');
    expect(skill).toContain('canonical `"$SYNATRA_CLI" request --operation calendar.events.delete`');
    expect(skill).not.toMatch(/^synatra request/m);
  });

  it("selects the canonical or bundled CLI before an obsolete PATH binary", () => {
    if (!RESOLVE_ENV_PATH) throw new Error("Could not locate the shared Synatra resolver");
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "synatra-calendar-cli-resolution-"));
    try {
      const sharedDir = path.join(root, "skills", "shared");
      const bundledDir = path.join(root, "bin");
      const globalDir = path.join(root, "global-bin");
      fs.mkdirSync(sharedDir, { recursive: true });
      fs.mkdirSync(bundledDir, { recursive: true });
      fs.mkdirSync(globalDir, { recursive: true });
      const copiedResolver = path.join(sharedDir, "resolve-env.sh");
      fs.copyFileSync(RESOLVE_ENV_PATH, copiedResolver);

      const writeLauncher = (file: string, marker: string) => {
        fs.writeFileSync(file, `#!/usr/bin/env bash\nprintf '%s\\n' '${marker}'\n`);
        fs.chmodSync(file, 0o755);
      };
      const bundled = path.join(bundledDir, "synatra");
      const obsoleteGlobal = path.join(globalDir, "synatra");
      const canonical = path.join(root, "canonical-synatra");
      writeLauncher(bundled, "bundled-current");
      writeLauncher(obsoleteGlobal, "global-obsolete");
      writeLauncher(canonical, "canonical-explicit");

      const invokeResolver = (canonicalPath: string) => execFileSync(
        "bash",
        [
          "-c",
          'source "$1"; _synatra_find_cli; "${SYNATRA_CLI_COMMAND[@]}"',
          "bash",
          copiedResolver,
        ],
        {
          encoding: "utf8",
          env: {
            ...process.env,
            PATH: `${globalDir}:${process.env.PATH ?? ""}`,
            SYNATRA_CLI: canonicalPath,
            SYNATRA_CLI_BIN: "",
          },
        },
      ).trim();

      expect(invokeResolver("")).toBe("bundled-current");
      expect(invokeResolver(canonical)).toBe("canonical-explicit");
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("forwards a confirmed delete through the canonical CLI with the exact retry token", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "synatra-calendar-forward-"));
    try {
      const fakeCli = path.join(root, "synatra-fake");
      const capture = path.join(root, "cli-args.txt");
      const config = path.join(root, "assistant-workspaces.json");
      fs.writeFileSync(config, JSON.stringify({
        workspaces: {
          test: {
            workspaceId: "workspace-test",
            baseUrl: "https://synatra.invalid",
            credentialProfile: "test-profile",
            productSlug: "synatra",
          },
        },
      }));
      fs.writeFileSync(fakeCli, `#!/usr/bin/env bash
printf '%s\n' '---' "$@" >> "$SYNATRA_TEST_CLI_CAPTURE"
if [[ "\${1:-}" == "operation" ]]; then
  printf '%s\n' '{"version":1,"command":"operation.resolve","ok":true,"data":{"resolved":{"operation":{"key":"tasks.list"}}}}'
else
  printf '%s\n' '{"data":{"status":200,"body":{"success":true,"data":{"deleted":true}}}}'
fi
`);
      fs.chmodSync(fakeCli, 0o755);

      const output = execFileSync(
        "bash",
        [
          SCRIPT_PATH,
          "--env",
          "test",
          "--run-id",
          "calendar-delete-retry-42",
          "--confirm",
          "yes",
          "delete",
          "event-123",
          "--send-updates-mode",
          "none",
        ],
        {
          encoding: "utf8",
          env: {
            ...process.env,
            HOME: root,
            CI: "1",
            SYNATRA_SKILLS_NO_UPDATE_CHECK: "1",
            SYNATRA_ASSISTANT_CONFIG_FILE: config,
            SYNATRA_CLI: fakeCli,
            SYNATRA_CLI_BIN: "",
            SYNATRA_TEST_CLI_CAPTURE: capture,
          },
        },
      );
      const calls = fs.readFileSync(capture, "utf8");
      expect(calls).toContain("operation\nresolve\n");
      expect(calls).toContain("request\n--operation\ncalendar.events.delete\n");
      expect(calls).toContain("--env\ntest\n");
      expect(calls).toContain("--run-id\ncalendar-delete-retry-42\n");
      expect(calls).toContain("--confirm\nyes\n");
      const input = calls.match(/--input\n([\s\S]*?)\n--run-id\n/)?.[1];
      expect(input).toBeDefined();
      expect(JSON.parse(input!)).toEqual({
        eventId: "event-123",
        $body: { sendUpdates: "none" },
      });
      expect(output).toContain('"deleted": true');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  it("forwards a confirmed respond (RSVP) through the canonical CLI with the exact retry token", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "synatra-calendar-respond-"));
    try {
      const fakeCli = path.join(root, "synatra-fake");
      const capture = path.join(root, "cli-args.txt");
      const config = path.join(root, "assistant-workspaces.json");
      fs.writeFileSync(config, JSON.stringify({
        workspaces: {
          test: {
            workspaceId: "workspace-test",
            baseUrl: "https://synatra.invalid",
            credentialProfile: "test-profile",
            productSlug: "synatra",
          },
        },
      }));
      fs.writeFileSync(fakeCli, `#!/usr/bin/env bash
printf '%s\n' '---' "$@" >> "$SYNATRA_TEST_CLI_CAPTURE"
if [[ "\${1:-}" == "operation" ]]; then
  printf '%s\n' '{"version":1,"command":"operation.resolve","ok":true,"data":{"resolved":{"operation":{"key":"tasks.list"}}}}'
else
  printf '%s\n' '{"data":{"status":200,"body":{"success":true,"data":{"responseStatus":"declined","eventRemoved":true}}}}'
fi
`);
      fs.chmodSync(fakeCli, 0o755);

      const output = execFileSync(
        "bash",
        [
          SCRIPT_PATH,
          "--env",
          "test",
          "--run-id",
          "calendar-respond-retry-7",
          "--confirm",
          "yes",
          "respond",
          "event-456",
          "--response",
          "decline",
          "--comment",
          "Conflict, let's move to Friday",
          "--no-send-response",
        ],
        {
          encoding: "utf8",
          env: {
            ...process.env,
            HOME: root,
            CI: "1",
            SYNATRA_SKILLS_NO_UPDATE_CHECK: "1",
            SYNATRA_ASSISTANT_CONFIG_FILE: config,
            SYNATRA_CLI: fakeCli,
            SYNATRA_CLI_BIN: "",
            SYNATRA_TEST_CLI_CAPTURE: capture,
          },
        },
      );
      const calls = fs.readFileSync(capture, "utf8");
      expect(calls).toContain("request\n--operation\ncalendar.events.respond\n");
      expect(calls).toContain("--run-id\ncalendar-respond-retry-7\n");
      expect(calls).toContain("--confirm\nyes\n");
      const input = calls.match(/--input\n([\s\S]*?)\n--run-id\n/)?.[1];
      expect(input).toBeDefined();
      expect(JSON.parse(input!)).toEqual({
        eventId: "event-456",
        $body: {
          response: "decline",
          comment: "Conflict, let's move to Friday",
          sendResponse: false,
        },
      });
      expect(output).toContain('"responseStatus": "declined"');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
