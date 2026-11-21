class_name BuildingController
extends Node2D

signal floor_constructed(new_floor_count: int)
signal active_slot_selected(slot: ApartmentSlot)
signal active_shop_selected(shop: ShopSlot)
signal active_floor_selected(floor: FloorController)

const BASE_FLOOR_COST: int = 42000
const COST_PER_EXTRA_FLOOR: int = 18000
const GROUND_Y: float = 735.0
const SERVICE_BASEMENT_HEIGHT: float = FloorController.FLOOR_HEIGHT # 142.0 px - Diğer katlarla birebir eşit yükseklikte
const BUILDING_LEFT_X: float = 435.0

var floors: Array[FloorController] = []
var selected_slot: ApartmentSlot = null
var selected_shop: ShopSlot = null
var selected_floor: FloorController = null

var is_elevator_broken: bool = false
var garbage_level: float = 10.0 # 0.0 - 100.0
var has_janitor: bool = true

var _elevator_visual_y: float = 0.0
var _elevator_dir: float = -1.0
var _janitor_x: float = 550.0
var _janitor_dir: float = 1.0
var _police_siren_timer: float = 0.0
var _anim_phase: float = 0.0

var ambient_modulate: CanvasModulate = null
var street_lamp_lights: Array[PointLight2D] = []
var basement_lights: Array[PointLight2D] = []
var elevator_cabin_light: PointLight2D = null

func _ready() -> void:
	GameManager.building_controller = self
	GameManager.hour_passed.connect(func(_h): queue_redraw())
	GameManager.service_points_changed.connect(func():
		for fl in floors:
			fl.queue_redraw()
		queue_redraw()
	)
	GameManager.prestige_upgrades_changed.connect(func():
		queue_redraw()
	)
	EventManager.infrastructure_updated.connect(_on_infrastructure_updated)
	EvictionManager.police_raid_occurred.connect(func(_desc):
		_police_siren_timer = 7.0
		queue_redraw()
	)
	
	# 1. Doğal Gün/Gece Ortam Işığı (CanvasModulate)
	ambient_modulate = CanvasModulate.new()
	ambient_modulate.color = Color(0.96, 0.96, 0.96, 1.0)
	add_child(ambient_modulate)
	
	# 2. Sokak Lambaları Dinamik Işıkları (PointLight2D)
	var light_tex := GameManager.get_radial_light_texture(256)
	var street_y: float = GROUND_Y + SERVICE_BASEMENT_HEIGHT
	for lx in [395.0, 1435.0]:
		var sl := PointLight2D.new()
		sl.texture = light_tex
		sl.position = Vector2(lx + 3.0, street_y - 99.0)
		sl.texture_scale = 1.8
		sl.energy = 1.65
		sl.color = Color(1.0, 0.88, 0.45, 1.0)
		add_child(sl)
		street_lamp_lights.append(sl)
	
	# 3. Bodrum Katı Fallout Tesisat Işıkları (PointLight2D)
	var b_colors := [
		Color(0.25, 0.75, 1.0),   # 1. Temiz Su: Mavi floresan
		Color(0.75, 0.55, 0.35),  # 2. Pis Su: Loş amber
		Color(1.0, 0.85, 0.20),   # 3. Trafo: Sarı endüstriyel
		Color(1.0, 0.45, 0.15)    # 4. Kazan & Fiber: Turuncu alev
	]
	for bi in range(4):
		var bl := PointLight2D.new()
		bl.texture = light_tex
		var rx: float = BUILDING_LEFT_X + FloorController.SHAFT_WIDTH + (float(bi) * ApartmentSlot.SLOT_WIDTH) + (ApartmentSlot.SLOT_WIDTH * 0.5)
		bl.position = Vector2(rx, GROUND_Y + 30.0)
		bl.texture_scale = 1.35
		bl.energy = 1.45
		bl.color = b_colors[bi]
		add_child(bl)
		basement_lights.append(bl)
	
	# 4. Asansör Kabin İçi Işığı (PointLight2D)
	elevator_cabin_light = PointLight2D.new()
	elevator_cabin_light.texture = light_tex
	elevator_cabin_light.texture_scale = 0.85
	elevator_cabin_light.energy = 1.3
	elevator_cabin_light.color = Color(1.0, 0.90, 0.60, 1.0)
	add_child(elevator_cabin_light)
	
	_spawn_floor(1, false) # 1. Kat: Ticari Dükkanlar
	_spawn_floor(2, true)  # 2. Kat: Konut Daireleri Başlangıcı
	
	if floors.size() > 1 and not floors[1].apartment_slots.is_empty():
		select_apartment_slot(floors[1].apartment_slots[0])
	elif not floors.is_empty() and not floors[0].shop_slots.is_empty():
		select_shop_slot(floors[0].shop_slots[0])

func _process(delta: float) -> void:
	_anim_phase += delta * 5.0
	
	if not is_elevator_broken and GameManager.elevator_max_floor > 1:
		var min_y: float = GROUND_Y - (float(GameManager.elevator_max_floor) * FloorController.FLOOR_HEIGHT) + 20.0
		var max_y: float = GROUND_Y - FloorController.FLOOR_HEIGHT + 20.0
		_elevator_visual_y += _elevator_dir * 75.0 * delta
		if _elevator_visual_y <= min_y:
			_elevator_visual_y = min_y
			_elevator_dir = 1.0
		elif _elevator_visual_y >= max_y:
			_elevator_visual_y = max_y
			_elevator_dir = -1.0
	else:
		_elevator_visual_y = GROUND_Y - FloorController.FLOOR_HEIGHT + 20.0
	
	# Asansör ışığını kabinle birlikte hareket ettir
	if elevator_cabin_light != null:
		var shaft_x: float = BUILDING_LEFT_X + 28.0
		elevator_cabin_light.position = Vector2(shaft_x + 24.0, _elevator_visual_y + 25.0)
		elevator_cabin_light.enabled = not is_elevator_broken
	
	# Gün/Gece döngüsüne göre ortam rengi ve sokak lambaları
	var hr: int = GameManager.current_hour
	var is_night: bool = (hr >= 20 or hr <= 5)
	var is_sunset: bool = (hr >= 18 and hr < 20) or (hr == 6)
	
	if ambient_modulate != null:
		if is_night:
			ambient_modulate.color = Color(0.46, 0.48, 0.60, 1.0) # Gece mavisi loşluk
		elif is_sunset:
			ambient_modulate.color = Color(0.85, 0.65, 0.55, 1.0) # Gün batımı kızıllığı
		else:
			ambient_modulate.color = Color(0.96, 0.96, 0.96, 1.0) # Gündüz tam aydınlık
	
	for sl in street_lamp_lights:
		sl.enabled = (is_night or is_sunset)
	
	if has_janitor:
		_janitor_x += _janitor_dir * 48.0 * delta
		if _janitor_x > BUILDING_LEFT_X + FloorController.FLOOR_WIDTH - 40.0:
			_janitor_x = BUILDING_LEFT_X + FloorController.FLOOR_WIDTH - 40.0
			_janitor_dir = -1.0
		elif _janitor_x < BUILDING_LEFT_X + 40.0:
			_janitor_x = BUILDING_LEFT_X + 40.0
			_janitor_dir = 1.0
	
	if _police_siren_timer > 0.0:
		_police_siren_timer = maxf(0.0, _police_siren_timer - delta)
	
	queue_redraw()

func get_next_floor_cost() -> int:
	var next_num: int = floors.size() + 1
	return BASE_FLOOR_COST + ((next_num - 1) * COST_PER_EXTRA_FLOOR)

func build_new_floor() -> bool:
	var next_num: int = floors.size() + 1
	var cost: int = get_next_floor_cost()
	if not GameManager.spend_money(cost, "%d. Kat İnşaatı (4 Daire Slotu)" % next_num):
		return false
	
	_spawn_floor(next_num, false)
	GameManager.recalculate_building_stars()
	floor_constructed.emit(floors.size())
	GameManager.push_notification(
		"🏗️ %d. Kat İnşa Edildi! (4 Yeni Daire Slotu)" % next_num,
		"Apartmana 4 daireli yeni bir kat eklendi. Daire sayısı arttıkça Hizmet Noktaları (Kazan, Hidrofor, Trafo) kapasitesini yükseltmeyi unutmayın!",
		false
	)
	queue_redraw()
	return true

func _spawn_floor(floor_num: int, is_starter: bool) -> FloorController:
	var floor_node := FloorController.new()
	var floor_y: float = GROUND_Y - (float(floor_num) * FloorController.FLOOR_HEIGHT)
	floor_node.position = Vector2(BUILDING_LEFT_X, floor_y)
	add_child(floor_node)
	floor_node.setup_floor(floor_num, is_starter)
	floor_node.slot_clicked_on_floor.connect(select_apartment_slot)
	floor_node.shop_clicked_on_floor.connect(select_shop_slot)
	floor_node.floor_clicked.connect(select_floor)
	floors.append(floor_node)
	
	if floor_num == 1:
		_elevator_visual_y = floor_y + 25.0
	queue_redraw()
	return floor_node

func select_floor(floor_node: FloorController) -> void:
	if selected_slot != null:
		selected_slot.is_selected = false
		selected_slot.queue_redraw()
		selected_slot = null
	if selected_shop != null:
		selected_shop.is_selected = false
		selected_shop.queue_redraw()
		selected_shop = null
	selected_floor = floor_node
	active_floor_selected.emit(selected_floor)

func select_apartment_slot(slot: ApartmentSlot) -> void:
	selected_floor = null
	if selected_shop != null:
		selected_shop.is_selected = false
		selected_shop.queue_redraw()
		selected_shop = null
	if selected_slot != null:
		selected_slot.is_selected = false
		selected_slot.queue_redraw()
	selected_slot = slot
	if selected_slot != null:
		selected_slot.is_selected = true
		selected_slot.queue_redraw()
	active_slot_selected.emit(selected_slot)

func select_shop_slot(shop: ShopSlot) -> void:
	selected_floor = null
	if selected_slot != null:
		selected_slot.is_selected = false
		selected_slot.queue_redraw()
		selected_slot = null
	if selected_shop != null:
		selected_shop.is_selected = false
		selected_shop.queue_redraw()
	selected_shop = shop
	if selected_shop != null:
		selected_shop.is_selected = true
		selected_shop.queue_redraw()
	active_shop_selected.emit(selected_shop)

func get_all_slots() -> Array[ApartmentSlot]:
	var result: Array[ApartmentSlot] = []
	for fl in floors:
		for s in fl.apartment_slots:
			result.append(s)
	return result

func get_all_shop_slots() -> Array[ShopSlot]:
	var result: Array[ShopSlot] = []
	for fl in floors:
		if fl.is_commercial_floor:
			for sh in fl.shop_slots:
				result.append(sh)
	return result

func get_all_occupied_slots() -> Array[ApartmentSlot]:
	var result: Array[ApartmentSlot] = []
	for s in get_all_slots():
		if s.state == ApartmentSlot.SlotState.OCCUPIED and s.tenant_profile != null:
			result.append(s)
	return result

func get_slot_directly_below(source_slot: ApartmentSlot) -> ApartmentSlot:
	if source_slot.floor_number <= 1:
		return null
	var target_floor_idx: int = source_slot.floor_number - 2
	if target_floor_idx >= 0 and target_floor_idx < floors.size():
		var fl: FloorController = floors[target_floor_idx]
		if source_slot.slot_index < fl.apartment_slots.size():
			return fl.apartment_slots[source_slot.slot_index]
	return null

func get_monthly_financial_summary() -> Dictionary:
	var gross_income: int = 0
	for s in get_all_occupied_slots():
		if s.tenant_profile.can_afford(s.monthly_rent + s.monthly_dues) if s.tenant_profile.has_method("can_afford") else true:
			gross_income += (s.monthly_rent + s.monthly_dues)
	for shop in get_all_shop_slots():
		if shop.is_occupied and shop.shop_profile != null:
			gross_income += (shop.current_monthly_rent + shop.monthly_dues)
	var rent_tax: int = int(float(gross_income) * 0.15)
	var exp_dict: Dictionary = GameManager.get_monthly_service_expenses()
	var fixed_expenses: int = exp_dict["total_fixed"]
	var total_out: int = rent_tax + fixed_expenses
	return {
		"gross_income": gross_income,
		"rent_tax": rent_tax,
		"fixed_expenses": fixed_expenses,
		"net": gross_income - total_out
	}

func apply_neighbor_noise_penalty(source_slot: ApartmentSlot, penalty: float) -> void:
	for s in get_all_occupied_slots():
		if s == source_slot:
			continue
		if abs(s.floor_number - source_slot.floor_number) <= 1:
			s.tenant_profile.happiness = maxf(0.0, s.tenant_profile.happiness - penalty)
			s.queue_redraw()

func get_infrastructure_quality_ratio() -> float:
	var score: float = 1.0
	if is_elevator_broken:
		score -= 0.40
	score -= (garbage_level / 100.0) * 0.45
	
	var all_built: Array[ApartmentSlot] = []
	var luxury_sum: float = 0.0
	for s in get_all_slots():
		if s.state != ApartmentSlot.SlotState.EMPTY_UNBUILT:
			all_built.append(s)
			luxury_sum += float(s.interior_level - 1) * 0.15
	if not all_built.is_empty():
		score += luxury_sum / float(all_built.size())
	
	return clampf(score, 0.0, 1.2)

func _on_infrastructure_updated() -> void:
	for fl in floors:
		fl.queue_redraw()
	queue_redraw()

func to_dict() -> Dictionary:
	var slots_arr: Array = []
	for s in get_all_slots():
		slots_arr.append(s.to_dict())
	var shops_arr: Array = []
	for sh in get_all_shop_slots():
		shops_arr.append(sh.to_dict())
	return {
		"floor_count": floors.size(),
		"is_elevator_broken": is_elevator_broken,
		"garbage_level": garbage_level,
		"has_janitor": has_janitor,
		"heating_active": GameManager.heating_active,
		"heating_level": GameManager.heating_level,
		"water_pump_active": GameManager.water_pump_active,
		"water_pump_level": GameManager.water_pump_level,
		"power_grid_active": GameManager.power_grid_active,
		"power_grid_level": GameManager.power_grid_level,
		"fiber_internet_active": GameManager.fiber_internet_active,
		"elevator_max_floor": GameManager.elevator_max_floor,
		"recent_abandonments_count": GameManager.recent_abandonments_count,
		"prestige_upgrades": GameManager.prestige_upgrades_owned,
		"slots": slots_arr,
		"shops": shops_arr
	}

func load_from_dict(data: Dictionary) -> void:
	selected_slot = null
	selected_shop = null
	for fl in floors:
		fl.queue_free()
	floors.clear()
	
	is_elevator_broken = bool(data.get("is_elevator_broken", false))
	garbage_level = float(data.get("garbage_level", 10.0))
	has_janitor = bool(data.get("has_janitor", true))
	
	GameManager.heating_active = bool(data.get("heating_active", true))
	GameManager.heating_level = int(data.get("heating_level", 1))
	GameManager.water_pump_active = bool(data.get("water_pump_active", true))
	GameManager.water_pump_level = int(data.get("water_pump_level", 1))
	GameManager.power_grid_active = bool(data.get("power_grid_active", true))
	GameManager.power_grid_level = int(data.get("power_grid_level", 1))
	GameManager.fiber_internet_active = bool(data.get("fiber_internet_active", true))
	GameManager.elevator_max_floor = int(data.get("elevator_max_floor", 2))
	GameManager.recent_abandonments_count = int(data.get("recent_abandonments_count", 0))
	
	var prest_data = data.get("prestige_upgrades", null)
	if prest_data is Dictionary:
		for k in prest_data.keys():
			GameManager.prestige_upgrades_owned[k] = bool(prest_data[k])
	
	var target_floors: int = maxi(2, int(data.get("floor_count", 2)))
	for i in range(1, target_floors + 1):
		_spawn_floor(i, i == 2)
	
	var shops_data: Array = data.get("shops", [])
	var current_shops := get_all_shop_slots()
	for i in range(mini(shops_data.size(), current_shops.size())):
		if shops_data[i] is Dictionary:
			current_shops[i].from_dict(shops_data[i])
	
	var slots_data: Array = data.get("slots", [])
	var current_slots := get_all_slots()
	for i in range(mini(slots_data.size(), current_slots.size())):
		if slots_data[i] is Dictionary:
			current_slots[i].from_dict(slots_data[i])
	
	if not current_slots.is_empty():
		select_apartment_slot(current_slots[0])
	elif not current_shops.is_empty():
		select_shop_slot(current_shops[0])
	floor_constructed.emit(floors.size())
	queue_redraw()

func _draw() -> void:
	var font: Font = ThemeDB.fallback_font
	var hr: int = GameManager.current_hour
	var is_night: bool = (hr >= 20 or hr <= 5)
	var is_sunset: bool = (hr >= 18 and hr < 20) or (hr == 6)
	var street_y: float = GROUND_Y + SERVICE_BASEMENT_HEIGHT
	
	# 1. Gökyüzü
	var sky_col := Color(0.06, 0.08, 0.14) if is_night else (Color(0.22, 0.16, 0.26) if is_sunset else Color(0.14, 0.24, 0.38))
	draw_rect(Rect2(Vector2(-2000, -6000), Vector2(6000, 7200)), sky_col, true)
	
	# 2. Modern Cam Cephe & Yalıtım (Eğer satın alındıysa binanın yanlarına mavi yansımalı cam çerçeve)
	if GameManager.prestige_upgrades_owned.get("thermal_insulation", false):
		var bld_h: float = float(floors.size()) * FloorController.FLOOR_HEIGHT
		draw_rect(Rect2(Vector2(BUILDING_LEFT_X - 16, GROUND_Y - bld_h), Vector2(10, bld_h)), Color(0.25, 0.65, 0.95, 0.75), true)
		draw_rect(Rect2(Vector2(BUILDING_LEFT_X + FloorController.FLOOR_WIDTH + 6, GROUND_Y - bld_h), Vector2(10, bld_h)), Color(0.25, 0.65, 0.95, 0.75), true)
	
	# 3. ZEMİN ALTI HİZMET & ALTYAPI TESİSAT KATI (BODRUM KAT / -1. KAT) - DİĞER KATLARLA TAM EŞİT BOYUTTA (142 px)
	var base_service_rect := Rect2(Vector2(BUILDING_LEFT_X - 8, GROUND_Y), Vector2(FloorController.FLOOR_WIDTH + 16, SERVICE_BASEMENT_HEIGHT))
	draw_rect(base_service_rect, Color(0.12, 0.14, 0.18), true)
	draw_rect(base_service_rect, Color(0.35, 0.40, 0.48), false, 2.0)
	
	# SOL TARAFTAKİ ASANSÖR & MERDİVEN BODRUM İNİŞİ (0 - 104 px) - Üst katlardaki şaftla birebir hizada
	var b_shaft_rect := Rect2(Vector2(BUILDING_LEFT_X, GROUND_Y + 5.0), Vector2(FloorController.SHAFT_WIDTH, ApartmentSlot.SLOT_HEIGHT))
	draw_rect(b_shaft_rect, Color(0.10, 0.12, 0.16), true)
	draw_rect(b_shaft_rect, Color(0.28, 0.32, 0.40), false, 1.5)
	
	# Asansör kılavuz çelik rayları
	draw_line(Vector2(BUILDING_LEFT_X + 20, GROUND_Y + 5), Vector2(BUILDING_LEFT_X + 20, GROUND_Y + SERVICE_BASEMENT_HEIGHT - 5), Color(0.38, 0.44, 0.52), 2.0)
	draw_line(Vector2(BUILDING_LEFT_X + 84, GROUND_Y + 5), Vector2(BUILDING_LEFT_X + 84, GROUND_Y + SERVICE_BASEMENT_HEIGHT - 5), Color(0.38, 0.44, 0.52), 2.0)
	
	# Servis & Yangın Ağır Çelik Kapısı
	var b_door_rect := Rect2(Vector2(BUILDING_LEFT_X + 24, GROUND_Y + 28), Vector2(56, ApartmentSlot.SLOT_HEIGHT - 32))
	draw_rect(b_door_rect, Color(0.24, 0.28, 0.34), true)
	draw_rect(b_door_rect, Color(0.85, 0.72, 0.22), false, 2.0)
	for st in range(5):
		var sy: float = GROUND_Y + 40.0 + float(st) * 16.0
		draw_line(Vector2(BUILDING_LEFT_X + 28, sy), Vector2(BUILDING_LEFT_X + 76, sy + 10), Color(0.85, 0.75, 0.20, 0.6), 2.0)
	draw_circle(Vector2(BUILDING_LEFT_X + 70, GROUND_Y + 75), 3.5, Color(0.9, 0.9, 0.9))
	
	# Kat Dijital Paneli
	var b_led_rect := Rect2(Vector2(BUILDING_LEFT_X + 20, GROUND_Y + 9), Vector2(64, 16))
	draw_rect(b_led_rect, Color(0.06, 0.08, 0.12), true)
	draw_string(font, Vector2(BUILDING_LEFT_X + 23, GROUND_Y + 21), "🛗 -1. TEKNİK", HORIZONTAL_ALIGNMENT_LEFT, 58, 9, Color(0.35, 0.95, 0.45))
	
	var occ_count: int = get_all_occupied_slots().size()
	
	# 4 STANDART BOYUTLU TEKNİK SLOT (Üstteki 4 daire/dükkan slotu ile birebir aynı 215 px genişlik ve 132 px yükseklikte)
	var rooms := [
		{
			"x": BUILDING_LEFT_X + FloorController.SHAFT_WIDTH,
			"w": ApartmentSlot.SLOT_WIDTH,
			"title": "💧 TEMİZ SU & HİDROFOR",
			"sub": "Hidrofor Sv.%d | 15 Ton Depo" % GameManager.water_pump_level,
			"ok": GameManager.is_water_pump_sufficient(),
			"col": Color(0.20, 0.65, 0.95),
			"type": "water"
		},
		{
			"x": BUILDING_LEFT_X + FloorController.SHAFT_WIDTH + ApartmentSlot.SLOT_WIDTH,
			"w": ApartmentSlot.SLOT_WIDTH,
			"title": "🚽 PİS SU & KANALİZASYON",
			"sub": "Kanal Sv.%d | Sump Pompası" % GameManager.sewage_pipe_level,
			"ok": GameManager.is_sewage_sufficient(),
			"col": Color(0.65, 0.52, 0.38),
			"type": "sewage"
		},
		{
			"x": BUILDING_LEFT_X + FloorController.SHAFT_WIDTH + (ApartmentSlot.SLOT_WIDTH * 2.0),
			"w": ApartmentSlot.SLOT_WIDTH,
			"title": "⚡ ELEKTRİK & JENERATÖR",
			"sub": "Trafo Sv.%d | ATS Jeneratör" % GameManager.power_grid_level,
			"ok": GameManager.is_power_grid_sufficient(),
			"col": Color(0.95, 0.80, 0.20),
			"type": "power"
		},
		{
			"x": BUILDING_LEFT_X + FloorController.SHAFT_WIDTH + (ApartmentSlot.SLOT_WIDTH * 3.0),
			"w": ApartmentSlot.SLOT_WIDTH,
			"title": "🔥 KAZAN, FİBER & GERİ DÖNÜŞÜM",
			"sub": "Gaz Sv.%d | 🛜 Rack | 🗑️ Atık" % GameManager.heating_level,
			"ok": GameManager.is_heating_sufficient() and GameManager.fiber_internet_active and (garbage_level < 60.0),
			"col": Color(0.92, 0.40, 0.18),
			"type": "facility"
		}
	]
	
	for rm in rooms:
		var rx: float = rm["x"]
		var rw: float = rm["w"]
		var ry: float = GROUND_Y + 5.0
		var rh: float = ApartmentSlot.SLOT_HEIGHT
		var r_rect := Rect2(Vector2(rx, ry), Vector2(rw, rh))
		
		# Oda zemini ve çerçevesi
		var bg_col := Color(0.13, 0.15, 0.20) if rm["ok"] else Color(0.28, 0.11, 0.11)
		draw_rect(r_rect, bg_col, true)
		draw_rect(r_rect, rm["col"] if rm["ok"] else Color(0.95, 0.25, 0.25), false, 1.8)
		
		# Başlık şeridi
		var bar_rect := Rect2(Vector2(rx, ry), Vector2(rw, 22.0))
		draw_rect(bar_rect, Color(0.18, 0.21, 0.27), true)
		draw_line(Vector2(rx, ry + 22.0), Vector2(rx + rw, ry + 22.0), rm["col"], 1.5)
		
		draw_string(font, Vector2(rx + 8, ry + 16), rm["title"], HORIZONTAL_ALIGNMENT_LEFT, int(rw) - 60, 11, rm["col"])
		var stat_str: String = "OK ✅" if rm["ok"] else "KRİZ ⚠️"
		draw_string(font, Vector2(rx + rw - 50, ry + 16), stat_str, HORIZONTAL_ALIGNMENT_RIGHT, 45, 10, Color(0.45, 0.95, 0.55) if rm["ok"] else Color(1.0, 0.4, 0.4))
		draw_string(font, Vector2(rx + 8, ry + 36), rm["sub"], HORIZONTAL_ALIGNMENT_LEFT, int(rw) - 16, 10, Color(0.85, 0.88, 0.92))
		
		# Odaya özel detaylı donanım çizimleri
		if rm["type"] == "water":
			# 1. Büyük Paslanmaz Çelik Su Tankı
			var tank_rect := Rect2(Vector2(rx + 15, ry + 44), Vector2(62, 76))
			draw_rect(tank_rect, Color(0.22, 0.45, 0.65), true)
			draw_rect(tank_rect, Color(0.55, 0.78, 0.95), false, 2.0)
			# Seviye gösterge camı
			draw_rect(Rect2(Vector2(rx + 22, ry + 52), Vector2(8, 60)), Color(0.10, 0.20, 0.32), true)
			draw_rect(Rect2(Vector2(rx + 22, ry + 66), Vector2(8, 46)), Color(0.35, 0.80, 1.0), true) # Su seviyesi
			draw_string(font, Vector2(rx + 36, ry + 84), "15T", HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color.WHITE)
			
			# 2. Çift Hidrofor Motoru
			draw_rect(Rect2(Vector2(rx + 90, ry + 68), Vector2(48, 52)), Color(0.18, 0.24, 0.30), true)
			draw_rect(Rect2(Vector2(rx + 90, ry + 68), Vector2(48, 52)), Color(0.35, 0.45, 0.55), false, 1.5)
			draw_circle(Vector2(rx + 114, ry + 94), 14.0, Color(0.28, 0.35, 0.42))
			draw_line(Vector2(rx + 77, ry + 88), Vector2(rx + 90, ry + 88), Color(0.35, 0.75, 1.0), 4.0) # Bağlantı borusu
			
			# 3. Basınç Manometresi ve Filtre Kuleleri
			draw_rect(Rect2(Vector2(rx + 152, ry + 54), Vector2(22, 66)), Color(0.14, 0.32, 0.48), true) # Filtre 1
			draw_rect(Rect2(Vector2(rx + 180, ry + 54), Vector2(22, 66)), Color(0.14, 0.32, 0.48), true) # Filtre 2
			draw_circle(Vector2(rx + 114, ry + 54), 8.0, Color(0.92, 0.94, 0.96)) # Manometre
			draw_line(Vector2(rx + 114, ry + 54), Vector2(rx + 119, ry + 50), Color(0.85, 0.2, 0.2), 2.0) # İbre
			
		elif rm["type"] == "sewage":
			# 1. Dikey Ana Atık Kolon Boruları
			draw_line(Vector2(rx + 24, ry + 24), Vector2(rx + 24, ry + 115), Color(0.32, 0.34, 0.38), 7.0)
			draw_line(Vector2(rx + 24, ry + 115), Vector2(rx + 195, ry + 115), Color(0.32, 0.34, 0.38), 7.0)
			
			# 2. Dalgıç Sump Pompası Haznesi
			var sump_pit := Rect2(Vector2(rx + 55, ry + 64), Vector2(74, 56))
			draw_rect(sump_pit, Color(0.16, 0.18, 0.22), true)
			draw_rect(sump_pit, Color(0.45, 0.48, 0.54), false, 2.0)
			# Çift Dalgıç Pompa Gövdesi
			draw_rect(Rect2(Vector2(rx + 64, ry + 78), Vector2(24, 38)), Color(0.24, 0.28, 0.32), true)
			draw_rect(Rect2(Vector2(rx + 96, ry + 78), Vector2(24, 38)), Color(0.24, 0.28, 0.32), true)
			# Şamandıra flatörü
			draw_circle(Vector2(rx + 76, ry + 70), 5.0, Color(0.95, 0.65, 0.15))
			
			# 3. Geri Tepme Önleyici Çekvalf ve Sayaç
			draw_circle(Vector2(rx + 155, ry + 115), 9.0, Color(0.85, 0.65, 0.25))
			draw_rect(Rect2(Vector2(rx + 145, ry + 58), Vector2(52, 44)), Color(0.20, 0.23, 0.28), true)
			draw_rect(Rect2(Vector2(rx + 145, ry + 58), Vector2(52, 44)), Color(0.55, 0.45, 0.35), false, 1.5)
			draw_string(font, Vector2(rx + 152, ry + 76), "SUMP", HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color(0.9, 0.8, 0.6))
			draw_string(font, Vector2(rx + 152, ry + 92), "OTOMATİK", HORIZONTAL_ALIGNMENT_LEFT, -1, 8, Color(0.4, 0.9, 0.5))
			
		elif rm["type"] == "power":
			# 1. Yüksek Gerilim Ana Dağıtım Panosu
			var panel_rect := Rect2(Vector2(rx + 16, ry + 46), Vector2(68, 74))
			draw_rect(panel_rect, Color(0.22, 0.25, 0.30), true)
			draw_rect(panel_rect, Color(0.45, 0.50, 0.58), false, 2.0)
			# Şalterler ve Voltmetre
			draw_rect(Rect2(Vector2(rx + 24, ry + 54), Vector2(20, 14)), Color(0.08, 0.10, 0.12), true)
			draw_string(font, Vector2(rx + 26, ry + 65), "380V", HORIZONTAL_ALIGNMENT_LEFT, -1, 8, Color(1.0, 0.9, 0.2))
			# Uyarı üçgeni
			draw_colored_polygon(PackedVector2Array([Vector2(rx + 60, ry + 54), Vector2(rx + 52, ry + 68), Vector2(rx + 68, ry + 68)]), Color(0.95, 0.85, 0.15))
			
			# 2. Sarı Endüstriyel Dizel Acil Jeneratör
			var gen_rect := Rect2(Vector2(rx + 98, ry + 52), Vector2(102, 68))
			draw_rect(gen_rect, Color(0.88, 0.72, 0.16), true)
			draw_rect(gen_rect, Color(0.35, 0.28, 0.08), false, 2.0)
			# Jeneratör havalandırma ızgarası
			for gi in range(4):
				draw_line(Vector2(rx + 106, ry + 62 + float(gi) * 8.0), Vector2(rx + 138, ry + 62 + float(gi) * 8.0), Color(0.2, 0.2, 0.2), 2.0)
			# Egzoz borusu ve susturucu
			draw_rect(Rect2(Vector2(rx + 158, ry + 42), Vector2(16, 26)), Color(0.35, 0.38, 0.42), true)
			draw_circle(Vector2(rx + 172, ry + 88), 16.0, Color(0.22, 0.24, 0.28)) # Fan dairesi
			draw_string(font, Vector2(rx + 104, ry + 110), "ATS DİZEL 50kVA", HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color(0.1, 0.1, 0.1))
			
		elif rm["type"] == "facility":
			# 1. Doğalgaz Merkezi Kazanı
			var boiler_rect := Rect2(Vector2(rx + 10, ry + 46), Vector2(62, 74))
			draw_rect(boiler_rect, Color(0.34, 0.22, 0.20), true)
			draw_rect(boiler_rect, Color(0.85, 0.40, 0.20), false, 2.0)
			# Alev Gözlem Penceresi
			draw_circle(Vector2(rx + 41, ry + 85), 15.0, Color(0.12, 0.08, 0.08))
			var b_fl_h: float = 8.0 + sin(_anim_phase * 3.0) * 4.0
			draw_circle(Vector2(rx + 41, ry + 85), b_fl_h, Color(1.0, 0.55, 0.15))
			# Sarı Doğalgaz Giriş Borusu
			draw_line(Vector2(rx + 22, ry + 24), Vector2(rx + 22, ry + 46), Color(0.95, 0.82, 0.18), 3.5)
			draw_circle(Vector2(rx + 22, ry + 36), 4.5, Color(0.85, 0.2, 0.2)) # Vana
			
			# 2. 19" Gigabit Fiber İnternet Rack Kabini
			var rack_rect := Rect2(Vector2(rx + 82, ry + 46), Vector2(58, 74))
			draw_rect(rack_rect, Color(0.12, 0.14, 0.18), true)
			draw_rect(rack_rect, Color(0.30, 0.35, 0.42), false, 2.0)
			# Switch'ler ve LED'ler
			for rk in range(3):
				var sw_y: float = ry + 54.0 + float(rk) * 18.0
				draw_rect(Rect2(Vector2(rx + 86, sw_y), Vector2(50, 12)), Color(0.20, 0.24, 0.30), true)
				for led_i in range(3):
					var led_c := Color(0.25, 0.95, 0.45) if fmod(_anim_phase * 2.5 + float(led_i + rk), 1.0) > 0.35 else Color(0.2, 0.6, 1.0)
					draw_circle(Vector2(rx + 92 + float(led_i) * 12.0, sw_y + 6.0), 2.2, led_c)
			
			# 3. Çöp Kompaktörü & Geri Dönüşüm
			var comp_rect := Rect2(Vector2(rx + 150, ry + 56), Vector2(54, 64))
			draw_rect(comp_rect, Color(0.24, 0.35, 0.26), true)
			draw_rect(comp_rect, Color(0.45, 0.65, 0.45), false, 2.0)
			draw_line(Vector2(rx + 177, ry + 24), Vector2(rx + 177, ry + 56), Color(0.6, 0.6, 0.6), 4.0) # Şaft borusu
			draw_string(font, Vector2(rx + 154, ry + 82), "KOMPAKTÖR", HORIZONTAL_ALIGNMENT_LEFT, -1, 8, Color.WHITE)
			draw_string(font, Vector2(rx + 156, ry + 98), "♻️ GERİ DÖNÜŞÜM", HORIZONTAL_ALIGNMENT_LEFT, -1, 7, Color(0.7, 0.95, 0.7))
	
	# 4. Cadde ve Kaldırım
	draw_rect(Rect2(Vector2(-2000, street_y), Vector2(6000, 48)), Color(0.28, 0.31, 0.36), true)
	draw_rect(Rect2(Vector2(-2000, street_y + 48), Vector2(6000, 500)), Color(0.14, 0.16, 0.19), true)
	
	# Lüks Lobi Giriş Sundurması & Konsiyerj (Satın alındıysa)
	if GameManager.prestige_upgrades_owned.get("luxury_lobby", false):
		var canopy_rect := Rect2(Vector2(BUILDING_LEFT_X + 410, GROUND_Y - 14), Vector2(144, 14))
		draw_rect(canopy_rect, Color(0.85, 0.72, 0.28), true)
		draw_string(font, Vector2(BUILDING_LEFT_X + 424, GROUND_Y - 3), "⭐ REZİDANS LOBİ", HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color(0.1, 0.1, 0.1))
	
	# Kapalı Otopark & Şarj İstasyonu (Satın alındıysa)
	if GameManager.prestige_upgrades_owned.get("ev_parking", false):
		draw_rect(Rect2(Vector2(BUILDING_LEFT_X + 68, street_y + 8), Vector2(95, 34)), Color(0.15, 0.45, 0.32), true)
		draw_string(font, Vector2(BUILDING_LEFT_X + 74, street_y + 28), "⚡ EV ŞARJ / PARK", HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color.WHITE)
	
	# Sokak Lambaları
	for lamp_x in [395.0, 1435.0]:
		draw_rect(Rect2(Vector2(lamp_x, street_y - 95), Vector2(6, 95)), Color(0.35, 0.38, 0.42), true)
		var bulb_col := Color(0.98, 0.88, 0.35) if is_night or is_sunset else Color(0.55, 0.58, 0.62)
		draw_circle(Vector2(lamp_x + 3, street_y - 99), 9.0, bulb_col)
		if is_night:
			draw_circle(Vector2(lamp_x + 3, street_y - 99), 26.0, Color(0.98, 0.88, 0.35, 0.18))
	
	# Kapıcı NPC
	if has_janitor:
		var j_bob: float = abs(sin(_anim_phase * 1.4)) * 2.5
		var broom_angle: float = sin(_anim_phase * 2.0) * 6.0
		draw_rect(Rect2(Vector2(_janitor_x - 8, street_y - 28 - j_bob), Vector2(16, 20)), Color(0.18, 0.55, 0.32), true)
		draw_circle(Vector2(_janitor_x, street_y - 35 - j_bob), 7.0, Color(0.95, 0.80, 0.65))
		draw_line(Vector2(_janitor_x + 6, street_y - 20), Vector2(_janitor_x + 14 + broom_angle, street_y - 2), Color(0.65, 0.45, 0.22), 2.5)
	
	# Polis Baskını
	if _police_siren_timer > 0.0:
		var car_rect := Rect2(Vector2(BUILDING_LEFT_X + 410, street_y + 6), Vector2(140, 36))
		draw_rect(car_rect, Color(0.12, 0.22, 0.48), true)
		draw_rect(car_rect, Color.WHITE, false, 2.0)
		draw_string(font, Vector2(BUILDING_LEFT_X + 432, street_y + 29), "🚨 POLİS EKİBİ", HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color.WHITE)
		var flash_red: bool = sin(_anim_phase * 3.0) > 0.0
		draw_circle(Vector2(BUILDING_LEFT_X + 465, street_y + 2), 14.0, Color(1, 0.1, 0.1, 0.75) if flash_red else Color(0.1, 0.4, 1, 0.75))
	
	# CCTV Kameraları (Bina köşelerinde döner)
	if EventManager.has_cctv_network:
		for cam_x in [BUILDING_LEFT_X - 6.0, BUILDING_LEFT_X + FloorController.FLOOR_WIDTH + 6.0]:
			draw_circle(Vector2(cam_x, GROUND_Y - 25), 5.0, Color(0.85, 0.88, 0.95))
			var cam_rot: float = sin(_anim_phase * 1.2) * 4.0
			draw_line(Vector2(cam_x, GROUND_Y - 25), Vector2(cam_x + cam_rot, GROUND_Y - 18), Color(0.2, 0.7, 1.0), 2.0)
	
	# Yangın Sprinkler Güvenlik Tabelası
	if EventManager.has_fire_sprinklers:
		draw_rect(Rect2(Vector2(BUILDING_LEFT_X + 270, GROUND_Y - 22), Vector2(110, 18)), Color(0.65, 0.18, 0.18), true)
		draw_string(font, Vector2(BUILDING_LEFT_X + 275, GROUND_Y - 8), "🧯 SPRİNKLER AKTİF", HORIZONTAL_ALIGNMENT_LEFT, -1, 9, Color.WHITE)
	
	# 5. Bina Çatısı, Botanik Teras ve Güneş Panelleri
	var roof_y: float = GROUND_Y - (float(floors.size()) * FloorController.FLOOR_HEIGHT)
	
	# Çatı Terası / Botanik Bahçe (Satın alındıysa)
	if GameManager.prestige_upgrades_owned.get("rooftop_terrace", false):
		draw_rect(Rect2(Vector2(BUILDING_LEFT_X + 180, roof_y - 38), Vector2(240, 36)), Color(0.22, 0.48, 0.25, 0.9), true)
		draw_rect(Rect2(Vector2(BUILDING_LEFT_X + 180, roof_y - 38), Vector2(240, 36)), Color(0.65, 0.88, 0.55), false, 2.0)
		draw_string(font, Vector2(BUILDING_LEFT_X + 220, roof_y - 18), "🌿 ÇATI BOTANİK BAHÇESİ", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color.WHITE)
	
	# Güneş Enerji Panelleri (Satın alındıysa)
	if GameManager.prestige_upgrades_owned.get("solar_energy", false):
		for sol_i in range(4):
			var sol_x: float = BUILDING_LEFT_X + 540.0 + (float(sol_i) * 58.0)
			draw_rect(Rect2(Vector2(sol_x, roof_y - 28), Vector2(50, 24)), Color(0.12, 0.32, 0.58), true)
			draw_rect(Rect2(Vector2(sol_x, roof_y - 28), Vector2(50, 24)), Color(0.65, 0.85, 0.98), false, 1.5)
	
	# Baca ve Duman
	draw_rect(Rect2(Vector2(BUILDING_LEFT_X + 80, roof_y - 52), Vector2(28, 42)), Color(0.35, 0.22, 0.20), true)
	if GameManager.heating_active:
		for i in range(3):
			var puff_y: float = roof_y - 62.0 - fmod(_anim_phase * 14.0 + float(i) * 18.0, 48.0)
			var puff_x: float = BUILDING_LEFT_X + 94.0 + sin(_anim_phase + float(i)) * 8.0
			draw_circle(Vector2(puff_x, puff_y), 6.0 + float(i) * 2.0, Color(0.85, 0.88, 0.92, 0.35))
	
	var roof_points := PackedVector2Array([
		Vector2(BUILDING_LEFT_X - 20, roof_y),
		Vector2(BUILDING_LEFT_X + (FloorController.FLOOR_WIDTH * 0.5), roof_y - 64),
		Vector2(BUILDING_LEFT_X + FloorController.FLOOR_WIDTH + 20, roof_y)
	])
	draw_colored_polygon(roof_points, Color(0.48, 0.22, 0.20))
	draw_string(
		font,
		Vector2(BUILDING_LEFT_X + 315, roof_y - 20),
		"APARTMAN (%d KAT: 4 DÜKKAN + %d DAİRE) - %.1f★ | TALEP: %%%d" % [
			floors.size(),
			maxi(0, (floors.size() - 1) * 4),
			GameManager.building_star_rating,
			int(GameManager.rental_demand_chance)
		],
		HORIZONTAL_ALIGNMENT_LEFT,
		-1,
		14,
		Color(0.98, 0.88, 0.55)
	)
	
	# Asansör Kabini (Sol Şaftın İçinde: width 48 px, height 50 px)
	var shaft_x: float = BUILDING_LEFT_X + 28.0
	var cabin_col := Color(0.95, 0.78, 0.22, 0.95) if not is_elevator_broken else Color(0.75, 0.20, 0.20, 0.95)
	var cab_rect := Rect2(Vector2(shaft_x, _elevator_visual_y), Vector2(48, 50))
	draw_rect(cab_rect, Color(0.18, 0.22, 0.28, 0.85), true)
	draw_rect(cab_rect, cabin_col, false, 2.5)
	# Kabin İçi Işığı ve Yolcu / Cam
	draw_rect(Rect2(Vector2(shaft_x + 8, _elevator_visual_y + 8), Vector2(32, 24)), Color(0.98, 0.90, 0.45, 0.45), true)
	# Taşıyıcı Çelik Halat
	draw_line(Vector2(shaft_x + 24, _elevator_visual_y), Vector2(shaft_x + 24, _elevator_visual_y - 20), Color(0.65, 0.70, 0.78), 2.0)
