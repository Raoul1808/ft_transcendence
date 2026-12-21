extends CharacterBody2D

@export var speed : float = 300
@export var healt : float = 100
@export var weapon : int = -1 #weapon id

@export var client_player : bool = true
@export var bot : bool = false
@export var player_id: int = 0
@export var username: String = "player"

var player_skin_id : int = 0
var player_palette_id : int = 0

var lvl = 80
var xp = 0
var state: Dictionary = {
	"kill": 0
}

#=======================================================================
#weapon loot
#=======================================================================
var in_loot_zone = false
var loot_zone_id = 0
var loot_id = 0 #incetance id of the entered loot zone
var health_to_remove = 0
var shoot_rotation = 0
var shoot_position = Vector2(0, 0)

#=======================================================================
#network val
#=======================================================================
var regular_update_timer = 0.0
var interval = 0.033

var snapshots: Array = []
var inter_delay = 0.1
var sequance: int = 0

var first_sequence := -1
var last_sequence := -1
var local_start_time := 0.0

const SNAPSHOT_RATE := 30.0
const INTERPOLATION_DELAY := 0.100
const MAX_SNAPSHOTS := 32

func add_snapshot(pos: Vector2, seq: int):
	
	if (seq < last_sequence):
		return
	
	var now := Time.get_ticks_usec() / 1000000.0
	
	if (first_sequence == -1):
		first_sequence = seq
		local_start_time = now
	
	last_sequence = seq
	
	var sample_time = (float(seq - first_sequence) / SNAPSHOT_RATE)
	
	snapshots.append({"time": sample_time, "pos": pos})
	
	while snapshots.size() > MAX_SNAPSHOTS:
		snapshots.pop_front()

func player_enter_loot_zone(w_id : int, id : int):
	in_loot_zone = true
	loot_zone_id = w_id
	loot_id = id

func player_exit_loot_zone():
	in_loot_zone = false

func interact_with_loot():
	if ($loot_zone.has_overlapping_areas()):
		if (Input.is_action_just_pressed("loot")):
			for body in $loot_zone.get_overlapping_areas():
				print(body.name)
				if (body.is_in_group("weapon_loot")):
					in_loot_zone = false
					
					drop_weapon()
					equip_weapon(body.weapon_id)
					
					body.free()
					break

func interact_with_loot_not_client():
	if ($loot_zone.has_overlapping_areas()):
		for body in $loot_zone.get_overlapping_areas():
			print(body.name)
			if (body.is_in_group("weapon_loot")):
				in_loot_zone = false
				
				drop_weapon()
				equip_weapon(body.weapon_id)
				
				body.free()
				break
		

#============================================================================
#level systeme
#============================================================================

func check_level_up():
	if (not lvl >= 100):
		if ((lvl + lvl) * 30 >= xp):
			lvl += 1
			xp -= (lvl + lvl) * 30
			check_level_up()
			return (true)
	return (false)

func add_xp(xpp: int):
	xp += xpp
	check_level_up()

#============================================================================
#spawn nin
#============================================================================

@export var nin_left = 0

func spawn_nin():
	if (nin_left > 0):
		var nin = load("res://scene/item/nin.tscn")
		var nin_ins : RigidBody2D = nin.instantiate()
		nin_ins.global_position = global_position
		nin_ins.name = "nin_" + str(Main.nin_id)
		Main.nin_id += 1
		get_tree().current_scene.get_node("nin").add_child(nin_ins)
		nin_left -=1
		Network.send_text(JSON.stringify({"type": "nin_spawn","name": nin_ins.name, "pos": [global_position.x, global_position.y]}))

#============================================================================
#light update
#============================================================================

func toggle_light(toggle: bool):
	if (toggle):
		$PointLight2D/playerlight.visible = true
		$PointLight2D/bushlight.visible = true
	else:
		$PointLight2D/playerlight.visible = false
		$PointLight2D/bushlight.visible = false

#============================================================================
#skin update
#============================================================================

func update_skin():
	#Network.client_player_ins.get_node("AnimatedSprite2D").
	self.get_node("AnimatedSprite2D").material.set_shader_parameter("original_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][1]))
	self.get_node("AnimatedSprite2D").material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][2]))
	self.get_node("AnimatedSprite2D").material.set_shader_parameter("normalmap", load(PlayerSkin.player_skin[player_skin_id][2]))
	self.get_node("AnimatedSprite2D").material.set_shader_parameter("colors_counts", PlayerSkin.player_skin[player_skin_id][1][player_palette_id][3])
	self.get_node("AnimatedSprite2D").material.set_shader_parameter("size", PlayerSkin.player_skin[player_skin_id][3] / 2.0)

#============================================================================
#weapon management
#============================================================================
func equip_weapon(id : int):
	weapon = id
	$hand/Sprite2D.texture = load(WeaponData.weapon_data[weapon][3])
	
	if client_player:
		Network.send_text(JSON.stringify(
			{
				"type": "player_equip_weapon",
				"id": player_id,
				"weapon": weapon
			}
		))

func unequip_weapon():
	weapon = -1
	$hand/Sprite2D.texture = null

func drop_weapon():
	if (weapon != -1):
		var droped_weapon = load("res://scene/item/loot_weapon.tscn")
		var droped_weapon_ins = droped_weapon.instantiate()
		droped_weapon_ins.add_to_group("weapon_loot")
		droped_weapon_ins.weapon_id = weapon
		droped_weapon_ins.position = position
		get_tree().current_scene.get_node("map_container").get_node("map").get_node("weapons").add_child(droped_weapon_ins)
		weapon = -1
		$hand/Sprite2D.texture = null
		if client_player:
			Network.send_text(JSON.stringify(
				{
					"type": "player_drop_weapon",
					"id": player_id,
				}
			))

func shoot_particule(pos : Vector2):
	if (client_player):
		
		shoot_rotation = rotation
		shoot_position = position
		
		$GPUParticles2D.process_material.emission_box_extents.x = pos.distance_to(position) / 4
		$GPUParticles2D.process_material.emission_shape_offset.x = pos.distance_to(position) / 4
		$GPUParticles2D.amount = pos.distance_to(position) / 8
		$GPUParticles2D.restart()

func shoot_particule_network(data: Dictionary):
	var pos : Vector2
	pos.x = float(data["pos"][0])
	pos.y = float(data["pos"][1])
		
	shoot_rotation = rotation
	shoot_position = position
	
	$GPUParticles2D.process_material.emission_box_extents.x = data["pro_mat_emit_box_x"]
	$GPUParticles2D.process_material.emission_shape_offset.x = data["proc_mat_emit_of_x"]
	$GPUParticles2D.amount = data["amount"]
	$GPUParticles2D.texture.current_frame = WeaponData.weapon_data[weapon][5]
	$GPUParticles2D.restart()

func _on_weapon_cooldown_timeout() -> void:
	get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").get_node("weapon_cooldown").hide()

func use_weapon():
	if (weapon != -1):
		if (client_player == true && $weapon_cooldown.time_left > 0):
			return
		if (client_player == true):
			$weapon_cooldown.wait_time = WeaponData.weapon_data[weapon][6]
			$weapon_cooldown.start()
			get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").get_node("weapon_cooldown").show()
		var shoot = load("res://scene/item/ray_bullet.tscn")
		var shoot_ins : Node2D = shoot.instantiate()
		shoot_ins.position = position
		shoot_ins.w_range = WeaponData.weapon_data[weapon][1]
		shoot_ins.w_damage = WeaponData.weapon_data[weapon][2]
		shoot_ins.w_ray_color = WeaponData.weapon_data[weapon][4]
		$GPUParticles2D.texture.current_frame = WeaponData.weapon_data[weapon][5]
		var ray: RayCast2D = shoot_ins.get_node("RayCast2D")
		var dir = (get_global_mouse_position() - ray.global_position).normalized()
		ray.target_position = ray.to_local(ray.global_position + dir * shoot_ins.w_range)

		get_tree().current_scene.add_child(shoot_ins)
		if (client_player):
			Network.send_text(JSON.stringify(
				{
					"type": "player_shoot",
					"id": player_id,
					"pos": [ray.target_position.x, ray.target_position.y],
					"pro_mat_emit_box_x": $GPUParticles2D.process_material.emission_box_extents.x,
					"proc_mat_emit_of_x": $GPUParticles2D.process_material.emission_shape_offset.x,
					"amount": $GPUParticles2D.amount
				}
			))

#===========================================================================
# Called when the node enters the scene tree for the first time.
#===========================================================================
func _ready() -> void:
	GlobalEvent.enter_loot_zone.connect(player_enter_loot_zone)
	GlobalEvent.exit_loot_zone.connect(player_exit_loot_zone)
	GlobalEvent.shoot_action.connect(shoot_particule)
	if (client_player == false):
		$Camera2D.enabled = false
	$AnimatedSprite2D.material = $AnimatedSprite2D.material.duplicate()
	update_skin()
	$GPUParticles2D.restart()

#===========================================================================
#network function
#===========================================================================
func update_player(data: Dictionary):
	position.x = data["pos"][0]
	position.y = data["pos"][1]
	rotation = data["rot"]

#===========================================================================
#player physic proc
#===========================================================================
func client_physic_proc(_delta):
	
	var vel = Vector2.ZERO
	look_at(get_global_mouse_position())

	#======================================================================================
	#MOVEMENT
	#======================================================================================
	if not Input.is_action_pressed("move"):
		$AnimatedSprite2D.play(str(1 + player_skin_id * 2))
	if (Main.can_move == true):
		if Input.is_action_pressed("up"):
			vel.y -= 1
			$AnimatedSprite2D.play(str(2 + player_skin_id * 2))
		if Input.is_action_pressed("down"):
			vel.y += 1
			$AnimatedSprite2D.play(str(2 + player_skin_id * 2))
		if Input.is_action_pressed("right"):
			vel.x += 1
			$AnimatedSprite2D.play(str(2 + player_skin_id * 2))
		if Input.is_action_pressed("left"):
			vel.x -= 1
			$AnimatedSprite2D.play(str(2 + player_skin_id * 2))
	
	if vel.length() >= 1:
		vel = vel.normalized()
	
	velocity = (vel * speed)
	move_and_slide()

#================================================================================
#CLIENT PROCESS
#================================================================================
func client_proc(delta):
	#======================================================================================
	#CAMERA
	#======================================================================================
	var posA = global_position
	var posB = get_global_mouse_position()
	var posC = Vector2.ZERO
	posC.x = (posA.x + posB.x) / 2
	posC.y = (posA.y + posB.y) / 2
	
	var max_rad : float = 500
	var dist = sqrt(pow(posB.x - posA.x,2) + pow(posB.y - posA.y, 2))
	var distC = sqrt(pow(posC.x - posA.x,2) + pow(posC.y - posA.y, 2))
	if (distC > max_rad):
		var posD = Vector2.ZERO
		posD.x = posA.x + max_rad / dist * (posB.x - posA.x)
		posD.y = posA.y + max_rad / dist * (posB.y - posA.y)
		$Camera2D.global_position = posD
	else:
		$Camera2D.global_position = posC

	#======================================================================================
	#ACTION
	#======================================================================================
	if (Main.can_move == true):
		if Input.is_action_just_pressed("shoot"):
			use_weapon()
		if Input.is_action_just_pressed("look"):
			spawn_nin()
		if Input.is_action_just_pressed("loot"):
			GlobalEvent.map_action.emit(global_position, $".", true)
		if (Input.is_action_just_pressed("drop_weapon")):
			drop_weapon()
		interact_with_loot()

	#======================================================================================
	#NETWORK REGULAR UPDATE
	#======================================================================================
	regular_update_timer += delta
	if regular_update_timer >= interval:
		regular_update_timer = 0.0
		if (Network.socket.get_ready_state() == WebSocketPeer.STATE_OPEN && Main.game_state == "in_game"):
			Network.send_text(JSON.stringify(
				{
					"type": "player_update",
					"id": player_id,
					"pos": [position.x, position.y],
					"rot": rotation,
					"sequ": sequance
				}
			))
			sequance += 1
	
	#game state
	if (healt <= 0):
		healt = 100
		Main.end_round(player_id, true)

func bot_proc(_delta: float):
	use_weapon()
	
func not_client_proc(_delta):
	$AnimatedSprite2D.play(str(1 + player_skin_id * 2))
	
	if snapshots.size() < 2:
		return
	
	var now := Time.get_ticks_usec() / 1000000.0
	
	var render_time = (now - local_start_time - INTERPOLATION_DELAY)
	
	while snapshots.size() >= 2:
		if snapshots[1].time <= render_time:
			snapshots.pop_front()
		else:
			break
	
	if render_time <= snapshots[0].time:
		global_position = snapshots[0].position
		return

	if snapshots.size() < 2:
		return

	var a = snapshots[0]
	var b = snapshots[1]
	var duration = b.time - a.time
	
	if duration <= 0.0:
		return
	var t = (render_time - a.time) / duration
	t = clampf(t, 0.0, 1.0)
	global_position = a.position.lerp(
		b.position,
		t
	)

func _physics_process(delta: float) -> void:
	if client_player == true:
		client_physic_proc(delta)

func _process(delta: float):
	$Label.text = "id: " + str(player_id)
	if bot == true:
		bot_proc(delta)
	else:
		if client_player == true:
			client_proc(delta)
		else:
			not_client_proc(delta)
	
	$GPUParticles2D.global_rotation = shoot_rotation
	$GPUParticles2D.global_position = shoot_position
	$healthbar.global_rotation = 0
	$healthbar.global_position = position + Vector2(0, -92)
	$healthbar/Sprite2D2.scale.x = $healthbar/Timer.time_left * health_to_remove / 100
	health_to_remove *= $healthbar/Timer.time_left

func get_hit(dmg: int, b: bool):
	if (healt > 0):
		health_to_remove += dmg
	healt -= dmg
	if (healt <= 0):
		healt = 0
		hide()
		var body: PackedScene = load("res://scene/player/dead_body.tscn")
		var body_ins: Node2D = body.instantiate()
		body_ins.global_position = global_position
		get_tree().current_scene.get_node("body").add_child(body_ins)
	$healthbar/Sprite2D.scale.x = healt / 100
	$healthbar/Sprite2D2.position.x = -192 + (healt * 192 * 2)/100
	$healthbar/Label.text = type_convert(type_convert(healt, TYPE_INT), TYPE_STRING) + "%"
	$healthbar/Timer.start()

	if (client_player == true):
		get_tree().current_scene.get_node("HUD").healthbar_(dmg)

	if (b):
		$healthbar.show()
		Network.send_text(JSON.stringify(
			{
				"type": "player_get_hit",
				"id": player_id,
				"dmg": dmg
			}
		))


func _on_timer_timeout() -> void:
	$healthbar.hide()
	$healthbar/Timer.stop()
