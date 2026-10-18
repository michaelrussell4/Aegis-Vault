from builder_base import LabyrinthBuilder

def build_sector_06():
    # Coolant Processing Facility (Theme: Brick 2, Coolant pools)
    b = LabyrinthBuilder("SECTOR 06: COOLANT PROCESSING FACILITY", default_wall=2)
    b.carve_rect(17, 1, 5, 4) # NE Infiltration Airlock
    b.set_start(19, 2, dirX=-1, dirY=0, planeX=0, planeY=-0.66)
    b.carve_h_corridor(11, 17, 2)
    b.carve_v_corridor(2, 8, 11)
    b.carve_rect(8, 8, 7, 5) # Central Coolant Filtration
    b.add_pillar(11, 10)
    
    b.carve_v_corridor(13, 19, 11)
    b.carve_h_corridor(4, 11, 19)
    b.carve_rect(1, 16, 5, 6) # SW Deep Coolant Pool (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 20)
    
    b.carve_h_corridor(14, 18, 10)
    b.carve_v_corridor(10, 16, 18)
    b.carve_rect(15, 16, 7, 6) # SE Heat Exchanger (Cyan Key)
    b.add_pillar(18, 18)
    b.set_cyan_key(19, 20)
    
    b.carve_rect(1, 2, 6, 6) # NW Decontamination Lift & Exit
    b.add_pillar(3, 4)
    b.set_exit_switch(1, 4, 2, 4)
    b.carve_h_corridor(6, 11, 4) # Connect Cyan Door (7, 4) to central hub col 11
    
    b.carve_rect(13, 3, 3, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(17, 2, 4)
    b.add_door_v_corridor(11, 8, 4)
    b.add_door_v_corridor(11, 13, 4)
    b.add_door_h_corridor(6, 19, 4)
    b.add_door_h_corridor(14, 10, 5) # Gold Door leading to Heat Exchanger
    b.add_door_h_corridor(7, 4, 6) # Cyan Door into Extraction
    b.add_door_v_corridor(14, 5, 7) # Secret Door
    
    b.add_medkit(19, 3)
    b.add_ammo(13, 2)
    b.add_ammo(11, 11)
    b.add_medkit(3, 19)
    b.add_ammo(17, 18)
    b.add_ammo(14, 4)
    b.add_medkit(14, 3)
    b.add_enemy(14, 2, 'drone', 6)
    b.add_enemy(10, 9, 'crawler', 6)
    b.add_enemy(8, 19, 'guard', 6)
    b.add_enemy(3, 17, 'guard', 6)
    b.add_enemy(16, 10, 'crawler', 6)
    b.add_enemy(17, 19, 'enforcer', 6)
    b.add_enemy(3, 3, 'turret', 6)
    return b.build_and_verify()

def build_sector_07():
    # Turbine Generator Array (Theme: Hazard 3 & Hull 1)
    b = LabyrinthBuilder("SECTOR 07: TURBINE GENERATOR ARRAY", default_wall=3)
    b.carve_rect(1, 1, 5, 5) # NW Staging Bay
    b.set_start(2, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.carve_v_corridor(5, 11, 3)
    b.carve_h_corridor(3, 10, 11)
    b.carve_v_corridor(11, 18, 10)
    b.carve_h_corridor(4, 10, 18)
    b.carve_rect(1, 16, 5, 5) # SW Battery Vault (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 17)
    
    b.carve_h_corridor(10, 17, 11)
    b.carve_rect(14, 8, 7, 6) # Central Turbine Hall
    b.fill_rect(16, 9, 3, 3, wall_tile=1) # Central turbine spindle
    
    b.carve_v_corridor(13, 18, 17)
    b.carve_rect(14, 17, 7, 5) # SE Capacitor Bank (Cyan Key)
    b.add_pillar(17, 19)
    b.set_cyan_key(19, 19)
    
    b.carve_rect(14, 1, 7, 5) # NE Extraction Bay
    b.add_pillar(17, 3)
    b.set_exit_switch(22, 3, 21, 3)
    
    b.carve_rect(5, 6, 4, 3) # Secret Maintenance Shaft
    
    # Doors
    b.add_door_v_corridor(3, 5, 4)
    b.add_door_h_corridor(6, 18, 4)
    b.add_door_h_corridor(11, 11, 5) # Gold Door to Turbine Hall
    b.add_door_v_corridor(17, 14, 4)
    b.add_door_v_corridor(17, 7, 6) # Cyan Door to NE Extraction
    b.add_door_h_corridor(5, 8, 7) # Secret Door
    
    b.add_medkit(3, 3)
    b.add_ammo(3, 8)
    b.add_ammo(8, 11)
    b.add_medkit(3, 19)
    b.add_ammo(15, 11)
    b.add_medkit(18, 20)
    b.add_ammo(6, 7)
    b.add_enemy(3, 9, 'drone', 7)
    b.add_enemy(7, 11, 'guard', 7)
    b.add_enemy(3, 17, 'crawler', 7)
    b.add_enemy(15, 9, 'guard', 7)
    b.add_enemy(19, 10, 'crawler', 7)
    b.add_enemy(18, 18, 'enforcer', 7)
    b.add_enemy(15, 3, 'turret', 7)
    b.add_enemy(19, 3, 'guard', 7)
    return b.build_and_verify()

def build_sector_08():
    # High-Voltage Transformer Substation (Theme: Hull 1 & Hazard 3)
    b = LabyrinthBuilder("SECTOR 08: HIGH-VOLTAGE TRANSFORMER SUBSTATION", default_wall=1)
    b.carve_rect(1, 17, 5, 5) # SW Substation Airlock
    b.set_start(2, 20, dirX=0, dirY=-1, planeX=0.66, planeY=0)
    b.carve_v_corridor(11, 17, 3)
    b.carve_h_corridor(3, 10, 11)
    b.carve_v_corridor(4, 11, 10)
    b.carve_h_corridor(4, 10, 4)
    b.carve_rect(1, 2, 5, 5) # NW Transformer Bank (Gold Key)
    b.add_pillar(3, 4)
    b.set_gold_key(2, 3)
    
    b.carve_h_corridor(10, 17, 11)
    b.carve_rect(13, 8, 7, 7) # Central Pylon Matrix
    b.add_pillar(15, 10)
    b.add_pillar(17, 12)
    
    b.carve_v_corridor(14, 19, 16)
    b.carve_rect(13, 18, 8, 4) # SE High-Voltage Capacitor (Cyan Key)
    b.set_cyan_key(19, 20)
    
    b.carve_rect(13, 2, 8, 5) # North Extraction Room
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
    b.add_enemy(3, 13, 'drone', 8)
    b.add_enemy(6, 11, 'crawler', 8)
    b.add_enemy(2, 4, 'guard', 8)
    b.add_enemy(14, 10, 'guard', 8)
    b.add_enemy(18, 11, 'turret', 8)
    b.add_enemy(17, 19, 'enforcer', 8)
    b.add_enemy(14, 3, 'enforcer', 8)
    b.add_enemy(18, 3, 'bombBot', 8)
    return b.build_and_verify()

def build_sector_09():
    # Hazardous Waste Reclamation (Theme: Hazard 3 & Brick 2)
    b = LabyrinthBuilder("SECTOR 09: HAZARDOUS WASTE RECLAMATION", default_wall=3)
    b.carve_rect(17, 17, 5, 5) # SE Airlock
    b.set_start(19, 19, dirX=-1, dirY=0, planeX=0, planeY=-0.66)
    b.carve_h_corridor(11, 17, 19)
    b.carve_v_corridor(12, 19, 11)
    b.carve_h_corridor(4, 11, 12)
    b.carve_v_corridor(12, 18, 4)
    b.carve_rect(1, 16, 6, 6) # SW Waste Reclamation Vat (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 20)
    
    b.carve_v_corridor(6, 12, 11)
    b.carve_h_corridor(4, 11, 6)
    b.carve_rect(1, 2, 6, 6) # NW Decontamination Lab (Cyan Key)
    b.add_pillar(3, 4)
    b.set_cyan_key(2, 3)
    
    b.carve_rect(13, 2, 9, 8) # NE Centrifuge & Extraction Core
    b.add_pillar(16, 5)
    b.add_pillar(18, 5)
    b.set_exit_switch(22, 6, 21, 6)
    
    b.carve_rect(14, 12, 4, 3) # Secret Cache
    
    # Doors
    b.add_door_h_corridor(17, 19, 4)
    b.add_door_v_corridor(4, 16, 4)
    b.add_door_v_corridor(11, 8, 5) # Gold Door to NW Lab
    b.add_door_h_corridor(6, 6, 4)
    b.add_door_h_corridor(13, 6, 6) # Cyan Door to NE Centrifuge
    b.add_door_v_corridor(15, 11, 7) # Secret Door
    
    b.add_medkit(19, 18)
    b.add_ammo(14, 19)
    b.add_ammo(7, 12)
    b.add_medkit(4, 19)
    b.add_ammo(2, 5)
    b.add_medkit(15, 13)
    b.add_ammo(16, 13)
    b.add_enemy(13, 19, 'drone', 9)
    b.add_enemy(8, 12, 'bombBot', 9)
    b.add_enemy(3, 17, 'guard', 9)
    b.add_enemy(11, 9, 'crawler', 9)
    b.add_enemy(3, 5, 'guard', 9)
    b.add_enemy(15, 4, 'turret', 9)
    b.add_enemy(18, 7, 'enforcer', 9)
    b.add_enemy(19, 4, 'bombBot', 9)
    return b.build_and_verify()

def build_sector_10():
    # BOSS SECTOR 2: Reactor Overlord (Theme: Hazard 3 & Hull 1)
    b = LabyrinthBuilder("SECTOR 10: PRIMARY REACTOR CORE", default_wall=3)
    b.carve_rect(1, 1, 5, 4) # North Perimeter Airlock
    b.set_start(3, 2, dirX=0, dirY=1, planeX=-0.66, planeY=0)
    b.carve_v_corridor(4, 10, 3)
    b.carve_h_corridor(3, 7, 10)
    b.carve_v_corridor(10, 18, 7)
    b.carve_rect(1, 16, 5, 5) # West Reactor Shielding (Gold Key)
    b.add_pillar(3, 18)
    b.set_gold_key(2, 17)
    
    b.carve_v_corridor(16, 20, 7)
    b.carve_h_corridor(7, 17, 20)
    b.carve_rect(16, 16, 5, 5) # East Rod Control (Cyan Key)
    b.add_pillar(18, 18)
    b.set_cyan_key(19, 17)
    
    b.carve_v_corridor(10, 20, 13) # Corridor connecting up to Reactor Core Arena!
    
    b.carve_rect(8, 2, 10, 8) # Grand 10x8 Reactor Arena
    b.add_pillar(10, 4)
    b.add_pillar(15, 4)
    b.add_pillar(10, 7)
    b.add_pillar(15, 7)
    b.add_boss(13, 5, sec_num=10)
    b.set_exit_switch(13, 1, 13, 2)
    
    b.carve_rect(9, 13, 3, 3) # Secret Fuel Cache
    
    # Doors
    b.add_door_v_corridor(3, 5, 4)
    b.add_door_h_corridor(6, 18, 4)
    b.add_door_h_corridor(10, 20, 5) # Gold Door to East Rod Control
    b.add_door_h_corridor(16, 18, 4)
    b.add_door_v_corridor(13, 10, 6) # Cyan Door into Reactor Core Arena
    b.add_door_h_corridor(12, 14, 7) # Secret Door
    
    b.add_ammo(10, 14)
    b.add_medkit(10, 15)
    b.add_medkit(2, 2)
    b.add_ammo(3, 8)
    b.add_ammo(12, 20)
    b.add_medkit(17, 18)
    b.add_ammo(11, 3)
    b.add_medkit(14, 3)
    b.add_enemy(3, 7, 'drone', 10)
    b.add_enemy(7, 13, 'crawler', 10)
    b.add_enemy(2, 18, 'guard', 10)
    b.add_enemy(13, 20, 'guard', 10)
    b.add_enemy(18, 19, 'enforcer', 10)
    b.add_enemy(9, 4, 'turret', 10)
    b.add_enemy(16, 4, 'turret', 10)
    return b.build_and_verify()

print("Episode 2 sectors ready.")
