import collections

MAP_SIZE = 24

# Tile Constants:
# 0: Empty, 1: Hull Wall, 2: Brick Wall, 3: Hazard Stripe, 4: Standard Door
# 5: Gold Locked Door, 6: Cyan Locked Door, 7: Secret Push-Wall, 8: Exit Switch, 9: Pillar

class LabyrinthBuilder:
    def __init__(self, name, default_wall=1):
        self.name = name
        self.default_wall = default_wall
        # Start with solid rock/hull: all default_wall
        self.grid = [[default_wall for _ in range(MAP_SIZE)] for _ in range(MAP_SIZE)]
        # Outer perimeter is always solid Hull Wall (1)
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
        """Carve an open interior room or wide corridor."""
        for cy in range(y, y + h):
            for cx in range(x, x + w):
                if 1 <= cx < MAP_SIZE - 1 and 1 <= cy < MAP_SIZE - 1:
                    self.grid[cy][cx] = floor_tile

    def fill_rect(self, x, y, w, h, wall_tile):
        """Fill a rectangular area with walls."""
        for cy in range(y, y + h):
            for cx in range(x, x + w):
                if 0 <= cx < MAP_SIZE and 0 <= cy < MAP_SIZE:
                    # Never overwrite outer perimeter with non-1
                    if cx == 0 or cx == MAP_SIZE - 1 or cy == 0 or cy == MAP_SIZE - 1:
                        self.grid[cy][cx] = 1
                    else:
                        self.grid[cy][cx] = wall_tile

    def carve_h_corridor(self, x1, x2, y, width=1):
        """Carve a horizontal corridor from x1 to x2 at row y (1 or 2 tiles wide)."""
        xmin, xmax = min(x1, x2), max(x1, x2)
        for cx in range(xmin, xmax + 1):
            for w in range(width):
                cy = y + w
                if 1 <= cx < MAP_SIZE - 1 and 1 <= cy < MAP_SIZE - 1:
                    self.grid[cy][cx] = 0

    def carve_v_corridor(self, y1, y2, x, width=1):
        """Carve a vertical corridor from y1 to y2 at col x (1 or 2 tiles wide)."""
        ymin, ymax = min(y1, y2), max(y1, y2)
        for cy in range(ymin, ymax + 1):
            for w in range(width):
                cx = x + w
                if 1 <= cx < MAP_SIZE - 1 and 1 <= cy < MAP_SIZE - 1:
                    self.grid[cy][cx] = 0

    def add_pillar(self, x, y):
        """Place a tactical cover pillar inside a room."""
        if 1 <= x < MAP_SIZE - 1 and 1 <= y < MAP_SIZE - 1:
            self.grid[y][x] = 9

    def add_door(self, x, y, door_type, orientation, wall_tile=None):
        """
        Add a door with GUARANTEED opposite wall anchors!
        door_type: 4 (std), 5 (gold), 6 (cyan), 7 (secret)
        orientation: 'vert' (North & South are walls, West & East are walkable 0)
                     'horiz' (West & East are walls, North & South are walkable 0)
        """
        wt = wall_tile if wall_tile is not None else self.default_wall
        if orientation == 'vert':
            # Vertical door separating West and East
            # North and South must be walls:
            if self.grid[y-1][x] == 0: self.grid[y-1][x] = wt
            if self.grid[y+1][x] == 0: self.grid[y+1][x] = wt
            # West and East must be walkable:
            self.grid[y][x-1] = 0
            self.grid[y][x+1] = 0
            self.grid[y][x] = door_type
        elif orientation == 'horiz':
            # Horizontal door separating North and South
            # West and East must be walls:
            if self.grid[y][x-1] == 0: self.grid[y][x-1] = wt
            if self.grid[y][x+1] == 0: self.grid[y][x+1] = wt
            # North and South must be walkable:
            self.grid[y-1][x] = 0
            self.grid[y+1][x] = 0
            self.grid[y][x] = door_type
        else:
            raise ValueError(f"Unknown orientation: {orientation}")

        self.doors.append((x, y, door_type, orientation))

    def set_exit_switch(self, x, y, approach_x, approach_y):
        """Place Exit Switch (8) on a wall with approach tile in front of it."""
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

    def render_ascii(self):
        char_map = {
            0: '.', 1: '#', 2: 'B', 3: 'H',
            4: 'D', 5: 'G', 6: 'C', 7: 'S',
            8: 'X', 9: 'P'
        }
        lines = []
        for row in self.grid:
            lines.append("".join(char_map.get(t, '?') for t in row))
        return "\n".join(lines)

    def build_and_verify(self):
        from build_doom_labyrinths import verify_level_playability
        level = {
            "name": self.name,
            "start": self.start,
            "map": self.grid,
            "entities": self.entities
        }
        verify_level_playability(level)
        return level

print("LabyrinthBuilder DSL loaded successfully.")
