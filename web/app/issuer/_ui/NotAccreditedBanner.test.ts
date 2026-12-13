import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { IssuerSummary } from "@/lib/api/types";
import { cannotIssue } from "@/lib/issuers/details";
import { translate } from "@/lib/i18n/dict";
import { NotAccreditedBanner } from "./NotAccreditedBanner";

const issuer = (status: string) => ({ issuerId: "ISS-B", status }) as unknown as IssuerSummary;
const html = (status: string) => renderToStaticMarkup(createElement(NotAccreditedBanner, { issuer: issuer(status) }));

describe("issue form for a school that cannot issue", () => {
  it.each(["suspended", "withdrawn", "pending"])("%s: the form is blocked up front", (s) => {
    expect(cannotIssue({ status: s })).toBe(true);
  });
  it.each(["verified", "accredited"])("%s: the form is open", (s) => {
    expect(cannotIssue({ status: s })).toBe(false);
  });
  it("still loading (no profile yet): not blocked", () => {
    expect(cannotIssue(null)).toBe(false);
  });
  it("a suspended school sees the suspended notice and the 'must be verified' line", () => {
    const h = html("suspended");
    expect(h).toContain(translate("sq", "school.suspendedNow"));
    expect(h).toContain(translate("sq", "school.issueBlocked"));
  });
  it("a verified school sees no notice", () => {
    expect(html("verified")).toBe("");
  });
});
