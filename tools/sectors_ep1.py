from builder_base import LabyrinthBuilder

def build_sector_01():
    b = LabyrinthBuilder("SECTOR 01: PERIMETER VAULT INFILTRATION", default_wall=1)
    b.carve_rect(1, 1, 4, 4)
    b.set_start(2, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.carve_v_corridor(4, 10, 3)
    b.carve_h_corridor(3, 7, 10)
    b.carve_v_corridor(10, 16, 7)
    b.carve_rect(1, 14, 5, 5) # Storage Bay Alpha
    b.add_pillar(3, 16)
    b.set_gold_key(2, 17)
    
    b.carve_v_corridor(5, 8, 7)
    b.carve_h_corridor(7, 14, 5)
    b.carve_rect(10, 6, 6, 5) # Central Computer Lab
    b.add_pillar(12, 8)
    
    b.carve_v_corridor(11, 16, 13)
    b.carve_rect(10, 16, 7, 6) # SE Power Core
    b.add_pillar(12, 18)
    b.add_pillar(14, 18)
    b.set_cyan_key(15, 20)
    
    b.carve_rect(18, 16, 4, 5) # Extraction Elevator
    b.set_exit_switch(22, 18, 21, 18)
    
    b.carve_rect(1, 8, 3, 3) # Secret Cache
    
    # Place doors
    b.add_door_v_corridor(3, 5, 4)
    b.add_door_h_corridor(6, 16, 4)
    b.add_door_v_corridor(7, 8, 5) # Gold Door
    b.add_door_v_corridor(12, 5, 4)
    b.add_door_v_corridor(13, 15, 4)
    b.add_door_h_corridor(17, 18, 6) # Cyan Door
    b.add_door_h_corridor(4, 9, 7) # Secret Door
    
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
    b.carve_h_corridor(5, 11, 2)
    b.carve_v_corridor(2, 8, 11)
    b.carve_rect(7, 8, 7, 5, floor_tile=0)
    b.fill_rect(9, 9, 3, 3, wall_tile=2) # Brick cargo crate stack
    b.carve_v_corridor(13, 19, 11)
    b.carve_h_corridor(4, 11, 19)
    b.carve_rect(1, 16, 5, 5) # SW Cargo Pod
    b.add_pillar(3, 18)
    b.set_gold_key(2, 17)
    
    b.carve_h_corridor(14, 18, 10)
    b.carve_v_corridor(5, 13, 18)
    b.carve_rect(15, 3, 6, 5) # North Conveyor Room
    b.add_pillar(18, 4)
    b.set_cyan_key(19, 4)
    
    b.carve_rect(15, 14, 6, 8) # Extraction Lift Bay
    b.add_pillar(17, 16)
    b.add_pillar(19, 16)
    b.set_exit_switch(18, 22, 18, 21)
    
    b.carve_rect(1, 7, 4, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(6, 2, 4)
    b.add_door_v_corridor(11, 13, 4)
    b.add_door_h_corridor(6, 18, 4)
    b.add_door_h_corridor(14, 10, 5) # Gold Door
    b.add_door_v_corridor(18, 8, 4)
    b.add_door_v_corridor(18, 13, 6) # Cyan Door
    b.add_door_h_corridor(5, 8, 7) # Secret Door
    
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
    b.carve_rect(1, 1, 5, 4) # Detention Cell
    b.set_start(2, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.carve_v_corridor(4, 11, 3)
    b.carve_h_corridor(3, 10, 11)
    b.carve_v_corridor(11, 18, 7)
    b.carve_rect(1, 15, 5, 6) # West Armory Vault
    b.add_pillar(3, 17)
    b.set_gold_key(2, 19)
    
    b.carve_h_corridor(10, 15, 11)
    b.carve_rect(12, 8, 7, 7) # Central Security Complex
    b.add_pillar(14, 10)
    b.add_pillar(16, 12)
    b.carve_v_corridor(14, 20, 15)
    b.carve_rect(13, 19, 8, 3) # South Surveillance Bay
    b.set_cyan_key(19, 20)
    
    b.carve_rect(13, 2, 8, 5) # High Security Lift
    b.add_pillar(16, 4)
    b.set_exit_switch(17, 1, 17, 2)
    
    b.carve_rect(1, 7, 3, 3) # Secret Locker
    
    # Doors
    b.add_door_v_corridor(3, 5, 4)
    b.add_door_h_corridor(6, 17, 4)
    b.add_door_h_corridor(10, 11, 5) # Gold Door
    b.add_door_v_corridor(15, 15, 4)
    b.add_door_v_corridor(15, 7, 6) # Cyan Door
    b.add_door_v_corridor(3, 10, 7) # Secret Door
    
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
    b.carve_h_corridor(4, 10, 2)
    b.carve_v_corridor(2, 8, 10)
    b.carve_h_corridor(3, 10, 8)
    b.carve_v_corridor(8, 16, 3)
    b.carve_rect(1, 16, 6, 6) # Steam Vent Station
    b.add_pillar(3, 18)
    b.add_pillar(4, 19)
    b.set_gold_key(2, 20)
    
    b.carve_h_corridor(10, 16, 8)
    b.carve_v_corridor(4, 15, 16)
    b.carve_rect(14, 2, 7, 5) # North Transformer Lab
    b.add_pillar(17, 4)
    b.set_cyan_key(19, 3)
    
    b.carve_rect(14, 16, 7, 6) # Lower Sublevel Elevator
    b.add_pillar(17, 18)
    b.set_exit_switch(21, 19, 20, 19)
    
    b.carve_rect(7, 3, 3, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(5, 2, 4)
    b.add_door_v_corridor(3, 15, 4)
    b.add_door_h_corridor(11, 8, 5) # Gold Door
    b.add_door_v_corridor(16, 7, 4)
    b.add_door_v_corridor(16, 15, 6) # Cyan Door
    b.add_door_v_corridor(8, 6, 7) # Secret Door
    
    b.add_ammo(8, 4)
    b.add_medkit(9, 4)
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
    b.carve_v_corridor(13, 18, 11)
    b.carve_h_corridor(4, 18, 13)
    b.carve_v_corridor(13, 18, 4)
    b.carve_rect(2, 17, 5, 5) # West Tech Wing (Gold Key)
    b.add_pillar(4, 19)
    b.set_gold_key(3, 20)
    
    b.carve_v_corridor(10, 13, 4)
    b.carve_h_corridor(4, 18, 10)
    b.carve_v_corridor(8, 10, 11) # approach to Boss Arena door
    b.carve_v_corridor(10, 18, 18)
    b.carve_rect(16, 17, 5, 5) # East Terminal (Cyan Key)
    b.add_pillar(18, 19)
    b.set_cyan_key(19, 20)
    
    b.carve_rect(7, 2, 10, 6) # Grand 10x6 Boss Arena
    b.add_pillar(9, 3)
    b.add_pillar(14, 3)
    b.add_pillar(9, 5)
    b.add_pillar(14, 5)
    b.add_boss(12, 3, sec_num=5)
    b.set_exit_switch(12, 1, 12, 2)
    
    b.carve_rect(10, 14, 4, 3) # Secret Center Vault
    
    # Doors
    b.add_door_v_corridor(11, 17, 4)
    b.add_door_v_corridor(4, 16, 4)
    b.add_door_h_corridor(6, 10, 5) # Gold Door
    b.add_door_v_corridor(18, 16, 4)
    b.add_door_v_corridor(11, 8, 6) # Cyan Door into Boss Arena
    b.add_door_v_corridor(11, 14, 7) # Secret Push-Wall leading into vault
    
    b.add_ammo(11, 15)
    b.add_medkit(12, 15)
    b.add_medkit(10, 20)
    b.add_ammo(8, 13)
    b.add_ammo(14, 13)
    b.add_medkit(17, 20)
    b.add_ammo(10, 2)
    b.add_medkit(13, 2)
    b.add_enemy(8, 13, 'drone', 5)
    b.add_enemy(14, 13, 'crawler', 5)
    b.add_enemy(3, 18, 'guard', 5)
    b.add_enemy(10, 10, 'enforcer', 5)
    b.add_enemy(18, 18, 'guard', 5)
    b.add_enemy(8, 2, 'turret', 5)
    b.add_enemy(15, 2, 'turret', 5)
    return b.build_and_verify()

print("Episode 1 sectors ready.")
