extends Node2D

@onready var building: BuildingController = $BuildingController
@onready var camera: MobileCamera2D = $MobileCamera2D
@onready var hud: HUDController = $HUDController

func _ready() -> void:
	hud.setup_hud(building, camera)
