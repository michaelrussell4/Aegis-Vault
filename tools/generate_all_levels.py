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
# =============================================================================
def generate_level_1():
    g = make_solid_grid(1)
    
    # 1. Entrance Lobby (NW)
    fill_box(g, 1, 1, 7, 7, 0)
    g[2][2] = 9; g[2][6] = 9; g[6][2] = 9; g[6][6] = 9 # decorative pillars
    
    # Door south to West Wing corridor
    g[8][4] = 4
    
    # Gold Door East to Central Hub
    g[4][8] = 5
    
    # 2. West Wing Corridor & Storage Bay Alpha
    fill_box(g, 3, 8, 5, 9, 0)
    fill_box(g, 1, 10, 8, 22, 0)
    # Storage partitions and pillars
    fill_box(g, 3, 12, 6, 12, 2)
    fill_box(g, 3, 16, 6, 16, 2)
    fill_box(g, 3, 20, 6, 20, 2)
    g[14][2] = 9; g[14][7] = 9; g[18][2] = 9; g[18][7] = 9
    # Secret room west of storage bay
    g[17][0] = 1 # wall
    g[17][1] = 7 # secret push wall at (1, 17)
    # carve secret alcove inside wall
    # Since boundary is at 0, let's put secret alcove at (1, 22)
    g[22][1] = 0; g[22][2] = 7 # push wall at (2, 22) leading to (1, 22)
    
    # 3. Central Transit Hub
    fill_box(g, 9, 1, 15, 9, 0)
    g[2][12] = 9; g[8][12] = 9
    
    # Cyan Door East to Elevator
    g[4][16] = 6
    
    # Door South to East Wing (Cooling Facility)
    g[10][12] = 4
    fill_box(g, 11, 10, 13, 11, 0)
    
    # 4. East Wing (Cooling Facility - Hazard stripes 3)
    fill_box(g, 9, 12, 22, 22, 0)
    # Hazard partition maze
    fill_box(g, 9, 12, 22, 12, 3)
    g[12][12] = 0 # opening
    fill_box(g, 15, 13, 15, 20, 3)
    g[17][15] = 4 # interior bulkhead door
    fill_box(g, 16, 17, 22, 17, 3)
    g[17][19] = 0 # opening
    # Pillars
    g[14][11] = 9; g[19][11] = 9; g[14][20] = 9; g[19][20] = 9
    
    # 5. Extraction Elevator Room (NE)
    fill_box(g, 17, 1, 22, 9, 0)
    g[2][18] = 9; g[7][18] = 9
    g[2][21] = 8 # EXIT SWITCH at (21, 2)
    
    start = {"x": 4.5, "y": 2.5, "dirX": 1, "dirY": 0, "planeX": 0, "planeY": 0.66}
    
    entities = [
        # Pickups
        {"x": 2.5, "y": 21.5, "type": "keyGold", "sprite": "keyGold", "active": True},
        {"x": 21.5, "y": 21.5, "type": "keyCyan", "sprite": "keyCyan", "active": True},
        {"x": 1.5, "y": 22.5, "type": "medkit", "sprite": "medkit", "active": True}, # inside secret alcove
        {"x": 12.5, "y": 4.5, "type": "medkit", "sprite": "medkit", "active": True},
        {"x": 18.5, "y": 8.5, "type": "medkit", "sprite": "medkit", "active": True},
        {"x": 4.5, "y": 5.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 7.5, "y": 14.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 13.5, "y": 8.5, "type": "ammo", "sprite": "ammo", "active": True},
        {"x": 20.5, "y": 14.5, "type": "ammo", "sprite": "ammo", "active": True},
        
        # Enemies (Progressive challenge)
        {"x": 4.5, "y": 11.5, "type": "enemy", "sprite": "drone", "hp": 60, "speed": 2.2, "active": True},
        {"x": 2.5, "y": 15.5, "type": "enemy", "sprite": "drone", "hp": 60, "speed": 2.2, "active": True},
        {"x": 7.5, "y": 18.5, "type": "enemy", "sprite": "guard", "hp": 110, "speed": 1.5, "active": True},
        {"x": 12.5, "y": 6.5, "type": "enemy", "sprite": "guard", "hp": 110, "speed": 1.5, "active": True},
        {"x": 11.5, "y": 14.5, "type": "enemy", "sprite": "drone", "hp": 65, "speed": 2.2, "active": True},
        {"x": 18.5, "y": 15.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "active": True},
        {"x": 17.5, "y": 21.5, "type": "enemy", "sprite": "guard", "hp": 120, "speed": 1.5, "active": True},
        {"x": 20.5, "y": 5.5, "type": "enemy", "sprite": "guard", "hp": 130, "speed": 1.5, "active": True}
    ]
    
    return {"name": "SUBLEVEL 01: LOGISTICS DECK", "start": start, "map": g, "entities": entities}

lvl1 = generate_level_1()
verify_level(lvl1['name'], lvl1['map'], lvl1['start'], lvl1['entities'])
