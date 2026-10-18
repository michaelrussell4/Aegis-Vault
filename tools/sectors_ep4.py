from builder_base import LabyrinthBuilder

def build_sector_16():
    # Outer Bastion Perimeter (Theme: Hull 1 & Brick 2)
    b = LabyrinthBuilder("SECTOR 16: OUTER BASTION PERIMETER", default_wall=1)
    b.carve_rect(1, 1, 5, 4) # Bastion Entry Airlock
    b.set_start(2, 2, dirX=1, dirY=0, planeX=0, planeY=0.66)
    b.carve_h_corridor(5, 11, 2)
    b.carve_v_corridor(2, 9, 11)
    b.carve_h_corridor(3, 11, 9)
    b.carve_v_corridor(9, 18, 3)
    b.carve_rect(1, 16, 5, 6) # SW Perimeter Pillbox (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 20)
    
    b.carve_h_corridor(11, 17, 9)
    b.carve_v_corridor(3, 15, 17)
    b.carve_rect(14, 2, 7, 5) # NE Trench Command Post (Cyan Key)
    b.add_pillar(17, 4)
    b.set_cyan_key(19, 3)
    
    b.carve_rect(14, 15, 7, 6) # SE Heavy Lift Bastion & Exit
    b.add_pillar(17, 18)
    b.set_exit_switch(21, 18, 20, 18)
    
    b.carve_rect(7, 4, 3, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(6, 2, 4)
    b.add_door_v_corridor(3, 15, 4)
    b.add_door_h_corridor(12, 9, 5) # Gold Door to East Command
    b.add_door_v_corridor(17, 7, 4)
    b.add_door_v_corridor(17, 14, 6) # Cyan Door to Extraction
    b.add_door_v_corridor(8, 7, 7) # Secret Door
    
    b.add_ammo(8, 5)
    b.add_medkit(9, 5)
    b.add_medkit(3, 2)
    b.add_ammo(7, 2)
    b.add_ammo(3, 12)
    b.add_medkit(15, 4)
    b.add_ammo(18, 17)
    b.add_enemy(8, 2, 'guard', 16)
    b.add_enemy(7, 9, 'enforcer', 16)
    b.add_enemy(3, 13, 'crawler', 16)
    b.add_enemy(3, 17, 'guard', 16)
    b.add_enemy(14, 9, 'guard', 16)
    b.add_enemy(17, 11, 'crawler', 16)
    b.add_enemy(18, 4, 'turret', 16)
    b.add_enemy(16, 17, 'enforcer', 16)
    return b.build_and_verify()

def build_sector_17():
    # Black-Site Armory & Silos (Theme: Hazard 3 & Hull 1)
    b = LabyrinthBuilder("SECTOR 17: BLACK-SITE ARMORY & SILOS", default_wall=3)
    b.carve_rect(1, 1, 5, 5) # NW Silo Airlock
    b.set_start(2, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.carve_v_corridor(5, 11, 3)
    b.carve_h_corridor(3, 10, 11)
    b.carve_v_corridor(11, 19, 10)
    b.carve_h_corridor(4, 10, 19)
    b.carve_rect(1, 17, 5, 5) # SW Missile Silo 1 (Gold Key)
    b.add_pillar(3, 19)
    b.set_gold_key(2, 18)
    
    b.carve_h_corridor(10, 18, 11)
    b.carve_rect(14, 8, 7, 6) # Central Warhead Bay
    b.add_pillar(16, 10)
    b.add_pillar(18, 10)
    
    b.carve_v_corridor(13, 19, 17)
    b.carve_rect(14, 17, 7, 5) # SE High-Explosive Depot (Cyan Key)
    b.add_pillar(17, 19)
    b.set_cyan_key(19, 19)
    
    b.carve_rect(14, 1, 7, 5) # NE Extraction Bay
    b.add_pillar(17, 3)
    b.set_exit_switch(21, 3, 20, 3)
    
    b.carve_rect(5, 6, 3, 3) # Secret Cache
    
    # Doors
    b.add_door_v_corridor(3, 5, 4)
    b.add_door_h_corridor(6, 19, 4)
    b.add_door_h_corridor(11, 11, 5) # Gold Door to Warhead Bay
    b.add_door_v_corridor(17, 14, 4)
    b.add_door_v_corridor(17, 7, 6) # Cyan Door to NE Extraction
    b.add_door_h_corridor(5, 7, 7) # Secret Door
    
    b.add_ammo(6, 7)
    b.add_medkit(6, 8)
    b.add_medkit(3, 3)
    b.add_ammo(3, 8)
    b.add_ammo(7, 11)
    b.add_medkit(3, 20)
    b.add_ammo(15, 11)
    b.add_medkit(18, 18)
    b.add_enemy(3, 8, 'bombBot', 17)
    b.add_enemy(8, 11, 'crawler', 17)
    b.add_enemy(3, 18, 'enforcer', 17)
    b.add_enemy(15, 9, 'guard', 17)
    b.add_enemy(19, 9, 'crawler', 17)
    b.add_enemy(18, 18, 'enforcer', 17)
    b.add_enemy(15, 3, 'turret', 17)
    b.add_enemy(19, 3, 'enforcer', 17)
    return b.build_and_verify()

def build_sector_18():
    # War-Machine Assembly Hangar (Theme: Hull 1 & Brick 2)
    b = LabyrinthBuilder("SECTOR 18: WAR-MACHINE ASSEMBLY HANGAR", default_wall=1)
    b.carve_rect(1, 17, 5, 5) # SW Hangar Airlock
    b.set_start(2, 19, dirX=0, dirY=-1, planeX=0.66, planeY=0)
    b.carve_v_corridor(11, 17, 3)
    b.carve_h_corridor(3, 10, 11)
    b.carve_v_corridor(4, 11, 10)
    b.carve_h_corridor(4, 10, 4)
    b.carve_rect(1, 2, 5, 5) # NW Gantry Control (Gold Key)
    b.add_pillar(3, 4)
    b.set_gold_key(2, 3)
    
    b.carve_h_corridor(10, 17, 11)
    b.carve_rect(13, 8, 7, 7) # Central Mech Assembly Crane Bay
    b.add_pillar(15, 10)
    b.add_pillar(17, 12)
    
    b.carve_v_corridor(14, 19, 16)
    b.carve_rect(13, 18, 8, 4) # SE Hydraulic Chassis Station (Cyan Key)
    b.set_cyan_key(19, 20)
    
    b.carve_rect(13, 2, 8, 5) # North Extraction Elevator
    b.add_pillar(16, 4)
    b.set_exit_switch(17, 1, 17, 2)
    
    b.carve_rect(6, 6, 3, 3) # Secret Cache
    
    # Doors
    b.add_door_v_corridor(3, 17, 4)
    b.add_door_h_corridor(6, 4, 4)
    b.add_door_h_corridor(11, 11, 5) # Gold Door
    b.add_door_v_corridor(16, 15, 4)
    b.add_door_v_corridor(16, 7, 6) # Cyan Door
    b.add_door_v_corridor(7, 8, 7) # Secret Door
    
    b.add_medkit(2, 19)
    b.add_ammo(3, 14)
    b.add_ammo(7, 11)
    b.add_medkit(3, 5)
    b.add_ammo(15, 11)
    b.add_medkit(17, 20)
    b.add_ammo(7, 7)
    b.add_enemy(3, 13, 'enforcer', 18)
    b.add_enemy(6, 11, 'crawler', 18)
    b.add_enemy(2, 4, 'guard', 18)
    b.add_enemy(14, 10, 'guard', 18)
    b.add_enemy(18, 11, 'turret', 18)
    b.add_enemy(17, 19, 'enforcer', 18)
    b.add_enemy(14, 3, 'enforcer', 18)
    b.add_enemy(18, 3, 'bombBot', 18)
    return b.build_and_verify()

def build_sector_19():
    # The Gauntlet Corridor (Theme: Hazard 3 & Hull 1)
    b = LabyrinthBuilder("SECTOR 19: THE GAUNTLET CORRIDOR", default_wall=3)
    b.carve_rect(17, 17, 5, 5) # SE Gauntlet Ingress
    b.set_start(19, 19, dirX=-1, dirY=0, planeX=0, planeY=-0.66)
    b.carve_h_corridor(11, 17, 19)
    b.carve_v_corridor(12, 19, 11)
    b.carve_h_corridor(4, 11, 12)
    b.carve_v_corridor(12, 18, 4)
    b.carve_rect(1, 16, 6, 6) # SW Fortress Armory (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 20)
    
    b.carve_v_corridor(6, 12, 11)
    b.carve_h_corridor(4, 11, 6)
    b.carve_rect(1, 2, 6, 6) # NW Security Bastion (Cyan Key)
    b.add_pillar(3, 4)
    b.set_cyan_key(2, 3)
    
    b.carve_rect(13, 2, 9, 8) # NE Final Checkpoint & Exit Lift
    b.add_pillar(16, 5)
    b.add_pillar(18, 5)
    b.set_exit_switch(22, 6, 21, 6)
    
    b.carve_rect(14, 12, 4, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(17, 19, 4)
    b.add_door_v_corridor(4, 16, 4)
    b.add_door_v_corridor(11, 8, 5) # Gold Door to NW Security Bastion
    b.add_door_h_corridor(6, 6, 4)
    b.add_door_h_corridor(13, 6, 6) # Cyan Door to NE Final Checkpoint
    b.add_door_v_corridor(15, 11, 7) # Secret Door
    
    b.add_medkit(19, 18)
    b.add_ammo(14, 19)
    b.add_ammo(7, 12)
    b.add_medkit(4, 19)
    b.add_ammo(2, 5)
    b.add_medkit(15, 13)
    b.add_ammo(16, 13)
    b.add_enemy(13, 19, 'enforcer', 19)
    b.add_enemy(8, 12, 'bombBot', 19)
    b.add_enemy(3, 17, 'guard', 19)
    b.add_enemy(11, 9, 'crawler', 19)
    b.add_enemy(3, 5, 'enforcer', 19)
    b.add_enemy(15, 4, 'turret', 19)
    b.add_enemy(18, 7, 'enforcer', 19)
    b.add_enemy(19, 4, 'bombBot', 19)
    return b.build_and_verify()

def build_sector_20():
    # FINAL CLIMACTIC BOSS: Apex Overlord (Theme: Heavy Hull 1 & Obsidian Hazard 3)
    b = LabyrinthBuilder("SECTOR 20: APEX OVERLORD THRONE SANCTUM", default_wall=1)
    b.carve_rect(9, 18, 6, 4) # Final Airlock
    b.set_start(11, 20, dirX=0, dirY=-1, planeX=0.66, planeY=0)
    b.carve_v_corridor(13, 18, 11)
    b.carve_h_corridor(4, 18, 13)
    b.carve_v_corridor(10, 18, 4)
    b.carve_rect(2, 17, 5, 5) # West Royal Armory (Gold Key)
    b.add_pillar(4, 19)
    b.set_gold_key(3, 20)
    
    b.carve_h_corridor(4, 18, 10)
    b.carve_v_corridor(8, 10, 11) # approach to Boss Arena door
    b.carve_v_corridor(10, 18, 18)
    b.carve_rect(16, 17, 5, 5) # East High Council Sanctum (Cyan Key)
    b.add_pillar(18, 19)
    b.set_cyan_key(19, 20)
    
    # Grand 10x6 Obsidian Throne Room
    b.carve_rect(7, 2, 10, 6)
    b.add_pillar(9, 3)
    b.add_pillar(14, 3)
    b.add_pillar(9, 5)
    b.add_pillar(14, 5)
    b.add_boss(12, 3, sec_num=20)
    b.set_exit_switch(12, 1, 12, 2)
    
    b.carve_rect(10, 14, 4, 3) # Secret Overlord Stash
    
    # Doors
    b.add_door_v_corridor(11, 17, 4)
    b.add_door_v_corridor(4, 16, 4)
    b.add_door_h_corridor(6, 10, 5) # Gold Door
    b.add_door_v_corridor(18, 16, 4)
    b.add_door_v_corridor(11, 8, 6) # Cyan Door into Grand Throne Room
    b.add_door_v_corridor(11, 14, 7) # Secret Push-Wall
    
    b.add_ammo(11, 15)
    b.add_medkit(12, 15)
    b.add_medkit(10, 20)
    b.add_ammo(8, 13)
    b.add_ammo(14, 13)
    b.add_medkit(17, 20)
    b.add_ammo(10, 2)
    b.add_medkit(13, 2)
    b.add_enemy(8, 13, 'enforcer', 20)
    b.add_enemy(14, 13, 'crawler', 20)
    b.add_enemy(3, 18, 'guard', 20)
    b.add_enemy(10, 10, 'enforcer', 20)
    b.add_enemy(18, 18, 'enforcer', 20)
    b.add_enemy(8, 2, 'turret', 20)
    b.add_enemy(15, 2, 'turret', 20)
    return b.build_and_verify()

print("Episode 4 sectors ready.")
