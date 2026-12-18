extends Node

var game_state = "lobby"
var game_mode = "bo3"
var night_mode: bool = false
var p1_point = 0
var p2_point = 0
var Round = 0

var point_rec = 2
var nin = false

var infinit_time = 0

var map: PackedScene = load("res://scene/map/map.tscn")

var timer: Timer
var timer_label
var can_move = false
var map_load = "map_1"

var nin_staff_spawn:bool = false

var nin_id = 0

func change_mode(b: bool, mode: String):
	game_mode = mode
	if (b):
		Network.send_text(JSON.stringify({"type":"change_mode", "mode": mode}))

func change_night(b: bool, night: bool):
	night_mode = night
	Network.client_player_ins.toggle_light(night)
	if (b):
		Network.send_text(JSON.stringify({"type":"change_night", "night": night}))

func _ready() -> void:
	timer = get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").get_node("timer").get_node("Timer")
	timer_label = get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").get_node("timer")
	Engine.max_fps = 60

func end_game():
	game_state = "lobby"
	p1_point = 0
	p2_point = 0
	get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").hide()
	get_tree().current_scene.get_node("menu").get_node("CanvasLayer").show()
	Input.mouse_mode = Input.MOUSE_MODE_VISIBLE

func end_round(point: int, b: bool):
	#del map
	#check point
	if (point == 1):
		p1_point += 1
	else:
		p2_point += 1
	if (b):
		Network.send_text(JSON.stringify(
			{
				"type": "end_round",
				"player_point": point
			}
		))
	can_move = false
	timer.start()
	timer_label.show()
	await timer.timeout
	timer_label.hide()
	get_tree().current_scene.get_node("map_container").get_node("map").free()
	for child in get_tree().current_scene.get_node("nin").get_children():
		child.free()
	if (p1_point == point_rec || p2_point == point_rec):
		var A:float
		var B:float
		if (Network.client_player_ins.player_id == 1):
			Network.client_player_ins.add_xp(5 * p1_point)
			if (p1_point > p2_point):
				Network.client_player_ins.add_xp(25)
			A = p1_point
			B = p2_point
		else:
			Network.client_player_ins.add_xp(5 * p2_point)
			if (p2_point > p1_point):
				Network.client_player_ins.add_xp(25)
			B = p1_point
			A = p2_point
		Network.send_text_string(JSON.stringify({"type":"result", "score":[A,B], "lvl":Network.client_player_ins.lvl, "xp":Network.client_player_ins.xp}))
		Network.send_text(JSON.stringify({"type":"xp_update", "lvl":Network.client_player_ins.lvl, "xp":Network.client_player_ins.xp}))
		end_game()
	else:
		start_round()

func start_game(b: bool):
	game_state = "in_game"
	for child in get_tree().current_scene.get_node("body").get_children():
		child.free()
	Round = 1
	var ns:bool = false
	if (randi_range(1,5) == 1):
		ns = true
		nin_staff_spawn = true
	if (b):
		Network.send_text(JSON.stringify(
			{
				"type": "start_game",
				"mode": game_mode,
				"time": infinit_time,
				"nin_staff": ns
			}
		))
	start_round()

func start_round():
	Network.client_player_ins.show()
	if (not Network.not_client_player_ins == null):
		Network.not_client_player_ins.show()
	#load map
	var map_ins = map.instantiate()
	if (night_mode == true):
		map_ins.dark_mode()
	else:
		map_ins.not_dark_mode()
	get_tree().current_scene.get_node("map_container").add_child(map_ins)
	
	#setup player
	#client
	Network.spawn_player()
	Network.client_player_ins.unequip_weapon()
	Network.client_player_ins.healt = 100
	get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").get_node("Control2").get_node("healthbar").get_node("Sprite2D").scale.x = 1
	
	#not client
	if (not Network.not_client_player_ins == null) :
		Network.not_client_player_ins.healt = 100.0
		Network.not_client_player_ins.get_node("healthbar").get_node("Sprite2D").scale.x = 1
		Network.not_client_player_ins.unequip_weapon()
	timer.start()
	timer_label.show()
	await timer.timeout
	timer_label.hide()
	can_move = true
