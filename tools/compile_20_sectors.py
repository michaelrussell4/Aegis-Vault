import sys
sys.path.append('tools')
import json

from sectors_ep1 import build_sector_01, build_sector_02, build_sector_03, build_sector_04, build_sector_05
from sectors_ep2 import build_sector_06, build_sector_07, build_sector_08, build_sector_09, build_sector_10
from sectors_ep3 import build_sector_11, build_sector_12, build_sector_13, build_sector_14, build_sector_15
from sectors_ep4 import build_sector_16, build_sector_17, build_sector_18, build_sector_19, build_sector_20

sector_builders = [
    build_sector_01, build_sector_02, build_sector_03, build_sector_04, build_sector_05,
    build_sector_06, build_sector_07, build_sector_08, build_sector_09, build_sector_10,
    build_sector_11, build_sector_12, build_sector_13, build_sector_14, build_sector_15,
    build_sector_16, build_sector_17, build_sector_18, build_sector_19, build_sector_20
]

def main():
    print("=" * 60)
    print("BUILDING AND VERIFYING 20 DOOM-STYLE LABYRINTH SECTORS")
    print("=" * 60)
    
    levels = []
    for idx, builder in enumerate(sector_builders, start=1):
        lvl = builder()
        levels.append(lvl)
        print(f"[{idx:02d}/20] Verified PASS: {lvl['name']} ({len(lvl['entities'])} entities)")

    # 1. Save to tools/levels_20.json
    with open('tools/levels_20.json', 'w', encoding='utf-8') as f:
        json.dump(levels, f, indent=2)
    print("\nSaved tools/levels_20.json successfully.")

    # 2. Format compact and clean JavaScript representation
    js_lines = ["const LEVELS = ["]
    for i, lvl in enumerate(levels):
        js_lines.append("  {")
        js_lines.append(f'    "name": "{lvl["name"]}",')
        st = lvl["start"]
        js_lines.append(f'    "start": {{ "x": {st["x"]}, "y": {st["y"]}, "dirX": {st["dirX"]}, "dirY": {st["dirY"]}, "planeX": {st["planeX"]}, "planeY": {st["planeY"]} }},')
        js_lines.append('    "map": [')
        for r_idx, row in enumerate(lvl["map"]):
            comma = "," if r_idx < len(lvl["map"]) - 1 else ""
            js_lines.append(f'      [{", ".join(str(v) for v in row)}]{comma}')
        js_lines.append('    ],')
        js_lines.append('    "entities": [')
        for e_idx, ent in enumerate(lvl["entities"]):
            comma = "," if e_idx < len(lvl["entities"]) - 1 else ""
            ent_str = json.dumps(ent)
            js_lines.append(f'      {ent_str}{comma}')
        js_lines.append('    ]')
        js_lines.append("  }," if i < len(levels) - 1 else "  }")
    js_lines.append("];\n\n")

    levels_js = "\n".join(js_lines)

    # 3. Apply directly to index.html
    with open('index.html', 'r', encoding='utf-8') as f:
        html = f.read()

    has_crlf = '\r\n' in html
    html = html.replace('\r\n', '\n')

    start_levels = html.find('const LEVELS = [')
    end_levels = html.find('// ============================================================================', start_levels)
    assert start_levels != -1 and end_levels != -1, "Could not find LEVELS array in index.html!"

    html = html[:start_levels] + levels_js + html[end_levels:]

    if has_crlf:
        html = html.replace('\n', '\r\n')

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(html)

    print("SUCCESS: index.html has been updated with the 20 verified Doom labyrinths!")

if __name__ == "__main__":
    main()
