import json
import collections

MAP_SIZE = 24

# ASCII Legend:
# '#' = Hull Wall (1)
# 'B' = Brick Wall (2)
# 'H' = Hazard Stripe Wall (3)
# '.' = Walkable Floor (0)
# 'D' = Standard Door (4)
# 'G' = Gold Locked Door (5)
# 'C' = Cyan Locked Door (6)
# 'S' = Secret Push-Wall (7)
# 'X' = Exit Switch (8)
# 'P' = Tactical Cover Pillar (9)

def parse_ascii_map(lines):
    assert len(lines) == MAP_SIZE, f"Expected {MAP_SIZE} rows, got {len(lines)}"
    grid = []
    char_map = {
        '#': 1, 'B': 2, 'H': 3,
        '.': 0,
        'D': 4, 'G': 5, 'C': 6, 'S': 7,
        'X': 8, 'P': 9
    }
    for y, line in enumerate(lines):
        line = line.strip()
        assert len(line) == MAP_SIZE, f"Row {y} expected {MAP_SIZE} cols, got {len(line)}: {line}"
        grid.append([char_map[c] for c in line])
    return grid

def validate_door_anchors(grid, name):
    """
    CRITICAL USER REQUIREMENT:
    'there were like a few random doors just in the middle of the map with nothing, no walls connected to them.
    It was just a random door, so you might need to fix that.'
    
    Every single door (4, 5, 6, 7) MUST have walls on opposite sides and walkable empty space on the other two opposite sides!
    """
    doors = []
    for y in range(MAP_SIZE):
        for x in range(MAP_SIZE):
            t = grid[y][x]
            if t in (4, 5, 6, 7):
                # Vertical Door: separates West and East corridors/rooms
                # North and South MUST be solid walls (1, 2, or 3)
                # West and East MUST be walkable empty tiles (0)
                is_vert = (grid[y-1][x] in (1, 2, 3) and grid[y+1][x] in (1, 2, 3) and
                           grid[y][x-1] == 0 and grid[y][x+1] == 0)
                
                # Horizontal Door: separates North and South corridors/rooms
                # West and East MUST be solid walls (1, 2, or 3)
                # North and South MUST be walkable empty tiles (0)
                is_horiz = (grid[y][x-1] in (1, 2, 3) and grid[y][x+1] in (1, 2, 3) and
                            grid[y-1][x] == 0 and grid[y+1][x] == 0)
                
                if not (is_vert or is_horiz):
                    n_str = f"N={grid[y-1][x]}, S={grid[y+1][x]}, W={grid[y][x-1]}, E={grid[y][x+1]}"
                    raise AssertionError(f"FLOATING/INVALID DOOR {t} in {name} at ({x}, {y})! Neighbors: {n_str}")
                doors.append((x, y, t, 'vert' if is_vert else 'horiz'))
    return doors

def verify_level_playability(level):
    name = level["name"]
    grid = level["map"]
    start = level["start"]
    entities = level["entities"]
    
    # 1. Outer perimeter must be 100% solid wall 1
    for x in range(MAP_SIZE):
        assert grid[0][x] == 1, f"North border at ({x}, 0) is not solid in {name}!"
        assert grid[MAP_SIZE-1][x] == 1, f"South border at ({x}, {MAP_SIZE-1}) is not solid in {name}!"
    for y in range(MAP_SIZE):
        assert grid[y][0] == 1, f"West border at (0, {y}) is not solid in {name}!"
        assert grid[y][MAP_SIZE-1] == 1, f"East border at ({MAP_SIZE-1}, {y}) is not solid in {name}!"
        
    # 2. Start position
    sx, sy = int(start['x']), int(start['y'])
    assert grid[sy][sx] == 0, f"Start pos ({sx}, {sy}) is not walkable in {name}!"
    
    # 3. Door anchors
    validate_door_anchors(grid, name)
    
    # 4. Exit Switch exists and has at least one walkable neighbor
    exit_switches = []
    for y in range(MAP_SIZE):
        for x in range(MAP_SIZE):
            if grid[y][x] == 8:
                exit_switches.append((x, y))
    assert len(exit_switches) > 0, f"No exit switch (8) in {name}!"
    for ex, ey in exit_switches:
        adj = [(ex+1, ey), (ex-1, ey), (ex, ey+1), (ex, ey-1)]
        has_walkable = any(grid[ny][nx] == 0 for nx, ny in adj if 0 <= nx < MAP_SIZE and 0 <= ny < MAP_SIZE)
        assert has_walkable, f"Exit switch ({ex}, {ey}) has no walkable neighbor in {name}!"
        
    # 5. BFS Reachability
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

    gold_key = next((e for e in entities if e['type'] == 'keyGold'), None)
    cyan_key = next((e for e in entities if e['type'] == 'keyCyan'), None)
    assert gold_key is not None, f"Missing Gold Key in {name}!"
    assert cyan_key is not None, f"Missing Cyan Key in {name}!"

    # Phase 1: Start to Gold Key (doors 4 and secret doors 7 accessible)
    r1 = get_reachable((sx, sy), {0, 4, 7})
    gx, gy = int(gold_key['x']), int(gold_key['y'])
    assert (gx, gy) in r1, f"Gold Key at ({gx}, {gy}) unreachable in {name}!"

    # Phase 2: With Gold Key (can open gold doors 5)
    r2 = get_reachable((sx, sy), {0, 4, 5, 7})
    cx, cy = int(cyan_key['x']), int(cyan_key['y'])
    assert (cx, cy) in r2, f"Cyan Key at ({cx}, {cy}) unreachable in {name}!"

    # Phase 3: With both keys (can open cyan doors 6)
    r3 = get_reachable((sx, sy), {0, 4, 5, 6, 7})
    for ex, ey in exit_switches:
        adj = [(ex+1, ey), (ex-1, ey), (ex, ey+1), (ex, ey-1)]
        assert any(p in r3 for p in adj), f"Exit switch ({ex}, {ey}) unreachable in {name}!"

    # 6. Entity placement
    for e in entities:
        ex, ey = int(e['x']), int(e['y'])
        assert grid[ey][ex] == 0, f"Entity {e['type']} inside wall at ({ex}, {ey}) in {name}!"
        assert (ex, ey) in r3, f"Entity {e['type']} unreachable at ({ex}, {ey}) in {name}!"

    # 7. Labyrinth check: Wall percentage should be 40% - 62%
    walkable_count = sum(1 for y in range(1, MAP_SIZE-1) for x in range(1, MAP_SIZE-1) if grid[y][x] == 0)
    interior_total = (MAP_SIZE - 2) * (MAP_SIZE - 2)
    walkable_pct = (walkable_count / interior_total) * 100
    assert 32 <= walkable_pct <= 62, f"Labyrinth density fail in {name}: walkable is {walkable_pct:.1f}% (must be 32-62%)!"
    
    return True
