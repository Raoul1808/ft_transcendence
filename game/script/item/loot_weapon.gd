extends Area2D

@export var weapon_id : int = 1
@export var nin_staff = false

func _on_body_entered(body: Node2D) -> void:
	if ("CharacterBody2D" == body.get_class()):
		$PointLight2D.enabled = true


func _on_body_exited(body: Node2D) -> void:
	if ("CharacterBody2D" == body.get_class()):
		$PointLight2D.enabled = false

func _ready() -> void:
	$Sprite2D.texture = load(WeaponData.weapon_data[weapon_id][3])
	$PointLight2D.texture = load(WeaponData.weapon_data[weapon_id][3])
	self.add_to_group("weapon_loot")
	if (nin_staff && Main.nin_staff_spawn):
		weapon_id = 3
	else:
		queue_free()

func _process(_delta: float) -> void:
	$Sprite2D.texture = load(WeaponData.weapon_data[weapon_id][3])
	$PointLight2D.texture = load(WeaponData.weapon_data[weapon_id][3])
