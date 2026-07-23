import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SCRIPT_PATH = path.resolve(__dirname, "../scripts/synatra-digest.sh");

describe("synatra-digest helper surface", () => {
  it("uses the canonical briefing route and its response shape", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");

    expect(source).toContain("/api/v1/synatra/digest/briefing");
    expect(source).not.toContain('build_query_string --details --days 1 "$@"');
    expect(source).toContain("$briefing.narrative.priorities[]?");
    expect(source).toContain("$briefing.stats.meetingsToday");
    expect(source).toContain('[[ ! "$http_code" =~ ^[0-9]{3}$ ]]');
  });
});
