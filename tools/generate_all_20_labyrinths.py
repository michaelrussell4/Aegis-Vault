import sys
import json
import collections

MAP_SIZE = 24

class LabyrinthBuilder:
    def __init__(self, name, default_wall=1):
        self.name = name
        self.default_wall = default_wall
        self.grid = [[default_wall for _ in range(MAP_SIZE)] for _ in range(MAP_SIZE)]
        for x in range(MAP_SIZE):
            self.grid[0][x] = 1
            self.grid[MAP_SIZE-1][x] = 1
        for y in range(MAP_SIZE):
            self.grid[y][0] = 1
            self.grid[y][MAP_SIZE-1] = 1
            
        self.entities = []
        self.start = None
        self.gold_key_pos = None
        self.cyan_key_pos = None
        self.exit_switch_pos = None
        self.doors = []

    def carve_rect(self, x, y, w, h, floor_tile=0):
        for cy in range(y, y + h):
            for cx in range(x, x + w):
                if 1 <= cx < MAP_SIZE - 1 and 1 <= cy < MAP_SIZE - 1:
                    self.grid[cy][cx] = floor_tile

    def fill_rect(self, x, y, w, h, wall_tile):
        for cy in range(y, y + h):
            for cx in range(x, x + w):
                if 0 <= cx < MAP_SIZE and 0 <= cy < MAP_SIZE:
                    if cx == 0 or cx == MAP_SIZE - 1 or cy == 0 or cy == MAP_SIZE - 1:
                        self.grid[cy][cx] = 1
                    else:
                        self.grid[cy][cx] = wall_tile

    def carve_h_corridor(self, x1, x2, y, width=1):
        xmin, xmax = min(x1, x2), max(x1, x2)
        for cx in range(xmin, xmax + 1):
            for w in range(width):
                cy = y + w
                if 1 <= cx < MAP_SIZE - 1 and 1 <= cy < MAP_SIZE - 1:
                    self.grid[cy][cx] = 0

    def carve_v_corridor(self, y1, y2, x, width=1):
        ymin, ymax = min(y1, y2), max(y1, y2)
        for cy in range(ymin, ymax + 1):
            for w in range(width):
                cx = x + w
                if 1 <= cx < MAP_SIZE - 1 and 1 <= cy < MAP_SIZE - 1:
                    self.grid[cy][cx] = 0

    def add_pillar(self, x, y):
        if 1 <= x < MAP_SIZE - 1 and 1 <= y < MAP_SIZE - 1:
            self.grid[y][x] = 9

    def add_door(self, x, y, door_type, orientation, wall_tile=None):
        wt = wall_tile if wall_tile is not None else self.default_wall
        if orientation == 'vert':
            if self.grid[y-1][x] == 0: self.grid[y-1][x] = wt
            if self.grid[y+1][x] == 0: self.grid[y+1][x] = wt
            self.grid[y][x-1] = 0
            self.grid[y][x+1] = 0
            self.grid[y][x] = door_type
        elif orientation == 'horiz':
            if self.grid[y][x-1] == 0: self.grid[y][x-1] = wt
            if self.grid[y][x+1] == 0: self.grid[y][x+1] = wt
            self.grid[y-1][x] = 0
            self.grid[y+1][x] = 0
            self.grid[y][x] = door_type
        else:
            raise ValueError(f"Unknown orientation: {orientation}")

        self.doors.append((x, y, door_type, orientation))

    def set_exit_switch(self, x, y, approach_x, approach_y):
        self.grid[y][x] = 8
        self.grid[approach_y][approach_x] = 0
        self.exit_switch_pos = (x, y)

    def set_start(self, x, y, dirX=0, dirY=1, planeX=-0.66, planeY=0):
        self.grid[int(y)][int(x)] = 0
        self.start = {
            "x": x + 0.5 if isinstance(x, int) else x,
            "y": y + 0.5 if isinstance(y, int) else y,
            "dirX": dirX, "dirY": dirY,
            "planeX": planeX, "planeY": planeY
        }

    def set_gold_key(self, x, y):
        self.grid[y][x] = 0
        self.gold_key_pos = (x, y)
        self.entities.append({
            "x": x + 0.5, "y": y + 0.5,
            "type": "keyGold", "sprite": "keyGold", "active": True
        })

    def set_cyan_key(self, x, y):
        self.grid[y][x] = 0
        self.cyan_key_pos = (x, y)
        self.entities.append({
            "x": x + 0.5, "y": y + 0.5,
            "type": "keyCyan", "sprite": "keyCyan", "active": True
        })

    def add_medkit(self, x, y):
        self.grid[y][x] = 0
        self.entities.append({
            "x": x + 0.5, "y": y + 0.5,
            "type": "medkit", "sprite": "medkit", "active": True
        })

    def add_ammo(self, x, y):
        self.grid[y][x] = 0
        self.entities.append({
            "x": x + 0.5, "y": y + 0.5,
            "type": "ammo", "sprite": "ammo", "active": True
        })

    def add_boss(self, x, y, sec_num):
        self.grid[y][x] = 0
        hp = 320 + sec_num * 25
        self.entities.append({
            "x": x + 0.5, "y": y + 0.5,
            "type": "boss", "sprite": "boss",
            "hp": hp, "maxHp": hp, "speed": 1.3, "cooldown": 0.45, "active": True
        })

    def add_enemy(self, x, y, enemy_type, sec_num=1):
        self.grid[y][x] = 0
        hp_scale = 1.0 + (sec_num * 0.035)
        if enemy_type == "drone":
            self.entities.append({
                "x": x + 0.5, "y": y + 0.5, "type": "enemy", "sprite": "drone",
                "hp": int(65 * hp_scale), "speed": 2.2, "cooldown": 0.5, "active": True
            })
        elif enemy_type == "guard":
            self.entities.append({
                "x": x + 0.5, "y": y + 0.5, "type": "enemy", "sprite": "guard",
                "hp": int(110 * hp_scale), "speed": 1.5, "cooldown": 0.5, "active": True
            })
        elif enemy_type == "crawler":
            self.entities.append({
                "x": x + 0.5, "y": y + 0.5, "type": "enemy", "sprite": "crawler",
                "hp": int(45 * hp_scale), "speed": 3.0, "cooldown": 0.35, "active": True
            })
        elif enemy_type == "turret":
            self.entities.append({
                "x": x + 0.5, "y": y + 0.5, "type": "turret", "sprite": "turret",
                "hp": int(90 * hp_scale), "cooldown": 0.55, "active": True
            })
        elif enemy_type == "bombBot":
            self.entities.append({
                "x": x + 0.5, "y": y + 0.5, "type": "enemy", "sprite": "bombBot",
                "hp": int(40 * hp_scale), "speed": 3.3, "cooldown": 0.2, "active": True
            })
        elif enemy_type == "enforcer":
            self.entities.append({
                "x": x + 0.5, "y": y + 0.5, "type": "enemy", "sprite": "enforcer",
                "hp": int(160 * hp_scale), "speed": 1.25, "cooldown": 0.65, "active": True
            })

    def build_and_verify(self):
        for y in range(MAP_SIZE):
            for x in range(MAP_SIZE):
                t = self.grid[y][x]
                if t in (4, 5, 6, 7):
                    is_vert = (self.grid[y-1][x] in (1, 2, 3) and self.grid[y+1][x] in (1, 2, 3) and
                               self.grid[y][x-1] == 0 and self.grid[y][x+1] == 0)
                    is_horiz = (self.grid[y][x-1] in (1, 2, 3) and self.grid[y][x+1] in (1, 2, 3) and
                                self.grid[y-1][x] == 0 and self.grid[y+1][x] == 0)
                    if not (is_vert or is_horiz):
                        n_str = f"N={self.grid[y-1][x]}, S={self.grid[y+1][x]}, W={self.grid[y][x-1]}, E={self.grid[y][x+1]}"
                        raise AssertionError(f"FLOATING DOOR {t} in {self.name} at ({x}, {y})! Neighbors: {n_str}")

        sx, sy = int(self.start['x']), int(self.start['y'])
        assert self.grid[sy][sx] == 0, f"Start pos ({sx}, {sy}) is not walkable in {self.name}!"

        def get_reachable(start_pos, allowed_tiles):
            visited = set()
            queue = collections.deque([start_pos])
            visited.add(start_pos)
            while queue:
                cx, cy = queue.popleft()
                for nx, ny in [(cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)]:
                    if 0 <= nx < MAP_SIZE and 0 <= ny < MAP_SIZE:
                        if (nx, ny) not in visited:
                            tile = self.grid[ny][nx]
                            if tile in allowed_tiles:
                                visited.add((nx, ny))
                                queue.append((nx, ny))
            return visited

        r1 = get_reachable((sx, sy), {0, 4, 7})
        gx, gy = self.gold_key_pos
        assert (gx, gy) in r1, f"Gold Key ({gx}, {gy}) unreachable in {self.name}!"

        r2 = get_reachable((sx, sy), {0, 4, 5, 7})
        cx, cy = self.cyan_key_pos
        assert (cx, cy) in r2, f"Cyan Key ({cx}, {cy}) unreachable in {self.name}!"

        r3 = get_reachable((sx, sy), {0, 4, 5, 6, 7})
        ex, ey = self.exit_switch_pos
        adj = [(ex+1, ey), (ex-1, ey), (ex, ey+1), (ex, ey-1)]
        assert any(p in r3 for p in adj), f"Exit Switch ({ex}, {ey}) unreachable in {self.name}!"

        for ent in self.entities:
            px, py = int(ent['x']), int(ent['y'])
            assert self.grid[py][px] == 0, f"Entity {ent['type']} inside wall at ({px}, {py}) in {self.name}!"
            assert (px, py) in r3, f"Entity {ent['type']} unreachable at ({px}, {py}) in {self.name}!"

        walkable = sum(1 for y in range(1, MAP_SIZE-1) for x in range(1, MAP_SIZE-1) if self.grid[y][x] == 0)
        pct = (walkable / ((MAP_SIZE-2)**2)) * 100
        assert 28 <= pct <= 62, f"Labyrinth density fail in {self.name}: {pct:.1f}% walkable!"

        return {
            "name": self.name,
            "start": self.start,
            "map": self.grid,
            "entities": self.entities
        }

# =============================================================================
# EPISODE 1: PERIMETER & LOGISTICS DECKS (Sectors 1-5)
# =============================================================================

def build_sector_01():
    b = LabyrinthBuilder("SECTOR 01: PERIMETER VAULT INFILTRATION", default_wall=1)
    b.carve_rect(1, 1, 4, 4)
    b.set_start(2, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.add_door(3, 5, 4, 'horiz')
    b.carve_v_corridor(5, 10, 3)
    b.carve_h_corridor(3, 7, 10)
    b.carve_v_corridor(10, 16, 7)
    b.carve_rect(1, 14, 5, 5)
    b.add_pillar(3, 16)
    b.add_door(6, 16, 4, 'vert')
    b.set_gold_key(2, 17)
    b.add_door(7, 8, 5, 'horiz')
    b.carve_v_corridor(5, 8, 7)
    b.carve_h_corridor(7, 14, 5)
    b.carve_rect(10, 6, 6, 5)
    b.add_pillar(12, 8)
    b.add_door(12, 5, 4, 'horiz')
    b.carve_v_corridor(11, 16, 13)
    b.carve_rect(10, 16, 7, 6)
    b.add_pillar(12, 18)
    b.add_pillar(14, 18)
    b.add_door(13, 15, 4, 'horiz')
    b.set_cyan_key(15, 20)
    b.add_door(17, 18, 6, 'vert')
    b.carve_rect(18, 16, 4, 5)
    b.set_exit_switch(22, 18, 21, 18)
    b.carve_rect(1, 8, 3, 3)
    b.add_door(4, 9, 7, 'vert')
    b.add_ammo(2, 9)
    b.add_medkit(2, 8)
    b.add_medkit(2, 3)
    b.add_ammo(3, 7)
    b.add_ammo(14, 8)
    b.add_medkit(11, 20)
    b.add_enemy(3, 8, 'drone', 1)
    b.add_enemy(2, 15, 'guard', 1)
    b.add_enemy(11, 7, 'guard', 1)
    b.add_enemy(14, 7, 'crawler', 1)
    b.add_enemy(12, 19, 'guard', 1)
    b.add_enemy(20, 17, 'turret', 1)
    return b.build_and_verify()

def build_sector_02():
    b = LabyrinthBuilder("SECTOR 02: LOGISTICS & CARGO BAY", default_wall=1)
    b.carve_rect(1, 1, 5, 4)
    b.set_start(2, 2, dirX=1, dirY=0, planeX=0, planeY=0.66)
    b.add_door(6, 2, 4, 'vert')
    b.carve_h_corridor(6, 11, 2)
    b.carve_v_corridor(2, 8, 11)
    b.carve_rect(7, 8, 7, 5, floor_tile=0)
    b.fill_rect(9, 9, 3, 3, wall_tile=2) # Brick cargo crate stack in center
    b.add_door(11, 13, 4, 'horiz')
    b.carve_v_corridor(13, 19, 11)
    b.carve_h_corridor(4, 11, 19)
    b.carve_rect(1, 16, 5, 5) # SW Cargo Pod
    b.add_pillar(3, 18)
    b.add_door(6, 18, 4, 'vert')
    b.set_gold_key(2, 17)
    b.add_door(14, 10, 5, 'vert') # Gold Door leading East
    b.carve_h_corridor(14, 18, 10)
    b.carve_v_corridor(5, 10, 18)
    b.carve_rect(15, 3, 6, 5) # North Conveyor Room
    b.add_pillar(18, 4)
    b.add_door(18, 8, 4, 'horiz')
    b.set_cyan_key(19, 4)
    b.add_door(18, 13, 6, 'horiz') # Cyan Door leading South
    b.carve_rect(15, 14, 6, 7) # Extraction Lift Bay
    b.add_pillar(17, 16)
    b.add_pillar(19, 16)
    b.set_exit_switch(18, 22, 18, 21)
    b.carve_rect(1, 7, 4, 3) # Secret Cache
    b.add_door(5, 8, 7, 'vert')
    b.add_ammo(2, 8)
    b.add_medkit(3, 8)
    b.add_medkit(4, 2)
    b.add_ammo(8, 2)
    b.add_ammo(12, 18)
    b.add_medkit(16, 5)
    b.add_ammo(16, 18)
    b.add_enemy(9, 2, 'drone', 2)
    b.add_enemy(8, 11, 'guard', 2)
    b.add_enemy(12, 11, 'crawler', 2)
    b.add_enemy(3, 19, 'guard', 2)
    b.add_enemy(16, 10, 'guard', 2)
    b.add_enemy(16, 4, 'enforcer', 2)
    b.add_enemy(19, 18, 'turret', 2)
    return b.build_and_verify()

def build_sector_03():
    b = LabyrinthBuilder("SECTOR 03: AUTOMATED SECURITY STATION", default_wall=2)
    b.carve_rect(1, 1, 5, 4) # Detention Holding Cell
    b.set_start(2, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.add_door(3, 5, 4, 'horiz')
    b.carve_v_corridor(5, 11, 3)
    b.carve_h_corridor(3, 7, 11)
    b.carve_v_corridor(11, 18, 7)
    b.carve_rect(1, 15, 5, 6) # West Armory Vault
    b.add_pillar(3, 17)
    b.add_door(6, 17, 4, 'vert')
    b.set_gold_key(2, 19)
    b.add_door(10, 11, 5, 'vert') # Gold Gate into Security Hub
    b.carve_h_corridor(10, 15, 11)
    b.carve_rect(12, 8, 7, 7) # Central Security Complex
    b.add_pillar(14, 10)
    b.add_pillar(16, 12)
    b.add_door(15, 15, 4, 'horiz')
    b.carve_v_corridor(15, 20, 15)
    b.carve_rect(13, 19, 8, 3) # South Surveillance Bay
    b.set_cyan_key(19, 20)
    b.add_door(15, 7, 6, 'horiz') # Cyan Door to High-Security Lift
    b.carve_rect(13, 1, 8, 6)
    b.add_pillar(16, 3)
    b.set_exit_switch(17, 0, 17, 1)
    b.carve_rect(1, 7, 3, 3)
    b.add_door(3, 10, 7, 'horiz')
    b.add_ammo(2, 8)
    b.add_medkit(2, 9)
    b.add_medkit(2, 3)
    b.add_ammo(5, 11)
    b.add_ammo(13, 13)
    b.add_medkit(19, 19)
    b.add_enemy(3, 8, 'drone', 3)
    b.add_enemy(7, 14, 'crawler', 3)
    b.add_enemy(2, 16, 'guard', 3)
    b.add_enemy(13, 10, 'guard', 3)
    b.add_enemy(17, 10, 'turret', 3)
    b.add_enemy(16, 20, 'guard', 3)
    b.add_enemy(14, 4, 'enforcer', 3)
    b.add_enemy(18, 4, 'guard', 3)
    return b.build_and_verify()

def build_sector_04():
    b = LabyrinthBuilder("SECTOR 04: MAINTENANCE CONDUITS", default_wall=3)
    b.carve_rect(1, 1, 4, 4)
    b.set_start(2, 2, dirX=1, dirY=0, planeX=0, planeY=0.66)
    b.add_door(5, 2, 4, 'vert')
    b.carve_h_corridor(5, 10, 2)
    b.carve_v_corridor(2, 8, 10)
    b.carve_h_corridor(3, 10, 8)
    b.carve_v_corridor(8, 16, 3)
    b.carve_rect(1, 16, 6, 6) # Steam Vent Station
    b.add_pillar(3, 18)
    b.add_pillar(4, 19)
    b.add_door(3, 15, 4, 'horiz')
    b.set_gold_key(2, 20)
    b.add_door(11, 8, 5, 'vert') # Gold Door leading East
    b.carve_h_corridor(11, 16, 8)
    b.carve_v_corridor(4, 14, 16)
    b.carve_rect(14, 2, 7, 5) # North Transformer Lab
    b.add_pillar(17, 4)
    b.add_door(16, 7, 4, 'horiz')
    b.set_cyan_key(19, 3)
    b.add_door(16, 15, 6, 'horiz') # Cyan Door to Sublevel Elevator
    b.carve_rect(14, 16, 7, 6)
    b.add_pillar(17, 18)
    b.set_exit_switch(21, 19, 20, 19)
    b.carve_rect(8, 4, 3, 3)
    b.add_door(10, 5, 7, 'vert')
    b.add_ammo(9, 5)
    b.add_medkit(9, 6)
    b.add_medkit(3, 2)
    b.add_ammo(7, 2)
    b.add_ammo(3, 11)
    b.add_medkit(15, 4)
    b.add_ammo(18, 17)
    b.add_enemy(8, 2, 'crawler', 4)
    b.add_enemy(6, 8, 'bombBot', 4)
    b.add_enemy(3, 13, 'drone', 4)
    b.add_enemy(4, 17, 'guard', 4)
    b.add_enemy(14, 8, 'guard', 4)
    b.add_enemy(16, 11, 'crawler', 4)
    b.add_enemy(18, 4, 'turret', 4)
    b.add_enemy(16, 18, 'enforcer', 4)
    return b.build_and_verify()

def build_sector_05():
    # BOSS SECTOR: Overlord Prototype
    b = LabyrinthBuilder("SECTOR 05: SUBLEVEL 01 COMMAND SANCTUM", default_wall=1)
    b.carve_rect(9, 18, 6, 4) # Infiltration Airlock
    b.set_start(11, 20, dirX=0, dirY=-1, planeX=0.66, planeY=0)
    b.add_door(11, 17, 4, 'horiz')
    b.carve_v_corridor(13, 17, 11)
    b.carve_h_corridor(4, 18, 13)
    b.carve_v_corridor(13, 18, 4)
    b.carve_rect(2, 17, 5, 5) # West Tech Wing (Gold Key)
    b.add_pillar(4, 19)
    b.add_door(4, 16, 4, 'horiz')
    b.set_gold_key(3, 20)
    b.carve_v_corridor(8, 13, 4)
    b.add_door(5, 8, 5, 'vert') # Gold Door leading to East Terminal
    b.carve_h_corridor(5, 18, 8)
    b.carve_v_corridor(8, 18, 18)
    b.carve_rect(16, 17, 5, 5) # East Terminal (Cyan Key)
    b.add_pillar(18, 19)
    b.add_door(18, 16, 4, 'horiz')
    b.set_cyan_key(19, 20)
    b.add_door(11, 8, 6, 'horiz') # Cyan Door into Grand Command Throne Arena
    b.carve_rect(7, 1, 10, 7) # Grand 10x7 Boss Arena
    b.add_pillar(9, 3)
    b.add_pillar(14, 3)
    b.add_pillar(9, 5)
    b.add_pillar(14, 5)
    b.add_boss(12, 3, sec_num=5)
    b.set_exit_switch(12, 0, 12, 1)
    b.carve_rect(10, 10, 4, 3) # Secret Center Vault
    b.add_door(11, 9, 7, 'horiz')
    b.add_ammo(11, 11)
    b.add_medkit(12, 11)
    b.add_medkit(10, 20)
    b.add_ammo(8, 13)
    b.add_ammo(14, 13)
    b.add_medkit(17, 20)
    b.add_ammo(10, 2)
    b.add_medkit(13, 2)
    b.add_enemy(8, 13, 'drone', 5)
    b.add_enemy(14, 13, 'crawler', 5)
    b.add_enemy(3, 18, 'guard', 5)
    b.add_enemy(10, 8, 'enforcer', 5)
    b.add_enemy(18, 18, 'guard', 5)
    b.add_enemy(8, 2, 'turret', 5)
    b.add_enemy(15, 2, 'turret', 5)
    return b.build_and_verify()

print("Episode 1 builders loaded.")
