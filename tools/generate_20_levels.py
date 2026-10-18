import json
import collections

MAP_SIZE = 24

def make_solid_grid(wall_tile=1):
    return [[wall_tile for _ in range(MAP_SIZE)] for _ in range(MAP_SIZE)]

def fill_box(g, x1, y1, x2, y2, tile):
    for y in range(y1, y2 + 1):
        for x in range(x1, x2 + 1):
            if 0 <= x < MAP_SIZE and 0 <= y < MAP_SIZE:
                g[y][x] = tile

def verify_level_data(level):
    name = level["name"]
    grid = level["map"]
    start = level["start"]
    entities = level["entities"]
    
    sx, sy = int(start['x']), int(start['y'])
    assert grid[sy][sx] == 0, f"Start pos ({sx}, {sy}) is not walkable in {name}!"
    
    gold_key = next((e for e in entities if e['type'] == 'keyGold'), None)
    cyan_key = next((e for e in entities if e['type'] == 'keyCyan'), None)
    exit_switches = []
    
    for y in range(MAP_SIZE):
        for x in range(MAP_SIZE):
            if grid[y][x] == 8:
                exit_switches.append((x, y))
                
    assert len(exit_switches) > 0, f"No exit switch found in {name}!"
    
    def get_reachable(start_pos, allowed_tiles):
        visited = set()
        queue = collections.deque([start_pos])
        visited.add(start_pos)
        while queue:
            cx, cy = queue.popleft()
            for nx, ny in [(cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)]:
                if 0 <= nx < MAP_SIZE and 0 <= ny < MAP_SIZE:
                    if (nx, ny) not in visited:
                        t = grid[ny][nx]
                        if t in allowed_tiles:
                            visited.add((nx, ny))
                            queue.append((nx, ny))
        return visited

    # Phase 1: start to gold key (doors 4 and secret doors 7 accessible)
    r1 = get_reachable((sx, sy), {0, 4, 7})
    if gold_key:
        gx, gy = int(gold_key['x']), int(gold_key['y'])
        assert (gx, gy) in r1, f"Gold key at ({gx}, {gy}) unreachable in {name}!"

    # Phase 2: with gold key (can open gold doors 5)
    r2 = get_reachable((sx, sy), {0, 4, 5, 7})
    if cyan_key:
        cx, cy = int(cyan_key['x']), int(cyan_key['y'])
        assert (cx, cy) in r2, f"Cyan key at ({cx}, {cy}) unreachable in {name}!"

    # Phase 3: with both keys (can open cyan doors 6)
    r3 = get_reachable((sx, sy), {0, 4, 5, 6, 7})
    for ex, ey in exit_switches:
        adj = [(ex+1, ey), (ex-1, ey), (ex, ey+1), (ex, ey-1)]
        assert any(p in r3 for p in adj), f"Exit switch ({ex}, {ey}) unreachable in {name}!"

    # Check entity placements: must be on tile 0, reachable, and NEVER trapped with >2 walls
    for e in entities:
        ex, ey = int(e['x']), int(e['y'])
        assert grid[ey][ex] == 0, f"Entity {e['type']} inside wall at ({ex}, {ey}) in {name}!"
        assert (ex, ey) in r3, f"Entity {e['type']} unreachable at ({ex}, {ey}) in {name}!"
        walls = sum(1 for nx, ny in [(ex+1, ey), (ex-1, ey), (ex, ey+1), (ex, ey-1)] if grid[ny][nx] in [1, 2, 3, 9])
        assert walls <= 2, f"Entity {e['type']} at ({ex}, {ey}) is trapped in corner with {walls} walls in {name}!"

    return True

def build_sector_map(sec_num, theme_name, wall_type, layout_variant):
    g = make_solid_grid(wall_type)
    v = layout_variant % 4
    
    if v == 0:
        # Layout Alpha: Left-to-Right Facility
        # Zone 1: West Wing (x: 1..7, y: 1..22)
        fill_box(g, 1, 1, 7, 22, 0)
        fill_box(g, 1, 7, 5, 7, 2 if wall_type == 1 else 1)
        fill_box(g, 3, 14, 7, 14, 2 if wall_type == 1 else 1)
        g[2][2] = 9; g[2][6] = 9; g[21][2] = 9; g[21][6] = 9
        
        # Gold Door at (7, 10) leading into Central Hub
        g[10][7] = 5
        
        # Zone 2: Central Hub & Corridors (x: 8..15, y: 1..22)
        fill_box(g, 8, 1, 15, 22, 0)
        fill_box(g, 10, 5, 13, 8, 3) # Central hazard block
        fill_box(g, 10, 14, 13, 17, 3)
        g[3][11] = 9; g[19][11] = 9
        g[11][11] = 4 # Bulkhead door
        
        # Cyan Door at (15, 10) leading into East Wing
        g[10][15] = 6
        
        # Zone 3: East Facility & Extraction (x: 16..22, y: 1..22)
        fill_box(g, 16, 1, 22, 22, 0)
        fill_box(g, 18, 7, 22, 7, 2 if wall_type == 1 else 1)
        fill_box(g, 16, 15, 20, 15, 2 if wall_type == 1 else 1)
        g[2][20] = 9; g[21][20] = 9
        
        # Exit switch at (21, 2)
        g[2][21] = 8
        
        start = {"x": 3.5, "y": 4.5, "dirX": 0, "dirY": 1, "planeX": -0.66, "planeY": 0}
        gold_pos = {"x": 3.5, "y": 18.5}
        cyan_pos = {"x": 11.5, "y": 20.5}
        
    elif v == 1:
        # Layout Beta: Perimeter Loop & Reactor Center
        fill_box(g, 1, 1, 22, 6, 0)   # North Hall
        fill_box(g, 1, 7, 6, 22, 0)   # West Hall
        fill_box(g, 17, 7, 22, 22, 0) # East Hall
        fill_box(g, 7, 17, 16, 22, 0) # South Hall
        
        # Pillars placed with clearance
        g[3][4] = 9; g[3][19] = 9; g[19][4] = 9; g[19][19] = 9
        
        # Doors on perimeter
        g[3][7] = 4
        g[16][3] = 4
        
        # Gold Door into Inner Core at (7, 11)
        g[11][7] = 5
        
        # Inner Core (x: 7..16, y: 7..16)
        fill_box(g, 7, 7, 16, 16, 0)
        fill_box(g, 10, 10, 13, 13, 3) # Central pedestal
        g[9][11] = 9; g[14][11] = 9
        
        # Cyan Door from Inner Core into High Security Vault
        g[11][16] = 6
        
        # Exit switch at (20, 11)
        g[11][21] = 8
        
        start = {"x": 2.5, "y": 2.5, "dirX": 1, "dirY": 0, "planeX": 0, "planeY": 0.66}
        gold_pos = {"x": 3.5, "y": 18.5}
        cyan_pos = {"x": 11.5, "y": 8.5}
        
    elif v == 2:
        # Layout Gamma: Crossroad Bastion
        fill_box(g, 1, 10, 22, 13, 0) # East-West Main Thoroughfare
        fill_box(g, 10, 1, 13, 22, 0) # North-South Main Thoroughfare
        
        # NW Quadrant (Zone 1 Start)
        fill_box(g, 1, 1, 9, 9, 0)
        g[5][9] = 4 # Door into thoroughfare
        g[3][4] = 9; g[7][6] = 9
        
        # SW Quadrant (Gold Key Lab)
        fill_box(g, 1, 14, 9, 22, 0)
        g[18][9] = 4 # Door into thoroughfare
        g[16][4] = 9
        
        # NE Quadrant (Zone 2: Behind Gold Door)
        g[5][14] = 5 # Gold Door into NE Quadrant
        fill_box(g, 14, 1, 22, 9, 0)
        fill_box(g, 17, 4, 19, 6, 2)
        g[3][19] = 9
        
        # SE Quadrant (Zone 3: Behind Cyan Door)
        g[18][14] = 6 # Cyan Door into SE Sanctum
        fill_box(g, 14, 14, 22, 22, 0)
        g[16][18] = 9; g[20][18] = 9
        
        # Exit Switch in SE Sanctum at (21, 21)
        g[21][21] = 8
        
        start = {"x": 2.5, "y": 2.5, "dirX": 0, "dirY": 1, "planeX": -0.66, "planeY": 0}
        gold_pos = {"x": 4.5, "y": 18.5}
        cyan_pos = {"x": 18.5, "y": 3.5}
        
    else:
        # Layout Delta: Winding S-Corridor Lab
        fill_box(g, 1, 1, 22, 5, 0)   # North Hall
        fill_box(g, 18, 6, 22, 11, 0) # East Connector
        fill_box(g, 1, 10, 18, 14, 0) # Middle Hall
        fill_box(g, 1, 15, 5, 19, 0)  # West Connector
        fill_box(g, 1, 19, 22, 22, 0) # South Hall
        
        # Pillars
        g[3][7] = 9; g[3][14] = 9; g[12][9] = 9; g[21][7] = 9; g[21][14] = 9
        
        g[3][10] = 4
        g[12][14] = 4
        
        # Gold Door at middle entrance
        g[8][20] = 5
        
        # Cyan Door into final extraction chamber
        g[21][17] = 6
        
        # Exit switch at (20, 21)
        g[21][20] = 8
        
        start = {"x": 2.5, "y": 2.5, "dirX": 1, "dirY": 0, "planeX": 0, "planeY": 0.66}
        gold_pos = {"x": 19.5, "y": 3.5}
        cyan_pos = {"x": 4.5, "y": 12.5}

    # Safe entities setup
    entities = [
        {"x": gold_pos["x"], "y": gold_pos["y"], "type": "keyGold", "sprite": "keyGold", "active": True},
        {"x": cyan_pos["x"], "y": cyan_pos["y"], "type": "keyCyan", "sprite": "keyCyan", "active": True}
    ]
    
    is_boss_sector = (sec_num in [5, 10, 15, 20])
    
    # Collect candidate open floor tiles that have at most 1 wall neighbor
    valid_tiles = []
    for y in range(2, MAP_SIZE - 2):
        for x in range(2, MAP_SIZE - 2):
            if g[y][x] == 0:
                dist_s = abs(x - start['x']) + abs(y - start['y'])
                dist_g = abs(x - gold_pos['x']) + abs(y - gold_pos['y'])
                dist_c = abs(x - cyan_pos['x']) + abs(y - cyan_pos['y'])
                walls = sum(1 for nx, ny in [(x+1, y), (x-1, y), (x, y+1), (x, y-1)] if g[ny][nx] != 0)
                if dist_s > 2.5 and dist_g > 1.5 and dist_c > 1.5 and walls <= 1:
                    valid_tiles.append((x, y))
                    
    # Distribute medkits (3) and ammo (4) evenly
    med_coords = []
    ammo_coords = []
    enemy_coords = []
    
    spacing = max(1, len(valid_tiles) // 20)
    sampled = valid_tiles[::spacing]
    
    for i, pt in enumerate(sampled):
        if i < 3:
            med_coords.append(pt)
        elif i < 7:
            ammo_coords.append(pt)
        elif len(enemy_coords) < (9 if sec_num < 10 else 13):
            enemy_coords.append(pt)
            
    for (mx, my) in med_coords:
        entities.append({"x": mx + 0.5, "y": my + 0.5, "type": "medkit", "sprite": "medkit", "active": True})
        
    for (ax, ay) in ammo_coords:
        entities.append({"x": ax + 0.5, "y": ay + 0.5, "type": "ammo", "sprite": "ammo", "active": True})
        
    # Boss Placement
    if is_boss_sector:
        boss_hp = 320 + sec_num * 25
        # Place boss in the final extraction room
        if v == 0: bx, by = 18.5, 4.5
        elif v == 1: bx, by = 18.5, 11.5
        elif v == 2: bx, by = 18.5, 18.5
        else: bx, by = 18.5, 21.5
        
        entities.append({
            "x": bx, "y": by, "type": "boss", "sprite": "boss",
            "hp": boss_hp, "maxHp": boss_hp, "speed": 1.3, "cooldown": 0.45, "active": True
        })
        
    # Enemies
    hp_scale = 1.0 + (sec_num * 0.03)
    for idx, (ex, ey) in enumerate(enemy_coords):
        e_type_roll = (idx + sec_num) % 6
        
        if e_type_roll == 0:
            # Drone
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "drone",
                "hp": int(65 * hp_scale), "speed": 2.2, "cooldown": 0.5, "active": True
            })
        elif e_type_roll == 1:
            # Heavy Guard
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "guard",
                "hp": int(110 * hp_scale), "speed": 1.5, "cooldown": 0.5, "active": True
            })
        elif e_type_roll == 2:
            # Crawler Spider-Bot (fast melee)
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "crawler",
                "hp": int(45 * hp_scale), "speed": 3.0, "cooldown": 0.35, "active": True
            })
        elif e_type_roll == 3:
            # Turret
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "turret", "sprite": "turret",
                "hp": int(90 * hp_scale), "cooldown": 0.55, "active": True
            })
        elif e_type_roll == 4:
            # BombBot (kamikaze)
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "bombBot",
                "hp": int(40 * hp_scale), "speed": 3.3, "cooldown": 0.2, "active": True
            })
        else:
            # Enforcer Mech
            entities.append({
                "x": ex + 0.5, "y": ey + 0.5, "type": "enemy", "sprite": "enforcer",
                "hp": int(160 * hp_scale), "speed": 1.25, "cooldown": 0.65, "active": True
            })
            
    level = {
        "name": f"SECTOR {sec_num:02d}: {theme_name.upper()}",
        "start": start,
        "map": g,
        "entities": entities
    }
    
    verify_level_data(level)
    return level

SECTOR_DEFS = [
    # Episode 1: Perimeter & Logistics Decks
    (1, "Perimeter Vault Infiltration", 1, 0),
    (2, "Logistics & Cargo Bay", 1, 1),
    (3, "Automated Security Station", 2, 2),
    (4, "Maintenance Conduits", 3, 3),
    (5, "Sublevel 01 Command Sanctum", 1, 0),
    
    # Episode 2: Industrial & Reactor Facilities
    (6, "Coolant Processing Facility", 2, 1),
    (7, "Turbine Generator Array", 3, 2),
    (8, "High-Voltage Transformer Substation", 1, 3),
    (9, "Hazardous Waste Reclamation", 3, 0),
    (10, "Primary Reactor Core", 2, 1),
    
    # Episode 3: Research & Cryogenic Labs
    (11, "Cybernetics Proving Grounds", 1, 2),
    (12, "Cryo-Stasis Storage Vaults", 2, 3),
    (13, "Automaton AI Neural Hub", 1, 0),
    (14, "Advanced Prototype Foundry", 3, 1),
    (15, "Central Data Nexus", 1, 2),
    
    # Episode 4: The Deep Aegis Bastion
    (16, "Outer Bastion Perimeter", 3, 3),
    (17, "Black-Site Armory & Silos", 2, 0),
    (18, "War-Machine Assembly Hangar", 1, 1),
    (19, "The Gauntlet Corridor", 3, 2),
    (20, "Apex Overlord Throne Sanctum", 1, 0)
]

def main():
    levels = []
    for sec_num, theme_name, wall_type, layout_variant in SECTOR_DEFS:
        lvl = build_sector_map(sec_num, theme_name, wall_type, layout_variant)
        levels.append(lvl)
        print(f" -> Sector {sec_num:02d} verified PASS! ({len(lvl['entities'])} entities)")
        
    with open('tools/levels_20.json', 'w') as f:
        json.dump(levels, f, indent=2)
        
    print(f"\nALL {len(levels)} LEVELS VERIFIED 100% SOLVABLE & SOUND!")

if __name__ == '__main__':
    main()
