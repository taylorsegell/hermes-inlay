# Theme adjustments

Written by `npm run themes`. Do not edit it by hand: `npm test` fails when it differs from what the script writes.

A color that is too faint on its theme's surface has its lightness moved until it passes, and nothing else about it changes. Lightness is the first number in `oklch(lightness chroma hue)`, so the second and third numbers are the same before and after in every row. The move is the smallest one, in steps of 0.001, that reaches the ratio.

Main text and quiet text need a contrast ratio of at least 4.5 to 1 against the surface. The accent, the error color and the chart series need at least 3 to 1. The fill under the pointer is measured against main text, which sits on it and needs 4.5 to 1.

46 of the 240 checked values in 12 themes were changed. Every other value is the one in the theme's file in `themes/`.

| Theme | Mode | Variable | Before | After | Measured against | Contrast before | Contrast after | Needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `classic-corporate` | light | `--inlay-accent` | `oklch(0.6723 0.1606 244.9955)` | `oklch(0.6513 0.1606 244.9955)` | the surface | 2.76 | 3.00 | 3 |
| `classic-corporate` | light | `--inlay-series-1` | `oklch(0.6723 0.1606 244.9955)` | `oklch(0.6513 0.1606 244.9955)` | the surface | 2.76 | 3.00 | 3 |
| `classic-corporate` | light | `--inlay-series-2` | `oklch(0.6907 0.1554 160.3454)` | `oklch(0.6297 0.1554 160.3454)` | the surface | 2.43 | 3.03 | 3 |
| `classic-corporate` | light | `--inlay-series-3` | `oklch(0.8214 0.1600 82.5337)` | `oklch(0.6554 0.1600 82.5337)` | the surface | 1.66 | 3.02 | 3 |
| `classic-corporate` | light | `--inlay-series-4` | `oklch(0.7064 0.1822 151.7125)` | `oklch(0.6304 0.1822 151.7125)` | the surface | 2.28 | 3.01 | 3 |
| `classic-corporate` | dark | `--inlay-ink-soft` | `oklch(0.5637 0.0078 247.9662)` | `oklch(0.5997 0.0078 247.9662)` | the surface | 3.88 | 4.52 | 4.5 |
| `claymorphism` | light | `--inlay-ink-soft` | `oklch(0.5510 0.0234 264.3637)` | `oklch(0.5450 0.0234 264.3637)` | the surface | 4.43 | 4.56 | 4.5 |
| `claymorphism` | dark | `--inlay-series-3` | `oklch(0.5106 0.2301 276.9656)` | `oklch(0.5696 0.2301 276.9656)` | the surface | 2.32 | 3.02 | 3 |
| `claymorphism` | dark | `--inlay-series-4` | `oklch(0.4568 0.2146 277.0229)` | `oklch(0.5668 0.2146 277.0229)` | the surface | 1.85 | 3.01 | 3 |
| `claymorphism` | dark | `--inlay-series-5` | `oklch(0.3984 0.1773 277.3662)` | `oklch(0.5614 0.1773 277.3662)` | the surface | 1.47 | 3.01 | 3 |
| `dark-matter` | light | `--inlay-series-2` | `oklch(0.7214 0.1337 49.9802)` | `oklch(0.6804 0.1337 49.9802)` | the surface | 2.57 | 3.01 | 3 |
| `dark-matter` | light | `--inlay-series-3` | `oklch(0.8721 0.0864 68.5474)` | `oklch(0.6731 0.0864 68.5474)` | the surface | 1.49 | 3.02 | 3 |
| `dark-matter` | light | `--inlay-series-5` | `oklch(0.6830 0 0)` | `oklch(0.6680 0 0)` | the surface | 2.85 | 3.03 | 3 |
| `deep-tech` | light | `--inlay-accent` | `oklch(0.8348 0.1302 160.9080)` | `oklch(0.6478 0.1302 160.9080)` | the surface | 1.54 | 3.00 | 3 |
| `deep-tech` | light | `--inlay-series-1` | `oklch(0.8348 0.1302 160.9080)` | `oklch(0.6478 0.1302 160.9080)` | the surface | 1.54 | 3.00 | 3 |
| `deep-tech` | light | `--inlay-series-4` | `oklch(0.7686 0.1647 70.0804)` | `oklch(0.6696 0.1647 70.0804)` | the surface | 2.09 | 3.01 | 3 |
| `deep-tech` | light | `--inlay-series-5` | `oklch(0.6959 0.1491 162.4796)` | `oklch(0.6409 0.1491 162.4796)` | the surface | 2.47 | 3.03 | 3 |
| `deep-tech` | dark | `--inlay-accent` | `oklch(0.4365 0.1044 156.7556)` | `oklch(0.4905 0.1044 156.7556)` | the surface | 2.40 | 3.03 | 3 |
| `deep-tech` | dark | `--inlay-bad` | `oklch(0.3123 0.0852 29.7877)` | `oklch(0.5113 0.0852 29.7877)` | the surface | 1.33 | 3.02 | 3 |
| `graphite` | light | `--inlay-series-3` | `oklch(0.6534 0 0)` | `oklch(0.6474 0 0)` | the surface | 2.93 | 3.01 | 3 |
| `graphite` | light | `--inlay-series-4` | `oklch(0.7316 0 0)` | `oklch(0.6476 0 0)` | the surface | 2.18 | 3.01 | 3 |
| `graphite` | light | `--inlay-series-5` | `oklch(0.8078 0 0)` | `oklch(0.6478 0 0)` | the surface | 1.67 | 3.01 | 3 |
| `graphite` | dark | `--inlay-ink-soft` | `oklch(0.5999 0 0)` | `oklch(0.6219 0 0)` | the surface | 4.13 | 4.54 | 4.5 |
| `graphite` | dark | `--inlay-series-4` | `oklch(0.4604 0 0)` | `oklch(0.5234 0 0)` | the surface | 2.29 | 3.01 | 3 |
| `graphite` | dark | `--inlay-series-5` | `oklch(0.3715 0 0)` | `oklch(0.5235 0 0)` | the surface | 1.57 | 3.01 | 3 |
| `lavender` | light | `--inlay-series-2` | `oklch(0.6820 0.1376 203.3822)` | `oklch(0.6440 0.1376 203.3822)` | the surface | 2.64 | 3.02 | 3 |
| `lavender` | light | `--inlay-series-4` | `oklch(0.6920 0.1939 56.4293)` | `oklch(0.6830 0.1939 56.4293)` | the surface | 2.91 | 3.02 | 3 |
| `lavender` | light | `--inlay-series-5` | `oklch(0.7141 0.0993 47.0967)` | `oklch(0.6781 0.0993 47.0967)` | the surface | 2.62 | 3.01 | 3 |
| `lavender` | light | `--inlay-hover` | `oklch(0.6820 0.1376 203.3822)` | `oklch(0.7970 0.1376 203.3822)` | main text | 3.06 | 4.51 | 4.5 |
| `lavender` | dark | `--inlay-hover` | `oklch(0.8467 0.0791 178.2545)` | `oklch(0.4677 0.0791 178.2545)` | main text | 1.06 | 4.54 | 4.5 |
| `mono-bold` | light | `--inlay-series-1` | `oklch(0.8100 0.1700 75.3500)` | `oklch(0.6750 0.1700 75.3500)` | the surface | 1.86 | 3.01 | 3 |
| `mono-bold` | light | `--inlay-series-3` | `oklch(0.7200 0 0)` | `oklch(0.6680 0 0)` | the surface | 2.49 | 3.03 | 3 |
| `mono-bold` | light | `--inlay-series-4` | `oklch(0.9200 0 0)` | `oklch(0.6680 0 0)` | the surface | 1.27 | 3.03 | 3 |
| `mono-bold` | dark | `--inlay-series-4` | `oklch(0.4400 0 0)` | `oklch(0.4770 0 0)` | the surface | 2.55 | 3.02 | 3 |
| `northern-lights` | light | `--inlay-series-2` | `oklch(0.6746 0.1414 261.3380)` | `oklch(0.6726 0.1414 261.3380)` | the surface | 2.97 | 3.01 | 3 |
| `northern-lights` | light | `--inlay-series-3` | `oklch(0.8269 0.1080 211.9627)` | `oklch(0.6599 0.1080 211.9627)` | the surface | 1.65 | 3.00 | 3 |
| `northern-lights` | dark | `--inlay-hover` | `oklch(0.6746 0.1414 261.3380)` | `oklch(0.5166 0.1414 261.3380)` | main text | 2.36 | 4.53 | 4.5 |
| `ocean-breeze` | light | `--inlay-accent` | `oklch(0.7227 0.1920 149.5793)` | `oklch(0.6467 0.1920 149.5793)` | the surface | 2.28 | 3.00 | 3 |
| `ocean-breeze` | light | `--inlay-series-1` | `oklch(0.7227 0.1920 149.5793)` | `oklch(0.6467 0.1920 149.5793)` | the surface | 2.28 | 3.00 | 3 |
| `ocean-breeze` | light | `--inlay-series-2` | `oklch(0.6959 0.1491 162.4796)` | `oklch(0.6499 0.1491 162.4796)` | the surface | 2.54 | 3.00 | 3 |
| `ocean-breeze` | dark | `--inlay-ink-soft` | `oklch(0.5510 0.0234 264.3637)` | `oklch(0.6490 0.0234 264.3637)` | the surface | 3.03 | 4.51 | 4.5 |
| `sage-garden` | light | `--inlay-series-2` | `oklch(0.7209 0.0489 120.9474)` | `oklch(0.6659 0.0489 120.9474)` | the surface | 2.44 | 3.00 | 3 |
| `sage-garden` | light | `--inlay-series-3` | `oklch(0.6744 0.0427 136.0110)` | `oklch(0.6654 0.0427 136.0110)` | the surface | 2.90 | 3.01 | 3 |
| `sage-garden` | light | `--inlay-series-5` | `oklch(0.9251 0.0071 88.6450)` | `oklch(0.6681 0.0071 88.6450)` | the surface | 1.25 | 3.03 | 3 |
| `solar-dusk` | light | `--inlay-ink-soft` | `oklch(0.5534 0.0116 58.0708)` | `oklch(0.5474 0.0116 58.0708)` | the surface | 4.38 | 4.51 | 4.5 |
| `solar-dusk` | light | `--inlay-series-5` | `oklch(0.6806 0.1423 75.8340)` | `oklch(0.6516 0.1423 75.8340)` | the surface | 2.68 | 3.00 | 3 |
