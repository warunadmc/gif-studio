# Contributing to GIF Studio

Contributions are welcome — whether it's a new seamless GIF template, a procedural visual style, or improvements to `render-gif.js` and `preview.html`.

## Guidelines

1. **Keep everything deterministic & offline-first:**
   - Never use `Math.random()` inside scenes; use `GIF_LOOP.rng(seed)` or `H.rng(seed)` so every render is 100% reproducible across parallel `--workers`.
   - Avoid hotlinking external images or CDN scripts; bundle or draw procedurally.
2. **Guarantee seamless loops:**
   - Use `GIF_LOOP.phase`, `osc`, `pingPong`, `orbit`, `scroll`, and `loopParticles` with integer cycle counts so `t = 0` and `t = DURATION` connect cleanly without a visual jump.
3. **Support responsive sizing & transparency:**
   - Scale shapes relative to `Math.min(W, H)` and guard solid backgrounds with `if (!cfg.transparent)`.
4. **Respect licenses & attributions:**
   - Only contribute original work or permissively licensed assets (MIT / ISC / CC0). Update `THIRD_PARTY_LICENSES.md` if adding any third-party dependency.

## Testing Before Opening a PR

```bash
# Test both GIF and transparent WebP rendering with multi-worker capture
node render-gif.js jobs/<your-job>/<your-job>.html --workers=4
node render-gif.js jobs/<your-job>/<your-job>.html output/test-sticker.webp --preset=sticker --format=webp --workers=4
```

Verify in `preview.html?job=<your-job>` with **Transparent: ON** and **OFF**, and scrub across the loop seam (`f0` vs final frame).

