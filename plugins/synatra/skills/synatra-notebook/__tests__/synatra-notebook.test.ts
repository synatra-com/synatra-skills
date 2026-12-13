import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SKILL_PATH = path.resolve(__dirname, "../SKILL.md");
const SCRIPT_PATH = path.resolve(__dirname, "../scripts/synatra-notebook.sh");
const PREFLIGHT_PATH = [
  path.resolve(__dirname, "../../shared/synatra-preflight.md"),
  path.resolve(__dirname, "../../.shared/synatra-preflight.md"),
].find((candidate) => fs.existsSync(candidate));

describe("synatra-notebook hierarchy surface", () => {
  it("exposes parent creation, move, and resumable child batches", () => {
    const source = fs.readFileSync(SCRIPT_PATH, "utf8");

    expect(source).toContain("--parent-id <notebookId>");
    expect(source).toContain("command_move()");
    expect(source).toContain("command_create_children()");
    expect(source).toContain("/move");
    expect(source).toContain("/nested-pages");
    expect(source).toContain("Error: --request-id is required");
    expect(source).not.toContain('request_id="${request_id:-$RUN_ID}"');
  });

  it("documents hierarchy semantics and safe retry behavior", () => {
    const documentation = fs.readFileSync(SKILL_PATH, "utf8");

    expect(documentation).toContain("create --parent-id <id>");
    expect(documentation).toContain("NESTED_PAGE_PARTIAL_FAILURE");
    expect(documentation).toContain("NESTED_PAGE_PARENT_UPDATE_PENDING");
    expect(documentation).toContain("requires an explicit stable request ID");
    expect(documentation).toContain("Do not model Notebook as a folder tree");
  });

  it("discovers remotely granted workspaces before resolving local aliases", () => {
    const documentation = fs.readFileSync(SKILL_PATH, "utf8");
    expect(PREFLIGHT_PATH).toBeDefined();
    const preflight = fs.readFileSync(PREFLIGHT_PATH!, "utf8");

    expect(documentation).toContain("synatra-preflight.md");
    expect(documentation).toContain("require a returned grant with `productSlug: synatra`");
    expect(preflight).toContain("workspace discover");
    expect(preflight).not.toContain("--route production");
    expect(preflight).toContain('workspace use "Acme"');
    expect(preflight).toContain("--key-stdin");
    expect(preflight).toContain("workspaceName");
    expect(preflight).toContain("workspaceSlug");
    expect(preflight).toContain("authoritative for current workspace and product access");
    expect(preflight).toContain("Local workspace configuration is only a routing and selection cache");
    expect(preflight).toContain("capabilities list --available");
    expect(preflight).toContain("SYNATRA_SKILLS_UPDATE_CHECK_RECOMMENDED");
    expect(preflight).toContain("do not block the task");
  });
});
