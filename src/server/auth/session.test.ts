import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({ auth: {} }));

const { canAccessPanel } = await import("./session");

describe("acesso ao painel (RN-60, RN-62)", () => {
  it("libera a gerente (ADMIN)", () => {
    expect(canAccessPanel("ADMIN")).toBe(true);
  });

  it("bloqueia outros papéis e usuários sem papel", () => {
    expect(canAccessPanel("CUSTOMER")).toBe(false);
    expect(canAccessPanel("STAFF")).toBe(false);
    expect(canAccessPanel(undefined)).toBe(false);
  });
});
