// Component design space. X and Z span [-50,50]. Y starts at the support face.
// Instructions stay compact across the Engine port boundary.
export function layout(detail) {
  const parts = [];
  const put = (kind, w, h, d, x = 0, y = 0, z = 0, m = 0, taper = 1) =>
    parts.push([kind, w, h, d, x, y, z, m, taper]);
  const shape =
    (k) =>
    (...a) =>
      put(k, ...a);
  const [b, r, f, o, s, h, v, t] = [
    "box",
    "round",
    "disc",
    "loop",
    "soft",
    "hollow",
    "tube",
    "ring",
  ].map(shape);
  const both = (fn) => [-1, 1].forEach(fn);
  const row = (count, span, fn) => {
    for (let i = 0; i < count; i++)
      fn(count === 1 ? 0 : (i / (count - 1) - 0.5) * span, i);
  };
  function rail(x, y, z, X, Y, Z, width, m = 1) {
    parts.push(["rail", x, y, z, X, Y, Z, m, width]);
  }
  return { parts, b, r, f, o, s, h, v, t, both, row, rail, n: detail };
}
// Shape vocabulary. Each operation appends editable local geometry.
// Dimensions here are proportions. The part assembly is normalized to authored cm.
const tau = 2 * Math.PI;
// A part may specify a local fit envelope after @: width, height, depth,
// optional center X, support Y, center Z, palette index. Only trusted shape
// names enter the resolver. Never interpret an expression from a document.
export function validateForm(token) {
  if (
    !/^[a-z]+(?::([1-9]|1[0-9]|2[0-4]))?(?:@-?\d+(?:,-?\d+){2,6})?$/.test(token)
  )
    throw Error("Invalid operation " + token);
  const [, target] = token.split("@");
  if (target) {
    const values = target.split(",").map(Number);
    if (
      values.some(
        (v, i) =>
          Math.abs(v) > 400 ||
          (i < 3 && v < 1) ||
          (i === 6 && (v < 0 || v > 3)),
      )
    )
      throw Error("Invalid component dimensions " + token);
  }
}
function place(token, pen) {
  const [op, args] = token.split("@");
  const [w, h, d, x = 0, y = 0, z = 0, m] = args.split(",").map(Number);
  const local = layout(pen.n);
  component(op, local);
  const lo = [Infinity, Infinity, Infinity],
    hi = [-Infinity, -Infinity, -Infinity];
  function include(a) {
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], a[i]);
      hi[i] = Math.max(hi[i], a[i]);
    }
  }
  for (const [kind, W, H, D, X, Y, Z, , T] of local.parts) {
    if (kind === "rail") {
      include([W, H, D]);
      include([X, Y, Z]);
    } else {
      const f = Math.max(1, T);
      include([X - (W * f) / 2, Y, Z - (D * f) / 2]);
      include([X + (W * f) / 2, Y + H, Z + (D * f) / 2]);
    }
  }
  const scale = [w, h, d].map((v, i) => v / Math.max(hi[i] - lo[i], 0.01));
  const point = (a, b, c) =>
    [a, b, c].map(
      (v, i) => (v - lo[i]) * scale[i] + [x - w / 2, y, z - d / 2][i],
    );
  for (const [kind, W, H, D, X, Y, Z, M, T] of local.parts) {
    const rail = kind === "rail";
    const a = rail
      ? point(W, H, D)
      : [W * scale[0], H * scale[1], D * scale[2]];
    const b = point(X, Y, Z);
    pen.parts.push([
      kind,
      ...a,
      ...b,
      m ?? M,
      rail ? T * Math.min(...scale.filter((n) => n > 0)) : T,
    ]);
  }
}

export function component(name, pen) {
  validateForm(name);
  if (name.includes("@")) return place(name, pen);
  const { b, r, f, o, s, h, v, t, both, row, rail, n } = pen;
  const [op, argument] = name.split(":");
  const N = Number(argument) || n + 1;
  const corners = (fn, x = 40, z = 40) =>
    both((i) => both((j) => fn(x * i, z * j)));
  const slab = (y = 88, d = 98) => b(100, 10, d, 0, y);
  const mat = (y = 0) => b(100, 100, 100, 0, y);
  const cap = (y = 90, w = 100) => r(w, 9, w, 0, y, 0, 1);
  const post = (x, y, z, a = 8, l = 70, m = 1) => r(a, l, a, x, y, z, m);
  const handle = (y = 60, z = 52) => {
    both((i) => b(4, 6, 10, 18 * i, y, z, 2));
    b(40, 5, 4, 0, y, z + 6, 1);
  };
  const knob = (x, y, z) => s(9, 9, 8, x, y, z, 2);
  const wall = (y = 0, height = 100) => {
    both((i) => b(6, height, 98, 47 * i, y));
    b(90, height, 5, 0, y, -46);
    b(90, 5, 98, 0, y);
  };
  const legs = (end) =>
    corners(
      (x, z) => rail(x, 0, z, x * (0.89 + 0.04 * n), end, z * 0.91, 7),
      39,
      39,
    );
  const hatch = (x, y, w, d, z = 51) => {
    b(w, d, 3, x, y, z, 3);
    b(w * 0.88, d * 0.85, 2, x, y + d * 0.075, z + 2, 1);
  };
  const bars = (count, x, y, w, hgt, z, m = 1) =>
    row(count, w, (p) => b(2, hgt, 3, x + p, y, z, m));
  const stripe = (y, m = 2) => b(98, 4, 102, 0, y, 0, m);
  const onFront = (w, d, x, y, m) => f(w, w, d, x, y, 51, m);
  switch (op) {
    case "panel":
      b(100, 100, 100);
      break;
    case "frame":
      both((i) => {
        b(9, 100, 100, 45 * i);
        b(82, 9, 100, 0, 45 + 45 * i);
      });
      break;
    case "tray":
      wall(0, 75);
      b(90, 60, 5, 0, 0, 47);
      break;
    case "plank":
      row(N, 90 - 90 / N, (p) => b(98, 10, 89 / N, 0, 89, p));
      break;
    case "feet":
      corners((x, z) => r(13, 9, 13, x, -7, z, 1));
      break;
    case "legs":
      legs(90);
      break;
    case "sled":
      both((i) => {
        b(6, 5, 91, 39 * i);
        both((j) => b(6, 91, 6, 39 * i, 2, 42 * j));
      });
      break;
    case "pedestal":
      r(77, 8, 77, 0, 0, 0, 1, 0.76);
      post(0, 5, 0, 15, 85);
      r(46, 7, 46, 0, 83, 0, 1, 1.25);
      break;
    case "trestle":
      both((i) => {
        both((j) => rail(i * 36, 0, j * 45, i * 36, 90, 0, 8));
        b(8, 8, 80, 36 * i, 82);
      });
      b(76, 6, 7, 0, 40);
      break;
    case "wheelbase":
      for (let i = 0; i < 5; i++) {
        let a = (i * 2 * Math.PI) / 5;
        rail(0, 11, 0, 43 * Math.cos(a), 4, 43 * Math.sin(a), 5);
        s(9, 8, 9, 43 * Math.cos(a), 0, 43 * Math.sin(a), 1);
      }
      post(0, 9, 0, 10, 41);
      break;
    case "seat":
      legs(46);
      b(100, 9, 100, 0, 44);
      break;
    case "roundseat":
      r(96, 12, 96, 0, 44);
      break;
    case "chair":
      b(97, 9, 93, 0, 44);
      break;
    case "pad":
      b(93, 10, 88, 0, 52, 0, 3);
      break;
    case "back":
      b(96, 52, 10, 0, 49, -43);
      break;
    case "slatted":
      both((i) => b(7, 51, 8, 42 * i, 49, -43));
      b(92, 7, 9, 0, 94, -43);
      bars(N, 0, 50, 60, 46, -43, 0);
      break;
    case "arms":
      both((i) => {
        b(7, 24, 7, 45 * i, 48, 31);
        b(10, 7, 87, 45 * i, 69, -3);
      });
      break;
    case "upholstery":
      b(83, 46, 20, 0, 53, -34, 3);
      both((i) => b(18, 31, 94, 46 * i, 43, 0, 3));
      break;
    case "sofa":
      b(99, 28, 98, 0, 7);
      b(98, 64, 17, 0, 33, -41);
      row(N, 84 - 84 / N, (p) => {
        b(82 / N, 15, 73, p, 34, 6, 3);
        b(82 / N, 43, 17, p, 48, -26, 3);
      });
      both((i) => b(11, 38, 90, 46 * i, 29));
      break;
    case "rocker":
      both((i) => {
        rail(i * 40, 4, -39, i * 40, -3, 0, 5);
        rail(i * 40, -3, 0, i * 40, 4, 52, 5);
      });
      break;
    case "top":
      slab();
      break;
    case "roundtop":
      r(100, 10, 100, 0, 88);
      break;
    case "lower":
      slab(23, 90);
      break;
    case "cross":
      rail(-39, 10, -36, 39, 80, -36, 5, 1);
      rail(39, 10, -37, -39, 80, -37, 5);
      break;
    case "apron":
      b(82, 16, 82, 0, 73, 0, 0);
      break;
    case "desk":
      b(37, 81, 84, 26, 9, 0);
      row(N, 60, (p) => {
        b(36, 58 / N, 5, 26, 44 + p, 43, 3);
        knob(26, 44 + p, 46);
      });
      break;
    case "hutch":
      wall(97, 60);
      b(100, 5, 96, 0, 155);
      break;
    case "cabinet":
      wall();
      b(98, 5, 100, 0, 95);
      break;
    case "doors":
      row(N, 86 - 86 / N, (p, i) => {
        b(84 / N, 91, 6, p, 4, 47, 3);
        knob(p + ((i % 2 ? -1 : 1) * 25) / N, 46, 52);
      });
      break;
    case "glass":
      row(N, 83 - 83 / N, (p) => hatch(p, 3, 82 / N, 94, 47));
      break;
    case "shelves":
      row(N, 76 - 76 / N, (p) => b(96, 4, 94, 0, 48 + p));
      break;
    case "drawers":
      row(N, 88 - 88 / N, (p) => {
        b(91, 84 / N, 6, 0, 50 + p - 42 / N, 47, 3);
        handle(49 + p, 53);
      });
      break;
    case "divider":
      row(N, 70 - 70 / N, (p) => b(4, 90, 90, p, 5));
      break;
    case "bed":
      b(100, 26, 100, 0, 12);
      b(98, 21, 97, 0, 36, 0, 2);
      b(100, 79, 8, 0, 9, -46);
      row(N, 86 - 86 / N, (p) => s(80 / N, 19, 23, p, 55, -26, 3));
      break;
    case "canopy":
      corners((x, z) => post(x, 10, z, 4, 140), 48, 46);
      b(100, 4, 100, 0, 148);
      break;
    case "rung":
      both((i) => b(7, 103, 10, i * 41));
      row(N, 80, (p) => b(80, 5, 9, 0, 47 + p));
      break;
    case "hoop":
      o(96, 100, 35);
      break;
    case "stand":
      r(83, 8, 87, 0, 0, 0, 1);
      post(0, 6, 0, 12, 80);
      break;
    case "rack":
      both((i) => b(7, 96, 10, 45 * i, 0));
      b(98, 6, 10, 0, 92);
      row(N, 72, (p) => b(5, 11, 28, p, 83, 11, 2));
      break;
    case "pole":
      post(0, 0, 0, 22, 100);
      break;
    case "hooks":
      row(N, 82, (p) => {
        b(6, 8, 38, p, 65, 18, 2);
        b(6, 21, 6, p, 65, 35, 2);
      });
      break;
    case "rail":
      b(100, 12, 16, 0, 61);
      break;
    case "chest":
      wall(0, 78);
      b(92, 78, 6, 0, 0, 47);
      b(104, 14, 105, 0, 77, 0, 3);
      b(13, 23, 7, 0, 64, 51, 2);
      break;
    case "crate":
      corners((x, z) => b(9, 100, 9, x, 0, z), 43, 42);
      b(92, 6, 89);
      row(N, 86 - 86 / N, (p) =>
        both((i) => {
          b(99, 78 / N, 6, 0, 46 + p - 35 / N, i * 45);
          b(6, 78 / N, 80, i * 45, 46 + p - 35 / N);
        }),
      );
      break;
    case "straps":
      both((i) => b(9, 102, 103, i * 29, 0, 0, 1));
      break;
    case "cover":
      b(103, 12, 104, 0, 94, 0, 3);
      break;
    case "carry":
      o(55, 49, 15, 0, 79, 0, 1);
      break;
    case "grip":
      handle(65);
      break;
    case "lid":
      cap(95, 102);
      break;
    case "knob":
      s(19, 13, 19, 0, 99, 0, 2);
      break;
    case "band":
      r(101, 7, 101, 0, 61, 0, 2);
      break;
    case "bands":
      row(N, 70, (p) => r(101, 3, 101, 0, 48 + p, 0, 2));
      break;
    case "tub":
      h(80, 100, 80, 0, 0, 0, 0, 1.25);
      break;
    case "bin":
      h(100, 100, 100);
      break;
    case "cylinder":
      r(100, 100, 100);
      break;
    case "knit":
      row(N, 83, (p) => t(106, 5, 106, 0, 49 + p, 0, 3));
      break;
    case "sidehandles":
      both((i) => o(30, 38, 14, 51 * i, 47, 0, 1));
      break;
    case "loop":
      o(45, 75, 17, 48, 12, 0, 0);
      break;
    case "bail":
      o(114, 132, 12, 0, 24, 0, 1);
      break;
    case "bottle":
      r(88, 61, 88);
      r(88, 18, 88, 0, 59, 0, 0, 0.45);
      r(39, 20, 39, 0, 76);
      r(45, 9, 45, 0, 92, 0, 2);
      break;
    case "jug":
      h(85, 94, 85, 0, 0, 0, 0, 0.66);
      o(50, 70, 12, 37, 13);
      break;
    case "flask":
      r(96, 77, 61);
      r(96, 9, 61, 0, 76, 0, 0, 0.5);
      r(49, 15, 32, 0, 84, 0, 2);
      break;
    case "neck":
      h(48, 38, 48, 0, 65, 0, 0, 1.3);
      break;
    case "bulb":
      s(100, 80, 100);
      break;
    case "finial":
      s(25, 22, 25, 0, 93, 0, 2);
      break;
    case "label":
      b(62, 31, 11, 0, 26, 44, 2);
      b(41, 4, 4, 0, 45, 47, 3);
      break;
    case "seal":
      f(28, 26, 7, 0, 45, 50, 2);
      break;
    case "pump":
      post(0, 98, 0, 17, 15);
      b(61, 8, 18, 20, 110, 0, 1);
      break;
    case "spray":
      b(77, 18, 30, 20, 94, 0, 3);
      rail(20, 102, 0, 38, 86, 0, 7);
      break;
    case "pot":
      h(88, 77, 88, 0, 0, 0, 0, 1.09);
      t(104, 10, 104, 0, 71, 0, 2);
      break;
    case "sauce":
      r(98, 13, 98, 0, 76, 0, 3, 0.66);
      s(19, 11, 19, 0, 87, 0, 1);
      break;
    case "pan":
      h(86, 79, 86, 0, 0, 0, 0, 1.18);
      b(88, 15, 17, 85, 56, 0, 1);
      f(13, 13, 18, 121, 57, 0, 2);
      break;
    case "spout":
      rail(-30, 38, 0, -74, 93, 0, 19, 0);
      break;
    case "dish":
      h(66, 100, 66, 0, 0, 0, 0, 1.5);
      break;
    case "ringfoot":
      r(53, 17, 53, 0, -11, 0, 1);
      break;
    case "stem":
      post(0, -78, 0, 14, 84, 2);
      r(78, 8, 78, 0, -80, 0, 2);
      break;
    case "grate":
      row(N, 76, (p) => b(3, 34, 88, p, 9, 0, 1));
      break;
    case "grid":
      row(N, 78, (p) => {
        b(4, 73, 88, p, 4);
        b(88, 73, 4, 0, 4, p);
      });
      break;
    case "mould":
      row(N, 80, (p) => h(73 / N, 50, 68, p, 70, 0, 3));
      break;
    case "paper":
      b(90, 97, 85);
      b(93, 5, 90, 0, 95, 0, 1);
      b(93, 5, 90, 0, -1, 0, 1);
      break;
    case "parcel":
      mat();
      stripe(66);
      b(12, 104, 103, 0, -2, 0, 2);
      break;
    case "fold":
      b(98, 83, 96);
      b(98, 14, 96, 0, 81, 0, 0, 0.2);
      b(100, 7, 12, 0, 94, 0, 3);
      break;
    case "light":
      s(40, 33, 40, 0, 60, 0, 2);
      break;
    case "shade":
      h(90, 44, 90, 0, 58, 0, 3, 0.66);
      break;
    case "cone":
      r(92, 42, 92, 0, 60, 0, 0, 0.15);
      break;
    case "cage":
      row(N, 80, (p) => rail(p, 55, -26, p, 97, -26, 3));
      t(92, 6, 92, 0, 55, 0, 1);
      t(92, 6, 92, 0, 95, 0, 1);
      break;
    case "pendant":
      post(0, 86, 0, 6, 80);
      r(42, 8, 42, 0, 162, 0, 1);
      break;
    case "joint":
      r(83, 6, 87, 0, 0, 0, 1);
      rail(-13, 5, 0, -39, 53, 0, 8);
      rail(-39, 53, 0, 0, 89, 0, 7);
      f(16, 16, 14, -39, 45, 0, 2);
      break;
    case "fan":
      for (let i = 0; i < N; i++) {
        let a = (i * tau) / N;
        rail(0, 80, 0, 70 * Math.cos(a), 80, 70 * Math.sin(a), 10, 0);
      }
      break;
    case "barlight":
      b(100, 28, 46, 0, 68, 0, 1);
      row(N, 79, (p) => s(68 / N, 23, 22, p, 55, 0, 2));
      break;
    case "wallmount":
      b(43, 81, 11, 0, 19, -53, 1);
      b(13, 11, 66, 0, 40, -25);
      break;
    case "globe":
      s(83, 81, 83, 0, 18, 0, 2);
      break;
    case "column":
      r(56, 90, 56, 0, 0, 0, 0, 0.85);
      break;
    case "candle":
      r(32, 68, 32, 0, 20, 0, 2);
      s(11, 23, 11, 0, 85, 0, 3);
      break;
    case "fabric":
      b(100, 100, 96, 0, 0, 0, 3);
      both((i) => b(4, 101, 97, i * 45, 0, 0, 2));
      break;
    case "folds":
      row(N, 88 - 88 / N, (p, i) => s(133 / N, 103, 40, p, 0, (i % 2) * 15, 3));
      break;
    case "fringe":
      row(9 + N, 94, (p) => b(3, 25, 8, p, -23, 0, 2));
      break;
    case "pillow":
      s(100, 100, 100, 0, 0, 0, 3);
      break;
    case "seam":
      t(100, 9, 100, 0, 46, 0, 2);
      break;
    case "quilt":
      row(N, 100 - 100 / N, (x) =>
        row(N, 100 - 100 / N, (z) => s(120 / N, 55, 120 / N, x, 56, z, 3)),
      );
      break;
    case "roll":
      f(99, 100, 100, 0, 0, 0, 3);
      v(60, 61, 9, 0, 20, 48, 2);
      break;
    case "tuck":
      b(99, 26, 105, 0, 67, 0, 0);
      break;
    case "tabs":
      row(N, 76, (x) => o(73 / N, 33, 23, x, 85, 0, 0));
      break;
    case "bow":
      both((i) => s(53, 72, 52, 22 * i, 17, 0, 3));
      b(23, 60, 60, 0, 21, 0, 2);
      break;
    case "screen":
      b(100, 96, 18, 0, 0, 0, 1);
      b(92, 81, 4, 0, 10, 9, 3);
      break;
    case "portrait":
      b(90, 87, 10, 0, 7, 0, 3);
      s(32, 32, 8, 0, 42, 4, 2);
      s(61, 30, 8, 0, 18, 4, 2);
      break;
    case "clock":
      f(96, 96, 32, 0, 2);
      f(86, 86, 5, 0, 7, 16, 2);
      rail(0, 50, 20, 0, 83, 20, 4);
      rail(0, 50, 21, 23, 39, 21, 4);
      break;
    case "bells":
      both((i) => s(39, 29, 35, i * 33, 86, 0, 2));
      break;
    case "base":
      b(100, 13, 100, 0, 0, 0, 1);
      break;
    case "disc":
      f(98, 98, 21);
      break;
    case "star":
      for (let i = 0; i < N; i++) {
        const a = (tau * i) / N;
        rail(0, 50, 0, 46 * Math.sin(a), 50 + 46 * Math.cos(a), 0, 10, 2);
      }
      break;
    case "leaf":
      s(48, 77, 23, 0, 18, 0, 3);
      rail(0, 0, 12, 0, 91, 12, 4);
      break;
    case "flowers":
      row(N, 71, (x) => {
        rail(0, 71, 0, x, 123 - Math.abs(x) / 2, 0, 3, 3);
        s(28, 26, 26, x, 115 - Math.abs(x) / 2, 0, 2);
      });
      break;
    case "arch":
      o(100, 151, 75, 0, -40);
      b(98, 41, 82, 0, -40);
      break;
    case "shaft":
      post(0, 0, 0, 14, 76, 2);
      break;
    case "tool":
      r(27, 46, 30, 0, 0, 0, 1, 0.86);
      post(0, 41, 0, 10, 40, 2);
      r(29, 6, 32, 0, 36, 0, 3);
      break;
    case "blade":
      b(72, 59, 12, 28, 42, 0, 2, 0.63);
      break;
    case "fork":
      b(91, 8, 16, 0, 67, 0, 2);
      row(N, 78, (x) => b(56 / N, 29, 13, x, 72, 0, 2, 0.42));
      break;
    case "spoon":
      s(83, 43, 24, 0, 59, 0, 2);
      break;
    case "brush":
      b(100, 12, 46, 0, 70);
      row(N + 3, 85, (p) => b(80 / (N + 3), 22, 38, p, 80, 0, 3));
      break;
    case "spade":
      b(92, 45, 16, 0, 55, 0, 2, 0.71);
      break;
    case "circle":
      o(88, 50, 14, 0, 54, 0, 2);
      break;
    case "whisk":
      row(N, 24, (x) => o(63, 42, 12, x, 60, 0, 2));
      break;
    case "hammer":
      b(93, 18, 41, 0, 77, 0, 2);
      b(16, 26, 47, -42, 73, 0, 1);
      break;
    case "bit":
      r(16, 27, 16, 0, 74, 0, 2, 0.22);
      break;
    case "driver":
      b(25, 21, 9, 0, 77, 0, 2, 0.56);
      break;
    case "jaw":
      both((i) => {
        rail(0, 70, 0, i * 30, 87, 0, 11, 2);
        b(13, 15, 13, i * 30, 83, 0, 2);
      });
      break;
    case "grips":
      both((i) => {
        rail(0, 72, 0, 25 * i, 6, 0, 13, 1);
      });
      f(16, 13, 16, 0, 60, 0, 2);
      break;
    case "scissors":
      both((i) => {
        o(35, 34, 9, i * 17, 0);
        rail(i * 17, 30, 0, -i * 22, 94, 0, 5, 2);
      });
      f(11, 11, 12, 0, 50, 0, 1);
      break;
    case "teeth":
      row(N + 6, 41, (x) => b(2, 6, 15, x + 24, 45, 0, 1));
      break;
    case "wheel":
      v(95, 90, 24, 0, 8, 0, 1);
      break;
    case "spokes":
      for (let i = 0; i < N; i++) {
        const a = (tau * i) / N;
        rail(0, 53, 0, 41 * Math.sin(a), 53 + 41 * Math.cos(a), 0, 4, 2);
      }
      break;
    case "caster":
      corners((x, z) => f(14, 17, 14, x, -10, z, 1));
      break;
    case "machine":
      b(100, 95, 87);
      b(102, 8, 90, 0, 92, 0, 1);
      b(98, 5, 86, 0, -3, 0, 1);
      break;
    case "door":
      hatch(0, 6, 90, 69, 43);
      handle(68, 47);
      break;
    case "port":
      f(71, 70, 9, 0, 10, 45, 2);
      f(59, 57, 5, 0, 17, 51, 1);
      break;
    case "dials":
      row(N, 76, (x) => f(51 / N, 11, 10, x, 80, 47, 2));
      break;
    case "vents":
      row(N + 2, 50, (p) => b(75, 4, 6, 0, 42 + p, 44, 1));
      break;
    case "display":
      hatch(-12, 63, 58, 24, 43);
      break;
    case "keypad":
      row(3, 50, (y) => row(N, 61, (x) => b(42 / N, 15, 8, x, 34 + y, 47, 2)));
      break;
    case "buttons":
      row(N, 65, (x) => f(13, 9, 7, x, 14, 45, 3));
      break;
    case "drivers":
      row(N, 68 - 68 / N, (p) => {
        f(85 / N, 61 / N, 9, p, 44 - 27 / N, 46, 1);
        f(42 / N, 32 / N, 7, p, 44 - 14 / N, 51, 2);
      });
      break;
    case "lens":
      f(64, 62, 49, 0, 15, 59, 1);
      v(61, 59, 14, 0, 16, 82, 2);
      f(44, 42, 6, 0, 25, 84, 3);
      break;
    case "levers":
      row(N, 70, (x) => {
        b(6, 62, 4, x, 18, 45, 1);
        b(14, 9, 7, x, 41 + x / 2, 49, 2);
      });
      break;
    case "antenna":
      post(-32, 94, 0, 4, 48);
      break;
    case "tap":
      post(0, 55, 38, 13, 20, 2);
      b(15, 9, 46, 0, 67, 58, 2);
      post(0, 54, 78, 10, 16);
      break;
    case "press":
      b(85, 12, 100);
      b(24, 90, 53, -29, 9);
      b(85, 17, 58, 0, 79);
      post(21, 60, 0, 23, 28);
      break;
    case "cup":
      h(48, 49, 67, 20, 10, 0, 3);
      break;
    case "slots":
      row(N, 66, (p) => b(75, 4, 10, 0, 99, p, 1));
      break;
    case "motor":
      r(99, 53, 95, 0, 0, 0, 1);
      f(24, 25, 8, 0, 15, 46, 2);
      break;
    case "pitcher":
      h(60, 73, 60, 0, 50, 0, 3, 1.35);
      o(48, 60, 10, 36, 56);
      break;
    case "dial":
      onFront(26, 11, 0, 42, 2);
      break;
    case "standbase":
      b(80, 8, 67, 0, -29, 0, 1);
      post(0, -25, 0, 19, 46);
      break;
    case "keyboard":
      b(105, 10, 73, 0, -9, 37, 1);
      row(N, 50, (z) => row(10, 86, (x) => b(7, 4, 42 / N, x, 0, 37 + z, 2)));
      break;
    case "plug":
      both((i) => post(i * 19, 95, 0, 8, 21, 2));
      break;
    case "flap":
      b(100, 39, 26, 0, 60, 43, 3, 0.85);
      knob(0, 60, 58);
      break;
    case "pack":
      b(95, 92, 69);
      b(96, 11, 71, 0, 85, 0, 3);
      both((i) => b(9, 90, 76, i * 28, 0, 0, 1));
      break;
    case "pockets":
      row(N, 86 - 86 / N, (p) => {
        b(80 / N, 42, 25, p, 10, 41, 3);
        b(81 / N, 9, 26, p, 44, 43, 1);
      });
      break;
    case "zip":
      row(N, 85 - 85 / N, (x) => b(4, 8, 8, x, 89, 37, 2));
      break;
    case "strap":
      o(104, 130, 14, 0, 41, 0, 1);
      break;
    case "trolley":
      both((i) => post(i * 22, 86, -29, 6, 55));
      b(56, 9, 9, 0, 136, -29, 1);
      break;
    case "satchel":
      b(100, 98, 75, 0, 0, 0, 0, 0.87);
      b(85, 12, 75, 0, 84, 0, 1);
      break;
    case "drawstring":
      r(89, 84, 90, 0, 0, 0, 0, 0.79);
      r(66, 17, 66, 0, 80, 0, 0, 1.16);
      t(77, 6, 78, 0, 81, 0, 1);
      break;
    case "wings":
      both((i) => b(22, 69, 55, i * 49, 17, 0, 3));
      break;
    case "shirt":
      b(65, 80, 46, 0, 0, 0, 0, 1.14);
      both((i) => rail(30 * i, 74, 0, 55 * i, 74 - N * 7, 0, 23, 0));
      t(37, 14, 42, 0, 75, 0, 1);
      break;
    case "collar":
      both((i) => rail(18 * i, 80, 21, 6 * i, 66, 25, 9, 2));
      break;
    case "buttonsline":
      row(N, 56, (p) => f(5, 6, 5, 0, 37 + p, 25, 2));
      break;
    case "belt":
      b(72, 8, 51, 0, 16, 0, 1);
      b(15, 10, 5, 0, 15, 27, 2);
      break;
    case "hood":
      s(67, 49, 54, 0, 75);
      f(51, 38, 9, 0, 81, 21, 1);
      break;
    case "trouser":
      both((i) => b(42, 83, 52, i * 23, 0, 0, 0, 1.11));
      b(95, 22, 54, 0, 78);
      b(98, 8, 56, 0, 95, 0, 1);
      break;
    case "knee":
      both((i) => b(34, 28, 5, i * 23, 23, 26, 3));
      break;
    case "skirt":
      h(100, 81, 83, 0, 0, 0, 0, 0.61);
      r(64, 11, 53, 0, 77, 0, 1);
      break;
    case "shoe":
      b(84, 12, 100, 0, 0, 0, 1);
      s(91, 35, 103, 0, 6, 0, 0);
      h(77, 23, 50, 0, 23, -22, 0, 0.92);
      break;
    case "boot":
      h(76, 61, 46, 0, 36, -22, 0, 0.91);
      t(72, 7, 45, 0, 94, -22, 0, 2);
      break;
    case "laces":
      row(N, 21, (z) => b(47, 4, 6, 0, 38, 9 + z, 2));
      break;
    case "heel":
      b(46, 28, 29, 0, -25, -33, 1, 1.3);
      break;
    case "sole":
      b(82, 10, 100, 0, 0, 0, 1);
      b(84, 28, 20, 0, 9, 12, 3);
      break;
    case "hat":
      h(90, 63, 93, 0, 0, 0, 0, 0.67);
      r(57, 7, 62, 0, 62);
      break;
    case "visor":
      r(84, 7, 53, 0, 0, 43, 1);
      break;
    case "brim":
      t(130, 8, 130, 0, 0, 0, 0);
      break;
    case "glove":
      b(72, 50, 50, 0, 11);
      row(N, 59, (p) => b(62 / N, 45 - Math.abs(p) * 0.39, 42, p, 57));
      rail(25, 26, 0, 57, 53, 0, 17, 0);
      b(79, 15, 53, 0, 0, 0, 3);
      break;
    case "glasses":
      both((i) => {
        o(46, 70, 10, 26 * i, 17, 26, 1);
        rail(47 * i, 57, 25, 48 * i, 46, -52, 6, 1);
      });
      b(15, 7, 6, 0, 52, 26, 1);
      break;
    case "gem":
      s(41, 38, 35, 0, 74, 0, 2);
      break;
    case "teardrop":
      s(68, 76, 70);
      o(24, 33, 17, 0, 67, 0, 2);
      break;
    case "comb":
      b(100, 30, 28, 0, 0);
      row(N, 84, (x) => b(53 / N, 70, 14, x, 29, 0, 1, 0.56));
      break;
    case "wand":
      r(46, 61, 50);
      post(0, 57, 0, 13, 27);
      break;
    case "razor":
      b(92, 25, 36, 0, 76);
      row(N, 17, (y) => b(84, 3, 7, 0, 87 + y, 19, 2));
      break;
    case "mirror":
      f(97, 90, 25, 0, 11, 0, 1);
      f(88, 81, 6, 0, 15, 13, 2);
      break;
    case "nozzle":
      r(28, 39, 31, 0, 87, 0, 2, 0.45);
      break;
    case "basin":
      h(74, 50, 61, 0, 4, 0, 0, 1.44);
      post(0, 53, -36, 8, 20);
      b(10, 6, 33, 0, 70, -21, 2);
      break;
    case "pipe":
      post(0, 0, 0, 20, 100);
      both((i) => r(33, 10, 33, 0, 43 + i * 43, 0, 2));
      break;
    case "pages":
      b(95, 87, 70, 0, 6, 0, 2);
      both((i) => b(101, 6, 77, 0, 48 + 48 * i));
      b(6, 99, 77, -48, 0);
      break;
    case "spiral":
      row(N, 62, (p) => o(18, 119, 6, -47, -7, p, 1));
      break;
    case "clip":
      b(14, 52, 12, 19, 45, 25, 2);
      b(22, 8, 37, 15, 92, 13, 2);
      break;
    case "eraser":
      r(30, 9, 30, 0, -5, 0, 3);
      break;
    case "board":
      b(96, 97, 10);
      b(84, 84, 3, 0, 6, 6, 2);
      break;
    case "lines":
      row(N, 64, (y) => b(71, 3, 3, 0, 47 + y, 8, 1));
      break;
    case "coils":
      row(N, 71, (y) => t(49, 9, 49, 0, 39 + y, 0, 1));
      break;
    case "ring":
      t(97, 37, 97);
      break;
    case "reel":
      r(69, 85, 69, 0, 8, 0, 3);
      both((i) => r(94, 11, 94, 0, 45 + 45 * i));
      break;
    case "bolt":
      r(25, 79, 25, 0, 0, 0, 2);
      r(58, 18, 58, 0, 74, 0, 1);
      break;
    case "shovel":
      rail(-21, 0, 0, 21, 0, 0, 7);
      both((i) => rail(22 * i, 0, 0, 0, 24, 0, 6));
      post(0, 22, 0, 8, 46);
      b(83, 39, 14, 0, 65, 0, 2, 0.69);
      break;
    case "ball":
      s(97, 100, 97);
      break;
    case "capline":
      t(79, 6, 79, 0, 77, 0, 1);
      t(79, 6, 79, 0, 17, 0, 1);
      break;
    case "handlebars":
      b(100, 8, 12, 0, 90, 0, 2);
      both((i) => b(24, 11, 15, 41 * i, 89, 0, 1));
      break;
    case "racket":
      o(83, 65, 15, 0, 39, 0, 3);
      row(N, 51, (p) => {
        b(2, 46, 3, p, 49, 0, 2);
        b(55, 2, 3, 0, 73 + p * 0.8, 0, 2);
      });
      break;
    case "skate":
      b(97, 11, 67, 0, 33);
      corners((x, z) => f(24, 26, 17, x, 8, z, 1), 32, 29);
      break;
    case "tent":
      both((i) => {
        row(8, 90, (x) => rail(x, 0, 49 * i, x, 91, 0, 11, 0));
      });
      break;
    case "axles":
      corners(
        (x, z) => {
          f(28, 29, 16, x, 0, z, 1);
          f(16, 17, 18, x, 6, z, 2);
        },
        32,
        35,
      );
      break;
    case "car":
      b(100, 37, 70, 0, 18);
      b(62, 29, 65, 2, 53, 0, 3, 0.79);
      both((i) => b(21, 21, 67, 14 * i, 56, 0, 1));
      break;
    case "animal":
      s(87, 50, 79, 0, 18);
      s(71, 63, 59, 0, 45, 31);
      both((i) => {
        s(27, 37, 23, 26 * i, 84, 25);
        f(10, 11, 8, 15 * i, 79, 57, 1);
        both((j) => s(24, 35, 25, 27 * i, 0, 24 * j));
      });
      s(23, 14, 14, 0, 61, 61, 1);
      break;
    case "tail":
      rail(0, 31, -31, 0, 68, -65, 9, 0);
      break;
    case "roof":
      b(116, 37, 112, 0, 98, 0, 1, 0.15);
      break;
    case "house":
      wall();
      both((i) => b(24, 93, 6, i * 33, 0, 46));
      b(94, 28, 6, 0, 72, 46);
      break;
    case "mast":
      r(17, 101, 18);
      r(43, 11, 44, 0, 0, 0, 1);
      break;
    case "sign":
      b(100, 43, 13, 0, 56, 11, 1);
      b(90, 36, 4, 0, 60, 18, 3);
      break;
    case "traffic":
      b(78, 94, 57, 0, 4, 0, 1);
      row(N, 83 - 83 / N, (p, i) =>
        f(55, 74 / N, 13, 0, 50 + p - 37 / N, 30, [3, 2, 0][i % 3]),
      );
      break;
    case "stripe":
      stripe(46);
      break;
    case "marker":
      r(80, 94, 81, 0, 6, 0, 0, 0.2);
      b(97, 11, 97, 0, 0, 0, 1);
      r(53, 14, 54, 0, 42, 0, 2, 0.8);
      break;
    case "boltcap":
      r(81, 80, 81, 0, 0, 0, 1);
      r(92, 21, 92, 0, 79, 0, 2);
      break;
    case "rounded":
      s(100, 100, 100);
      break;
    case "bevel":
      b(100, 100, 100, 0, 0, 0, 0, 0.7);
      break;
    case "rim":
      t(100, 100, 100);
      break;
    case "lattice":
      row(N, 91 - 90 / N, (p) => {
        b(3, 97, 3, p, 0);
        b(97, 3, 3, 0, 47 + p);
      });
      break;
    case "ribs":
      row(N, 86, (p) => b(100, 45 / N, 99, 0, 46 + p));
      break;
    case "ridges":
      row(N, 85, (p) => b(65 / N, 100, 100, p, 0));
      break;
    case "double":
      both((i) => b(20, 100, 100, i * 40));
      break;
    case "pair":
      both((i) => r(24, 100, 100, i * 38));
      break;
    case "orbs":
      both((i) => s(26, 100, 100, i * 37, 0, 0, 2));
      break;
    case "pips":
      row(N, 80, (x) => f(52 / N, 40, 15, x, 0, 0, 1));
      break;
    case "criss":
      both((i) => rail(40 * i, 0, 0, -40 * i, 95, 0, 9));
      break;
    case "crescent":
      both((i) => rail(0, 0, 0, 45 * i, 45, 0, 12));
      break;
    case "prongs":
      row(N, 80, (x) => b(60 / N, 98, 12, x, 0, 0, 2, 0.25));
      break;
    case "scoop":
      h(61, 59, 61, 0, 0, 0, 0, 1.63);
      break;
    case "tyre":
      v(100, 100, 100);
      break;
    case "bumps":
      row(N, 80, (x) => both((i) => r(62 / N, 60, 24, x, 0, 25 * i, 2)));
      break;
    case "fruits":
      row(N, 79, (p) => s(80 / N, 84, 87, p, 0, 0, 2));
      break;
    case "helix":
      for (let i = 0; i < N * 9; i++) {
        const a = (tau * i) / 9,
          B = (tau * (i + 1)) / 9;
        rail(
          Math.sin(a) * 40,
          (i * 10) / N,
          Math.cos(a) * 40,
          Math.sin(B) * 40,
          ((i + 1) * 10) / N,
          Math.cos(B) * 40,
          7,
        );
      }
      break;
    case "pane":
      b(93, 99, 8, 0, 0, 0, 3);
      break;
    case "padlock":
      b(95, 40, 80);
      o(76, 90, 45, 0, 5, 0, 1);
      break;
    case "fluted":
      h(83, 97, 83, 0, 0, 0, 0, 1.2);
      t(101, 5, 101, 0, 95, 0, 2);
      break;
    case "ripple":
      row(N, 74, (y) => t(100, 60 / N, 100, 0, 43 + y, 0, 1));
      break;
    case "wrap":
      both((i) => {
        b(8, 100, 6, i * 26, 0, 50, 1);
        b(8, 100, 6, i * 26, 0, -50, 1);
        b(8, 5, 104, i * 26, 96, 0, 1);
      });
      break;
    case "handgrip":
      b(100, 100, 100, 0, 0, 0, 1);
      break;
    case "checker":
      row(N, 100 - 100 / N, (x, i) =>
        row(N, 100 - 100 / N, (z, j) =>
          b(98 / N, 10, 98 / N, x, 0, z, (i + j) % 2 ? 2 : 1),
        ),
      );
      break;
    case "leaflet":
      s(96, 95, 100, 0, 0, 0, 3);
      break;
    case "prism":
      r(100, 100, 100, 0, 0, 0, 0, 0.09);
      break;
    case "oval":
      f(100, 100, 100);
      break;
    case "dots":
      row(N, 80, (p) => b(60 / N, 100, 100, p, 0, 0, 1));
      break;
    case "legsfront":
      both((i) => b(20, 100, 30, 40 * i, 0, 0, 1));
      break;
    case "claws":
      both((i) => b(16, 92, 14, 36 * i, 0, 0, 2, 0.45));
      break;
    case "wave":
      row(N, 84, (y) => b(99, 55 / N, 5, 0, 47 + y, 0, 1));
      break;
    case "scallop":
      row(N, 83, (p) => b(58 / N, 51, 99, p, 0, 0, 3));
      break;
    case "lenspair":
      both((i) => f(46, 70, 9, 26 * i, 17, 26, 1));
      break;
    case "ringarc":
      for (let i = 0; i < 18; i++) {
        const a = (Math.PI * i) / 18,
          B = (Math.PI * (i + 1)) / 18;
        rail(
          Math.cos(a) * 49,
          Math.sin(a) * 100,
          0,
          Math.cos(B) * 49,
          Math.sin(B) * 100,
          0,
          8,
        );
      }
      break;
    case "spiralwire":
      row(N, 82, (x) => o(76 / N, 97, 25, x, 0, 0, 1));
      break;
    case "slope":
      rail(0, 0, -45, 0, 95, 45, 8);
      break;
    default:
      throw Error("Unknown component " + name);
  }
}
