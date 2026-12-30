import { describe, expect, it } from "vitest";
import { buildCharacterSvgString } from "../src/shared/buildCharacterSvg";
import { DEFAULT_CHARACTER_SPEC, normalizeCharacterSpec } from "../src/shared/characterSpec";

describe("Paper-Cutout Character Builder", () => {
  it("normalizes user input into a valid CharacterSpec", () => {
    const spec = normalizeCharacterSpec({
      name: "  Milo Müller  ",
      bodyType: "adult",
      gender: "female",
      appearance: {
        skinColor: "#f1c5a8",
        hairStyle: "ponytail",
        hairColor: "#2f5ea8",
        glasses: "round",
        headwear: "beanie",
        shirtStyle: "hoodie",
        pantsStyle: "shorts",
      },
    });
    expect(spec.name).toBe("Milo Müller");
    expect(spec.id).toMatch(/^custom-milo-mueller-/);
    expect(spec.appearance.skinColor).toBe("#F1C5A8");
    expect(spec.appearance.hairStyle).toBe("ponytail");
    expect(spec.appearance.glasses).toBe("round");
  });

  it("generates a 4-view articulated SVG rig compatible with V2 buildRig()", () => {
    const spec = normalizeCharacterSpec({
      id: "custom-test-hero",
      ...DEFAULT_CHARACTER_SPEC,
      name: "Test Hero",
      appearance: {
        ...DEFAULT_CHARACTER_SPEC.appearance,
        beardStyle: "full",
        glasses: "square",
        headwear: "cap",
      },
    });
    const svg = buildCharacterSvgString(spec);
    expect(svg.startsWith("<svg ")).toBe(true);
    for (const view of ["front", "three-quarter", "side", "back"]) {
      expect(svg).toContain(`data-view="${view}"`);
    }
    for (const joint of ["body", "torso", "head", "arm-l", "arm-r", "elbow-l", "elbow-r", "hand-l", "hand-r", "hip-l", "hip-r", "knee-l", "knee-r", "ankle-l", "ankle-r"]) {
      expect(svg).toContain(`data-joint="${joint}"`);
    }
    for (const mood of ["neutral", "happy", "tired", "annoyed", "worried", "shocked", "panic", "smug", "rage"]) {
      expect(svg).toContain(`data-expr="${mood}"`);
    }
    for (const mouth of ["closed", "smile", "smallO", "midAE", "wideOpen", "fvBite", "scream"]) {
      expect(svg).toContain(`data-mouth-state="${mouth}"`);
    }
    expect(svg).toContain('data-blink-overlay="true"');
    expect(svg).toContain('data-pupil="true"');
  });
});
