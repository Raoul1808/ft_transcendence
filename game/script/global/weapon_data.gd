extends Node

#==============================================================
# name    | range | damege | path to the sprite          |	ray_color															|	path to the particule sprite | cooldown
# "staff" | 50    | 30     | "assets/img/blue_staff.png" |	[Color(1.0, 1.0, 1.0, 0.0), Color(0.078, 0.357, 0.667, 1.0)]	|	0							 | 1
#==============================================================
var weapon_data = [
	["staff", 1000, 30, "res://assets/img/blue_staff.png", [Color(1.0, 1.0, 1.0, 0.0), Color(0.078, 0.357, 0.667, 1.0)], 0, 1],
	["wand", 1500, 15,"res://assets/img/wand.png", [Color(1.0, 1.0, 1.0, 0.0), Color(0.536, 0.13, 0.636, 1.0)], 1, 1.5],
	["flower_wand", 750, 20,"res://assets/img/flower_wand.png", [Color(1.0, 1.0, 1.0, 0.0), Color(0.214, 0.418, 0.183, 1.0)], 2, 0.5],
	["nin_staff", 10000, 10000,"res://assets/img/nin_staff.png", [Color(1.0, 1.0, 1.0, 0.0), Color(0.214, 0.418, 0.183, 1.0)], 3, 2.5]
]

func _ready() -> void:
	pass
