import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const skill = fs.readFileSync(path.resolve(__dirname, "../SKILL.md"), "utf8");

describe("synatra-whatsapp scope contract", () => {
  it("covers every personal and business WhatsApp operation", () => {
    for (const operation of [
      "whatsapp.personal.chats.list",
      "whatsapp.personal.messages.list",
      "whatsapp.personal.messages.search",
      "whatsapp.personal.messages.send",
      "whatsapp.personal.chats.markRead",
      "whatsapp.personal.chats.setPriority",
      "whatsapp.personal.chats.linkContact",
      "whatsapp.business.chats.list",
      "whatsapp.business.messages.list",
      "whatsapp.business.messages.search",
    ]) expect(skill).toContain(operation);
  });

  it("documents signed media for both lists and group sender names", () => {
    expect(skill).toContain("Both message list operations");
    for (const field of ["chat.name", "senderName", "senderPhone", "fileName", "mimeType", "size", "url", "urlExpiresAt"]) {
      expect(skill).toContain(`\`${field}\``);
    }
    expect(skill).toContain("signed download");
  });

  it("is owner only and refuses other credentials", () => {
    expect(skill).toMatch(/owner's own personal credential/);
    expect(skill).toContain("WHATSAPP_PERSONAL_CREDENTIAL_REQUIRED");
  });

  it("sends only into existing chats, with approval and the rate limits", () => {
    expect(skill).toMatch(/cannot start a new chat/);
    expect(skill).toMatch(/get the user's approval before you send/);
    expect(skill).toMatch(/at most 5 sends a minute and 100 a day/);
    expect(skill).toMatch(/Never send bulk/);
  });
});
