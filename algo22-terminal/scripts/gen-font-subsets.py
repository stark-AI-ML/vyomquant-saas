#!/usr/bin/env python3
"""Cut Inter and JetBrains Mono down to what the site's first screen needs.

The price list shows a rupee sign. Upstream keeps it in the "latin-ext" file with about 1,500 other
glyphs, so one character cost every homepage visitor 85 KB. These symbols get their own files.

The latin files are upstream's, limited to the weights the design uses (400 to 700, not 100 to
900), which takes 22 KB off the pair. Every other script is served from the packages unchanged:
see `src/styles/fonts.css`.

Run by hand after a font package is upgraded, with `pip install fonttools brotli`:

    python scripts/gen-font-subsets.py

Both families are under the SIL Open Font License 1.1, which permits subsetting. The name table,
where the licence is recorded, is kept.
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "fonts"
# The Unicode "Currency Symbols" block. The euro sign is in the latin file already.
CURRENCY = [code for code in range(0x20A0, 0x20D0) if code != 0x20AC]
WEIGHTS = (400, 700)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for family in ("inter", "jetbrains-mono"):
        files = ROOT / "node_modules" / "@fontsource-variable" / family / "files"

        latin = TTFont(files / f"{family}-latin-wght-normal.woff2")
        latin = instancer.instantiateVariableFont(latin, {"wght": WEIGHTS})
        latin.flavor = "woff2"
        target = OUT / f"{family}-latin.woff2"
        latin.save(target)
        print(f"{target.relative_to(ROOT)}  {target.stat().st_size:,} bytes")

        source = files / f"{family}-latin-ext-wght-normal.woff2"
        options = subset.Options(flavor="woff2", name_IDs=["*"])
        font = subset.load_font(str(source), options)
        font = instancer.instantiateVariableFont(font, {"wght": WEIGHTS}, inplace=True)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=CURRENCY)
        subsetter.subset(font)
        target = OUT / f"{family}-currency.woff2"
        subset.save_font(font, str(target), options)
        print(f"{target.relative_to(ROOT)}  {target.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
