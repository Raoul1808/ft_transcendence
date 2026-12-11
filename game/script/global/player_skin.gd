extends Node

#==============================================================
# skin name		| palette path							|	palette path 2						| nb color
# "red wizard"	| res://assets/palette/player/.png"		| 	res://assets/palette/player/.png"	| 8
#==============================================================
var wizard_palette = [
	["Purple Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette.png", 8],
	["Red Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette_red.png", 8],
	["Grey Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette_grey.png", 8],
	["Brown Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette_brown.png", 8]
]

var mage_palette = [
	["Blue Mage", "res://assets/palette/player/mage_palette.png", "res://assets/palette/player/mage_palette.png", 14],
	["Green Mage", "res://assets/palette/player/mage_palette.png", "res://assets/palette/player/mage_palette_green.png", 14],
	["Purple Mage", "res://assets/palette/player/mage_palette.png", "res://assets/palette/player/mage_palette_purple.png", 14]
]

var saruman_palette = [
	["Saruman", "res://assets/palette/player/saruman_palette.png", "res://assets/palette/player/saruman_palette.png", 6],
	["Red Saruman", "res://assets/palette/player/saruman_palette.png", "res://assets/palette/player/saruman_palette_red.png", 6],
]

#==============================================================
# skin group	| skin path							| normal map						| size
# "wizard"		| "res://assets/img/blue_staff.png"	| "res://assets/img/blue_staff.png"	| vec2(50.0,5.0)
#==============================================================
var player_skin = [
	["res://assets/img/wizard.png", wizard_palette, "res://assets/img/wizard_hight_map.png", Vector2(192.0, 64.0)],
	["res://assets/img/saruman.png", saruman_palette, "res://assets/img/saruman_hight_map.png", Vector2(192.0, 64.0)],
	["res://assets/img/mage.png", mage_palette, "res://assets/img/mage_hight_map.png", Vector2(320.0, 64.0)]
]



func _ready() -> void:
	pass
