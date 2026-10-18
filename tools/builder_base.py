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

    def add_door_h_corridor(self, x, y, door_type, wall_tile=None):
        """Door across a horizontal corridor (E-W passage). Orientation is 'vert'."""
        self.add_door(x, y, door_type, 'vert', wall_tile)

    def add_door_v_corridor(self, x, y, door_type, wall_tile=None):
        """Door across a vertical corridor (N-S passage). Orientation is 'horiz'."""
        self.add_door(x, y, door_type, 'horiz', wall_tile)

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
        # Strict door validation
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

        # Phase 1: Start to Gold Key
        r1 = get_reachable((sx, sy), {0, 4, 7})
        gx, gy = self.gold_key_pos
        assert (gx, gy) in r1, f"Gold Key ({gx}, {gy}) unreachable in {self.name}!"

        # Phase 2: Start to Cyan Key with Gold Key
        r2 = get_reachable((sx, sy), {0, 4, 5, 7})
        cx, cy = self.cyan_key_pos
        assert (cx, cy) in r2, f"Cyan Key ({cx}, {cy}) unreachable in {self.name}!"

        # Phase 3: Start to Exit Switch with Cyan Key
        r3 = get_reachable((sx, sy), {0, 4, 5, 6, 7})
        ex, ey = self.exit_switch_pos
        adj = [(ex+1, ey), (ex-1, ey), (ex, ey+1), (ex, ey-1)]
        assert any(p in r3 for p in adj), f"Exit Switch ({ex}, {ey}) unreachable in {self.name}!"

        # Entity checks
        for ent in self.entities:
            px, py = int(ent['x']), int(ent['y'])
            assert self.grid[py][px] == 0, f"Entity {ent['type']} inside wall at ({px}, {py}) in {self.name}!"
            assert (px, py) in r3, f"Entity {ent['type']} unreachable at ({px}, {py}) in {self.name}!"

        # Labyrinth density: walkable must be 28% - 62%
        walkable = sum(1 for y in range(1, MAP_SIZE-1) for x in range(1, MAP_SIZE-1) if self.grid[y][x] == 0)
        pct = (walkable / ((MAP_SIZE-2)**2)) * 100
        assert 28 <= pct <= 62, f"Labyrinth density fail in {self.name}: {pct:.1f}% walkable!"

        return {
            "name": self.name,
            "start": self.start,
            "map": self.grid,
            "entities": self.entities
        }

print("LabyrinthBuilder loaded.")
