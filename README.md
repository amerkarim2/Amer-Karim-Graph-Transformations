# Amer Karim - Graph Transformations

The transformations chapter as a working page: `y = a f(bx + c) + d` applied to the parabola, the absolute
value, the reciprocal, the square root and the sine curves, with the drawing, the point the origin moved to,
the roots where they exist, and a plain Arabic description of what each parameter did.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **The transformation applied in the right order**: the inside changes affect the curve the other way round
  (b compresses, c shifts), then a stretches or flips it, then d lifts it.
- **The drawing** built from the same function, with the points that do not exist (a reciprocal at zero, a
  square root below zero) left out rather than drawn as a spike.
- **The moved origin and the roots** for the parabola, including the case where it misses the axis entirely.
- **A description in Arabic** of every change, so the answer can be written down as well as drawn.
- Refusals: an unknown base curve, a zero b (which would flatten the curve to a line) and a zero a (which
  would do the same) raise a clear message.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js`.

## Files

- `lib.js` - the base curves, the transformation, the vertex, the roots and the description, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js` and drawing the curve.
- `test/transform.test.mjs` - the suite.

## License

MIT, Amer Karim.