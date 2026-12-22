extends Node

@export var websocket_url = "ws://localhost:8080"

var socket = WebSocketPeer.new()
var room: String

var player_list: Array = []
var player_ins_list: Array = []

var lobby_full = false
var socket_open = false

@onready var client_player_ins: CharacterBody2D = get_tree().current_scene.get_node("player")
var not_client_player_ins: CharacterBody2D
var client_user_name: String

func pick_random_child(parent_node):
	var random_id = randi() % parent_node.get_child_count()
	return parent_node.get_child(random_id)

func load_player():
	var new_player = load("res://scene/player/player.tscn")
	var player_ins : CharacterBody2D = new_player.instantiate()
	get_tree().current_scene.get_node("not_client_player").add_child(player_ins)
	player_ins.client_player = false
	if (client_player_ins.player_id == 1):
		player_ins.player_id = 2
	else:
		player_ins.player_id = 1
	not_client_player_ins = player_ins

func spawn_player():
	if (client_player_ins.player_id == 1):
		var spawn: Marker2D = pick_random_child(get_tree().current_scene.get_node("map_container").get_node("map").get_node("spawns"))
		client_player_ins.position = spawn.position
		send_text(JSON.stringify({"type": "set_pos", 
				"id": client_player_ins.player_id,
				"pos": [client_player_ins.position.x, client_player_ins.position.y],
				"rot": client_player_ins.rotation
			}))
		var spawn_2: Marker2D = pick_random_child(get_tree().current_scene.get_node("map_container").get_node("map").get_node("spawns"))
		while (spawn_2.name == spawn.name):
			spawn_2 = pick_random_child(get_tree().current_scene.get_node("map_container").get_node("map").get_node("spawns"))
		send_text(JSON.stringify({"type": "spawn", 
				"pos": [spawn_2.position.x, spawn_2.position.y],
			}))

func send_text(text: String):
	var state = socket.get_ready_state()
	if (state == WebSocketPeer.STATE_OPEN):
		socket.send(text.to_utf8_buffer())

func send_text_string(text: String):
	var state = socket.get_ready_state()
	if (state == WebSocketPeer.STATE_OPEN):
		socket.send_text(text)

func send_chat_message(mss:String):
	var json_text: String = JSON.stringify({"type":"chat_message", "from": client_player_ins.username, "mss": mss})
	var state = socket.get_ready_state()
	if (state == WebSocketPeer.STATE_OPEN):
		socket.send(json_text.to_utf8_buffer())

func send_sys_chat_message(mss:String):
	ReactBridge.emit_to_react("chat_recv", {"type":"chat_message", "from": "system", "mss": mss})

func init_react_bridge():
	ReactBridge.on_react_event.connect(_on_react_event)
	ReactBridge.emit_to_react("ready", {})

func _ready():
	set_process(false)
	init_react_bridge()

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		socket.close()

func _on_react_event(event: String, data: Dictionary):
	if (event == "user-info"):
		client_player_ins.username = data["username"]
		get_tree().current_scene.get_node("menu").update_player_info()
	if (event == "chat_send"):
		send_chat_message(data["mss"])
	if (event == "close_ws"):
		socket.close()
		set_process(false)
	if (event == "network-info"):
		websocket_url = data["websocket_url"]
		room = data["room"]
		var err = socket.connect_to_url(websocket_url)
		if err == OK:
			print("Connecting...")

			while socket.get_ready_state() == WebSocketPeer.STATE_CONNECTING:
				socket.poll()
				await get_tree().create_timer(0.1).timeout

			if socket.get_ready_state() == WebSocketPeer.STATE_OPEN:
				print("Connected to %s!" % websocket_url)
				socket.send_text("{\"channel\":\"" + room +"\"}")
				socket_open = true
				set_process(true)
				player_list.push_back(client_player_ins.player_id)
				player_ins_list.push_back(client_player_ins)
			else:
				print("Connection failed!")
				socket_open = false
		else:
			print("failed to connect :(")
			socket_open = false
			set_process(false)

var socket_ready: bool = false

func _process(_delta: float) -> void:
	#WEBSOCKET
	socket.poll()
	
	var state = socket.get_ready_state()
	
	if (state == WebSocketPeer.STATE_OPEN):
		while socket.get_available_packet_count():
			
			var packet = socket.get_packet()
			var packet_text = packet.get_string_from_utf8()
			#print("< Got text data from server: %s" % packet_text)
			var packet_json = JSON.new()
			var error = packet_json.parse(packet_text)
			var data: Dictionary = packet_json.data
			if (error != OK):
				print("je me bute")
				
			#=========================================
			#from other client
			#=========================================
			
			if (data["type"] == "result"):
				print(packet_text)
			
			if (data["type"] == "saved"):
				print(packet_text)
			
			if (data["type"] == "joined"):
				print("joined recv")
				if (data["slot"] == 0):
					#var new_player = load("res://scene/player/player.tscn")
					#var player_ins : CharacterBody2D = new_player.instantiate()
					#get_tree().current_scene.get_node("not_client_player").add_child(player_ins)
					#player_ins.client_player = false
					#player_ins.player_id = 2
					##player_ins_list.push_back(player_ins)
					client_player_ins.player_id = 1
					player_list.push_back(2)
					load_player()
				elif (data["slot"] == 1):
					client_player_ins.player_id = 2
					#player_list = data["list"]
					load_player()
			
			if (data["type"] == "error"):
				print("error: " + data["reason"])
				ReactBridge.emit_to_react("error", {"reason": data["reason"]})
			
			if (data["type"] == "opponent_left"):
				ReactBridge.emit_to_react("opponent_left", {"username":not_client_player_ins.username})
				lobby_full = false
				for child in get_tree().current_scene.get_node("map_container").get_children():
					child.free()
				for child in get_tree().current_scene.get_node("nin").get_children():
					child.free()
				Main.end_game()
				for child in get_tree().current_scene.get_node("not_client_player").get_children():
					child.queue_free()
				client_player_ins.player_id = 1
				player_list.clear()
				player_list.push_back(1)
			
			if (data["type"] == "xp_update"):
				not_client_player_ins.lvl = data["lvl"]
				not_client_player_ins.xp = data["xp"]
			
			if (data["type"] == "chat_message"):
				ReactBridge.emit_to_react("chat_recv", data)
			
			if (data["type"] == "ready"):
				lobby_full = true
				ReactBridge.emit_to_react("game_ready")
				if (client_player_ins.player_id == 1):
					send_text(JSON.stringify({"type": "player_ping"}))
					send_text(JSON.stringify({"type": "point_rec", "point": Main.point_rec}))
					send_text(JSON.stringify({"type":"nin", "nin": Main.nin}))
					send_text(JSON.stringify({"type":"change_night", "night": Main.night_mode}))
					send_text(JSON.stringify({"type":"change_mode", "mode": Main.game_mode}))
					send_text(JSON.stringify(
						{"type": "map_change",
						"map": Main.map_load}
					))
					send_text(JSON.stringify(
						{
							"type": "player_skin_update",
							"pal": client_player_ins.player_palette_id,
							"skin_id": client_player_ins.player_skin_id
						}
					))
				send_text(JSON.stringify({"type":"name","name":client_player_ins.username}))
			
			if (data["type"] == "player_ping"):
				pass
			
			if (data["type"] == "name"):
				not_client_player_ins.username = data["name"]
				get_tree().current_scene.get_node("menu").update_player_info()
			
			if (data["type"] == "change_night"):
				Main.night_mode = data["night"]
				#if (Main.night_mode):
				client_player_ins.toggle_light(Main.night_mode)
			
			if (data["type"] == "change_mode"):
				Main.game_mode = data["mode"]
				if (data["mode"] == "bo3"):
					Main.point_rec = 2
			
			if (data["type"] == "point_rec"):
				Main.point_rec = data["point"]
			
			if (data["type"] == "nin"):
				Main.nin = data["nin"]
				if (Main.nin):
					Network.client_player_ins.nin_left = 3
					Network.not_client_player_ins.nin_left = 3
				else:
					Network.client_player_ins.nin_left = 0
					Network.not_client_player_ins.nin_left = 0
			
			if (data["type"] == "nin_spawn"):
				var nin:PackedScene = load("res://scene/item/nin.tscn")
				var nin_ins: RigidBody2D = nin.instantiate()
				nin_ins.global_position.x = data["pos"][0]
				nin_ins.global_position.y = data["pos"][1]
				nin_ins.name = data["name"]
				Main.nin_id += 1
				get_tree().current_scene.get_node("nin").add_child(nin_ins)
				print(nin_ins.name)
			
			if (data["type"] == "del_nin"):
				for child in get_tree().current_scene.get_node("body").get_children():
					if (child.name == data["name"]):
						child.queue_free()
			
			if (data["type"] == "start_game"):
				Main.game_mode = data["mode"]
				Main.infinit_time = data["time"]
				Main.start_game(false)
				get_tree().current_scene.get_node("menu").get_node("CanvasLayer").hide()
				get_tree().current_scene.get_node("HUD").get_node("CanvasLayer").show()
			
			if (data["type"] == "door_open"):
				if (data["sender"] == "player"):
					get_tree().current_scene.get_node("map_container").get_node("map").interact_map(Vector2(float(data["pos"][0]), float(data["pos"][1])), Network.not_client_player_ins, false)
				else:
					var lie: Node2D = Node2D.new()
					lie.name = "RayBullet"
					get_tree().current_scene.get_node("map_container").get_node("map").interact_map(Vector2(float(data["pos"][0]), float(data["pos"][1])), lie, false)
			
			#if (data["type"] == "start_round"):
			#	Main.start_round(false)
			
			if (data["type"] == "end_round"):
				Main.end_round(data["player_point"], false)
			
			if (data["type"] == "map_change"):
				Main.map_load = data["map"]
				if (data["map"] == "map_1"):
					Main.map = load("res://scene/map/map.tscn")
				elif (data["map"] == "map_2"):
					Main.map = load("res://scene/map/map_2.tscn")
				elif (data["map"] == "forest2"):
					Main.map = load("res://scene/map/forest_2.tscn")
				elif (data["map"] == "map_3"):
					Main.map = load("res://scene/map/map_3.tscn")
			
			if (data["type"] == "player_skin_update"):
				not_client_player_ins.player_palette_id = int(data["pal"])
				not_client_player_ins.player_skin_id = int(data["skin_id"])
				not_client_player_ins.update_skin()
				if (Main.game_state == "lobby"):
					var tex_rec: TextureRect = get_tree().current_scene.get_node("menu").get_node("CanvasLayer").get_node("not_client_info").get_node("player_connected").get_node("TextureRect")
					tex_rec.texture.atlas = load(PlayerSkin.player_skin[int(data["skin_id"])][0])
					tex_rec.material.set_shader_parameter("original_palettes", load(PlayerSkin.player_skin[int(data["skin_id"])][1][int(data["pal"])][1]))
					tex_rec.material.set_shader_parameter("new_palettes", load(PlayerSkin.player_skin[int(data["skin_id"])][1][int(data["pal"])][2]))
					tex_rec.material.set_shader_parameter("colors_counts", PlayerSkin.player_skin[int(data["skin_id"])][1][int(data["pal"])][3])
			
			if (data["type"] == "hitmarker"):
				var hit = load("res://scene/item/hit_marker.tscn")
				var hit_ins: Node2D = hit.instantiate()
				hit_ins.from_client = false
				hit_ins.global_position.x = int(data["pos"][0])
				hit_ins.global_position.y = int(data["pos"][1])
				#var part: GPUParticles2D = hit_ins.get_node("Marker2D").get_node("GPUParticle2D")
				#var tex: AnimatedTexture = part.texture
				#tex.current_frame = int(data["tex"])
				get_tree().current_scene.add_child(hit_ins)
				
			elif (data["type"] == "spawn"):
				client_player_ins.position.x = data["pos"][0]
				client_player_ins.position.y = data["pos"][1]
				send_text(JSON.stringify({"type": "set_pos", 
						"id": client_player_ins.player_id,
						"pos": [client_player_ins.position.x, client_player_ins.position.y],
						"rot": client_player_ins.rotation
					}))

			#player update
			if (get_tree().current_scene.get_node("not_client_player").get_child_count() > 0):
				if (data["type"] == "player_update" ||
						data["type"] == "player_equip_weapon" ||
						data["type"] == "player_drop_weapon" ||
						data["type"] == "player_shoot"):
					if not_client_player_ins.player_id == data["id"]:
						if (data["type"] == "set_pos"):
							not_client_player_ins.update_player(data)
							
						elif (data["type"] == "player_update"):
							#child.add_snapshots(Vector2(data["pos"][0],data["pos"][1]), data["sequ"])
							not_client_player_ins.update_player(data)
							
						elif (data["type"] == "player_equip_weapon"):
							not_client_player_ins.interact_with_loot_not_client()
							
						elif (data["type"] == "player_drop_weapon"):
							not_client_player_ins.drop_weapon()
							
						elif (data["type"] == "player_shoot"):
							not_client_player_ins.shoot_particule_network(data)
							
			if (data["type"] == "player_get_hit"):
				client_player_ins.get_hit(data["dmg"], false)
			
			#====================================
			#from server
			#====================================
		
	elif (state == WebSocketPeer.STATE_CLOSING):
		pass
		
		
	elif (state == WebSocketPeer.STATE_CLOSED):
		var code = socket.get_close_code()
		print("WebSocket closed with code: %d. Clean: %s" % [code, code != -1])
		set_process(false)
