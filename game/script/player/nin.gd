extends Area2D

var armed : bool

# Called when the node enters the scene tree for the first time.
func _ready() -> void:
	$Timer.start()
	pass # Replace with function body.
	


# Called every frame. 'delta' is the elapsed time since the previous frame.
func _process(delta: float) -> void:
	pass





func _on_body_entered(body: Node2D) -> void:
	if (armed == true):
		body.get_hit(20, true)
		self.queue_free()


func _on_timer_timeout() -> void:
	armed = true
	$Sprite2D.modulate = Color(1.0,1.0,1.0,0.25)
	$Timer.stop()
