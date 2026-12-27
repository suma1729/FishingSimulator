// Optional regeneration script, run with node tools/grow-trees.mjs
import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
});
const page = await browser.newPage();
const data = await page.evaluate(() => {
  const { sin, cos, min, max, abs } = Math;
  function seeded(n) {
    return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296;
  }
  // Seeded atlas of alder and conifer crowns. Individual branches carry leaf clusters
  // with baked occlusion, so the far bank can be drawn in one call.
  let canopy;
  function treeAtlas(T) {
    if (!canopy) {
      const c = (canopy = document.createElement("canvas"));
      c.width = 2048;
      c.height = 1024;
      const g = c.getContext("2d"),
        random = seeded(49721);
      function stroke(x, y, u, v, w) {
        g.lineWidth = w;
        g.strokeStyle = "#372f25";
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(u, v);
        g.stroke();
      }
      function leaves(x, y, s, h, pine) {
        const k = random() * 0.48 + h * 0.61;
        for (let j = 0; j < 44; j++) {
          const a = random() * 6.28,
            r = random() ** 0.6 * s;
          const shade = max(0.14, k + random() * 0.29 - 0.32 * sin(a));
          g.fillStyle =
            "rgb(" +
            [pine ? 68 : 108, pine ? 79 : 115, pine ? 61 : 56].map((t) =>
              Math.round(t * shade),
            ) +
            ")";
          g.fillRect(
            x + r * cos(a),
            y + r * sin(a) * (pine ? 0.48 : 0.73),
            1 + random() * 2.2,
            1 + random() * 3.4,
          );
        }
      }
      for (let i = 0; i < 8; i++) {
        g.save();
        g.translate((i % 4) * 512, Math.floor(i / 4) * 512);
        if (i < 4) {
          function fork(x, y, a, s, d) {
            const u = x + sin(a) * s,
              v = y - cos(a) * s;
            stroke(x, y, u, v, 1.51 ** d);
            if (d > 0) {
              for (let j = -1; j < 2; j++)
                fork(
                  u,
                  v,
                  a + j * (0.39 + random() * 0.43) - a * 0.25,
                  s * (0.58 + random() * 0.29),
                  d - 1,
                );
            } else if (u > 33 && u < 479 && v > 34 && random() > 0.29)
              leaves(u, v, 9 + random() * 23, 1 - v / 540, false);
          }
          stroke(256, 510, 252, 385, 15);
          for (let j = -1; j <= 1; j++)
            fork(252, 386, j * (0.25 + random() * 0.7), 93 + random() * 19, 5);
        } else {
          const base = 362 + random() * 129;
          stroke(256, 512, 256, 28, 5);
          for (let j = base; j > 20; j -= 3 + random() * 6) {
            const len =
              (0.4 + random() * 0.6) *
              j *
              (0.24 + random() * 0.2) *
              (random() < 0.5 ? 1 : -1);
            const b = j + abs(len) * (0.1 + random() * 0.46) - 13;
            stroke(256, j, 256 + len, b, 1.5);
            for (let k = 0; k < 8; k++)
              leaves(
                256 + (len * k) / 8,
                j + ((b - j) * k) / 8 + random() * 13,
                min(11, j / 4),
                1 - j / 560,
                true,
              );
          }
        }
        g.restore();
      }
    }
    return canopy.toDataURL("image/webp", 0.95);
  }

  return treeAtlas();
});
await writeFile(
  "public/lake/forest.webp",
  Buffer.from(data.split(",")[1], "base64"),
);
await browser.close();
