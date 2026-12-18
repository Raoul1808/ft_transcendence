extends Control

var player_skin_id : int = 0;
var player_palette_id : int = 0;
var true_player_palette_id : int = 0;
var player_kill : int = 0;
var not_player_kill : int = 0;


func update_player_info():
	$CanvasLayer/client_info/player_name.text = Network.client_player_ins.username
	$CanvasLayer/not_client_info/player_connected/player_name.text = Network.not_client_player_ins.username

func display_map_prev():
	var cell
	var id_property = 0
	var id_node = 0
	var max_x : float = 0.0
	var max_y : float = 0.0
	for clear in get_tree().current_scene.get_node("menu").get_node("CanvasLayer").get_node("game_leader").get_node("map_select").get_node("map_preview").get_node("map_pos").get_children():
		clear.free()
	for id in Main.map.get_state().get_node_count():
		id_node = id
		if (Main.map.get_state().get_node_name(id_node) == "Wall"):
				break
	for id in Main.map.get_state().get_node_property_count(id_node):
		id_property = id
		if (Main.map.get_state().get_node_property_name(id_node, id_property) == "tile_map_data"):
				break
	#print(Main.map.get_state().get_node_property_name(id_node, id_property), " hey ", Main.map.get_state().get_node_property_value(id_node, id_property))
	##//Main.map.get_state().get_node
	
	
	for t in range(2, Main.map.get_state().get_node_property_value(id_node, id_property).size(), 12):
		cell = ColorRect.new()
		cell.size = Vector2(8, 8)
		cell.color = Color("1f773eff")
		if (Main.map.get_state().get_node_property_value(id_node, id_property)[t + 4] == 0):
			cell.color = Color("0d3f42ff")
		cell.position = Vector2(cell.size.x * Main.map.get_state().get_node_property_value(id_node, id_property)[t], cell.size.x * Main.map.get_state().get_node_property_value(id_node, id_property)[t + 2])
		if (cell.position.x > max_x):
			max_x = cell.position.x
		if (cell.position.y > max_y):
			max_y = cell.position.y
		get_tree().current_scene.get_node("menu").get_node("CanvasLayer").get_node("game_leader").get_node("map_select").get_node("map_preview").get_node("map_pos").add_child(cell)
	
	
	for id in Main.map.get_state().get_node_count():
		id_node = id
		if (Main.map.get_state().get_node_name(id_node) == "plant"):
				break
	for id in Main.map.get_state().get_node_property_count(id_node):
		id_property = id
		if (Main.map.get_state().get_node_property_name(id_node, id_property) == "tile_map_data"):
				break
	#print(Main.map.get_state().get_node_property_value(id_node, id_property))
	for t in range(2, Main.map.get_state().get_node_property_value(id_node, id_property).size(), 12):
		if (Main.map.get_state().get_node_property_value(id_node, id_property)[t + 4] == 1):
			cell = ColorRect.new()
			cell.size = Vector2(8, 8)
			cell.color = Color("2a57c9ff")
			if (Main.map.get_state().get_node_property_value(id_node, id_property)[t + 6] == 3):
				cell.color = Color("b15ae8ff")
			cell.position = Vector2(cell.size.x * Main.map.get_state().get_node_property_value(id_node, id_property)[t], cell.size.x * Main.map.get_state().get_node_property_value(id_node, id_property)[t + 2])
			get_tree().current_scene.get_node("menu").get_node("CanvasLayer").get_node("game_leader").get_node("map_select").get_node("map_preview").get_node("map_pos").add_child(cell)

	$CanvasLayer/game_leader/map_select/map_preview/map_pos.position.x = ($CanvasLayer/game_leader/map_select/map_preview.size.x - max_x) / 2.0
	$CanvasLayer/game_leader/map_select/map_preview/map_pos.position.y = ($CanvasLayer/game_leader/map_select/map_preview.size.y - max_y) / 2.0
# Called when the node enters the scene tree for the first time.
func _ready() -> void:
	display_map_prev()
	$CanvasLayer/not_client_info/player_connected/TextureRect.material = $CanvasLayer/not_client_info/player_connected/TextureRect.material.duplicate()
	$CanvasLayer/not_client_info/player_connected/TextureRect.texture = $CanvasLayer/not_client_info/player_connected/TextureRect.texture.duplicate()
	$CanvasLayer/game_leader/point_selector/point.text = str(int(Main.point_rec))

# Called every frame. 'delta' is the elapsed time since the previous frame.
func _process(_delta: float) -> void:
	
	if (Network.lobby_full == true):
		#$CanvasLayer/game_leader/start.disabled = false
		$CanvasLayer/not_client_info/player_connected.show()
		$CanvasLayer/not_client_info/waiting_for_player.hide()
		$CanvasLayer/game_leader/start/AnimatedSprite2D.material.set_shader_parameter("new_palettes", load("res://assets/palette/UI/palette_button.png"))
	else:
		#$CanvasLayer/game_leader/start.disabled = true
		$CanvasLayer/not_client_info/player_connected.hide()
		$CanvasLayer/not_client_info/waiting_for_player.show()
		$CanvasLayer/game_leader/start/AnimatedSprite2D.material.set_shader_parameter("new_palettes", load("res://assets/palette/UI/palette_button_3.png"))
	if (Network.client_player_ins.player_id == 2):
		$CanvasLayer/not_game_leader.show()
		$CanvasLayer/not_client_info/player_connected.show()
		$CanvasLayer/game_leader.hide()
	else :
		$CanvasLayer/not_game_leader.hide()
		$CanvasLayer/game_leader.show()
	
	#======================================================================================
	#button animation
	#======================================================================================
	if ($CanvasLayer/game_leader/start/AnimatedSprite2D.frame == 2):
		$CanvasLayer/game_leader/start/AnimatedSprite2D.pause()
	if ($CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.frame == 2):
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.pause()
	if ($CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.frame == 2):
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.pause()
	if ($CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.frame == 2):
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.pause()
	
	if ($CanvasLayer/client_info/skin_selection/next_pal/AnimatedSprite2D.frame == 2):
		$CanvasLayer/client_info/skin_selection/next_pal/AnimatedSprite2D.pause()
	if ($CanvasLayer/client_info/skin_selection/prev_pal/AnimatedSprite2D.frame == 2):
		$CanvasLayer/client_info/skin_selection/prev_pal/AnimatedSprite2D.pause()
	if ($CanvasLayer/client_info/next/AnimatedSprite2D.frame == 2):
		$CanvasLayer/client_info/next/AnimatedSprite2D.pause()
	if ($CanvasLayer/client_info/prev/AnimatedSprite2D.frame == 2):
		$CanvasLayer/client_info/prev/AnimatedSprite2D.pause()
	if ($CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.frame == 2):
		$CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.pause()
	if ($CanvasLayer/game_leader/point_selector/pnext/AnimatedSprite2D.frame == 2):
		$CanvasLayer/game_leader/point_selector/pnext/AnimatedSprite2D.pause()
		
	
	if (player_kill >= 10 && player_kill < 50):
		$CanvasLayer/client_info/badge.texture.region = Rect2(Vector2(0.0, 0.0), Vector2(32.0, 32.0));
	elif (player_kill >= 50 && player_kill < 100):
		$CanvasLayer/client_info/badge.texture.region = Rect2(Vector2(0.0, 32.0), Vector2(32.0, 32.0));
	elif (player_kill >= 100 && player_kill < 250):
		$CanvasLayer/client_info/badge.texture.region = Rect2(Vector2(0.0, 64.0), Vector2(32.0, 32.0));
	elif (player_kill >= 250):
		$CanvasLayer/client_info/badge.texture.region = Rect2(Vector2(0.0, 96.0), Vector2(32.0, 32.0));
	else:
		$CanvasLayer/client_info/badge.texture.region = Rect2(Vector2(0.0, 0.0), Vector2(1.0, 1.0));
	
	if (not_player_kill >= 10 && not_player_kill < 50):
		$CanvasLayer/not_client_info/badge2.texture.region = Rect2(Vector2(0.0, 0.0), Vector2(32.0, 32.0));
	elif (not_player_kill >= 50 && not_player_kill < 100):
		$CanvasLayer/not_client_info/badge2.texture.region = Rect2(Vector2(0.0, 32.0), Vector2(32.0, 32.0));
	elif (not_player_kill >= 100 && not_player_kill < 250):
		$CanvasLayer/not_client_info/badge2.texture.region = Rect2(Vector2(0.0, 64.0), Vector2(32.0, 32.0));
	elif (not_player_kill >= 250):
		$CanvasLayer/not_client_info/badge2.texture.region = Rect2(Vector2(0.0, 96.0), Vector2(32.0, 32.0));
	else:
		$CanvasLayer/not_client_info/badge2.texture.region = Rect2(Vector2(0.0, 0.0), Vector2(1.0, 1.0));
	
	if Input.is_action_just_pressed("look"):
		not_player_kill += 6
		#print(player_kill)

func _on_start_pressed() -> void:
	Main.start_game(true)
	$CanvasLayer.hide()
	get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").show()
	Input.mouse_mode = Input.MOUSE_MODE_HIDDEN

func _on_night_pressed() -> void:
	Main.change_night(true, not Main.night_mode)
	if (Main.night_mode):
		$CanvasLayer/game_leader/night.text = "night: on"
		$CanvasLayer/game_leader/night/AnimatedSprite2D.play("lock")
	else:
		$CanvasLayer/game_leader/night.text = "night: off"


func _on_mode_pressed() -> void:
	var mode = "bo3"
	if (Main.game_mode == "bo3"):
		mode = "inf"
		$CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.material.set_shader_parameter("new_palettes", load("res://assets/palette/UI/palette_button.png"))
		
	else:
		mode = "bo3"
		Main.point_rec = 2
		$CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.material.set_shader_parameter("new_palettes", load("res://assets/palette/UI/palette_button_3.png"))
	$CanvasLayer/game_leader/point_selector/point.text = str(int(Main.point_rec))
	Main.change_mode(true, mode)
	$CanvasLayer/game_leader/mode.text = "mode: "+Main.game_mode

#map setting animation
func _on_start_mouse_entered() -> void:
	$CanvasLayer/game_leader/start/AnimatedSprite2D.play("out")
	$CanvasLayer/game_leader/start/AnimatedSprite2D.frame = 0

func _on_start_mouse_exited() -> void:
	$CanvasLayer/game_leader/start/AnimatedSprite2D.play("in")
	$CanvasLayer/game_leader/start/AnimatedSprite2D.frame = 0

func _on_night_mouse_entered() -> void:
	if (!Main.night_mode):
		$CanvasLayer/game_leader/night/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/night/AnimatedSprite2D.frame = 0


func _on_night_mouse_exited() -> void:
	if (!Main.night_mode):
		$CanvasLayer/game_leader/night/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/night/AnimatedSprite2D.frame = 0


func _on_mode_mouse_entered() -> void:
	$CanvasLayer/game_leader/mode/AnimatedSprite2D.play("out")
	$CanvasLayer/game_leader/mode/AnimatedSprite2D.frame = 0


func _on_mode_mouse_exited() -> void:
	$CanvasLayer/game_leader/mode/AnimatedSprite2D.play("in")
	$CanvasLayer/game_leader/mode/AnimatedSprite2D.frame = 0

#map animation
func _on_map_1_mouse_entered() -> void:
	if (Main.map.resource_path != "res://scene/map/map.tscn"):
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.frame = 0

func _on_map_1_mouse_exited() -> void:
	if (Main.map.resource_path != "res://scene/map/map.tscn"):
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.frame = 0

func _on_map_2_mouse_entered() -> void:
	if (Main.map.resource_path != "res://scene/map/map_2.tscn"):
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.frame = 0

func _on_map_2_mouse_exited() -> void:
	if (Main.map.resource_path != "res://scene/map/map_2.tscn"):
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.frame = 0

func _on_forest_2_mouse_entered() -> void:
	if (Main.map.resource_path != "res://scene/map/forest_2.tscn"):
		$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.frame = 0
	
func _on_forest_2_mouse_exited() -> void:
	if (Main.map.resource_path != "res://scene/map/forest_2.tscn"):
		$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.frame = 0

func _on_hunt_mouse_entered() -> void:
	if (Main.map.resource_path != "res://scene/map/map_3.tscn"):
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.frame = 0


func _on_hunt_mouse_exited() -> void:
	if (Main.map.resource_path != "res://scene/map/map_3.tscn"):
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.frame = 0

func _on_nin_mouse_entered() -> void:
	if (Main.nin == false):
		$CanvasLayer/game_leader/nin/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/nin/AnimatedSprite2D.frame = 0


func _on_nin_mouse_exited() -> void:
	if (Main.nin == false):
		$CanvasLayer/game_leader/nin/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/nin/AnimatedSprite2D.frame = 0



func _on_next_pal_pressed() -> void:
	player_palette_id += 1
	#print(get_tree().current_scene.get_node("player").lvl)
	if (player_palette_id == PlayerSkin.player_skin[player_skin_id][1].size()):
		player_palette_id = 0
	$CanvasLayer/client_info/TextureRect/lock/Label.text = "unlock at lv" + str(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][4])
	$CanvasLayer/client_info/skin_selection/Label.text = PlayerSkin.player_skin[player_skin_id][1][player_palette_id][0]
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("original_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][1]))
	if (PlayerSkin.player_skin[player_skin_id][1][player_palette_id][4] > get_tree().current_scene.get_node("player").lvl):
		$CanvasLayer/client_info/TextureRect/lock.show()
		$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][5]))
		true_player_palette_id = 0
	else:
		$CanvasLayer/client_info/TextureRect/lock.hide()
		true_player_palette_id = player_palette_id
		$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][2]))
	#$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][2]))
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("colors_counts", PlayerSkin.player_skin[player_skin_id][1][player_palette_id][3])
	Network.client_player_ins.player_palette_id = true_player_palette_id
	Network.client_player_ins.update_skin()
	Network.send_text(JSON.stringify(
				{
					"type": "player_skin_update",
					"pal": true_player_palette_id,
					"skin_id": player_skin_id
				}
			))

func _on_prev_pal_pressed() -> void:
	player_palette_id -= 1
	if (player_palette_id == -1):
		player_palette_id = PlayerSkin.player_skin[player_skin_id][1].size() - 1
	$CanvasLayer/client_info/TextureRect/lock/Label.text = "unlock at lv" + str(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][4])
	$CanvasLayer/client_info/TextureRect/lock.hide()
	$CanvasLayer/client_info/skin_selection/Label.text = PlayerSkin.player_skin[player_skin_id][1][player_palette_id][0]
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("original_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][1]))
	if (PlayerSkin.player_skin[player_skin_id][1][player_palette_id][4] > get_tree().current_scene.get_node("player").lvl):
		$CanvasLayer/client_info/TextureRect/lock.show()
		$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][5]))
	else:
		$CanvasLayer/client_info/TextureRect/lock.hide()
		$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][2]))
	#$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][2]))
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("colors_counts", PlayerSkin.player_skin[player_skin_id][1][player_palette_id][3])
	Network.client_player_ins.player_palette_id = true_player_palette_id
	Network.client_player_ins.update_skin()
	Network.send_text(JSON.stringify(
				{
					"type": "player_skin_update",
					"pal": true_player_palette_id,
					"skin_id": player_skin_id
				}
			))

func _on_next_pressed() -> void:
	#print($CanvasLayer/client_info/TextureRect.texture.atlas)
	#var t : AtlasTexture
	#t.
	player_palette_id = 0
	true_player_palette_id = player_palette_id
	player_skin_id += 1
	$CanvasLayer/client_info/TextureRect/lock.hide()
	if (player_skin_id == PlayerSkin.player_skin.size()):
		player_skin_id = 0
	$CanvasLayer/client_info/TextureRect.texture.atlas = load(PlayerSkin.player_skin[player_skin_id][0])
	$CanvasLayer/client_info/skin_selection/Label.text = PlayerSkin.player_skin[player_skin_id][1][player_palette_id][0]
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("original_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][1]))
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][2]))
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("colors_counts", PlayerSkin.player_skin[player_skin_id][1][player_palette_id][3])
	Network.client_player_ins.player_palette_id = true_player_palette_id
	Network.client_player_ins.player_skin_id = player_skin_id
	Network.client_player_ins.update_skin()
	Network.send_text(JSON.stringify(
				{
					"type": "player_skin_update",
					"pal": true_player_palette_id,
					"skin_id": player_skin_id
				}
			))

func _on_prev_pressed() -> void:
	player_palette_id = 0
	true_player_palette_id = player_palette_id
	player_skin_id -= 1
	$CanvasLayer/client_info/TextureRect/lock.hide()
	if (player_skin_id == -1):
		player_skin_id = PlayerSkin.player_skin.size() - 1
	$CanvasLayer/client_info/TextureRect.texture.atlas = load(PlayerSkin.player_skin[player_skin_id][0])
	$CanvasLayer/client_info/skin_selection/Label.text = PlayerSkin.player_skin[player_skin_id][1][player_palette_id][0]
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("original_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][1]))
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[player_skin_id][1][player_palette_id][2]))
	$CanvasLayer/client_info/TextureRect.material.set_shader_parameter("colors_counts", PlayerSkin.player_skin[player_skin_id][1][player_palette_id][3])
	Network.client_player_ins.player_palette_id = true_player_palette_id
	Network.client_player_ins.player_skin_id = player_skin_id
	Network.client_player_ins.update_skin()
	Network.send_text(JSON.stringify(
				{
					"type": "player_skin_update",
					"pal": true_player_palette_id,
					"skin_id": player_skin_id
				}
			))


func _on_next_pal_mouse_entered() -> void:
	$CanvasLayer/client_info/skin_selection/next_pal/AnimatedSprite2D.play("out")
	$CanvasLayer/client_info/skin_selection/next_pal/AnimatedSprite2D.frame = 0


func _on_next_pal_mouse_exited() -> void:
	$CanvasLayer/client_info/skin_selection/next_pal/AnimatedSprite2D.play("in")
	$CanvasLayer/client_info/skin_selection/next_pal/AnimatedSprite2D.frame = 0


func _on_prev_pal_mouse_entered() -> void:
	$CanvasLayer/client_info/skin_selection/prev_pal/AnimatedSprite2D.play("out")
	$CanvasLayer/client_info/skin_selection/prev_pal/AnimatedSprite2D.frame = 0


func _on_prev_pal_mouse_exited() -> void:
	$CanvasLayer/client_info/skin_selection/prev_pal/AnimatedSprite2D.play("in")
	$CanvasLayer/client_info/skin_selection/prev_pal/AnimatedSprite2D.frame = 0


func _on_next_mouse_entered() -> void:
	$CanvasLayer/client_info/next/AnimatedSprite2D.play("out")
	$CanvasLayer/client_info/next/AnimatedSprite2D.frame = 0


func _on_next_mouse_exited() -> void:
	$CanvasLayer/client_info/next/AnimatedSprite2D.play("in")
	$CanvasLayer/client_info/next/AnimatedSprite2D.frame = 0


func _on_prev_mouse_entered() -> void:
	$CanvasLayer/client_info/prev/AnimatedSprite2D.play("out")
	$CanvasLayer/client_info/prev/AnimatedSprite2D.frame = 0


func _on_prev_mouse_exited() -> void:
	$CanvasLayer/client_info/prev/AnimatedSprite2D.play("in")
	$CanvasLayer/client_info/prev/AnimatedSprite2D.frame = 0


func _on_pprev_mouse_entered() -> void:
	if (Main.game_mode == "inf"):
		$CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.frame = 0
	

func _on_pprev_mouse_exited() -> void:
	if (Main.game_mode == "inf"):
		$CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/point_selector/pprev/AnimatedSprite2D.frame = 0


func _on_pnext_mouse_entered() -> void:
	if (Main.game_mode == "inf"):
		$CanvasLayer/game_leader/point_selector/pnext/AnimatedSprite2D.play("out")
		$CanvasLayer/game_leader/point_selector/pnext/AnimatedSprite2D.frame = 0


func _on_pnext_mouse_exited() -> void:
	if (Main.game_mode == "inf"):
		$CanvasLayer/game_leader/point_selector/pnext/AnimatedSprite2D.play("in")
		$CanvasLayer/game_leader/point_selector/pnext/AnimatedSprite2D.frame = 0

func _on_badge_mouse_entered() -> void:
	$CanvasLayer/client_info/badge/nb_kill.text = str(player_kill)
	if (player_kill >= 10):
		$CanvasLayer/client_info/badge/nb_kill.show()
	

func _on_badge_mouse_exited() -> void:
	$CanvasLayer/client_info/badge/nb_kill.hide()


func _on_badge_2_mouse_entered() -> void:
	$CanvasLayer/not_client_info/badge2/not_nb_kill.text = str(not_player_kill)
	if (not_player_kill >= 10):
		$CanvasLayer/not_client_info/badge2/not_nb_kill.show()


func _on_badge_2_mouse_exited() -> void:
	$CanvasLayer/not_client_info/badge2/not_nb_kill.hide()


func _on_lock_mouse_entered() -> void:
	$CanvasLayer/client_info/TextureRect/lock/Label.show()


func _on_lock_mouse_exited() -> void:
	$CanvasLayer/client_info/TextureRect/lock/Label.hide()

#==============================================
#map select
#==============================================

func _on_map_1_pressed() -> void:
	Main.map = load("res://scene/map/map.tscn")
	Network.send_text(JSON.stringify(
		{"type": "map_change",
		"map": "map_1"}
	))
	Main.map_load = "map_1"
	$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.play("lock")
	if ($CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.play("in")
	display_map_prev()

func _on_map_2_pressed() -> void:
	Main.map = load("res://scene/map/map_2.tscn")
	Network.send_text(JSON.stringify(
		{"type": "map_change",
		"map": "map_2"}
	))
	Main.map_load = "map_2"
	$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.play("lock")
	if ($CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.play("in")
	display_map_prev()


func _on_forest_2_pressed() -> void:
	Main.map = load("res://scene/map/forest_2.tscn")
	Network.send_text(JSON.stringify(
		{"type": "map_change",
		"map": "forest2"}
	))
	Main.map_load = "forest2"
	$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.play("lock")
	if ($CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.play("in")
	display_map_prev()

func _on_hunt_pressed() -> void:
	Main.map = load("res://scene/map/map_3.tscn")
	Network.send_text(JSON.stringify(
		{"type": "map_change",
		"map": "map_3"}
	))
	Main.map_load = "map_3"
	$CanvasLayer/game_leader/map_select/hunt/AnimatedSprite2D.play("lock")
	if ($CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/map1/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/map2/AnimatedSprite2D.play("in")
	if ($CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.animation == "lock"):
		$CanvasLayer/game_leader/map_select/forest2/AnimatedSprite2D.play("in")
	display_map_prev()


func _on_pprev_pressed() -> void:
	if (Main.game_mode == "inf"):
		Main.point_rec -= 1
		if (Main.point_rec <= 0):
			Main.point_rec = 1
		$CanvasLayer/game_leader/point_selector/point.text = str(int(Main.point_rec))
		Network.send_text(JSON.stringify({"type": "point_rec", "point": Main.point_rec}))


func _on_pnext_pressed() -> void:
	if (Main.game_mode == "inf"):
		Main.point_rec += 1
		$CanvasLayer/game_leader/point_selector/point.text = str(int(Main.point_rec))
		Network.send_text(JSON.stringify({"type": "point_rec", "point": Main.point_rec}))


func _on_nin_pressed() -> void:
	if (Main.nin == true):
		Main.nin = false
		Network.client_player_ins.nin_left = 0
		if (not Network.not_client_player_ins == null):
			Network.not_client_player_ins.nin_left = 0
		$CanvasLayer/game_leader/nin.text = "magic mine: off"
		$CanvasLayer/game_leader/nin/AnimatedSprite2D.play("lock")
	else:
		Main.nin = true
		Network.client_player_ins.nin_left = 3
		if (not Network.not_client_player_ins == null):
			Network.not_client_player_ins.nin_left = 3
		$CanvasLayer/game_leader/nin.text = "magic mine: on"
	Network.send_text(JSON.stringify({"type":"nin", "nin": Main.nin}))
