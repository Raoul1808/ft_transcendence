extends Node2D

@export var w_range : int = 500
@export var w_damage : int = 5
@export var w_ray_color = [Color(1.0, 1.0, 1.0, 0.0), Color(0.0, 0.0, 0.0, 1.0)]

var ray2D : RayCast2D

func _ready() -> void:
	$point.position = $RayCast2D.target_position
	$RayCast2D/GPUParticles2D.process_material.emission_box_extents.x = w_range
	$RayCast2D/GPUParticles2D.emitting = true
	ray2D = $RayCast2D
	$RayCast2D/Sprite2D.look_at(get_global_mouse_position())
	$RayCast2D/Sprite2D.texture.width = w_range / 3.0
	$RayCast2D/Sprite2D.texture.gradient.colors = w_ray_color
	


# Called every frame. 'delta' is the elapsed time since the previous frame.
func _process(_delta: float) -> void:
	
	if (ray2D.is_colliding()):
			var mark = load("res://scene/item/hit_marker.tscn")
			var mark_ins : Node2D = mark.instantiate()
			mark_ins.global_position = ray2D.get_collision_point()
			if ("CharacterBody2D" == ray2D.get_collider().get_class()):
				ray2D.get_collider().get_hit(w_damage, true)
			if ("TileMapLayer" == ray2D.get_collider().get_class() && w_ray_color[1] == Color(0.214, 0.418, 0.183, 1.0)):
				GlobalEvent.map_action.emit(ray2D.get_collision_point(), $".", true)
			get_tree().current_scene.add_child(mark_ins)
			GlobalEvent.shoot_action.emit(ray2D.get_collision_point())
			if ("RigidBody2D" == ray2D.get_collider().get_class()):
				Network.send_text(JSON.stringify({"type":"del_nin", "name": ray2D.get_collider().name}))
				print(ray2D.get_collider().name)
				ray2D.get_collider().free()
	else:
		GlobalEvent.shoot_action.emit($point.global_position)
	
	self.queue_free()
	
