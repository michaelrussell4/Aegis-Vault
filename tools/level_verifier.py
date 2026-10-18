import collections

MAP_SIZE = 24

def verify_level(name, grid, start, entities):
    print(f"\n==========================================")
    print(f"VERIFYING LEVEL: {name}")
    print(f"==========================================")
    
    # Check dimensions
    assert len(grid) == MAP_SIZE, f"Grid height is {len(grid)}"
    for r in grid:
        assert len(r) == MAP_SIZE, f"Row width is {len(r)}"
        
    sx, sy = int(start['x']), int(start['y'])
    assert grid[sy][sx] == 0, f"Start position ({sx}, {sy}) is not empty tile!"
    
    # Locate keys, doors, exit switch
    gold_key = next((e for e in entities if e['type'] == 'keyGold'), None)
    cyan_key = next((e for e in entities if e['type'] == 'keyCyan'), None)
    
    gold_doors = []
    cyan_doors = []
    std_doors = []
    secret_doors = []
    exit_switches = []
    
    for y in range(MAP_SIZE):
        for x in range(MAP_SIZE):
            t = grid[y][x]
            if t == 4: std_doors.append((x, y))
            elif t == 5: gold_doors.append((x, y))
            elif t == 6: cyan_doors.append((x, y))
            elif t == 7: secret_doors.append((x, y))
            elif t == 8: exit_switches.append((x, y))
            
    print(f"Start: ({sx}, {sy})")
    print(f"Gold Key: {gold_key}")
    print(f"Cyan Key: {cyan_key}")
    print(f"Gold Doors: {gold_doors}")
    print(f"Cyan Doors: {cyan_doors}")
    print(f"Exit Switches: {exit_switches}")
    
    # Helper: BFS reachability
    def get_reachable(start_pos, accessible_tiles):
        visited = set()
        queue = collections.deque([start_pos])
        visited.add(start_pos)
        while queue:
            cx, cy = queue.popleft()
            for nx, ny in [(cx+1, cy), (cx-1, cy), (cx, cy+1), (cx, cy-1)]:
                if 0 <= nx < MAP_SIZE and 0 <= ny < MAP_SIZE:
                    if (nx, ny) not in visited:
                        t = grid[ny][nx]
                        if t in accessible_tiles:
                            visited.add((nx, ny))
                            queue.append((nx, ny))
        return visited

    # Phase 1: Without any keys (Standard doors can be opened)
    # Accessible tiles: 0 (empty), 4 (door), 7 (secret)
    p1_tiles = {0, 4, 7}
    r1 = get_reachable((sx, sy), p1_tiles)
    
    if gold_key:
        gkx, gky = int(gold_key['x']), int(gold_key['y'])
        assert (gkx, gky) in r1, f"ERROR: Gold Key at ({gkx}, {gky}) is UNREACHABLE from start without keys!"
        print(f"[OK] Phase 1 PASS: Gold Key is reachable without keys (dist: {len(r1)} tiles reachable).")
    
    # Phase 2: With Gold Key
    # Accessible tiles: 0, 4, 5, 7
    p2_tiles = {0, 4, 5, 7}
    r2 = get_reachable((sx, sy), p2_tiles)
    
    if cyan_key:
        ckx, cky = int(cyan_key['x']), int(cyan_key['y'])
        assert (ckx, cky) in r2, f"ERROR: Cyan Key at ({ckx}, {cky}) is UNREACHABLE with Gold Key!"
        print(f"[OK] Phase 2 PASS: Cyan Key is reachable with Gold Key (dist: {len(r2)} tiles reachable).")
        
    # Phase 3: With Both Gold and Cyan Keys
    p3_tiles = {0, 4, 5, 6, 7}
    r3 = get_reachable((sx, sy), p3_tiles)
    
    for ex, ey in exit_switches:
        # Check adjacent tiles to exit switch
        adj = [(ex+1, ey), (ex-1, ey), (ex, ey+1), (ex, ey-1)]
        can_reach_exit = any(p in r3 for p in adj)
        assert can_reach_exit, f"ERROR: Exit switch at ({ex}, {ey}) cannot be reached even with all keys!"
        print(f"[OK] Phase 3 PASS: Exit Switch at ({ex}, {ey}) is fully reachable with all keys.")

    # Check entities are on walkable tiles
    for ent in entities:
        ex, ey = int(ent['x']), int(ent['y'])
        t = grid[ey][ex]
        assert t == 0, f"ERROR: Entity {ent['type']} at ({ex}, {ey}) is inside non-empty tile {t}!"
        assert (ex, ey) in r3, f"ERROR: Entity {ent['type']} at ({ex}, {ey}) is in an unreachable pocket!"
    print(f"[OK] All {len(entities)} entities placed on valid, reachable tiles.")
    print("LEVEL IS 100% MATHEMATICALLY SOUND AND COHERENT!\n")

print("Level design tool ready.")
