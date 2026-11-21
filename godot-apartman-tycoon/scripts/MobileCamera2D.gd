class_name MobileCamera2D
extends Camera2D

@export var min_zoom: float = 0.65
@export var max_zoom: float = 1.65
@export var pan_speed: float = 1.0

var _touch_points: Dictionary = {}
var _initial_pinch_distance: float = 0.0
var _initial_zoom: Vector2 = Vector2.ONE
var _is_mouse_dragging: bool = false
var _last_mouse_pos: Vector2 = Vector2.ZERO

func _ready() -> void:
	position = Vector2(960, 580)
	zoom = Vector2(1.0, 1.0)

func focus_on_y(target_y: float) -> void:
	var tween := create_tween()
	tween.tween_property(self, "position:y", clampf(target_y, -4500.0, 720.0), 0.35).set_trans(Tween.TRANS_SINE)

func _unhandled_input(event: InputEvent) -> void:
	# 1. Mobil Dokunmatik (Single-finger Pan & Two-finger Pinch Zoom)
	if event is InputEventScreenTouch:
		if event.pressed:
			_touch_points[event.index] = event.position
		else:
			_touch_points.erase(event.index)
		
		if _touch_points.size() == 2:
			var keys := _touch_points.keys()
			_initial_pinch_distance = _touch_points[keys[0]].distance_to(_touch_points[keys[1]])
			_initial_zoom = zoom
		else:
			_initial_pinch_distance = 0.0
	
	elif event is InputEventScreenDrag:
		_touch_points[event.index] = event.position
		if _touch_points.size() == 1:
			position -= event.relative * (pan_speed / zoom.x)
			_clamp_camera_position()
		elif _touch_points.size() == 2 and _initial_pinch_distance > 10.0:
			var keys := _touch_points.keys()
			var current_dist: float = _touch_points[keys[0]].distance_to(_touch_points[keys[1]])
			var zoom_factor: float = current_dist / _initial_pinch_distance
			var new_z: float = clampf(_initial_zoom.x * zoom_factor, min_zoom, max_zoom)
			zoom = Vector2(new_z, new_z)
	
	# 2. Masaüstü Fare Tekerleği Zoom ve Sağ/Orta Tuş Kaydırma
	elif event is InputEventMouseButton:
		if event.button_index == MOUSE_BUTTON_WHEEL_UP and event.pressed:
			var z: float = clampf(zoom.x + 0.08, min_zoom, max_zoom)
			zoom = Vector2(z, z)
		elif event.button_index == MOUSE_BUTTON_WHEEL_DOWN and event.pressed:
			var z: float = clampf(zoom.x - 0.08, min_zoom, max_zoom)
			zoom = Vector2(z, z)
		elif event.button_index == MOUSE_BUTTON_RIGHT or event.button_index == MOUSE_BUTTON_MIDDLE:
			_is_mouse_dragging = event.pressed
			_last_mouse_pos = event.position
	
	elif event is InputEventMouseMotion and _is_mouse_dragging:
		var delta_pos: Vector2 = event.position - _last_mouse_pos
		_last_mouse_pos = event.position
		position -= delta_pos / zoom.x
		_clamp_camera_position()

func _clamp_camera_position() -> void:
	position.x = clampf(position.x, 420.0, 1500.0)
	position.y = clampf(position.y, -4500.0, 740.0)
