import json
from design_episodes import create_level

def build_all():
    levels = []

    # =========================================================================
    # SECTOR 01: PERIMETER VAULT INFILTRATION
    # Start: (2, 2) SW airlock.
    # Winding labyrinth heading North to Storage Vault A with Gold Key at (2, 9).
    # Gold Door at (7, 4) leading East to Central Facility.
    # Central Facility winding corridors leading to SE Generator with Cyan Key at (15, 21).
    # Cyan Door at (18, 11) leading to NE Extraction Elevator with Exit Switch at (21, 2).
    # Secret push-wall at (4, 18) leading to secret ammo/medkit cache at (2, 18).
    # =========================================================================
    sec1_map = [
        "########################", # 0
        "#......#...#...........#", # 1
        "#..P...#...#...P...P...#", # 2
        "#......#...#...........#", # 3
        "###D####...###G#########", # 4
        "#......#...#...........#", # 5
        "#......#...#...#####...#", # 6
        "#..##D##...#...#...#...#", # 7
        "#..#.......#...#...#...#", # 8
        "#..#...#...#...#...D...#", # 9
        "####...#####...#...#...#", # 10
        "#..........#...#...C...#", # 11
        "#...P......#...#...#...#", # 12
        "#..........#...#...#...#", # 13
        "###D########...#####...#", # 14
        "#......#.......#.......#", # 15
        "#..P...#...#####...P...#", # 16
        "#......#...#...........#", # 17
        "#..S####...#...#####...#", # 18
        "#..#...#...#...#...#...#", # 19
        "#..#...#...#...#...#...#", # 20
        "#......D.......D.......#", # 21
        "#......#...#...#...X...#", # 22
        "########################"  # 23
    ]
    # Check dimensions
    assert len(sec1_map) == 24 and all(len(r) == 24 for r in sec1_map)

    # Let's verify and build level 1
    lvl1 = create_level(
        1, "Perimeter Vault Infiltration", sec1_map,
        start_data={"x": 2.5, "y": 2.5, "dirX": 0, "dirY": 1, "planeX": -0.66, "planeY": 0},
        gold_pos=(2, 8),
        cyan_pos=(21, 17),
        medkit_pts=[(2, 16), (19, 2), (13, 12)],
        ammo_pts=[(2, 6), (18, 6), (8, 12), (18, 20)],
        enemy_pts=[
            (2, 5, "drone"),
            (5, 8, "guard"),
            (8, 2, "drone"),
            (8, 6, "guard"),
            (8, 10, "crawler"),
            (14, 16, "guard"),
            (19, 16, "guard"),
            (21, 21, "turret"),
            (14, 2, "guard"),
            (18, 2, "drone")
        ],
        secret_pts=[(2, 19, "ammo"), (2, 20, "medkit")]
    )
    levels.append(lvl1)

    print("Sector 1 completed.")
    return levels

if __name__ == "__main__":
    build_all()
