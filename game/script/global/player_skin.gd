extends Node

#==============================================================
# skin name		| palette path							|	palette path 2						| nb color	| unlock lvl	| lockskin
# "red wizard"	| res://assets/palette/player/.png"		| 	res://assets/palette/player/.png"	| 8			| 0				|	res://assets/palette/player/.png
#==============================================================
var wizard_palette = [
	["Purple Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette.png", 8, 0, "res://assets/palette/player/lock_wizard_palette.png"],
	["Red Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette_red.png", 8, 10, "res://assets/palette/player/lock_wizard_palette.png"],
	["Grey Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette_grey.png", 8, 40, "res://assets/palette/player/lock_wizard_palette.png"],
	["Brown Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette_brown.png", 8, 70, "res://assets/palette/player/lock_wizard_palette.png"],
	["Gold Wizard", "res://assets/palette/player/wizard_palette.png", "res://assets/palette/player/wizard_palette_gold.png", 8, 100, "res://assets/palette/player/lock_wizard_palette.png"]
]

var mage_palette = [
	["Blue Mage", "res://assets/palette/player/mage_palette.png", "res://assets/palette/player/mage_palette.png", 14, 0, "res://assets/palette/player/lock_mage_palette.png"],
	["Green Mage", "res://assets/palette/player/mage_palette.png", "res://assets/palette/player/mage_palette_green.png", 14, 25, "res://assets/palette/player/lock_mage_palette.png"],
	["Purple Mage", "res://assets/palette/player/mage_palette.png", "res://assets/palette/player/mage_palette_purple.png", 14, 60, "res://assets/palette/player/lock_mage_palette.png"],
	["Gold Mage", "res://assets/palette/player/mage_palette.png", "res://assets/palette/player/mage_palette_gold.png", 14, 100, "res://assets/palette/player/lock_mage_palette.png"]
]

var saruman_palette = [
	["Saruman", "res://assets/palette/player/saruman_palette.png", "res://assets/palette/player/saruman_palette.png", 6, 0, "res://assets/palette/player/lock_saruman_palette.png"],
	["Red Saruman", "res://assets/palette/player/saruman_palette.png", "res://assets/palette/player/saruman_palette_red.png", 6, 50, "res://assets/palette/player/lock_saruman_palette.png"],
	["Gold Saruman", "res://assets/palette/player/saruman_palette.png", "res://assets/palette/player/saruman_palette_gold.png", 6, 100, "res://assets/palette/player/lock_saruman_palette.png"]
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
