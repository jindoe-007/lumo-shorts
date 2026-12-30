export type BodyType = "adult" | "kid";
export type CharacterGender = "male" | "female";
export type HairStyle = "short" | "curls" | "spikes" | "afro" | "bob" | "long" | "ponytail" | "bald";
export type BeardStyle = "none" | "mustache" | "goatee" | "full";
export type GlassesStyle = "none" | "round" | "square" | "shades";
export type HeadwearStyle = "none" | "beanie" | "cap";
export type ShirtStyle = "long" | "tee" | "hoodie";
export type PantsStyle = "long" | "shorts";

export interface CharacterAppearance {
  skinColor: string;
  hairStyle: HairStyle;
  hairColor: string;
  beardStyle: BeardStyle;
  beardColor: string;
  glasses: GlassesStyle;
  headwear: HeadwearStyle;
  headwearColor: string;
  shirtStyle: ShirtStyle;
  shirtColor: string;
  pantsStyle: PantsStyle;
  pantsColor: string;
  shoeColor: string;
}

export interface CharacterSpec {
  id: string;
  name: string;
  role: string;
  bodyType: BodyType;
  gender: CharacterGender;
  appearance: CharacterAppearance;
}

export interface CustomCharacterRecord extends CharacterSpec {
  createdAt: string;
  updatedAt: string;
}

export const HAIR_STYLES: Array<{ id: HairStyle; label: string }> = [
  { id: "short", label: "Kurz" },
  { id: "curls", label: "Locken" },
  { id: "spikes", label: "Spikes" },
  { id: "afro", label: "Afro" },
  { id: "bob", label: "Bob" },
  { id: "long", label: "Lang" },
  { id: "ponytail", label: "Zopf" },
  { id: "bald", label: "Glatze" },
];

export const BEARD_STYLES: Array<{ id: BeardStyle; label: string }> = [
  { id: "none", label: "Keiner" },
  { id: "mustache", label: "Schnurrbart" },
  { id: "goatee", label: "Kinnbart" },
  { id: "full", label: "Vollbart" },
];

export const GLASSES_STYLES: Array<{ id: GlassesStyle; label: string }> = [
  { id: "none", label: "Keine" },
  { id: "round", label: "Rund" },
  { id: "square", label: "Eckig" },
  { id: "shades", label: "Sonnenbrille" },
];

export const HEADWEAR_STYLES: Array<{ id: HeadwearStyle; label: string }> = [
  { id: "none", label: "Keine" },
  { id: "beanie", label: "Mütze" },
  { id: "cap", label: "Cap" },
];

export const SHIRT_STYLES: Array<{ id: ShirtStyle; label: string }> = [
  { id: "long", label: "Langarm" },
  { id: "tee", label: "T-Shirt" },
  { id: "hoodie", label: "Hoodie" },
];

export const PANTS_STYLES: Array<{ id: PantsStyle; label: string }> = [
  { id: "long", label: "Lang" },
  { id: "shorts", label: "Shorts" },
];

export const SKIN_SWATCHES = [
  "#F9D7BE",
  "#F1C5A8",
  "#E5AF8B",
  "#CF946D",
  "#AD6F4B",
  "#7D4B30",
];

export const HAIR_SWATCHES = [
  "#1E1B1A",
  "#3B281E",
  "#6E442F",
  "#A96C3E",
  "#D9B467",
  "#B94A34",
  "#9BA3AE",
  "#2F5EA8",
];

export const OUTFIT_SWATCHES = [
  "#50667F",
  "#3A78C9",
  "#2F7A5E",
  "#C75146",
  "#D48A3B",
  "#7B5EA7",
  "#2B313D",
  "#D8D4C9",
];

export const DEFAULT_CHARACTER_SPEC: Omit<CharacterSpec, "id"> = {
  name: "Neue Figur",
  role: "Hauptfigur",
  bodyType: "adult",
  gender: "male",
  appearance: {
    skinColor: "#F1C5A8",
    hairStyle: "short",
    hairColor: "#3B281E",
    beardStyle: "none",
    beardColor: "#3B281E",
    glasses: "none",
    headwear: "none",
    headwearColor: "#C75146",
    shirtStyle: "hoodie",
    shirtColor: "#50667F",
    pantsStyle: "long",
    pantsColor: "#26344A",
    shoeColor: "#1D222B",
  },
};

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function cleanHex(value: unknown, fallback: string): string {
  return typeof value === "string" && HEX_RE.test(value.trim()) ? value.trim().toUpperCase() : fallback;
}

function cleanEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

export function slugifyCharacterId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
  return `custom-${base || "figur"}`;
}

export function normalizeCharacterSpec(input: Record<string, unknown>): CharacterSpec {
  const name = typeof input.name === "string" && input.name.trim()
    ? input.name.trim().slice(0, 60)
    : DEFAULT_CHARACTER_SPEC.name;
  const rawId = typeof input.id === "string" ? input.id.trim() : "";
  const id = /^[a-zA-Z0-9_-]{2,70}$/.test(rawId) ? rawId : `${slugifyCharacterId(name)}-${Math.random().toString(36).slice(2, 6)}`;
  const role = typeof input.role === "string" ? input.role.trim().slice(0, 80) : "";
  const bodyType = cleanEnum<BodyType>(input.bodyType, ["adult", "kid"], "adult");
  const gender = cleanEnum<CharacterGender>(input.gender, ["male", "female"], "male");
  const app = (typeof input.appearance === "object" && input.appearance ? input.appearance : {}) as Record<string, unknown>;
  const d = DEFAULT_CHARACTER_SPEC.appearance;
  const hairColor = cleanHex(app.hairColor, d.hairColor);

  return {
    id,
    name,
    role,
    bodyType,
    gender,
    appearance: {
      skinColor: cleanHex(app.skinColor, d.skinColor),
      hairStyle: cleanEnum<HairStyle>(app.hairStyle, HAIR_STYLES.map((h) => h.id), d.hairStyle),
      hairColor,
      beardStyle: cleanEnum<BeardStyle>(app.beardStyle, BEARD_STYLES.map((b) => b.id), d.beardStyle),
      beardColor: cleanHex(app.beardColor, hairColor),
      glasses: cleanEnum<GlassesStyle>(app.glasses, GLASSES_STYLES.map((g) => g.id), d.glasses),
      headwear: cleanEnum<HeadwearStyle>(app.headwear, HEADWEAR_STYLES.map((h) => h.id), d.headwear),
      headwearColor: cleanHex(app.headwearColor, d.headwearColor),
      shirtStyle: cleanEnum<ShirtStyle>(app.shirtStyle, SHIRT_STYLES.map((s) => s.id), d.shirtStyle),
      shirtColor: cleanHex(app.shirtColor, d.shirtColor),
      pantsStyle: cleanEnum<PantsStyle>(app.pantsStyle, PANTS_STYLES.map((p) => p.id), d.pantsStyle),
      pantsColor: cleanHex(app.pantsColor, d.pantsColor),
      shoeColor: cleanHex(app.shoeColor, d.shoeColor),
    },
  };
}

export function randomCharacterAppearance(): CharacterAppearance {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const hairColor = pick(HAIR_SWATCHES);
  return {
    skinColor: pick(SKIN_SWATCHES),
    hairStyle: pick(HAIR_STYLES).id,
    hairColor,
    beardStyle: Math.random() < 0.65 ? "none" : pick(["mustache", "goatee", "full"] as const),
    beardColor: hairColor,
    glasses: Math.random() < 0.72 ? "none" : pick(["round", "square", "shades"] as const),
    headwear: Math.random() < 0.72 ? "none" : pick(["beanie", "cap"] as const),
    headwearColor: pick(OUTFIT_SWATCHES),
    shirtStyle: pick(SHIRT_STYLES).id,
    shirtColor: pick(OUTFIT_SWATCHES),
    pantsStyle: Math.random() < 0.78 ? "long" : "shorts",
    pantsColor: pick(["#26344A", "#2B313D", "#4F5D6B", "#5B4A3F", "#3A4E48", "#354B6E"]),
    shoeColor: pick(["#1D222B", "#3A312C", "#465451", "#783B35"]),
  };
}
