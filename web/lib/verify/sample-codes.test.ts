import { describe, expect, it } from "vitest";
import { parseSampleCodes } from "./sample-codes";

describe("NEXT_PUBLIC_SAMPLE_CODES", () => {
  it("reads codes with an optional kind, in order", () => {
    expect(parseSampleCodes("DPM-NN7J-NSC6:valid, DPM-24UE-A5JL:revoked,DPM-9RLH-MV9H:changed")).toEqual([
      { code: "DPM-NN7J-NSC6", kind: "valid" },
      { code: "DPM-24UE-A5JL", kind: "revoked" },
      { code: "DPM-9RLH-MV9H", kind: "changed" },
    ]);
  });
  it("accepts lowercase and spaces, a code without a kind, and the older URA- prefix", () => {
    expect(parseSampleCodes("dpm nn7j nsc6,URA-7K2M-9QXD")).toEqual([
      { code: "DPM-NN7J-NSC6", kind: null },
      { code: "URA-7K2M-9QXD", kind: null },
    ]);
  });
  it("drops junk, unknown kinds, duplicates and anything past six", () => {
    expect(parseSampleCodes("nope,DPM-NN7J-NSC6:weird,DPM-NN7J-NSC6:valid,<script>")).toEqual([{ code: "DPM-NN7J-NSC6", kind: null }]);
    const many = Array.from({ length: 9 }, (_, i) => `DPM-AAA${i}-BBB${i}`).join(",");
    expect(parseSampleCodes(many)).toHaveLength(6);
  });
  it("is empty when the variable is not set", () => {
    expect(parseSampleCodes(undefined)).toEqual([]);
    expect(parseSampleCodes("")).toEqual([]);
  });
});
