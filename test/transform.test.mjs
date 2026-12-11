import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const T = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the base curves, unchanged, are what they should be", () => {
  close(T.apply('square', {}, 3), 9, 1e-12, "x squared");
  close(T.apply('abs', {}, -4), 4, 1e-12, "absolute value");
  close(T.apply('reciprocal', {}, 4), 0.25, 1e-12, "one over x");
  close(T.apply('sqrt', {}, 9), 3, 1e-12, "square root");
  close(T.apply('sin', {}, 30), 0.5, 1e-12, "sine in degrees");
  assert.throws(() => T.apply('cube', {}, 2), /مش في الجدول/);
});

test("y = a f(bx + c) + d applies in the right order", () => {
  close(T.apply('square', { a: 2, b: 3, c: 1, d: -5 }, 1), 2 * Math.pow(3 * 1 + 1, 2) - 5, 1e-12, "all four parameters");
  close(T.apply('square', { a: -1 }, 2), -4, 1e-12, "a negative a flips it");
  close(T.apply('abs', { d: 3 }, -2), 5, 1e-12, "a shift up");
  close(T.apply('sin', { b: 2 }, 15), Math.sin(Math.PI / 6), 1e-12, "b compresses the wave");
});

test("the vertex of a transformed parabola", () => {
  const v = T.vertex('square', { a: 2, b: 1, c: -4, d: 1 });
  close(v.x, 4, 1e-12, "the inside is zero at x = 4");
  close(v.y, 1, 1e-12, "and the height is d");
  close(T.apply('square', { a: 2, b: 1, c: -4, d: 1 }, 4), 1, 1e-12, "which is the lowest point of the curve");
});

test("the roots of the parabola, and none when it misses the axis", () => {
  assert.deepEqual(T.roots('square', { a: 1, c: 0, d: -4 }), [-2, 2]);
  assert.deepEqual(T.roots('square', { a: 1, d: 4 }), [], "shifted up four, it never reaches the axis");
  const one = T.roots('square', { a: 1, d: 0 });
  assert.deepEqual(one, [0], "a double root at the origin");
  assert.throws(() => T.roots('abs', {}), /للقطع المكافئ بس/);
});

test("the description of what changed", () => {
  assert.deepEqual(T.describe({}), ['الدالة الأساسية من غير تغيير']);
  const d = T.describe({ a: -2, b: 1, c: -4, d: 3 });
  assert.ok(d.some(s => /انعكاس حول المحور الأفقي/.test(s)));
  assert.ok(d.some(s => /تمدد رأسي/.test(s)));
  assert.ok(d.some(s => /إزاحة أفقية 4/.test(s)));
  assert.ok(d.some(s => /إزاحة رأسية 3/.test(s)));
});

test("points for drawing leave out the ones that do not exist", () => {
  const reciprocal = T.points('reciprocal', {}, -2, 2, 5);
  assert.ok(reciprocal.every(p => isFinite(p.y)), "the point at zero is left out");
  assert.ok(reciprocal.length === 4, "four of the five points survive");
  const sqrt = T.points('sqrt', {}, -1, 4, 6);
  assert.ok(sqrt.every(p => p.x >= 0), "no square roots of negative numbers");
  assert.throws(() => T.points('square', {}, 2, 1), /من الأصغر للأكبر/);
});

test("nonsense input is refused, not guessed", () => {
  assert.throws(() => T.params({ b: 0 }), /b مش ممكن يكون صفر/);
  assert.throws(() => T.params({ a: 0 }), /a مش ممكن يكون صفر/);
  assert.throws(() => T.apply('square', {}, 'abc'), /مش رقم/);
});