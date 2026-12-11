// Amer Karim Graph Transformations - y = a f(bx + c) + d on the standard curves (no DOM)
(function (root) {
  'use strict';

  var BASES = {
    square: { nameAr: 'القطع المكافئ y = x²', f: function (x) { return x * x; } },
    abs: { nameAr: 'القيمة المطلقة y = |x|', f: function (x) { return Math.abs(x); } },
    reciprocal: { nameAr: 'الدالة y = 1/x', f: function (x) { return x === 0 ? NaN : 1 / x; } },
    sqrt: { nameAr: 'الجذر y = √x', f: function (x) { return x < 0 ? NaN : Math.sqrt(x); } },
    sin: { nameAr: 'الجيب y = sin x (بالدرجات)', f: function (x) { return Math.sin(x * Math.PI / 180); } }
  };

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function base(key) {
    var k = String(key == null ? '' : key).trim();
    if (!BASES[k]) throw new Error('الدالة ' + key + ' مش في الجدول');
    return BASES[k];
  }
  function params(p) {
    var o = p || {};
    var a = o.a === undefined ? 1 : real(o.a, 'a');
    var b = o.b === undefined ? 1 : real(o.b, 'b');
    var c = o.c === undefined ? 0 : real(o.c, 'c');
    var d = o.d === undefined ? 0 : real(o.d, 'd');
    if (b === 0) throw new Error('b مش ممكن يكون صفر، لأن الدالة هتبقى ثابتة');
    if (a === 0) throw new Error('a مش ممكن يكون صفر، لأن الرسم هيتحول لخط أفقي');
    return { a: a, b: b, c: c, d: d };
  }

  // y = a f(b x + c) + d
  function apply(key, p, x) {
    var f = base(key).f, q = params(p), v = real(x, 'x');
    return q.a * f(q.b * v + q.c) + q.d;
  }

  // The point that used to be the origin of the base curve
  function vertex(key, p) {
    var q = params(p);
    base(key);
    return { x: -q.c / q.b, y: q.d };
  }

  // Where the curve crosses the x axis, for the parabola only (the others need numbers)
  function roots(key, p) {
    if (String(key) !== 'square') throw new Error('الجذور هنا للقطع المكافئ بس');
    var q = params(p);
    var inner = -q.d / q.a;
    if (inner < 0) return [];
    var r = Math.sqrt(inner);
    function norm(v) { return v === 0 ? 0 : v; } // keep a root of zero as 0, not -0
    var x1 = norm((-q.c + r) / q.b);
    var x2 = norm((-q.c - r) / q.b);
    return x1 === x2 ? [x1] : [Math.min(x1, x2), Math.max(x1, x2)];
  }

  // A plain description of what each parameter did to the curve
  function describe(p) {
    var q = params(p), out = [];
    if (q.a < 0) out.push('انعكاس حول المحور الأفقي');
    if (Math.abs(q.a) !== 1) out.push('تمدد رأسي بمقدار ' + Math.abs(q.a));
    if (q.b < 0) out.push('انعكاس حول المحور الرأسي');
    if (Math.abs(q.b) !== 1) out.push('ضغط أفقي بمعامل ' + Math.abs(q.b));
    if (q.c !== 0) out.push('إزاحة أفقية ' + (-q.c / q.b));
    if (q.d !== 0) out.push('إزاحة رأسية ' + q.d);
    return out.length ? out : ['الدالة الأساسية من غير تغيير'];
  }

  // A table of points for drawing, with undefined points left out
  function points(key, p, from, to, count) {
    var q = params(p);
    base(key);
    var lo = real(from, 'من'), hi = real(to, 'إلى');
    if (hi <= lo) throw new Error('المدى لازم يكون من الأصغر للأكبر');
    var howMany = Number(count === undefined ? 41 : count);
    if (!isFinite(howMany) || howMany < 2) throw new Error('عدد النقاط لازم يكون 2 على الأقل');
    var out = [];
    for (var i = 0; i < howMany; i++) {
      var x = lo + (hi - lo) * i / (howMany - 1);
      var y = q.a * base(key).f(q.b * x + q.c) + q.d;
      if (isFinite(y)) out.push({ x: x, y: y });
    }
    return out;
  }

  function list() {
    return Object.keys(BASES).map(function (k) { return { key: k, nameAr: BASES[k].nameAr }; });
  }

  var api = {
    BASES: BASES,
    list: list,
    params: params,
    apply: apply,
    vertex: vertex,
    roots: roots,
    describe: describe,
    points: points
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Transform = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);