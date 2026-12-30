import type {
  BeardStyle,
  CharacterSpec,
  GlassesStyle,
  HairStyle,
  HeadwearStyle,
} from "./characterSpec";

type ViewMode = "front" | "three-quarter" | "side" | "back";

const INK = "#111318";
const WHITE = "#FFFFFF";
const BLUSH = "#E58A7E";
const MOUTH_DARK = "#3A111D";
const TONGUE = "#E86A7D";

function darkenHex(hex: string, amount = 0.2): string {
  const m = String(hex || "#D0A589").replace("#", "");
  if (m.length !== 6) return "#66554C";
  const r = Math.max(0, Math.round(parseInt(m.slice(0, 2), 16) * (1 - amount)));
  const g = Math.max(0, Math.round(parseInt(m.slice(2, 4), 16) * (1 - amount)));
  const b = Math.max(0, Math.round(parseInt(m.slice(4, 6), 16) * (1 - amount)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function escAttr(v: string): string {
  return v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function tag(name: string, attrs: Record<string, string | number | undefined | null> = {}, children: Array<string | null | undefined> = []): string {
  const attrStr = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null)
    .map(([k, v]) => ` ${k}="${escAttr(String(v))}"`)
    .join("");
  const inner = children.filter(Boolean).join("");
  return inner ? `<${name}${attrStr}>${inner}</${name}>` : `<${name}${attrStr}/>`;
}

function joint(role: string, x: number, y: number, children: Array<string | null | undefined>): string {
  return tag("g", { transform: `translate(${x}, ${y})` }, [
    tag("g", { "data-joint": role }, children),
  ]);
}

function buildMouthLibrary(x: number, y: number, scale: number, profile: boolean): string {
  const s = (v: number) => +(v * scale).toFixed(2);
  const shiftX = profile ? s(4) : 0;
  return tag("g", { "data-mouth-group": "true", transform: `translate(${x}, ${y})` }, [
    tag("g", { "data-mouth-state": "closed", opacity: "1" }, [
      tag("path", {
        d: profile
          ? `M ${-s(7)} ${s(3)} Q ${s(2)} ${-s(1)} ${s(10)} ${s(2)}`
          : `M ${-s(10)} ${s(4)} Q 0 ${-s(1.5)} ${s(10)} ${s(4)}`,
        fill: "none",
        stroke: INK,
        "stroke-width": s(2.4),
        "stroke-linecap": "round",
      }),
    ]),
    tag("g", { "data-mouth-state": "smile", opacity: "0" }, [
      tag("path", {
        d: profile
          ? `M ${-s(8)} ${-s(1)} L ${s(11)} ${-s(1)} Q ${s(7)} ${s(15)} ${-s(8)} ${s(10)} Z`
          : `M ${-s(18)} ${-s(2)} L ${s(18)} ${-s(2)} Q ${s(16)} ${s(16)} 0 ${s(16)} Q ${-s(16)} ${s(16)} ${-s(18)} ${-s(2)} Z`,
        fill: WHITE,
        stroke: INK,
        "stroke-width": s(1.4),
        "stroke-linejoin": "round",
      }),
    ]),
    tag("g", { "data-mouth-state": "smallO", opacity: "0" }, [
      tag("ellipse", { cx: shiftX, cy: s(4), rx: profile ? s(6.5) : s(7.8), ry: s(9.5), fill: MOUTH_DARK }),
      tag("ellipse", { cx: shiftX, cy: s(9.5), rx: profile ? s(3.5) : s(4.8), ry: s(2.6), fill: TONGUE }),
    ]),
    tag("g", { "data-mouth-state": "midAE", opacity: "0" }, [
      tag("path", {
        d: profile
          ? `M ${-s(7)} ${-s(3)} L ${s(11)} ${-s(3)} Q ${s(13)} ${s(14)} ${-s(7)} ${s(12)} Z`
          : `M ${-s(16)} ${-s(3)} Q 0 ${-s(4)} ${s(16)} ${-s(3)} Q ${s(20)} ${s(15)} 0 ${s(16)} Q ${-s(20)} ${s(15)} ${-s(16)} ${-s(3)} Z`,
        fill: MOUTH_DARK,
      }),
      tag("path", {
        d: profile
          ? `M ${-s(5)} ${-s(3)} L ${s(9)} ${-s(3)} L ${s(8)} ${s(3)} L ${-s(5)} ${s(3)} Z`
          : `M ${-s(13)} ${-s(3)} L ${s(13)} ${-s(3)} L ${s(11)} ${s(3)} L ${-s(11)} ${s(3)} Z`,
        fill: WHITE,
      }),
      tag("ellipse", { cx: shiftX, cy: s(11.5), rx: profile ? s(4.5) : s(9), ry: s(3.8), fill: TONGUE }),
    ]),
    tag("g", { "data-mouth-state": "wideOpen", opacity: "0" }, [
      tag("path", {
        d: profile
          ? `M ${-s(8)} ${-s(5)} Q ${s(12)} ${-s(6)} ${s(14)} ${s(8)} Q ${s(10)} ${s(23)} ${-s(8)} ${s(18)} Z`
          : `M ${-s(19)} ${-s(5)} Q 0 ${-s(6)} ${s(19)} ${-s(5)} Q ${s(23)} ${s(24)} 0 ${s(24)} Q ${-s(23)} ${s(24)} ${-s(19)} ${-s(5)} Z`,
        fill: MOUTH_DARK,
      }),
      tag("path", {
        d: profile
          ? `M ${-s(6)} ${-s(5)} L ${s(10)} ${-s(4.5)} L ${s(9)} ${s(2)} L ${-s(6)} ${s(2)} Z`
          : `M ${-s(15)} ${-s(5)} L ${s(15)} ${-s(5)} L ${s(13)} ${s(2.5)} L ${-s(13)} ${s(2.5)} Z`,
        fill: WHITE,
      }),
      tag("ellipse", { cx: shiftX, cy: s(16.5), rx: profile ? s(5.5) : s(11.5), ry: s(5.2), fill: TONGUE }),
    ]),
    tag("g", { "data-mouth-state": "fvBite", opacity: "0" }, [
      tag("rect", {
        x: profile ? -s(7) : -s(15),
        y: -s(2),
        width: profile ? s(17) : s(30),
        height: s(8.5),
        rx: s(3.5),
        fill: WHITE,
        stroke: INK,
        "stroke-width": s(1.4),
      }),
      tag("line", {
        x1: profile ? -s(6) : -s(13),
        y1: s(2.2),
        x2: profile ? s(9) : s(13),
        y2: s(2.2),
        stroke: INK,
        "stroke-width": s(1.2),
      }),
    ]),
    tag("g", { "data-mouth-state": "scream", opacity: "0" }, [
      tag("path", {
        d: profile
          ? `M ${-s(9)} ${-s(7)} Q ${s(14)} ${-s(10)} ${s(17)} ${s(11)} Q ${s(13)} ${s(32)} ${-s(9)} ${s(26)} Z`
          : `M ${-s(20)} ${-s(8)} Q 0 ${-s(11)} ${s(20)} ${-s(8)} Q ${s(28)} ${s(32)} 0 ${s(34)} Q ${-s(28)} ${s(32)} ${-s(20)} ${-s(8)} Z`,
        fill: MOUTH_DARK,
      }),
      tag("path", {
        d: profile
          ? `M ${-s(6)} ${-s(7)} L ${s(11)} ${-s(7)} L ${s(10)} ${s(1)} L ${-s(6)} ${s(1)} Z`
          : `M ${-s(15)} ${-s(7)} L ${s(15)} ${-s(7)} L ${s(13)} ${s(1.5)} L ${-s(13)} ${s(1.5)} Z`,
        fill: WHITE,
      }),
      tag("path", {
        d: profile
          ? `M ${-s(5)} ${s(24)} L ${s(10)} ${s(25)} L ${s(8)} ${s(18)} L ${-s(5)} ${s(18)} Z`
          : `M ${-s(14)} ${s(27)} L ${s(14)} ${s(27)} L ${s(12)} ${s(20)} L ${-s(12)} ${s(20)} Z`,
        fill: WHITE,
      }),
      tag("ellipse", { cx: shiftX, cy: s(15), rx: profile ? s(6) : s(12.5), ry: s(7), fill: TONGUE }),
    ]),
  ]);
}

interface EyeOptions {
  clipPrefix: string;
  leftX: number;
  rightX: number;
  y: number;
  eyeRx: number;
  eyeRy: number;
  pupilR: number;
  skinColor: string;
  skinShadow: string;
  browColor: string;
  feminine: boolean;
  mode: ViewMode;
}

function buildEyesAndBrows(opts: EyeOptions): { eyes: string; brows: string } {
  let seq = 0;
  const nextClip = () => `${opts.clipPrefix}-${++seq}`;
  const isSide = opts.mode === "side";
  const is3Q = opts.mode === "three-quarter";
  const inward = isSide ? 0.54 : is3Q ? 0.35 : 0.25;
  const sidePupilDx = (rx: number) => Math.max(8, rx * Math.max(inward, 0.54));
  const getTilt = (dir: number) => (isSide ? 26 : -dir * 22);

  type EyeBuilder = (cx: number, cy: number, rx: number, ry: number, dir: number, sideTag: "l" | "r" | "side") => string[];
  const makePair = (fn: EyeBuilder): string[] => {
    if (isSide) return fn(opts.rightX, opts.y, opts.eyeRx * 0.85, opts.eyeRy * 0.96, 1, "side");
    return [
      ...fn(opts.leftX, opts.y, opts.eyeRx * (is3Q ? 0.96 : 1), opts.eyeRy, -1, "l"),
      ...fn(opts.rightX, opts.y, opts.eyeRx * (is3Q ? 0.86 : 1), opts.eyeRy, 1, "r"),
    ];
  };

  const makeSclera = (cx: number, cy: number, rx: number, ry: number, dir: number) => {
    const tilt = getTilt(dir);
    const lashes = opts.feminine
      ? tag("g", {}, [
          tag("path", {
            d: isSide
              ? `M ${cx + rx * 0.08} ${cy - ry * 0.96} Q ${cx + rx * 0.68} ${cy - ry * 0.84} ${cx + rx * 0.96} ${cy - ry * 0.25}`
              : `M ${cx + dir * (rx * 0.34)} ${cy - ry * 0.92} Q ${cx + dir * (rx * 0.84)} ${cy - ry * 0.72} ${cx + dir * (rx * 0.98)} ${cy - ry * 0.16}`,
            fill: "none",
            stroke: INK,
            "stroke-width": 1.75,
            "stroke-linecap": "round",
          }),
          tag("path", {
            d: isSide
              ? `M ${cx + rx * 0.24} ${cy - ry * 0.93} q 2.2 -3.6 3.8 -6.4 M ${cx + rx * 0.54} ${cy - ry * 0.83} q 3.4 -3.0 6.0 -5.0 M ${cx + rx * 0.8} ${cy - ry * 0.58} q 3.8 -1.8 6.6 -3.0`
              : `M ${cx + dir * (rx * 0.46)} ${cy - ry * 0.85} q ${dir * 2.5} -3.4 ${dir * 4.8} -5.8 M ${cx + dir * (rx * 0.7)} ${cy - ry * 0.67} q ${dir * 3.8} -2.4 ${dir * 6.8} -4.0 M ${cx + dir * (rx * 0.89)} ${cy - ry * 0.42} q ${dir * 4.2} -1.2 ${dir * 7.2} -1.8`,
            fill: "none",
            stroke: INK,
            "stroke-width": 1.65,
            "stroke-linecap": "round",
          }),
        ])
      : null;
    return tag("g", { transform: `rotate(${tilt}, ${cx}, ${cy})` }, [
      tag("ellipse", { cx, cy, rx, ry, fill: WHITE }),
      lashes,
    ]);
  };

  const makeOpenEye = (cx: number, cy: number, rx: number, ry: number, dir: number, px: number, py: number, pr: number) => {
    const cid = nextClip();
    const tilt = getTilt(dir);
    return [
      makeSclera(cx, cy, rx, ry, dir),
      tag("defs", {}, [tag("clipPath", { id: cid }, [tag("ellipse", { cx, cy, rx, ry, transform: `rotate(${tilt}, ${cx}, ${cy})` })])]),
      tag("g", { "clip-path": `url(#${cid})` }, [
        tag("g", { "data-pupil": "true" }, [tag("circle", { cx: px, cy: py, r: pr, fill: INK })]),
      ]),
    ];
  };

  const makeFlatLid = (cx: number, cy: number, rx: number, ry: number, dir: number, coverRatio: number, slantDeg: number, bags: boolean) => {
    const tilt = getTilt(dir);
    const lidBottomY = cy - ry + ry * 2 * coverRatio;
    const cid = nextClip();
    return tag("g", {}, [
      tag("defs", {}, [
        tag("clipPath", { id: cid }, [
          tag("ellipse", { cx, cy, rx: rx + 0.8, ry: ry + 0.8, transform: `rotate(${tilt}, ${cx}, ${cy})` }),
        ]),
      ]),
      tag("g", { "clip-path": `url(#${cid})` }, [
        tag("g", { transform: `rotate(${slantDeg}, ${cx}, ${cy})` }, [
          tag("path", {
            d: `M ${cx - rx - 8} ${lidBottomY} L ${cx + rx + 8} ${lidBottomY} L ${cx + rx + 8} ${cy - ry - 18} L ${cx - rx - 8} ${cy - ry - 18} Z`,
            fill: opts.skinColor,
          }),
          tag("line", {
            x1: cx - rx - 6,
            y1: lidBottomY,
            x2: cx + rx + 6,
            y2: lidBottomY,
            stroke: INK,
            "stroke-width": 1.6,
            "stroke-linecap": "round",
          }),
        ]),
      ]),
      bags
        ? tag("g", { transform: `rotate(${tilt * 0.35}, ${cx}, ${cy})` }, [
            tag("path", {
              d: `M ${cx - rx * 0.7} ${cy + ry + 3} Q ${cx} ${cy + ry + 8} ${cx + rx * 0.7} ${cy + ry + 3}`,
              fill: "none",
              stroke: opts.skinShadow,
              "stroke-width": 2,
              "stroke-linecap": "round",
            }),
          ])
        : null,
    ]);
  };

  const makeBrow = (cx: number, cy: number, w: number, dir: number, angleDeg: number, strokeW: number, arch: number, color: string) =>
    tag("g", { transform: `rotate(${dir * angleDeg}, ${cx}, ${cy})` }, [
      tag("path", {
        d: `M ${cx - w * 0.82} ${cy} Q ${cx} ${cy - arch} ${cx + w * 0.82} ${cy}`,
        fill: "none",
        stroke: color,
        "stroke-width": strokeW,
        "stroke-linecap": "round",
      }),
    ]);

  const eyes = tag("g", { "data-eyes-library": "true" }, [
    tag("g", { "data-expr": "neutral", opacity: "1" }, makePair((cx, cy, rx, ry, dir) =>
      makeOpenEye(cx, cy, rx, ry, dir, cx + (isSide ? sidePupilDx(rx) : is3Q ? Math.max(4, rx * inward) : -dir * Math.max(3.2, rx * inward)), cy + 1, opts.pupilR * 0.92),
    )),
    tag("g", { "data-expr": "happy", opacity: "0" }, makePair((cx, cy, rx, ry) => [
      tag("ellipse", { cx, cy: cy + ry * 0.65, rx: rx * 0.85, ry: 6.5, fill: BLUSH, opacity: "0.42" }),
      tag("path", {
        d: `M ${cx - rx * 0.78} ${cy + 5} Q ${cx} ${cy - ry * 0.72} ${cx + rx * 0.78} ${cy + 5}`,
        fill: "none",
        stroke: INK,
        "stroke-width": 3.4,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }),
    ])),
    tag("g", { "data-expr": "tired", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => [
      ...makeOpenEye(cx, cy, rx, ry, dir, cx + (isSide ? sidePupilDx(rx) : is3Q ? 4 : -dir * 3), cy + 5, opts.pupilR * 0.9),
      makeFlatLid(cx, cy, rx, ry, dir, 0.54, 0, true),
    ])),
    tag("g", { "data-expr": "annoyed", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => [
      ...makeOpenEye(cx, cy, rx, ry, dir, cx + (isSide ? sidePupilDx(rx) : is3Q ? 4 : -dir * 3), cy + 2, opts.pupilR * 0.9),
      makeFlatLid(cx, cy, rx, ry, dir, 0.46, isSide ? 0 : dir * 3, false),
    ])),
    tag("g", { "data-expr": "worried", opacity: "0" }, makePair((cx, cy, rx, ry, dir) =>
      makeOpenEye(cx, cy, rx, ry, dir, cx + (isSide ? sidePupilDx(rx) * 0.9 : is3Q ? 3 : -dir * 2.5), cy + 4, opts.pupilR * 0.85),
    )),
    tag("g", { "data-expr": "shocked", opacity: "0" }, makePair((cx, cy, rx, ry, dir) =>
      makeOpenEye(cx, cy - 1, rx * 1.08, ry * 1.12, dir, cx + (isSide ? sidePupilDx(rx) * 0.85 : is3Q ? 3 : -dir * 2), cy, opts.pupilR * 0.5),
    )),
    tag("g", { "data-expr": "panic", opacity: "0" }, [
      ...makePair((cx, cy, rx, ry, dir, sideTag) =>
        makeOpenEye(cx, cy - 1, rx * 1.06, ry * 1.1, dir, cx + (isSide ? sidePupilDx(rx) : sideTag === "l" ? -5 : 5), cy + (sideTag === "l" ? -5 : 4), opts.pupilR * 0.48),
      ),
      tag("path", {
        d: isSide
          ? `M ${opts.rightX - opts.eyeRx - 14} ${opts.y - 18} Q ${opts.rightX - opts.eyeRx - 7} ${opts.y - 6} ${opts.rightX - opts.eyeRx - 14} ${opts.y - 2} Q ${opts.rightX - opts.eyeRx - 21} ${opts.y - 6} ${opts.rightX - opts.eyeRx - 14} ${opts.y - 18} Z`
          : `M ${opts.rightX + opts.eyeRx + 10} ${opts.y - 18} Q ${opts.rightX + opts.eyeRx + 17} ${opts.y - 6} ${opts.rightX + opts.eyeRx + 10} ${opts.y - 2} Q ${opts.rightX + opts.eyeRx + 3} ${opts.y - 6} ${opts.rightX + opts.eyeRx + 10} ${opts.y - 18} Z`,
        fill: "#7CD4FF",
      }),
    ]),
    tag("g", { "data-expr": "smug", opacity: "0" }, makePair((cx, cy, rx, ry, dir, sideTag) => [
      ...makeOpenEye(cx, cy, rx, ry, dir, cx + (isSide ? sidePupilDx(rx) : 6), cy + 2, opts.pupilR * 0.9),
      makeFlatLid(cx, cy, rx, ry, dir, sideTag === "r" ? 0.36 : 0.48, isSide ? 4 : dir * 5, false),
    ])),
    tag("g", { "data-expr": "rage", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => [
      ...makeOpenEye(cx, cy, rx * 1.02, ry * 1.02, dir, cx + (isSide ? sidePupilDx(rx) : is3Q ? 4 : -dir * 3), cy + 3, opts.pupilR * 0.76),
      makeFlatLid(cx, cy, rx * 1.02, ry * 1.02, dir, 0.5, isSide ? 20 : -dir * 22, false),
    ])),
    tag("g", { "data-blink-overlay": "true", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => {
      const tilt = getTilt(dir);
      const wideRx = rx * 1.08;
      const wideRy = ry * 1.12;
      const cov = 1 + 1.5 / Math.min(wideRx, wideRy);
      return [
        tag("ellipse", { cx, cy, rx: wideRx * cov, ry: wideRy * cov, fill: opts.skinColor, transform: `rotate(${tilt}, ${cx}, ${cy})` }),
        tag("line", { x1: cx - rx + 1, y1: cy + 2, x2: cx + rx - 1, y2: cy + 2, stroke: INK, "stroke-width": 2.6, "stroke-linecap": "round" }),
      ];
    })),
  ]);

  const brows = tag("g", { "data-brows-library": "true" }, [
    tag("g", { "data-expr": "neutral", opacity: "1" }, makePair((cx, cy, rx, ry, dir) => [
      makeBrow(cx, cy - ry - (opts.feminine ? 6.5 : 4.5), rx * 0.74, dir, opts.feminine ? -4 : -2, opts.feminine ? 2.6 : 4, opts.feminine ? 2.4 : 1.8, opts.browColor),
    ])),
    tag("g", { "data-expr": "worried", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => [
      makeBrow(cx, cy - ry - 5, rx * 0.8, dir, isSide ? -20 : 21, 5.2, 0.8, INK),
    ])),
    tag("g", { "data-expr": "shocked", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => [
      makeBrow(cx, cy - ry - 8.5, rx * 0.78, dir, isSide ? -6 : -4, 4.6, 4.6, INK),
    ])),
    tag("g", { "data-expr": "panic", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => [
      makeBrow(cx, cy - ry - 6.5, rx * 0.82, dir, isSide ? -18 : 19, 5, 1, INK),
    ])),
    tag("g", { "data-expr": "smug", opacity: "0" }, makePair((cx, cy, rx, ry, dir, sideTag) => [
      makeBrow(cx, cy - (sideTag === "r" || isSide ? ry + 8 : ry * 0.5), rx * 0.76, dir, sideTag === "r" || isSide ? -14 : 6, 4.8, sideTag === "r" || isSide ? 2.2 : 0.8, INK),
    ])),
    tag("g", { "data-expr": "rage", opacity: "0" }, makePair((cx, cy, rx, ry, dir) => [
      makeBrow(cx, cy - ry - 3.5, rx * 0.8, dir, isSide ? 18 : -19, 5, 0.6, INK),
    ])),
  ]);

  return { eyes, brows };
}

function buildHairBehind(style: HairStyle, color: string, mode: ViewMode): string | null {
  if (style === "long") {
    if (mode === "side") {
      return tag("path", { d: "M -74 -112 Q -96 -36 -84 52 Q -46 68 -16 42 Q -22 -46 -30 -116 Z", fill: darkenHex(color, 0.14) });
    }
    return tag("path", {
      d: "M -84 -106 Q -98 -22 -88 52 Q -46 66 0 60 Q 46 66 88 52 Q 98 -22 84 -106 Z",
      fill: darkenHex(color, 0.14),
    });
  }
  if (style === "bob") {
    if (mode === "side") {
      return tag("path", { d: "M -76 -110 Q -92 -52 -78 12 Q -38 22 -14 4 Q -18 -54 -28 -112 Z", fill: darkenHex(color, 0.12) });
    }
    return tag("path", {
      d: "M -84 -106 Q -94 -44 -82 14 Q -42 24 0 20 Q 42 24 82 14 Q 94 -44 84 -106 Z",
      fill: darkenHex(color, 0.12),
    });
  }
  if (style === "ponytail") {
    if (mode === "side") {
      return tag("path", { d: "M -72 -106 Q -114 -92 -118 -34 Q -110 8 -86 16 Q -78 -24 -86 -56 Q -80 -80 -64 -92 Z", fill: darkenHex(color, 0.1) });
    }
    if (mode === "back") {
      return tag("path", { d: "M -24 -94 Q 0 -106 24 -94 Q 36 -30 22 28 Q 0 40 -22 28 Q -36 -30 -24 -94 Z", fill: darkenHex(color, 0.1) });
    }
    return tag("path", { d: "M 52 -118 Q 102 -104 106 -46 Q 102 -12 82 -4 Q 76 -40 80 -68 Q 72 -90 48 -102 Z", fill: darkenHex(color, 0.1) });
  }
  return null;
}

function buildHairFront(style: HairStyle, color: string, mode: ViewMode, shift: number): string | null {
  if (style === "bald") {
    if (mode === "back") return null;
    return tag("path", {
      d: mode === "side" ? "M -30 -136 Q -6 -147 22 -141" : `M ${-34 + shift * 0.3} -138 Q ${shift * 0.4} -148 ${30 + shift * 0.3} -138`,
      fill: "none",
      stroke: WHITE,
      "stroke-width": 4,
      "stroke-linecap": "round",
      opacity: "0.28",
    });
  }
  if (mode === "back") {
    return tag("ellipse", { cx: 0, cy: -80, rx: 80, ry: 78, fill: color });
  }
  if (mode === "side") {
    if (style === "afro") {
      return tag("path", {
        d: "M -86 -62 Q -104 -96 -90 -132 Q -84 -172 -38 -178 Q -6 -192 26 -176 Q 58 -176 62 -146 Q 56 -130 42 -128 Q 22 -132 10 -120 Q -6 -110 -18 -102 Q -22 -84 -20 -66 Z",
        fill: color,
      });
    }
    if (style === "spikes") {
      return tag("path", {
        d: "M -52 -122 L -55 -148 L -38 -158 L -20 -164 L 0 -158 L 22 -166 L 44 -156 L 52 -136 Q 22 -130 -52 -122 Z",
        fill: color,
      });
    }
    return tag("path", {
      d: "M -79 -58 Q -84 -156 0 -158 Q 52 -156 66 -126 Q 36 -134 8 -120 Q -18 -108 -20 -60 Z",
      fill: color,
    });
  }

  const s = shift * 0.4;
  if (style === "afro") {
    return tag("path", {
      d: `M -84 -74 Q -96 -108 -82 -136 Q -76 -166 -42 -174 Q 0 -192 42 -174 Q 76 -166 82 -136 Q 96 -108 84 -74 Q 70 -76 66 -108 Q ${26 + s} -128 ${s} -122 Q ${-26 + s} -128 -66 -108 Q -70 -76 -84 -74 Z`,
      fill: color,
    });
  }
  if (style === "spikes") {
    return tag("path", {
      d: `M ${-56 + s} -128 L ${-56 + s} -150 L ${-34 + s} -162 L ${-14 + s} -154 L ${s} -168 L ${16 + s} -154 L ${36 + s} -162 L ${56 + s} -148 L ${56 + s} -128 Q ${s} -136 ${-56 + s} -128 Z`,
      fill: color,
    });
  }
  if (style === "curls") {
    return tag("path", {
      d: `M -82 -68 C -92 -104 -86 -138 -58 -150 C -34 -166 34 -166 58 -150 C 86 -138 92 -104 82 -68 Q 70 -76 64 -108 Q ${24 + s} -128 ${s} -122 Q ${-24 + s} -128 -64 -108 Q -70 -76 -82 -68 Z`,
      fill: color,
    });
  }
  if (style === "bob" || style === "long") {
    return tag("path", {
      d: `M -82 -52 Q -84 -158 0 -160 Q 84 -158 82 -52 Q 68 -84 58 -108 Q ${22 + s} -126 ${s} -118 Q ${-22 + s} -126 -58 -108 Q -68 -84 -82 -52 Z`,
      fill: color,
    });
  }
  return tag("path", {
    d: `M -79 -66 Q -80 -158 0 -158 Q 80 -158 79 -66 Q 68 -100 54 -112 Q ${20 + s} -128 ${s} -122 Q ${-20 + s} -128 -54 -112 Q -68 -100 -79 -66 Z`,
    fill: color,
  });
}

function buildBeard(style: BeardStyle, color: string, mode: ViewMode, shift: number): string | null {
  if (style === "none" || mode === "back") return null;
  if (style === "full") {
    if (mode === "side") {
      return tag("path", {
        d: "M -12 -14 Q -14 54 10 82 Q 36 88 56 72 Q 70 56 72 34 Q 60 22 44 26 Q 42 48 62 47 Q 42 54 20 34 Z",
        fill: color,
      });
    }
    const s = shift;
    return tag("path", {
      d: `M -78 -16 Q -78 54 -44 74 Q ${s * 0.4} 88 44 74 Q 78 54 78 -16 Q 64 12 ${26 + s * 0.9} 30 Q ${18 + s} 48 0 46 Q ${-18 + s} 48 ${-26 + s * 0.9} 30 Q -64 12 -78 -16 Z`,
      fill: color,
    });
  }
  if (style === "mustache") {
    return tag("path", {
      d: mode === "side"
        ? "M 33 25 Q 50 15 68 24 L 63 31 Q 47 24 33 30 Z"
        : `M ${-25 + shift} 31 Q ${shift} 16 ${25 + shift} 31 L ${18 + shift} 33 Q ${shift} 24 ${-18 + shift} 33 Z`,
      fill: color,
    });
  }
  if (style === "goatee") {
    return tag("path", {
      d: mode === "side"
        ? "M 34 48 Q 52 54 66 44 Q 64 74 44 76 Q 28 74 34 48 Z"
        : `M ${-22 + shift} 48 Q ${shift} 54 ${22 + shift} 48 Q ${20 + shift} 76 ${shift} 79 Q ${-20 + shift} 76 ${-22 + shift} 48 Z`,
      fill: color,
    });
  }
  return null;
}

function buildGlasses(style: GlassesStyle, mode: ViewMode, shift: number): string | null {
  if (style === "none" || mode === "back") return null;
  const fill = style === "shades" ? "#16181F" : "rgba(255,255,255,0.14)";
  const strokeW = style === "shades" ? 3 : 3.2;
  if (mode === "side") {
    const lens = style === "round"
      ? tag("circle", { cx: 52, cy: -8, r: 21, fill, stroke: INK, "stroke-width": strokeW })
      : tag("rect", { x: 32, y: -26, width: 38, height: 34, rx: style === "shades" ? 6 : 4, fill, stroke: INK, "stroke-width": strokeW });
    return tag("g", {}, [
      tag("line", { x1: -10, y1: -11, x2: 34, y2: -11, stroke: INK, "stroke-width": 3.4, "stroke-linecap": "round" }),
      lens,
    ]);
  }
  const lx = -24 + shift;
  const rx = 24 + shift;
  const leftLens = style === "round"
    ? tag("circle", { cx: lx, cy: -8, r: 22, fill, stroke: INK, "stroke-width": strokeW })
    : tag("rect", { x: lx - 23, y: -27, width: 46, height: 36, rx: style === "shades" ? 7 : 5, fill, stroke: INK, "stroke-width": strokeW });
  const rightLens = style === "round"
    ? tag("circle", { cx: rx, cy: -8, r: 22, fill, stroke: INK, "stroke-width": strokeW })
    : tag("rect", { x: rx - 23, y: -27, width: 46, height: 36, rx: style === "shades" ? 7 : 5, fill, stroke: INK, "stroke-width": strokeW });
  return tag("g", {}, [
    leftLens,
    rightLens,
    tag("line", { x1: lx + 21, y1: -10, x2: rx - 21, y2: -10, stroke: INK, "stroke-width": 3.2 }),
  ]);
}

function buildHeadwear(style: HeadwearStyle, color: string, mode: ViewMode, shift: number): string | null {
  if (style === "none") return null;
  const dark = darkenHex(color, 0.24);
  if (style === "beanie") {
    return tag("g", {}, [
      tag("path", { d: "M -82 -106 Q -78 -176 0 -178 Q 78 -176 82 -106 Z", fill: color }),
      tag("rect", { x: -84, y: -116, width: 168, height: 22, rx: 10, fill: dark }),
      tag("circle", { cx: 0, cy: -182, r: 16, fill: dark }),
    ]);
  }
  if (style === "cap") {
    if (mode === "back") {
      return tag("g", {}, [
        tag("path", { d: "M -80 -104 Q -74 -168 0 -170 Q 74 -168 80 -104 Z", fill: color }),
        tag("rect", { x: -24, y: -114, width: 48, height: 12, rx: 6, fill: dark }),
      ]);
    }
    if (mode === "side") {
      return tag("g", {}, [
        tag("path", { d: "M -78 -104 Q -72 -168 0 -170 Q 68 -168 74 -104 Z", fill: color }),
        tag("path", { d: "M 10 -108 Q 72 -114 106 -94 Q 70 -92 10 -96 Z", fill: dark }),
      ]);
    }
    return tag("g", {}, [
      tag("path", { d: "M -80 -104 Q -74 -168 0 -170 Q 74 -168 80 -104 Z", fill: color }),
      tag("path", { d: `M ${-78 + shift * 0.4} -106 Q ${shift} -122 ${78 + shift * 0.4} -106 Q ${shift} -92 ${-78 + shift * 0.4} -106 Z`, fill: dark }),
    ]);
  }
  return null;
}

function buildHand(skinColor: string, dir: number, slotName: string, crease: string, mode: ViewMode, kid: boolean): string {
  if (kid) {
    if (mode === "side") {
      return tag("g", {}, [
        tag("g", { "data-slot": slotName }),
        tag("ellipse", { cx: 0.5, cy: 1.5, rx: 9.8, ry: 9.4, fill: skinColor }),
        tag("circle", { cx: 4.8, cy: -1.8, r: 4.1, fill: skinColor }),
        tag("path", { d: "M 2.4 -5.4 Q 8.6 -5.0 8.5 -1.4 Q 8.3 2.0 3.2 1.8", fill: "none", stroke: crease, "stroke-width": 1.35, "stroke-linecap": "round" }),
      ]);
    }
    return tag("g", {}, [
      tag("g", { "data-slot": slotName }),
      tag("ellipse", { cx: dir, cy: 1.5, rx: 9.6, ry: 9.4, fill: skinColor }),
      tag("circle", { cx: -5.8 * dir, cy: -1.8, r: 4.2, fill: skinColor }),
      tag("path", { d: `M ${-2.6 * dir} -5.3 Q ${-9.8 * dir} -5.0 ${-9.7 * dir} -1.4 Q ${-9.5 * dir} 2.0 ${-3.8 * dir} 1.8`, fill: "none", stroke: crease, "stroke-width": 1.35, "stroke-linecap": "round" }),
    ]);
  }
  const thumbDir = mode === "side" ? 1 : -dir;
  return tag("g", {}, [
    tag("g", { "data-slot": slotName }),
    tag("path", {
      d: `M ${-7.5 * dir} -3 Q ${-12 * dir} 5 ${-10 * dir} 15 Q ${-5 * dir} 22 ${2 * dir} 22 Q ${10 * dir} 20 ${12 * dir} 11 Q ${13 * dir} 2 ${7.5 * dir} -3 Z`,
      fill: skinColor,
    }),
    tag("circle", { cx: 7.5 * thumbDir, cy: 3.5, r: 4.5, fill: skinColor }),
    tag("path", {
      d: `M ${5.5 * thumbDir} -0.5 Q ${11.5 * thumbDir} 0.5 ${11.2 * thumbDir} 5 Q ${10.5 * thumbDir} 8.2 ${5.8 * thumbDir} 7.2`,
      fill: "none",
      stroke: crease,
      "stroke-width": 1.25,
      "stroke-linecap": "round",
    }),
  ]);
}

function buildNose(x: number, y: number, mode: ViewMode, crease: string, feminine: boolean, skin: string): string | null {
  if (mode === "back") return null;
  if (mode === "side") {
    const wedge = feminine
      ? `M ${x - 2.2} ${y - 8.5} C ${x + 0.3} ${y - 4.8} ${x + 2} ${y - 1.5} ${x + 4.3} ${y + 1.4} C ${x + 5.5} ${y + 3.2} ${x + 3.4} ${y + 5.1} ${x - 1.8} ${y + 4.7} L ${x - 8} ${y + 4.2} Z`
      : `M ${x - 2.2} ${y - 10} C ${x + 0.5} ${y - 5.2} ${x + 3.2} ${y - 1.8} ${x + 6.2} ${y + 1.6} C ${x + 7.9} ${y + 4.2} ${x + 5.2} ${y + 6.5} ${x - 2} ${y + 5.5} L ${x - 10} ${y + 5.2} Z`;
    const line = feminine
      ? `M ${x + 3.8} ${y + 1} C ${x + 5.2} ${y + 3} ${x + 2.9} ${y + 5.1} ${x - 2.2} ${y + 4.2}`
      : `M ${x + 5.5} ${y + 0.9} C ${x + 7.6} ${y + 3.8} ${x + 4.6} ${y + 6.5} ${x - 3} ${y + 5.1}`;
    return tag("g", {}, [
      tag("path", { d: wedge, fill: skin }),
      tag("path", { d: line, fill: "none", stroke: crease, "stroke-width": feminine ? 1.35 : 1.5, "stroke-linecap": "round", "stroke-linejoin": "round" }),
    ]);
  }
  if (feminine) {
    return tag("path", { d: `M ${x - 4.5} ${y + 2} Q ${x} ${y + 5.5} ${x + 4.5} ${y + 2}`, fill: "none", stroke: crease, "stroke-width": 1.5, "stroke-linecap": "round" });
  }
  return tag("path", {
    d: `M ${x} ${y - 6} L ${x} ${y + 1.5} M ${x - 5.5} ${y + 2} Q ${x - 2.2} ${y + 5} ${x} ${y + 3.2} Q ${x + 2.2} ${y + 5} ${x + 5.5} ${y + 2}`,
    fill: "none",
    stroke: crease,
    "stroke-width": 1.5,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });
}

function buildLeg(
  rolePrefix: "l" | "r",
  hipX: number,
  dir: number,
  mode: ViewMode,
  thighH: number,
  shinH: number,
  pantsColor: string,
  pantsDark: string,
  skin: string,
  crease: string,
  shoeColor: string,
  isShorts: boolean,
  kid: boolean,
): string {
  const isSide = mode === "side";
  const fill = isShorts ? skin : pantsColor;
  const seam = isShorts ? crease : pantsDark;
  const hipOuter = kid ? 46 : 48;
  const kneeOuter = kid ? 45 : 38;
  const ankleOuter = kid ? 43 : 30;
  const sideHipW = kid ? 52 : 50;
  const sideKneeW = kid ? 48 : 40;
  const sideAnkleW = kid ? 44 : 31;

  const shoe = tag("g", {}, [
    tag("path", {
      d: isSide
        ? "M -18 8 L 34 8 Q 33 -3 9 -4 Q -16 -3 -18 8 Z"
        : `M ${-15 * dir} 8 L ${23 * dir} 8 Q ${22 * dir} -3 ${4 * dir} -4 Q ${-14 * dir} -3 ${-15 * dir} 8 Z`,
      fill: shoeColor,
    }),
    tag("path", {
      d: isSide ? "M -17 5 L 33 5 L 32 8 L -17 8 Z" : `M ${-14.5 * dir} 5 L ${22.5 * dir} 5 L ${21.5 * dir} 8 L ${-14 * dir} 8 Z`,
      fill: "#ECEFF5",
    }),
  ]);

  if (isSide) {
    const hw0 = sideHipW / 2;
    const hw1 = sideKneeW / 2;
    const hw2 = sideAnkleW / 2;
    const cR = Math.min(20, Math.max(7, hw0 * 0.78));
    const kR = Math.min(16, Math.max(5, hw1 * 0.84));
    const aR = Math.min(8, Math.max(2.5, hw2 * 0.42));
    return joint(`hip-${rolePrefix}`, hipX, 0, [
      tag("path", {
        d: `M ${-hw0} 2 Q ${-hw0} ${-cR} 0 ${-cR} Q ${hw0} ${-cR} ${hw0} 2 L ${hw1} ${thighH} Q ${hw1} ${thighH + kR} 0 ${thighH + kR} Q ${-hw1} ${thighH + kR} ${-hw1} ${thighH} Z`,
        fill,
      }),
      isShorts
        ? tag("path", { d: `M -25 -6 Q 0 -12 25 -6 L 23 ${Math.round(thighH * 0.68)} Q 0 ${Math.round(thighH * 0.72)} -23 ${Math.round(thighH * 0.68)} Z`, fill: pantsColor })
        : null,
      joint(`knee-${rolePrefix}`, 0, thighH, [
        tag("path", {
          d: `M ${-hw1} 0 Q ${-hw1} ${-kR} 0 ${-kR} Q ${hw1} ${-kR} ${hw1} 0 L ${hw2} ${shinH - 1} Q ${hw2} ${shinH + aR - 1} 0 ${shinH + aR - 1} Q ${-hw2} ${shinH + aR - 1} ${-hw2} ${shinH - 1} Z`,
          fill,
        }),
        !isShorts ? tag("rect", { x: -hw2 - 0.5, y: shinH - 5, width: sideAnkleW + 1, height: 5, rx: 1.5, fill: pantsDark }) : null,
        joint(`ankle-${rolePrefix}`, 0, shinH - 2, [shoe]),
      ]),
    ]);
  }

  const hipOffset = Math.abs(hipX);
  const ix0 = dir * (-0.6 - hipOffset);
  const ox0 = dir * (hipOuter - hipOffset);
  const ix1 = dir * (-0.6 - hipOffset);
  const ox1 = dir * (kneeOuter - hipOffset);
  const hipMidX = (ix0 + ox0) / 2;
  const kneeMidHipX = (ix1 + ox1) / 2;
  const cR = Math.min(20, Math.max(7, (Math.abs(ox0 - ix0) / 2) * 0.78));

  const kneeCenterAbs = (-0.6 + kneeOuter) / 2;
  const kneeJointX = dir * (kneeCenterAbs - hipOffset);
  const kx0 = dir * (-0.6 - kneeCenterAbs);
  const kox0 = dir * (kneeOuter - kneeCenterAbs);
  const ax1 = dir * (-0.6 - kneeCenterAbs);
  const aox1 = dir * (ankleOuter - kneeCenterAbs);
  const kR = Math.min(16, Math.max(4.5, (Math.abs(kox0 - kx0) / 2) * 0.84));
  const aR = Math.min(7, Math.max(2.5, (Math.abs(aox1 - ax1) / 2) * 0.42));
  const ankleMidX = (ax1 + aox1) / 2;
  const ankleJointX = dir * (ankleOuter / 2 - kneeCenterAbs);
  const seamHipX = dir * -hipOffset;
  const seamKneeX = dir * -kneeCenterAbs;

  return joint(`hip-${rolePrefix}`, hipX, 0, [
    tag("path", {
      d: `M ${ix0} 2 Q ${ix0} ${-cR} ${hipMidX} ${-cR} Q ${ox0} ${-cR} ${ox0} 2 L ${ox1} ${thighH} Q ${ox1} ${thighH + kR} ${kneeMidHipX} ${thighH + kR} Q ${ix1} ${thighH + kR} ${ix1} ${thighH} Z`,
      fill,
    }),
    tag("line", { x1: seamHipX, y1: 2, x2: seamHipX, y2: thighH + 1, stroke: seam, "stroke-width": 1.4, "stroke-linecap": "round", opacity: "0.88" }),
    isShorts
      ? tag("path", {
          d: `M ${-22 * dir} -6 Q ${3 * dir} -12 ${27 * dir} -5 L ${25 * dir} ${Math.round(thighH * 0.68)} Q ${3 * dir} ${Math.round(thighH * 0.72)} ${-20 * dir} ${Math.round(thighH * 0.68)} Z`,
          fill: pantsColor,
        })
      : null,
    joint(`knee-${rolePrefix}`, kneeJointX, thighH, [
      tag("path", {
        d: `M ${kx0} 0 Q ${kx0} ${-kR} 0 ${-kR} Q ${kox0} ${-kR} ${kox0} 0 L ${aox1} ${shinH - 1} Q ${aox1} ${shinH + aR - 1} ${ankleMidX} ${shinH + aR - 1} Q ${ax1} ${shinH + aR - 1} ${ax1} ${shinH - 1} Z`,
        fill,
      }),
      tag("line", { x1: seamKneeX, y1: 0, x2: seamKneeX, y2: shinH - 2, stroke: seam, "stroke-width": 1.4, "stroke-linecap": "round", opacity: "0.88" }),
      !isShorts ? tag("path", { d: `M ${ax1} ${shinH - 5} L ${aox1} ${shinH - 5} L ${aox1} ${shinH} L ${ax1} ${shinH} Z`, fill: pantsDark }) : null,
      joint(`ankle-${rolePrefix}`, ankleJointX, shinH - 2, [shoe]),
    ]),
  ]);
}

export interface BuildSvgOptions {
  activeView?: ViewMode;
  activeExpression?: string;
  activeMouth?: string;
}

/**
 * Generates a self-contained 4-view Paper-Cutout SVG character rig fully compatible with V2's PixiJS `buildRig()`.
 */
export function buildCharacterSvgString(spec: CharacterSpec, opts: BuildSvgOptions = {}): string {
  const { appearance: app, bodyType, gender } = spec;
  const kid = bodyType === "kid";
  const feminine = gender === "female";
  const activeView: ViewMode = opts.activeView || "front";
  const skin = app.skinColor;
  const skinShadow = darkenHex(skin, 0.14);
  const crease = darkenHex(skin, 0.34);
  const shirtDark = darkenHex(app.shirtColor, 0.22);
  const pantsDark = darkenHex(app.pantsColor, 0.28);
  const shortSleeves = app.shirtStyle === "tee";
  const isHoodie = app.shirtStyle === "hoodie";
  const isShorts = app.pantsStyle === "shorts";

  const thighH = kid ? 22 : 86;
  const shinH = kid ? 18 : 76;
  const hipH = thighH + shinH + 8;
  const torsoTop = kid ? -90 : -126;
  const headY = kid ? -84 : -120;
  const shoulderY = kid ? -80 : -114;
  const upperArmLen = kid ? 30 : 56;
  const lowerArmLen = kid ? 24 : 42;

  const buildView = (mode: ViewMode): string => {
    const isSide = mode === "side";
    const isBack = mode === "back";
    const shift = mode === "three-quarter" ? 9 : 0;
    const hipX = isSide ? 2 : 21;
    const shoulderX = isSide ? 4 : kid ? 46 : 56;

    const makeArm = (prefix: "l" | "r", sx: number, dir: number) => {
      const slot = prefix === "l" ? "prop-slot-l" : "prop-slot-r";
      const armSkin = isSide && prefix === "l" ? skinShadow : skin;
      if (isSide) {
        return joint(`arm-${prefix}`, sx, shoulderY, [
          tag("circle", { cx: 0, cy: 0, r: kid ? 11 : 14, fill: app.shirtColor }),
          tag("rect", { x: -12, y: -8, width: 24, height: shortSleeves ? 24 : upperArmLen + 12, rx: 11, fill: app.shirtColor }),
          shortSleeves ? tag("rect", { x: -10, y: 16, width: 20, height: upperArmLen - 12, rx: 9, fill: armSkin }) : null,
          joint(`elbow-${prefix}`, 0, upperArmLen - 3, [
            tag("rect", { x: -10, y: -8, width: 20, height: lowerArmLen + 9, rx: 9, fill: shortSleeves ? armSkin : app.shirtColor }),
            joint(`hand-${prefix}`, 0, lowerArmLen - 1, [buildHand(armSkin, 1, slot, crease, "side", kid)]),
          ]),
        ]);
      }
      return joint(`arm-${prefix}`, sx, shoulderY, [
        tag("circle", { cx: 0, cy: 0, r: kid ? 10 : 13, fill: app.shirtColor }),
        tag("path", {
          d: `M ${-11 * dir} -3 Q ${dir} -11 ${14 * dir} 1 L ${17 * dir} ${shortSleeves ? 20 : upperArmLen - 3} L ${-4 * dir} ${shortSleeves ? 22 : upperArmLen} Z`,
          fill: app.shirtColor,
        }),
        shortSleeves
          ? tag("path", {
              d: `M ${-3 * dir} 20 L ${14 * dir} 18 L ${16.5 * dir} ${upperArmLen - 3} Q ${16.5 * dir} ${upperArmLen + 5} ${8.5 * dir} ${upperArmLen + 5} Q ${0.5 * dir} ${upperArmLen + 5} ${0.5 * dir} ${upperArmLen - 3} Z`,
              fill: skin,
            })
          : null,
        joint(`elbow-${prefix}`, (kid ? 6 : 9) * dir, upperArmLen - 3, [
          tag("path", {
            d: `M ${-9 * dir} 0 Q ${-9 * dir} -8 0 -8 Q ${9 * dir} -8 ${9 * dir} 0 L ${8 * dir} ${lowerArmLen} Q 0 ${lowerArmLen + 4} ${-8 * dir} ${lowerArmLen} Z`,
            fill: shortSleeves ? skin : app.shirtColor,
          }),
          joint(`hand-${prefix}`, dir, lowerArmLen - 1, [buildHand(skin, dir, slot, crease, mode, kid)]),
        ]),
      ]);
    };

    const hoodieDetail = isHoodie
      ? tag("g", {}, [
          !isBack
            ? tag("path", {
                d: isSide
                  ? `M -10 ${torsoTop + 8} Q 18 ${torsoTop + 18} 38 ${torsoTop + 2} Q 18 ${torsoTop + 28} -16 ${torsoTop + 20} Z`
                  : `M -36 ${torsoTop + 4} Q 0 ${torsoTop + 26} 36 ${torsoTop + 4} Q 26 ${torsoTop + 30} 0 ${torsoTop + 32} Q -26 ${torsoTop + 30} -36 ${torsoTop + 4} Z`,
                fill: shirtDark,
              })
            : tag("path", {
                d: `M -42 ${torsoTop + 2} Q 0 ${torsoTop + 42} 42 ${torsoTop + 2} Q 28 ${torsoTop + 46} 0 ${torsoTop + 48} Q -28 ${torsoTop + 46} -42 ${torsoTop + 2} Z`,
                fill: shirtDark,
              }),
          !isBack && !isSide
            ? tag("path", {
                d: `M -10 ${torsoTop + 26} L -11 ${torsoTop + 58} M 10 ${torsoTop + 26} L 11 ${torsoTop + 58}`,
                fill: "none",
                stroke: "#ECEFF5",
                "stroke-width": 2.4,
                "stroke-linecap": "round",
                opacity: "0.85",
              })
            : null,
          !isBack && !isSide
            ? tag("path", {
                d: `M -28 -36 L 28 -36 L 34 -8 L -34 -8 Z`,
                fill: shirtDark,
                opacity: "0.65",
              })
            : null,
        ])
      : null;

    const torsoShape = tag("g", {}, [
      tag("path", {
        d: isSide
          ? `M -41 ${torsoTop} Q 0 ${torsoTop - 14} 44 ${torsoTop} C 56 ${torsoTop + 32} 56 -36 46 8 Q 0 13 -46 8 C -56 -36 -54 ${torsoTop + 32} -41 ${torsoTop} Z`
          : `M ${kid ? -45 : -50} ${torsoTop} Q 0 ${torsoTop - 16} ${kid ? 45 : 50} ${torsoTop} C ${kid ? 60 : 68} ${torsoTop + 18} ${kid ? 64 : 72} -46 ${kid ? 52 : 58} 8 Q 0 14 ${kid ? -52 : -58} 8 C ${kid ? -64 : -72} -46 ${kid ? -60 : -68} ${torsoTop + 18} ${kid ? -45 : -50} ${torsoTop} Z`,
        fill: app.shirtColor,
      }),
      tag("path", {
        d: isSide
          ? "M -45 -1 Q 0 4 45 -1 L 46 9 Q 0 13 -46 9 Z"
          : `M ${kid ? -51 : -57} -1 Q 0 5 ${kid ? 51 : 57} -1 L ${kid ? 52 : 58} 9 Q 0 14 ${kid ? -52 : -58} 9 Z`,
        fill: shirtDark,
      }),
      hoodieDetail,
    ]);

    const behindHead = buildHairBehind(app.hairStyle, app.hairColor, mode);
    const hair = buildHairFront(app.hairStyle, app.hairColor, mode, shift);
    const headwear = buildHeadwear(app.headwear, app.headwearColor, mode, shift);

    let head: string;
    if (isBack) {
      head = joint("head", 0, headY, [
        behindHead,
        tag("ellipse", { cx: -78, cy: -75, rx: 7.5, ry: 12, fill: skin }),
        tag("ellipse", { cx: 78, cy: -75, rx: 7.5, ry: 12, fill: skin }),
        tag("ellipse", { cx: 0, cy: -78, rx: 78, ry: 78, fill: app.hairStyle === "bald" ? skin : app.hairColor }),
        hair,
        headwear,
      ]);
    } else {
      const { eyes, brows } = buildEyesAndBrows({
        clipPrefix: `ec-${spec.id}-${mode}`,
        leftX: -20 + shift,
        rightX: isSide ? 51 : 20 + shift,
        y: -8,
        eyeRx: 19,
        eyeRy: 22.5,
        pupilR: 3.0,
        skinColor: skin,
        skinShadow,
        browColor: app.hairColor,
        feminine,
        mode,
      });
      const beard = buildBeard(app.beardStyle, app.beardColor, mode, shift);
      const glasses = buildGlasses(app.glasses, mode, shift);
      const nose = !kid ? buildNose(isSide ? 77 : shift, 10, mode, crease, feminine, skin) : null;
      const mouth = buildMouthLibrary(isSide ? 56 : shift, 38, 0.76, isSide);

      head = joint("head", 0, headY, [
        behindHead,
        !isSide ? tag("ellipse", { cx: -78, cy: -75, rx: 7.5, ry: 12, fill: skin }) : null,
        !isSide && mode !== "three-quarter" ? tag("ellipse", { cx: 78, cy: -75, rx: 7.5, ry: 12, fill: skin }) : null,
        tag("ellipse", { cx: 0, cy: -78, rx: 78, ry: 78, fill: skin }),
        tag("g", { transform: "translate(0, -78)" }, [beard, eyes, nose, mouth, glasses]),
        hair,
        isSide ? tag("ellipse", { cx: -14, cy: -73, rx: 7.5, ry: 11.5, fill: skin }) : null,
        tag("g", { transform: "translate(0, -78)" }, [brows]),
        headwear,
      ]);
    }

    const armL = makeArm("l", -shoulderX, -1);
    const armR = makeArm("r", shoulderX, 1);
    const torso = joint(
      "torso",
      0,
      0,
      isSide ? [armL, torsoShape, head, armR] : isBack ? [armL, armR, torsoShape, head] : [torsoShape, armL, armR, head],
    );

    const body = joint("body", 0, -hipH, [
      buildLeg("l", -hipX, -1, mode, thighH, shinH, app.pantsColor, pantsDark, skin, crease, app.shoeColor, isShorts, kid),
      buildLeg("r", hipX, 1, mode, thighH, shinH, app.pantsColor, pantsDark, skin, crease, app.shoeColor, isShorts, kid),
      torso,
    ]);

    const visible = mode === activeView;
    return tag("g", { "data-view": mode, opacity: visible ? "1" : "0", display: visible ? "inline" : "none" }, [body]);
  };

  const viewBoxTop = kid ? -350 : -472;
  const viewBoxHeight = kid ? 380 : 502;
  const viewBoxWidth = 224;

  let svg = tag(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: `${-viewBoxWidth / 2} ${viewBoxTop} ${viewBoxWidth} ${viewBoxHeight}`,
    },
    [
      tag(
        "g",
        {
          id: `${spec.id}-rig`,
          "data-rig": spec.id,
          "data-age-group": bodyType,
          "data-hip-height": hipH,
          "data-style": "lumo-paper-cutout-v2",
          "data-active-view": activeView,
          "data-expression": opts.activeExpression || "neutral",
          "data-mouth": opts.activeMouth || "closed",
        },
        [
          tag("ellipse", { "data-joint": "shadow", cx: 0, cy: 8, rx: 66, ry: 10, fill: "rgba(13, 27, 46, 0.16)" }),
          tag("g", {}, [
            buildView("front"),
            buildView("three-quarter"),
            buildView("side"),
            buildView("back"),
          ]),
        ],
      ),
    ],
  );

  // Optional static preview override for live Character Studio tester
  if (opts.activeExpression && opts.activeExpression !== "neutral") {
    svg = svg.replace(/data-expr="neutral" opacity="1"/g, 'data-expr="neutral" opacity="0"');
    svg = svg.replace(new RegExp(`data-expr="${opts.activeExpression}" opacity="0"`, "g"), `data-expr="${opts.activeExpression}" opacity="1"`);
  }
  if (opts.activeMouth && opts.activeMouth !== "closed") {
    svg = svg.replace(/data-mouth-state="closed" opacity="1"/g, 'data-mouth-state="closed" opacity="0"');
    svg = svg.replace(new RegExp(`data-mouth-state="${opts.activeMouth}" opacity="0"`, "g"), `data-mouth-state="${opts.activeMouth}" opacity="1"`);
  }

  return svg;
}
