import json
from level_verifier import verify_level

with open("tools/levels.json", "r", encoding="utf-8") as f:
    levels = json.load(f)

for idx, lvl in enumerate(levels):
    verify_level(lvl['name'], lvl['map'], lvl['start'], lvl['entities'])
