extends Control

var health_to_remove = 0
@export var healt : float = 100

# Called when the node enters the scene tree for the first time.
func _ready() -> void:
	$CanvasLayer.hide()

func _input(event):
	if event is InputEventMouseMotion:
		$CanvasLayer/weapon_cooldown.position = event.position
		$CanvasLayer/crossair.position = event.position

# Called every frame. 'delta' is the elapsed time since the previous frame.
func _process(_delta: float) -> void:
	var wcd: Timer = get_tree().current_scene.get_node("player").get_node("weapon_cooldown")
	$CanvasLayer/weapon_cooldown.text = str(snappedf(wcd.time_left, 0.1))
	
	$CanvasLayer/Control2/healthbar.show()
	
	healt = Network.client_player_ins.healt
	#var val : String = Network.client_player_ins.nin_left
	#tes.
	if (Network.client_player_ins.nin_left == 0):
		$CanvasLayer/Control3.hide()
	else:
		$CanvasLayer/Control3.show()
	$CanvasLayer/Control3/ninleft.text = "x" + type_convert(Network.client_player_ins.nin_left, TYPE_STRING)
	$CanvasLayer/Control2/healthbar.material.set_shader_parameter("health", healt)

	if (Network.client_player_ins.player_id == 1):
		$CanvasLayer/Control/client_point.text = str(Main.p2_point)
		$CanvasLayer/Control/not_client_point.text = str(Main.p1_point)
	else:
		$CanvasLayer/Control/client_point.text = str(Main.p1_point)
		$CanvasLayer/Control/not_client_point.text = str(Main.p2_point)
	$CanvasLayer/Control/p1.text = Network.client_player_ins.username
	if (not Network.not_client_player_ins == null):
		$CanvasLayer/Control/p2.text = Network.not_client_player_ins.username
	
	$CanvasLayer/Control2/healthbar/Sprite2D2.scale.x = $CanvasLayer/Control2/healthbar/Timer.time_left * health_to_remove / 100
	health_to_remove *= $CanvasLayer/Control2/healthbar/Timer.time_left
	#print(Network.client_player_ins.healt)
	$CanvasLayer/timer_control/timer.text = str(int(floor($CanvasLayer/timer_control/timer/Timer.time_left)))
	
	if (Network.client_player_ins.weapon != -1):
		$CanvasLayer/weapon/TextureRect.texture = load(WeaponData.weapon_data[Network.client_player_ins.weapon][3])
	else:
		$CanvasLayer/weapon/TextureRect.texture = null
	

func healthbar_(dmg: int):
	
	if (healt > 0):
		health_to_remove += dmg
	healt -= dmg
	if (healt <= 0):
		healt = 0
	$CanvasLayer/Control2/healthbar/Sprite2D.scale.x = healt / 100
	$CanvasLayer/Control2/healthbar/Sprite2D2.position.x = -95 + (healt * 95 * 2)/100
	#$CanvasLayer/Control2/healthbar/Label.text = type_convert(type_convert(healt, TYPE_INT), TYPE_STRING) + "%"
	$CanvasLayer/Control2/healthbar/Timer.start()
	
	


func _on_timer_timeout() -> void:
	$CanvasLayer/Control2/healthbar/Timer.stop()
