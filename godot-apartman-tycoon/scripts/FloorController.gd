class_name FloorController
extends Node2D

signal slot_clicked_on_floor(slot: ApartmentSlot)
signal shop_clicked_on_floor(slot: ShopSlot)
signal floor_clicked(floor: FloorController)

const APARTMENTS_PER_FLOOR: int = 4
const SHAFT_WIDTH: float = 104.0
const FLOOR_WIDTH: float = (ApartmentSlot.SLOT_WIDTH * 4.0) + SHAFT_WIDTH # 964 px
const FLOOR_HEIGHT: float = 142.0

var floor_number: int = 1
var is_commercial_floor: bool = false
var apartment_slots: Array[ApartmentSlot] = []
var shop_slots: Array[ShopSlot] = []

func setup_floor(p_floor_number: int, is_starter_floor: bool) -> void:
	floor_number = p_floor_number
	is_commercial_floor = (floor_number == 1)
	
	# ASANSÖR ŞAFTI EN SOLDA (0.0 - 104.0 px)
	# 4 Daire/Dükkan Slotu Şaftın Sağından İtibaren Dizilir
	var x_positions := [
		SHAFT_WIDTH,
		SHAFT_WIDTH + ApartmentSlot.SLOT_WIDTH,
		SHAFT_WIDTH + (ApartmentSlot.SLOT_WIDTH * 2.0),
		SHAFT_WIDTH + (ApartmentSlot.SLOT_WIDTH * 3.0)
	]
	
	if is_commercial_floor:
		# 1. KAT: TİCARİ DÜKKANLAR KATIDIR
		var starter_templates := ShopDatabase.create_all_shop_templates()
		for idx in range(APARTMENTS_PER_FLOOR):
			var shop_slot := ShopSlot.new()
			shop_slot.position = Vector2(x_positions[idx], 5.0)
			add_child(shop_slot)
			
			var default_shop: ShopProfile = null
			if idx == 0: default_shop = starter_templates[0] # Berber
			elif idx == 1: default_shop = starter_templates[1] # Fırın
			
			shop_slot.setup_shop_slot(idx, default_shop)
			shop_slot.shop_clicked.connect(func(s): shop_clicked_on_floor.emit(s))
			shop_slots.append(shop_slot)
	else:
		# 2. KAT VE YUKARISI: EVLER / KONUT DAİRELERİ KATIDIR
		for idx in range(APARTMENTS_PER_FLOOR):
			var slot := ApartmentSlot.new()
			slot.position = Vector2(x_positions[idx], 5.0)
			add_child(slot)
			var start_ready: bool = (floor_number == 2) and (idx < 2)
			slot.setup_slot(floor_number, idx, start_ready)
			slot.slot_clicked.connect(func(s): slot_clicked_on_floor.emit(s))
			apartment_slots.append(slot)
	
	queue_redraw()

func _draw() -> void:
	var font: Font = ThemeDB.fallback_font
	var bld = GameManager.building_controller
	var is_broken: bool = bld != null and bld.is_elevator_broken
	var has_elevator: bool = (floor_number <= GameManager.elevator_max_floor)
	
	# Dış bina beton çerçevesi (964 px genişlik)
	draw_rect(Rect2(Vector2(-8, 0), Vector2(FLOOR_WIDTH + 16, FLOOR_HEIGHT)), Color(0.20, 0.23, 0.29), true)
	
	# SOL TARAFTAKİ ASANSÖR / MERDİVEN ŞAFTI (0.0 - 104.0 px)
	var shaft_rect := Rect2(Vector2(0, 5), Vector2(SHAFT_WIDTH, ApartmentSlot.SLOT_HEIGHT))
	
	if has_elevator:
		# 1. DURUM: ASANSÖR BU KATA AÇIK VE HİZMET VERİYOR
		var shaft_col := Color(0.12, 0.14, 0.18) if not is_broken else Color(0.28, 0.12, 0.12)
		draw_rect(shaft_rect, shaft_col, true)
		
		# Çelik Asansör Rayları / Halat Kılavuzları
		draw_line(Vector2(20, 5), Vector2(20, FLOOR_HEIGHT - 5), Color(0.38, 0.44, 0.52), 2.0)
		draw_line(Vector2(84, 5), Vector2(84, FLOOR_HEIGHT - 5), Color(0.38, 0.44, 0.52), 2.0)
		
		# Asansör Kat Kapısı (Çift Kanatlı Çelik Sürgülü Kapı)
		var door_rect := Rect2(Vector2(24, 28), Vector2(56, ApartmentSlot.SLOT_HEIGHT - 32))
		draw_rect(door_rect, Color(0.26, 0.30, 0.36), true)
		draw_rect(door_rect, Color(0.48, 0.54, 0.62), false, 1.8)
		# Kapı ortasındaki birleşim çizgisi
		draw_line(Vector2(52, 28), Vector2(52, ApartmentSlot.SLOT_HEIGHT - 4), Color(0.15, 0.18, 0.22), 2.0)
		
		# Kat Dijital Gösterge Paneli
		var led_rect := Rect2(Vector2(22, 9), Vector2(60, 16))
		draw_rect(led_rect, Color(0.06, 0.08, 0.12), true)
		var ind_col := Color(0.35, 0.95, 0.45) if not is_broken else Color(0.95, 0.25, 0.25)
		var ind_str := ("🛗 %d. KAT" % floor_number) if not is_broken else "⚠️ ARIZA"
		draw_string(font, Vector2(26, 21), ind_str, HORIZONTAL_ALIGNMENT_LEFT, 54, 10, ind_col)
	else:
		# 2. DURUM: BU KATA HENÜZ ASANSÖR UZATILMAMIŞ (SADECE MERDİVEN VAR)
		# Ham beton merdiven boşluğu
		draw_rect(shaft_rect, Color(0.22, 0.24, 0.28), true)
		
		# 2D Zikzak Çıkan Beton Basamaklar (Merdiven)
		var num_steps: int = 5
		var step_w: float = 68.0
		var step_h: float = 18.0
		for s_i in range(num_steps):
			var step_y: float = 24.0 + float(s_i) * step_h
			var step_x: float = 12.0 + float(s_i) * 5.0
			draw_line(Vector2(step_x, step_y), Vector2(step_x + step_w, step_y), Color(0.55, 0.58, 0.65), 2.5)
			draw_line(Vector2(step_x + step_w, step_y), Vector2(step_x + step_w, step_y + step_h), Color(0.35, 0.38, 0.44), 2.0)
		
		# Merdiven Korkuluğu (Tırabzan)
		draw_line(Vector2(16, 20), Vector2(86, ApartmentSlot.SLOT_HEIGHT - 10), Color(0.72, 0.60, 0.35), 2.5)
		
		# "🪜 MERDİVEN" Uyarı Levhası
		draw_rect(Rect2(Vector2(10, 8), Vector2(84, 16)), Color(0.26, 0.18, 0.08), true)
		draw_rect(Rect2(Vector2(10, 8), Vector2(84, 16)), Color(0.95, 0.75, 0.2), false, 1.2)
		draw_string(font, Vector2(16, 20), "🪜 MERDİVEN", HORIZONTAL_ALIGNMENT_LEFT, 74, 9, Color(0.98, 0.85, 0.25))
		
		# "ASANSÖR YOK ❌" Kırmızı Uyarı Levhası
		var no_elev_rect := Rect2(Vector2(8, ApartmentSlot.SLOT_HEIGHT - 24), Vector2(88, 20))
		draw_rect(no_elev_rect, Color(0.38, 0.10, 0.10, 0.9), true)
		draw_rect(no_elev_rect, Color(0.95, 0.35, 0.35), false, 1.2)
		draw_string(font, Vector2(11, ApartmentSlot.SLOT_HEIGHT - 10), "ASANSÖR YOK ❌", HORIZONTAL_ALIGNMENT_LEFT, 82, 9, Color(1, 0.45, 0.45))
	
	# Kat Başlık Şeridi
	var title_str: String = "1.K DÜKKAN" if is_commercial_floor else "%d. KAT" % floor_number
	var title_col: Color = Color(0.45, 0.88, 0.98) if is_commercial_floor else Color(0.98, 0.82, 0.25)
	draw_string(font, Vector2(SHAFT_WIDTH + 12, 18), "📍 " + title_str, HORIZONTAL_ALIGNMENT_LEFT, -1, 11, title_col)
	
	# Hizmet İkonları (Şaftın kenarında dikey)
	var heat_col := Color(0.2, 0.9, 0.35) if GameManager.is_heating_sufficient() else Color(0.95, 0.2, 0.2)
	var water_col := Color(0.2, 0.9, 0.35) if GameManager.is_water_pump_sufficient() else Color(0.95, 0.2, 0.2)
	var pwr_col := Color(0.2, 0.9, 0.35) if GameManager.is_power_grid_sufficient() else Color(0.95, 0.2, 0.2)
	var net_col := Color(0.2, 0.9, 0.35) if GameManager.fiber_internet_active else Color(0.95, 0.2, 0.2)
	
	draw_circle(Vector2(6, 35), 3.5, heat_col)
	draw_circle(Vector2(6, 48), 3.5, water_col)
	draw_circle(Vector2(6, 61), 3.5, pwr_col)
	draw_circle(Vector2(6, 74), 3.5, net_col)
	
	if bld != null and bld.garbage_level >= 35.0:
		draw_circle(Vector2(SHAFT_WIDTH - 12, FLOOR_HEIGHT - 12), 6.5, Color(0.25, 0.32, 0.20))

func _unhandled_input(event: InputEvent) -> void:
	var clicked_pos: Vector2 = Vector2.INF
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		clicked_pos = get_local_mouse_position()
	elif event is InputEventScreenTouch and event.pressed:
		clicked_pos = get_canvas_transform().affine_inverse() * event.position - global_position
	
	if clicked_pos != Vector2.INF:
		var rect := Rect2(Vector2.ZERO, Vector2(FLOOR_WIDTH, FLOOR_HEIGHT))
		if rect.has_point(clicked_pos):
			floor_clicked.emit(self)
			get_viewport().set_input_as_handled()

func get_floor_summary_data() -> Dictionary:
	var data := {
		"floor_number": floor_number,
		"is_commercial_floor": is_commercial_floor,
		"has_elevator": (floor_number <= GameManager.elevator_max_floor),
		"elevator_penalty_flights": maxi(0, floor_number - GameManager.elevator_max_floor),
		"total_slots": APARTMENTS_PER_FLOOR,
		"occupied_slots": 0,
		"total_income": 0,
		"avg_happiness": 0.0,
		"avg_health": 0.0,
		"avg_energy": 0.0,
		"avg_comfort": 0.0,
		"avg_social_morale": 0.0,
		"residents": [],
		"shops": []
	}
	
	if is_commercial_floor:
		var happy_sum: float = 0.0
		var occ_shops: int = 0
		for sh in shop_slots:
			if sh.is_occupied and sh.shop_profile != null:
				occ_shops += 1
				data["total_income"] += (sh.current_monthly_rent + sh.monthly_dues)
				happy_sum += sh.shop_profile.satisfaction
				data["shops"].append({
					"slot_index": sh.slot_index,
					"name": sh.shop_profile.shop_name,
					"category": sh.shop_profile.category_name,
					"rent": sh.current_monthly_rent,
					"satisfaction": sh.shop_profile.satisfaction,
					"slot_ref": sh
				})
		data["occupied_slots"] = occ_shops
		data["avg_happiness"] = (happy_sum / float(occ_shops)) if occ_shops > 0 else 0.0
	else:
		var occ_tenants: int = 0
		var happy_sum: float = 0.0
		var health_sum: float = 0.0
		var energy_sum: float = 0.0
		var comfort_sum: float = 0.0
		var social_sum: float = 0.0
		
		for slot in apartment_slots:
			if slot.state == ApartmentSlot.SlotState.OCCUPIED and slot.tenant_profile != null:
				var tp: TenantProfile = slot.tenant_profile
				occ_tenants += 1
				data["total_income"] += (slot.monthly_rent + slot.monthly_dues)
				happy_sum += tp.happiness
				health_sum += tp.health
				energy_sum += tp.energy
				comfort_sum += tp.comfort
				social_sum += tp.social_morale
				data["residents"].append({
					"slot_index": slot.slot_index,
					"name": tp.full_name,
					"profession": tp.profession,
					"archetype": tp.archetype,
					"activity_title": tp.current_activity_title,
					"activity_detail": tp.current_activity_detail,
					"happiness": tp.happiness,
					"health": tp.health,
					"energy": tp.energy,
					"comfort": tp.comfort,
					"social_morale": tp.social_morale,
					"salary": tp.monthly_salary,
					"savings": tp.savings,
					"debt": tp.total_debt,
					"slot_ref": slot
				})
		data["occupied_slots"] = occ_tenants
		if occ_tenants > 0:
			var cnt_f: float = float(occ_tenants)
			data["avg_happiness"] = happy_sum / cnt_f
			data["avg_health"] = health_sum / cnt_f
			data["avg_energy"] = energy_sum / cnt_f
			data["avg_comfort"] = comfort_sum / cnt_f
			data["avg_social_morale"] = social_sum / cnt_f
			
	return data
