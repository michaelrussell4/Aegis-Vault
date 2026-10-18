import json

with open("tools/verified_levels.json", "r") as f:
    levels = json.load(f)

js_lines = ["const LEVELS = ["]
for i, lvl in enumerate(levels):
    js_lines.append("  {")
    js_lines.append(f'    name: "{lvl["name"]}",')
    js_lines.append(f'    start: {{ x: {lvl["start"]["x"]}, y: {lvl["start"]["y"]}, dirX: {lvl["start"]["dirX"]}, dirY: {lvl["start"]["dirY"]}, planeX: {lvl["start"]["planeX"]}, planeY: {lvl["start"]["planeY"]} }},')
    js_lines.append("    map: [")
    for row in lvl["map"]:
        js_lines.append(f"      [{','.join(str(v) for v in row)}],")
    js_lines[-1] = js_lines[-1][:-1] # remove trailing comma on last row
    js_lines.append("    ],")
    js_lines.append("    entities: [")
    for ent in lvl["entities"]:
        fields = [f"{k}: {json.dumps(v)}" for k, v in ent.items()]
        js_lines.append(f"      {{ {', '.join(fields)} }},")
    js_lines[-1] = js_lines[-1][:-1] # remove trailing comma
    js_lines.append("    ]")
    js_lines.append("  }," if i < len(levels) - 1 else "  }")

js_lines.append("];")
js_output = "\n".join(js_lines)

with open("tools/levels.js", "w") as f:
    f.write(js_output)

print(f"Generated tools/levels.js ({len(js_output)} chars)")
