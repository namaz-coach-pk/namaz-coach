// Same maths as features.py and rules.py (Python version), ported to JavaScript.
// Landmark indices are the same 33 MediaPipe Pose landmarks.
export const IDX = { NOSE: 0,
  LEFT: [11, 13, 15, 23, 25, 27],   // shoulder, elbow, wrist, hip, knee, ankle
  RIGHT: [12, 14, 16, 24, 26, 28] };

export const FEATURES = ["back_incl", "hip", "knee", "elbow", "elbow_lift", "head_hand", "hip_h", "hip_knee", "head_h"];

export function angle(a, b, c) {
  const ba = [a[0] - b[0], a[1] - b[1]], bc = [c[0] - b[0], c[1] - b[1]];
  const dot = ba[0] * bc[0] + ba[1] * bc[1];
  const cos = dot / (Math.hypot(ba[0], ba[1]) * Math.hypot(bc[0], bc[1]) + 1e-9);
  return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
}

export function incl(p1, p2) {
  return Math.atan2(Math.abs(p2[1] - p1[1]), Math.abs(p2[0] - p1[0]) + 1e-9) * 180 / Math.PI;
}

export function pickSide(lm) {
  const vl = IDX.LEFT.reduce((s, i) => s + (lm[i].visibility ?? 0), 0);
  const vr = IDX.RIGHT.reduce((s, i) => s + (lm[i].visibility ?? 0), 0);
  return vl >= vr ? IDX.LEFT : IDX.RIGHT;
}

export function getFeatures(lm) {
  const side = pickSide(lm);
  const [sh, el, wr, hp, kn, an] = side.map(i => [lm[i].x, lm[i].y]);
  const nose = [lm[IDX.NOSE].x, lm[IDX.NOSE].y];
  const body = Math.hypot(sh[0] - hp[0], sh[1] - hp[1]) + 1e-9;
  return {
    back_incl: incl(sh, hp),
    hip: angle(sh, hp, kn),
    knee: angle(hp, kn, an),
    elbow: angle(sh, el, wr),
    elbow_lift: (wr[1] - el[1]) / body,
    head_hand: Math.abs(nose[0] - wr[0]) / body,
    hip_h: (an[1] - hp[1]) / body,
    hip_knee: (kn[1] - hp[1]) / body,
    head_h: (an[1] - nose[1]) / body,
  };
}

export function check(pose, f) {
  const errors = [];
  if (pose === "ruku") {
    if (f.back_incl > 24) errors.push("Bend more, keep back flat");
    if (f.knee < 145) errors.push("Straighten your knees");
    if (f.elbow < 150) errors.push("Keep arms straight");
  } else {
    if (f.hip_h < 0.37) errors.push("Raise hips, lift elbows");
  }
  return errors;
}
