import json
from build_doom_labyrinths import parse_ascii_map, verify_level_playability

# Helper to place pickups & enemies in a sector based on coordinates
def create_level(sec_num, name, ascii_lines, start_data, gold_pos, cyan_pos, medkit_pts, ammo_pts, enemy_pts, secret_pts=None, is_boss=False, boss_pos=None):
    grid = parse_ascii_map(ascii_lines)
    
    entities = [
        {"x": gold_pos[0] + 0.5, "y": gold_pos[1] + 0.5, "type": "keyGold", "sprite": "keyGold", "active": True},
        {"x": cyan_pos[0] + 0.5, "y": cyan_pos[1] + 0.5, "type": "keyCyan", "sprite": "keyCyan", "active": True}
    ]
    
    # Secret room pickups
    if secret_pts:
        for (sx, sy, ptype) in secret_pts:
            entities.append({
                "x": sx + 0.5, "y": sy + 0.5,
                "type": ptype, "sprite": ptype, "active": True
            })
            
    for (mx, my) in medkit_pts:
        entities.append({"x": mx + 0.5, "y": my + 0.5, "type": "medkit", "sprite": "medkit", "active": True})
        
    for (ax, ay) in ammo_pts:
        entities.append({"x": ax + 0.5, "y": ay + 0.5, "type": "ammo", "sprite": "ammo", "active": True})
        
    if is_boss and boss_pos:
        boss_hp = 320 + sec_num * 25
        entities.append({
            "x": boss_pos[0] + 0.5, "y": boss_pos[1] + 0.5,
            "type": "boss", "sprite": "boss",
            "hp": boss_hp, "maxHp": boss_hp, "speed": 1.3, "cooldown": 0.45, "active": True
        })
        
    # Enemies with type scale
    hp_scale = 1.0 + (sec_num * 0.035)
    for idx, (ex, ey, etype) in enumerate(enemy_pts):
        if etype == "drone":
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "drone",
                "hp": int(65 * hp_scale), "speed": 2.2, "cooldown": 0.5, "active": True
            })
        elif etype == "guard":
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "guard",
                "hp": int(110 * hp_scale), "speed": 1.5, "cooldown": 0.5, "active": True
            })
        elif etype == "crawler":
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "crawler",
                "hp": int(45 * hp_scale), "speed": 3.0, "cooldown": 0.35, "active": True
            })
        elif etype == "turret":
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "turret", "sprite": "turret",
                "hp": int(90 * hp_scale), "cooldown": 0.55, "active": True
            })
        elif etype == "bombBot":
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "bombBot",
                "hp": int(40 * hp_scale), "speed": 3.3, "cooldown": 0.2, "active": True
            })
        elif etype == "enforcer":
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "enforcer",
                "hp": int(160 * hp_scale), "speed": 1.25, "cooldown": 0.65, "active": True
            })

    level = {
        "name": f"SECTOR {sec_num:02d}: {name.upper()}",
        "start": start_data,
        "map": grid,
        "entities": entities
    }
    
    verify_level_playability(level)
    print(f" -> Level {sec_num:02d} verified PASS!")
    return level

print("Episode design helper loaded.")
