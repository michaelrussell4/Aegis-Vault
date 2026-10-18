import json
from level_verifier import verify_level

MAP_SIZE = 24

def make_solid_grid(wall_tile=1):
    return [[wall_tile for _ in range(MAP_SIZE)] for _ in range(MAP_SIZE)]

def fill_box(g, x1, y1, x2, y2, tile):
    for y in range(y1, y2 + 1):
        for x in range(x1, x2 + 1):
            if 0 <= x < MAP_SIZE and 0 <= y < MAP_SIZE:
                g[y][x] = tile

# =============================================================================
# LEVEL 1: SUBLEVEL 01: LOGISTICS DECK
# Progression:
# Zone A (NW & SW): Start at (4.5, 3.5). Explore West Storage Bays.
#   Find Gold Key at (2.5, 21.5).
#   Gold Door is at (8, 4) leading East to Zone B.
# Zone B (Central & East Hub): Explore High-voltage corridors & coolant lab.
#   Find Cyan Key at (21.5, 21.5).
#   Cyan Door is at (16, 4) leading East to Zone C.
# Zone C (NE): Extraction Elevator Room with Switch at (21, 2).
# =============================================================================
def generate_level_1():
    g = make_solid_grid(1)
    
    # 1. Entrance Lobby (NW: x: 1..7, y: 1..7)
    fill_box(g, 1, 1, 7, 7, 0)
    g[2][2] = 9; g[2][6] = 9; g[6][2] = 9; g[6][6] = 9
    
    # Door south to West Storage Wing
    g[8][4] = 4
    
    # Gold Door East to Central Hub
    g[4][8] = 5
    
    # 2. West Wing Corridor & Storage Bays (x: 1..7, y: 9..22)
    fill_box(g, 3, 8, 5, 9, 0)
    fill_box(g, 1, 10, 7, 22, 0)
    # Storage partitions
    fill_box(g, 2, 13, 5, 13, 2)
    fill_box(g, 3, 17, 6, 17, 2)
    fill_box(g, 2, 20, 5, 20, 2)
    g[11][2] = 9; g[15][6] = 9; g[19][2] = 9
    
    # Secret push-wall at (2, 22) leading to secret cache at (1, 22)
    g[22][1] = 0
    g[22][2] = 7
    
    # 3. Central Transit Hub (Zone B: x: 9..15, y: 1..9)
    fill_box(g, 9, 1, 15, 9, 0)
    g[2][12] = 9; g[8][12] = 9
    
    # Cyan Door East to Zone C (Elevator)
    g[4][16] = 6
    
    # Bulkhead Door South to East Facilities (x: 9..22, y: 10..22)
    g[10][12] = 4
    fill_box(g, 11, 10, 13, 11, 0)
    
    # 4. East Facilities (Cooling maze & Generator Room)
    fill_box(g, 9, 12, 22, 22, 0)
    # Hazard partition maze
    fill_box(g, 9, 14, 18, 14, 3)
    g[14][13] = 0 # opening in partition
    fill_box(g, 13, 18, 22, 18, 3)
    g[18][17] = 4 # interior bulkhead door
    # Decorative conduits
    g[16][10] = 9; g[16][21] = 9; g[20][10] = 9
    
    # 5. Extraction Elevator Room (Zone C: x: 17..22, y: 1..7)
    fill_box(g, 17, 1, 22, 7, 0)
    g[2][19] = 9; g[6][19] = 9
    g[2][21] = 8 # EXIT SWITCH at (21, 2)
    
    start = {"x": 4.5, "y": 3.5, "dirX": 0, "dirY": 1, "planeX": -0.66, "planeY": 0}
    
    entities = [
        # Pickups
        {"x": 2.5, "y": 21.5, "type": "keyGold", "sprite": "keyGold", "active": True},
        {"x": 21.5, "y": 21.5, "type": "keyCyan", "sprite": "keyCyan", "active": True},
        {"x": 1.5, "y": 22.5, "type": "medkit", "sprite": "medkit", "active": True}, # secret room
        {"x": 12.5, "y": 4.5, "type": "medkit", "sprite": "medkit", "active": True},
        {"x": 18.5, "y": 5.5, "type": "medkit", "sprite": "medkit", "active": True},
        {"x": 4.5, "y": 5.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 6.5, "y": 14.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 13.5, "y": 8.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 20.5, "y": 15.5, "type": "ammo", "sprite": "ammo", "active": True},
        
        # Enemies (Tuned for satisfying 90s FPS challenge)
        {"x": 4.5, "y": 11.5, "type": "enemy", "sprite": "drone", "hp": 65, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 2.5, "y": 16.5, "type": "enemy", "sprite": "drone", "hp": 65, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 6.5, "y": 19.5, "type": "enemy", "sprite": "guard", "hp": 110, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 12.5, "y": 6.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 11.5, "y": 15.5, "type": "enemy", "sprite": "drone", "hp": 70, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 19.5, "y": 16.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 15.5, "y": 21.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 20.5, "y": 4.5, "type": "enemy", "sprite": "guard", "hp": 130, "speed": 1.5, "cooldown": 0.5, "active": True}
    ]
    
    return {"name": "SUBLEVEL 01: LOGISTICS DECK", "start": start, "map": g, "entities": entities}

# =============================================================================
# LEVEL 2: SUBLEVEL 02: REACTOR COMPLEX
# Progression:
# Zone A (North Sector): Start at (2.5, 2.5). Explore Coolant Loop A & Generator Control.
#   Find Gold Key at (21.5, 3.5).
#   Gold Door is at (4, 8) leading South to Zone B.
# Zone B (Central Ring & Southern Core): Outer Reactor Ring, guarded by Turrets.
#   Find Cyan Key in the flooded Sub-Station at (2.5, 21.5).
#   Cyan Door is at (19, 16) leading East into the High Voltage Chamber (Zone C).
# Zone C (SE Chamber): Overload Control Console Switch at (21, 21).
# =============================================================================
def generate_level_2():
    g = make_solid_grid(1)
    
    # 1. Entrance / North Coolant Hall (x: 1..9, y: 1..6)
    fill_box(g, 1, 1, 9, 6, 0)
    g[3][3] = 9; g[3][7] = 9
    
    # Corridor East to Northern Security Post (x: 10..22, y: 2..5)
    fill_box(g, 10, 2, 22, 5, 0)
    g[3][14] = 9; g[3][18] = 9
    # Bulkhead door between halls
    g[3][9] = 4
    
    # Gold Door South from Entrance Hall to Central Core Ring
    g[7][4] = 5
    
    # 2. Central Reactor Ring (Zone B: x: 1..22, y: 8..15)
    # Outer ring
    fill_box(g, 1, 8, 22, 15, 0)
    # Inner shielded core island (solid 3 hazard walls)
    fill_box(g, 7, 10, 16, 13, 3)
    # Coolant conduits in the corridors
    g[9][3] = 9; g[14][3] = 9
    g[9][20] = 9; g[14][20] = 9
    
    # Bulkhead Door South to Lower Sub-Stations (y: 16..22)
    g[16][4] = 4
    
    # 3. Lower Sub-Stations (x: 1..10, y: 17..22)
    fill_box(g, 1, 17, 10, 22, 0)
    fill_box(g, 5, 17, 5, 20, 2) # partition wall
    g[18][3] = 9; g[21][8] = 9
    
    # Secret push wall at (10, 21) leading to secret ammo depot at (11, 21)
    g[21][11] = 0
    g[21][10] = 7
    
    # Cyan Door East to Zone C (Overload Control Chamber)
    g[16][18] = 6
    
    # 4. Zone C: Overload Control Chamber (x: 17..22, y: 17..22)
    fill_box(g, 17, 17, 22, 22, 0)
    g[19][18] = 9; g[19][21] = 9
    g[21][21] = 8 # EXIT SWITCH at (21, 21)
    
    start = {"x": 2.5, "y": 2.5, "dirX": 1, "dirY": 0, "planeX": 0, "planeY": 0.66}
    
    entities = [
        # Pickups
        {"x": 21.5, "y": 3.5, "type": "keyGold", "sprite": "keyGold", "active": True},
        {"x": 2.5, "y": 21.5, "type": "keyCyan", "sprite": "keyCyan", "active": True},
        {"x": 11.5, "y": 21.5, "type": "ammo", "sprite": "ammo", "active": True}, # secret room
        {"x": 5.5, "y": 2.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 16.5, "y": 4.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 2.5, "y": 11.5, "type": "medkit", "sprite": "medkit", "active": True},
        {"x": 20.5, "y": 11.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 8.5, "y": 18.5, "type": "medkit", "sprite": "medkit", "active": True},
        {"x": 18.5, "y": 18.5, "type": "medkit", "sprite": "medkit", "active": True},
        
        # Stationary Turrets
        {"x": 11.5, "y": 9.5, "type": "turret", "sprite": "turret", "hp": 90, "cooldown": 0.6, "active": True},
        {"x": 11.5, "y": 14.5, "type": "turret", "sprite": "turret", "hp": 90, "cooldown": 0.6, "active": True},
        {"x": 20.5, "y": 18.5, "type": "turret", "sprite": "turret", "hp": 100, "cooldown": 0.55, "active": True},
        
        # Mobile Automatons
        {"x": 6.5, "y": 3.5, "type": "enemy", "sprite": "drone", "hp": 65, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 13.5, "y": 3.5, "type": "enemy", "sprite": "guard", "hp": 110, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 4.5, "y": 9.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 18.5, "y": 9.5, "type": "enemy", "sprite": "drone", "hp": 70, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 4.5, "y": 14.5, "type": "enemy", "sprite": "drone", "hp": 70, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 18.5, "y": 14.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 7.5, "y": 21.5, "type": "enemy", "sprite": "guard", "hp": 125, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 18.5, "y": 21.5, "type": "enemy", "sprite": "guard", "hp": 130, "speed": 1.5, "cooldown": 0.5, "active": True}
    ]
    
    return {"name": "SUBLEVEL 02: REACTOR COMPLEX", "start": start, "map": g, "entities": entities}

# =============================================================================
# LEVEL 3: SUBLEVEL 03: APEX CORE VAULT
# Progression:
# Zone A (Outer South Bastion): Start at (11.5, 22.5). Navigate Outer Bastion perimeter.
#   Find Gold Key at (2.5, 12.5).
#   Gold Door is at (6, 6) leading into the Cyber Armory (Zone B).
# Zone B (Cyber Armory & Power Grid): North Bastion corridor.
#   Find Cyan Key at (21.5, 12.5).
#   Cyan Door is at (11, 16) leading North into the OVERLORD SANCTUM (Zone C).
# Zone C (Central Citadel Arena):
#   Guarded by 4 Bastion Turrets, 2 Elite Guards, and the boss: AEGIS OVERLORD.
#   Behind Overlord is the Final Extraction Pod Switch at (11, 2).
# =============================================================================
def generate_level_3():
    g = make_solid_grid(1)
    
    # 1. South Staging Area (x: 8..15, y: 20..22)
    fill_box(g, 8, 20, 15, 22, 0)
    
    # 2. Outer Perimeter Corridors (Zone A)
    # West Corridor (x: 1..5, y: 7..22)
    fill_box(g, 1, 7, 5, 22, 0)
    g[10][3] = 9; g[16][3] = 9
    
    # Connect South Staging Area to West Corridor at y=21
    fill_box(g, 5, 21, 8, 21, 0)
    g[21][6] = 4 # Bulkhead Door West
    
    # East Corridor (x: 18..22, y: 7..22)
    fill_box(g, 18, 7, 22, 22, 0)
    g[10][20] = 9; g[16][20] = 9
    
    # Connect South Staging Area to East Corridor at y=21
    fill_box(g, 15, 21, 18, 21, 0)
    g[21][17] = 4 # Bulkhead Door East
    
    # North Corridor (x: 1..22, y: 1..5)
    fill_box(g, 1, 1, 22, 5, 0)
    g[3][6] = 9; g[3][17] = 9
    
    # Gold Door: blocks passage from West Corridor (x: 3) into North Corridor
    g[6][3] = 5
    
    # Bulkhead Door from North Corridor into East Corridor at (20, 6)
    g[6][20] = 4
    
    # 3. Central Sanctum Citadel Arena (Zone C: x: 7..16, y: 7..17)
    fill_box(g, 7, 7, 16, 17, 0)
    
    # Pillars inside Sanctum
    g[9][9] = 9; g[9][14] = 9
    g[15][9] = 9; g[15][14] = 9
    
    # Cyan Door into Sanctum from South at (11, 18)
    fill_box(g, 11, 18, 11, 19, 0)
    g[18][11] = 6 # Cyan Security Door
    
    # Exit Switch at north wall of Sanctum: (11, 6)
    g[6][11] = 8
    
    # Secret cache in East Corridor: push wall at (21, 18) leading to (22, 18)
    g[18][22] = 0 # secret room
    g[18][21] = 7 # push wall
    
    start = {"x": 11.5, "y": 21.5, "dirX": 0, "dirY": -1, "planeX": 0.66, "planeY": 0}
    
    entities = [
        # Pickups
        {"x": 2.5, "y": 12.5, "type": "keyGold", "sprite": "keyGold", "active": True},
        {"x": 11.5, "y": 3.5, "type": "keyCyan", "sprite": "keyCyan", "active": True},
        {"x": 22.5, "y": 18.5, "type": "medkit", "sprite": "medkit", "active": True}, # secret room
        {"x": 20.5, "y": 12.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 2.5, "y": 18.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 2.5, "y": 8.5, "type": "medkit", "sprite": "medkit", "active": True},
        {"x": 4.5, "y": 3.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 15.5, "y": 3.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 11.5, "y": 19.5, "type": "medkit", "sprite": "medkit", "active": True},
        
        # Outer Bastion Defenders
        {"x": 3.5, "y": 15.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 3.5, "y": 9.5, "type": "enemy", "sprite": "drone", "hp": 70, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 20.5, "y": 15.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 20.5, "y": 9.5, "type": "enemy", "sprite": "drone", "hp": 70, "speed": 2.2, "cooldown": 0.5, "active": True},
        {"x": 8.5, "y": 3.5, "type": "enemy", "sprite": "guard", "hp": 130, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 14.5, "y": 3.5, "type": "enemy", "sprite": "guard", "hp": 130, "speed": 1.5, "cooldown": 0.5, "active": True},
        
        # Central Sanctum Citadel: 4 Bastion Turrets & Boss
        {"x": 8.5, "y": 8.5, "type": "turret", "sprite": "turret", "hp": 90, "cooldown": 0.55, "active": True},
        {"x": 15.5, "y": 8.5, "type": "turret", "sprite": "turret", "hp": 90, "cooldown": 0.55, "active": True},
        {"x": 8.5, "y": 16.5, "type": "turret", "sprite": "turret", "hp": 90, "cooldown": 0.55, "active": True},
        {"x": 15.5, "y": 16.5, "type": "turret", "sprite": "turret", "hp": 90, "cooldown": 0.55, "active": True},
        {"x": 10.5, "y": 14.5, "type": "enemy", "sprite": "guard", "hp": 130, "speed": 1.5, "cooldown": 0.5, "active": True},
        {"x": 12.5, "y": 14.5, "type": "enemy", "sprite": "guard", "hp": 130, "speed": 1.5, "cooldown": 0.5, "active": True},
        
        # AEGIS OVERLORD: Heavy cybernetic boss automaton
        {"x": 11.5, "y": 11.5, "type": "boss", "sprite": "boss", "hp": 480, "maxHp": 480, "speed": 1.35, "cooldown": 0.7, "active": True}
    ]
    
    return {"name": "SUBLEVEL 03: APEX CORE VAULT", "start": start, "map": g, "entities": entities}

if __name__ == "__main__":
    levels = [generate_level_1(), generate_level_2(), generate_level_3()]
    for lvl in levels:
        verify_level(lvl['name'], lvl['map'], lvl['start'], lvl['entities'])
    
    print("\nALL 3 LEVELS MATHEMATICALLY VERIFIED WITH ZERO ERRORS!")
    
    # Export to JSON
    with open("tools/verified_levels.json", "w") as f:
        json.dump(levels, f, indent=2)
    print("Exported verified levels to tools/verified_levels.json")
