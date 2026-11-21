extends Node

const SAVE_FILE_PATH: String = "user://apartman_tycoon_save.json"

func _ready() -> void:
	GameManager.month_ended.connect(func(_m, _y):
		save_game(true)
	)

func save_game(is_autosave: bool = false) -> bool:
	if GameManager.building_controller == null:
		return false
	
	var payload := {
		"version": 1,
		"money": GameManager.money,
		"building_star_rating": GameManager.building_star_rating,
		"neighborhood_reputation": GameManager.neighborhood_reputation,
		"security_level": GameManager.security_level,
		"current_hour": GameManager.current_hour,
		"current_day": GameManager.current_day,
		"current_month": GameManager.current_month,
		"current_year": GameManager.current_year,
		"building": GameManager.building_controller.to_dict()
	}
	
	var file := FileAccess.open(SAVE_FILE_PATH, FileAccess.WRITE)
	if file == null:
		GameManager.push_notification("Kayıt Hatası", "Oyun kaydedilemedi!", true)
		return false
	
	file.store_string(JSON.stringify(payload, "\t"))
	file.close()
	
	if not is_autosave:
		GameManager.push_notification("💾 Oyun Kaydedildi", "Apartman ve tüm kiracı verileri başarıyla kaydedildi.", false)
	return true

func has_save_file() -> bool:
	return FileAccess.file_exists(SAVE_FILE_PATH)

func load_game() -> bool:
	if not has_save_file():
		GameManager.push_notification("Kayıt Bulunamadı", "Henüz kaydedilmiş bir oyun dosyası yok.", true)
		return false
	
	var file := FileAccess.open(SAVE_FILE_PATH, FileAccess.READ)
	if file == null:
		return false
	
	var raw_text: String = file.get_as_text()
	file.close()
	
	var parsed = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		GameManager.push_notification("Yükleme Hatası", "Kayıt dosyası okunamadı.", true)
		return false
	
	var data: Dictionary = parsed
	GameManager.money = int(data.get("money", 85000))
	GameManager.building_star_rating = float(data.get("building_star_rating", 1.5))
	GameManager.neighborhood_reputation = float(data.get("neighborhood_reputation", 65.0))
	GameManager.security_level = int(data.get("security_level", 1))
	GameManager.current_hour = int(data.get("current_hour", 8))
	GameManager.current_day = int(data.get("current_day", 1))
	GameManager.current_month = int(data.get("current_month", 1))
	GameManager.current_year = int(data.get("current_year", 1))
	
	var bld_data = data.get("building", null)
	if bld_data is Dictionary and GameManager.building_controller != null:
		GameManager.building_controller.load_from_dict(bld_data)
	
	GameManager.recalculate_building_stars()
	GameManager.money_changed.emit(GameManager.money, 0, "Oyun Yüklendi")
	GameManager.push_notification("📂 Oyun Yüklendi", "Kaydedilen apartman verileri başarıyla geri yüklendi.", false)
	return true
