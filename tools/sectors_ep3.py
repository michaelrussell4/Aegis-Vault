from builder_base import LabyrinthBuilder

def build_sector_11():
    # Cybernetics Proving Grounds (Theme: Hull 1 & Brick 2)
    b = LabyrinthBuilder("SECTOR 11: CYBERNETICS PROVING GROUNDS", default_wall=1)
    b.carve_rect(1, 1, 5, 4) # West Staging Chamber
    b.set_start(2, 2, dirX=1, dirY=0, planeX=0, planeY=0.66)
    b.carve_h_corridor(5, 11, 2)
    b.carve_v_corridor(2, 9, 11)
    b.carve_h_corridor(3, 11, 9)
    b.carve_v_corridor(9, 18, 3)
    b.carve_rect(1, 16, 5, 6) # SW Obstacle Firing Range (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 20)
    
    b.carve_h_corridor(11, 17, 9)
    b.carve_v_corridor(3, 15, 17)
    b.carve_rect(14, 2, 7, 5) # NE Drone Assembly Lab (Cyan Key)
    b.add_pillar(17, 4)
    b.set_cyan_key(19, 3)
    
    b.carve_rect(14, 15, 7, 6) # SE Testing Extraction Bay
    b.add_pillar(17, 18)
    b.set_exit_switch(21, 18, 20, 18)
    
    b.carve_rect(7, 4, 3, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(6, 2, 4)
    b.add_door_v_corridor(3, 15, 4)
    b.add_door_h_corridor(12, 9, 5) # Gold Door to East Labs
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
    b.add_enemy(8, 2, 'drone', 11)
    b.add_enemy(7, 9, 'guard', 11)
    b.add_enemy(3, 13, 'crawler', 11)
    b.add_enemy(3, 17, 'guard', 11)
    b.add_enemy(14, 9, 'guard', 11)
    b.add_enemy(17, 11, 'crawler', 11)
    b.add_enemy(18, 4, 'turret', 11)
    b.add_enemy(16, 17, 'enforcer', 11)
    return b.build_and_verify()

def build_sector_12():
    # Cryo-Stasis Storage Vaults (Theme: Brick 2 & Hull 1)
    b = LabyrinthBuilder("SECTOR 12: CRYO-STASIS STORAGE VAULTS", default_wall=2)
    b.carve_rect(1, 1, 5, 5) # NW Cryo Airlock
    b.set_start(2, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.carve_v_corridor(5, 11, 3)
    b.carve_h_corridor(3, 10, 11)
    b.carve_v_corridor(11, 19, 10)
    b.carve_h_corridor(4, 10, 19)
    b.carve_rect(1, 17, 5, 5) # SW Cryo Crypt (Gold Key)
    b.add_pillar(3, 19)
    b.set_gold_key(2, 18)
    
    b.carve_h_corridor(10, 18, 11)
    b.carve_rect(14, 8, 7, 6) # Central Stasis Pod Room
    b.add_pillar(16, 10)
    b.add_pillar(18, 10)
    
    b.carve_v_corridor(13, 19, 17)
    b.carve_rect(14, 17, 7, 5) # SE Research Chamber (Cyan Key)
    b.add_pillar(17, 19)
    b.set_cyan_key(19, 19)
    
    b.carve_rect(14, 1, 7, 5) # NE Extraction Bay
    b.add_pillar(17, 3)
    b.set_exit_switch(21, 3, 20, 3)
    
    b.carve_rect(5, 6, 3, 3) # Secret Cache
    
    # Doors
    b.add_door_v_corridor(3, 5, 4)
    b.add_door_h_corridor(6, 19, 4)
    b.add_door_h_corridor(11, 11, 5) # Gold Door to Stasis Pods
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
    b.add_enemy(3, 8, 'drone', 12)
    b.add_enemy(8, 11, 'crawler', 12)
    b.add_enemy(3, 18, 'guard', 12)
    b.add_enemy(15, 9, 'guard', 12)
    b.add_enemy(19, 9, 'crawler', 12)
    b.add_enemy(18, 18, 'enforcer', 12)
    b.add_enemy(15, 3, 'turret', 12)
    b.add_enemy(19, 3, 'enforcer', 12)
    return b.build_and_verify()

def build_sector_13():
    # Automaton AI Neural Hub (Theme: Hull 1 & Hazard 3)
    b = LabyrinthBuilder("SECTOR 13: AUTOMATON AI NEURAL HUB", default_wall=1)
    b.carve_rect(1, 17, 5, 5) # SW Staging Airlock
    b.set_start(2, 19, dirX=0, dirY=-1, planeX=0.66, planeY=0)
    b.carve_v_corridor(11, 17, 3)
    b.carve_h_corridor(3, 10, 11)
    b.carve_v_corridor(4, 11, 10)
    b.carve_h_corridor(4, 10, 4)
    b.carve_rect(1, 2, 5, 5) # NW Neural Core (Gold Key)
    b.add_pillar(3, 4)
    b.set_gold_key(2, 3)
    
    b.carve_h_corridor(10, 17, 11)
    b.carve_rect(13, 8, 7, 7) # Central Server Matrix
    b.add_pillar(15, 10)
    b.add_pillar(17, 12)
    
    b.carve_v_corridor(14, 19, 16)
    b.carve_rect(13, 18, 8, 4) # SE Deep Memory Banks (Cyan Key)
    b.set_cyan_key(19, 20)
    
    b.carve_rect(13, 2, 8, 5) # North Extraction Chamber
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
    b.add_enemy(3, 13, 'drone', 13)
    b.add_enemy(6, 11, 'crawler', 13)
    b.add_enemy(2, 4, 'guard', 13)
    b.add_enemy(14, 10, 'guard', 13)
    b.add_enemy(18, 11, 'turret', 13)
    b.add_enemy(17, 19, 'enforcer', 13)
    b.add_enemy(14, 3, 'enforcer', 13)
    b.add_enemy(18, 3, 'bombBot', 13)
    return b.build_and_verify()

def build_sector_14():
    # Advanced Prototype Foundry (Theme: Hazard 3 & Brick 2)
    b = LabyrinthBuilder("SECTOR 14: ADVANCED PROTOTYPE FOUNDRY", default_wall=3)
    b.carve_rect(17, 17, 5, 5) # SE Airlock
    b.set_start(19, 19, dirX=-1, dirY=0, planeX=0, planeY=-0.66)
    b.carve_h_corridor(11, 17, 19)
    b.carve_v_corridor(12, 19, 11)
    b.carve_h_corridor(4, 11, 12)
    b.carve_v_corridor(12, 18, 4)
    b.carve_rect(1, 16, 6, 6) # SW Smelting Foundry (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 20)
    
    b.carve_v_corridor(6, 12, 11)
    b.carve_h_corridor(4, 11, 6)
    b.carve_rect(1, 2, 6, 6) # NW Assembly Line (Cyan Key)
    b.add_pillar(3, 4)
    b.set_cyan_key(2, 3)
    
    b.carve_rect(13, 2, 9, 8) # NE Robotic Testing Bay & Exit
    b.add_pillar(16, 5)
    b.add_pillar(18, 5)
    b.set_exit_switch(22, 6, 21, 6)
    
    b.carve_rect(14, 12, 4, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(17, 19, 4)
    b.add_door_v_corridor(4, 16, 4)
    b.add_door_v_corridor(11, 8, 5) # Gold Door to NW Assembly Line
    b.add_door_h_corridor(6, 6, 4)
    b.add_door_h_corridor(13, 6, 6) # Cyan Door to NE Testing Bay
    b.add_door_v_corridor(15, 11, 7) # Secret Door
    
    b.add_medkit(19, 18)
    b.add_ammo(14, 19)
    b.add_ammo(7, 12)
    b.add_medkit(4, 19)
    b.add_ammo(2, 5)
    b.add_medkit(15, 13)
    b.add_ammo(16, 13)
    b.add_enemy(13, 19, 'drone', 14)
    b.add_enemy(8, 12, 'bombBot', 14)
    b.add_enemy(3, 17, 'guard', 14)
    b.add_enemy(11, 9, 'crawler', 14)
    b.add_enemy(3, 5, 'guard', 14)
    b.add_enemy(15, 4, 'turret', 14)
    b.add_enemy(18, 7, 'enforcer', 14)
    b.add_enemy(19, 4, 'bombBot', 14)
    return b.build_and_verify()

def build_sector_15():
    # BOSS SECTOR 3: Cybernetic Overlord (Theme: Hull 1 & Brick 2)
    b = LabyrinthBuilder("SECTOR 15: CENTRAL DATA NEXUS", default_wall=1)
    b.carve_rect(9, 18, 6, 4) # Infiltration Airlock
    b.set_start(11, 20, dirX=0, dirY=-1, planeX=0.66, planeY=0)
    b.carve_v_corridor(13, 18, 11)
    b.carve_h_corridor(4, 18, 13)
    b.carve_v_corridor(10, 18, 4)
    b.carve_rect(2, 17, 5, 5) # West Quantum Sub-Processor (Gold Key)
    b.add_pillar(4, 19)
    b.set_gold_key(3, 20)
    
    b.carve_h_corridor(4, 18, 10)
    b.carve_v_corridor(8, 10, 11) # approach to Boss Arena door
    b.carve_v_corridor(10, 18, 18)
    b.carve_rect(16, 17, 5, 5) # East Neural Node (Cyan Key)
    b.add_pillar(18, 19)
    b.set_cyan_key(19, 20)
    
    b.carve_rect(7, 2, 10, 6) # Grand 10x6 Holographic Nexus Arena
    b.add_pillar(9, 3)
    b.add_pillar(14, 3)
    b.add_pillar(9, 5)
    b.add_pillar(14, 5)
    b.add_boss(12, 3, sec_num=15)
    b.set_exit_switch(12, 1, 12, 2)
    
    b.carve_rect(10, 14, 4, 3) # Secret Data Cache
    
    # Doors
    b.add_door_v_corridor(11, 17, 4)
    b.add_door_v_corridor(4, 16, 4)
    b.add_door_h_corridor(6, 10, 5) # Gold Door
    b.add_door_v_corridor(18, 16, 4)
    b.add_door_v_corridor(11, 8, 6) # Cyan Door into Boss Arena
    b.add_door_v_corridor(11, 14, 7) # Secret Push-Wall
    
    b.add_ammo(11, 15)
    b.add_medkit(12, 15)
    b.add_medkit(10, 20)
    b.add_ammo(8, 13)
    b.add_ammo(14, 13)
    b.add_medkit(17, 20)
    b.add_ammo(10, 2)
    b.add_medkit(13, 2)
    b.add_enemy(8, 13, 'drone', 15)
    b.add_enemy(14, 13, 'crawler', 15)
    b.add_enemy(3, 18, 'guard', 15)
    b.add_enemy(10, 10, 'enforcer', 15)
    b.add_enemy(18, 18, 'guard', 15)
    b.add_enemy(8, 2, 'turret', 15)
    b.add_enemy(15, 2, 'turret', 15)
    return b.build_and_verify()

print("Episode 3 sectors ready.")
