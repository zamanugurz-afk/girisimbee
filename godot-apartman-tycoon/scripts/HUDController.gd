class_name HUDController
extends CanvasLayer

var building_controller: BuildingController = null
var camera_controller: MobileCamera2D = null

# Üst Bar Etiketleri
var _lbl_money: Label
var _lbl_date: Label
var _lbl_stars: Label
var _lbl_reputation: Label

# Sol Panel Bileşenleri
var _btn_build_floor: Button
var _lbl_finance_summary: Label
var _lbl_service_points_status: Label
var _btn_upg_heating: Button
var _btn_toggle_heating: Button
var _btn_upg_water: Button
var _btn_toggle_water: Button
var _btn_upg_power: Button
var _btn_toggle_power: Button
var _btn_toggle_fiber: Button

# Önleyici Bakım ve Yangın/Güvenlik Tedbirleri
var _lbl_wear_and_safety: Label
var _btn_preventative_maintenance: Button
var _btn_buy_cctv: Button
var _btn_buy_sprinklers: Button
var _btn_toggle_insurance: Button

var _lbl_infra_status: Label
var _btn_repair_elevator: Button
var _btn_clean_garbage: Button
var _btn_toggle_janitor: Button
var _btn_upgrade_security: Button

# Prestij ve Skor Paneli Bileşenleri
var _prestige_container: VBoxContainer
var _lbl_affordability_risk: Label
var _btn_rent_hike_all: Button
var _btn_rent_hike_safe: Button

var _floor_buttons_container: HFlowContainer

# Asansör ve Kat Uzatma Bileşenleri
var _lbl_elevator_reach: Label
var _btn_extend_elevator: Button

# Sağ Panel Bileşenleri
var _lbl_right_title: Label
var _right_content_vbox: VBoxContainer

# Alt Bildirim Kutusu
var _lbl_notifications: RichTextLabel

var selected_apartment: ApartmentSlot = null
var selected_shop: ShopSlot = null
var selected_floor: FloorController = null
var _candidate_pool: Array[TenantProfile] = []

func setup_hud(p_building: BuildingController, p_camera: MobileCamera2D) -> void:
	building_controller = p_building
	camera_controller = p_camera
	_candidate_pool = TenantDatabase.create_candidate_pool()
	
	if building_controller != null:
		selected_apartment = building_controller.selected_slot
		selected_shop = building_controller.selected_shop
		selected_floor = building_controller.selected_floor
	
	_build_ui_layout()
	_connect_signals()
	_refresh_top_bar()
	_refresh_left_panel()
	_refresh_right_panel()

func _connect_signals() -> void:
	GameManager.hour_passed.connect(func(_h): _refresh_top_bar())
	GameManager.day_passed.connect(func(_d, _m, _y):
		_refresh_top_bar()
		_refresh_left_panel()
		_refresh_right_panel()
	)
	GameManager.money_changed.connect(func(_b, _d, _r):
		_refresh_top_bar()
		_refresh_left_panel()
	)
	GameManager.star_rating_changed.connect(func(_s):
		_refresh_top_bar()
		_refresh_left_panel()
	)
	GameManager.rental_demand_changed.connect(func(_d):
		_refresh_top_bar()
		_refresh_right_panel()
	)
	GameManager.service_points_changed.connect(func():
		_refresh_left_panel()
		_refresh_right_panel()
	)
	GameManager.prestige_upgrades_changed.connect(_refresh_left_panel)
	EventManager.safety_upgrades_changed.connect(_refresh_left_panel)
	GameManager.reputation_changed.connect(func(_r): _refresh_top_bar())
	GameManager.notification_pushed.connect(_on_notification_pushed)
	
	EventManager.infrastructure_updated.connect(_refresh_left_panel)
	EventManager.event_triggered.connect(func(_t, _s):
		_refresh_left_panel()
		_refresh_right_panel()
	)
	EvictionManager.eviction_action_performed.connect(func(_s, _a):
		_refresh_right_panel()
	)
	
	if building_controller != null:
		building_controller.floor_constructed.connect(func(_c): _refresh_left_panel())
		building_controller.active_slot_selected.connect(func(slot):
			selected_apartment = slot
			selected_shop = null
			selected_floor = null
			_refresh_right_panel()
		)
		building_controller.active_shop_selected.connect(func(shop):
			selected_shop = shop
			selected_apartment = null
			selected_floor = null
			_refresh_right_panel()
		)
		building_controller.active_floor_selected.connect(func(floor_node):
			selected_floor = floor_node
			selected_apartment = null
			selected_shop = null
			_refresh_right_panel()
		)

func _build_ui_layout() -> void:
	# 1. ÜST BİLGİ BARI (TOP BAR)
	var top_panel := PanelContainer.new()
	top_panel.set_anchors_preset(Control.PRESET_TOP_WIDE)
	top_panel.custom_minimum_size = Vector2(1920, 62)
	add_child(top_panel)
	
	var top_hbox := HBoxContainer.new()
	top_hbox.add_theme_constant_override("separation", 16)
	top_panel.add_child(top_hbox)
	
	_lbl_money = _create_label("💰 58,000 TL", 17, Color(0.35, 0.95, 0.45))
	_lbl_date = _create_label("📅 G01/A01/Y1 - 08:00", 14, Color.WHITE)
	_lbl_stars = _create_label("⭐ 1.5★ | Kiralama Şansı: %68", 14, Color(0.98, 0.82, 0.22))
	_lbl_reputation = _create_label("🛡️ İtibar: %60 | Terk Eden: 0", 14, Color(0.55, 0.82, 0.98))
	
	top_hbox.add_child(_lbl_money)
	top_hbox.add_child(_lbl_date)
	top_hbox.add_child(_lbl_stars)
	top_hbox.add_child(_lbl_reputation)
	
	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_hbox.add_child(spacer)
	
	top_hbox.add_child(_create_button("⏸ Duraklat", func():
		GameManager.is_paused = not GameManager.is_paused
	))
	top_hbox.add_child(_create_button("▶ 1x", func():
		GameManager.is_paused = false
		GameManager.time_speed_multiplier = 1.0
	))
	top_hbox.add_child(_create_button("⏩ 3x", func():
		GameManager.is_paused = false
		GameManager.time_speed_multiplier = 3.0
	))
	top_hbox.add_child(_create_button("⏭ Ay Sonu", func():
		GameManager.skip_to_end_of_month()
	))
	top_hbox.add_child(_create_button("💾 Kaydet", func():
		SaveManager.save_game(false)
	))
	top_hbox.add_child(_create_button("📂 Yükle", func():
		if SaveManager.load_game():
			_refresh_top_bar()
			_refresh_left_panel()
			if building_controller != null:
				selected_apartment = building_controller.selected_slot
				selected_shop = building_controller.selected_shop
			_refresh_right_panel()
	))
	
	# 2. SOL PANEL: KAT, BİLANÇO, AŞINMA/YANGIN TEDBİRLERİ VE PRESTİJ
	var left_panel := PanelContainer.new()
	left_panel.position = Vector2(10, 70)
	left_panel.size = Vector2(415, 802)
	add_child(left_panel)
	
	var left_scroll := ScrollContainer.new()
	left_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_panel.add_child(left_scroll)
	
	var left_vbox := VBoxContainer.new()
	left_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_vbox.add_theme_constant_override("separation", 6)
	left_scroll.add_child(left_vbox)
	
	left_vbox.add_child(_create_label("🏗️ 4 DAİRELİ KAT & İNŞAAT", 16, Color(0.98, 0.82, 0.25)))
	
	_btn_build_floor = _create_button("➕ Yeni Kat İnşa Et (4 Daire)", func():
		if building_controller != null and building_controller.build_new_floor():
			var top_floor_num: int = building_controller.floors.size()
			var target_y: float = BuildingController.GROUND_Y - (float(top_floor_num) * FloorController.FLOOR_HEIGHT)
			if camera_controller != null:
				camera_controller.focus_on_y(target_y)
	)
	_btn_build_floor.custom_minimum_size = Vector2(0, 40)
	left_vbox.add_child(_btn_build_floor)
	
	_floor_buttons_container = HFlowContainer.new()
	left_vbox.add_child(_floor_buttons_container)
	
	# ASANSÖR KULESİ VE KAT UZATMA
	left_vbox.add_child(HSeparator.new())
	left_vbox.add_child(_create_label("🛗 ASANSÖR VE KAT ERİŞİMİ", 15, Color(0.98, 0.82, 0.25)))
	_lbl_elevator_reach = _create_label("", 11, Color.WHITE)
	_lbl_elevator_reach.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	left_vbox.add_child(_lbl_elevator_reach)
	
	_btn_extend_elevator = _create_button("🏗️ Asansörü Uzat", func():
		var next_target: int = GameManager.elevator_max_floor + 1
		if GameManager.extend_elevator_to_floor(next_target):
			_refresh_left_panel()
			_refresh_right_panel()
	)
	_btn_extend_elevator.custom_minimum_size = Vector2(0, 38)
	left_vbox.add_child(_btn_extend_elevator)
	
	left_vbox.add_child(HSeparator.new())
	left_vbox.add_child(_create_label("📊 ZORLAYICI GELİR / GİDER BİLANÇOSU", 15, Color(0.45, 0.95, 0.62)))
	_lbl_finance_summary = _create_label("", 11, Color(0.92, 0.95, 0.92))
	_lbl_finance_summary.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	left_vbox.add_child(_lbl_finance_summary)
	
	left_vbox.add_child(HSeparator.new())
	left_vbox.add_child(_create_label("🧯 AŞINMA & YANGIN/GÜVENLİK TEDBİRLERİ", 15, Color(0.98, 0.45, 0.35)))
	left_vbox.add_child(_create_label("Önleyici tedbir almazsanız aşınma, yangın ve hırsızlık doğal olarak patlar!", 11, Color(0.85, 0.88, 0.92)))
	
	_lbl_wear_and_safety = _create_label("", 11, Color.WHITE)
	_lbl_wear_and_safety.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	left_vbox.add_child(_lbl_wear_and_safety)
	
	_btn_preventative_maintenance = _create_button("🔧 Genel Önleyici Bakım Yaptır (%d TL)" % EventManager.PREVENTATIVE_MAINTENANCE_COST, func():
		EventManager.perform_preventative_maintenance()
		_refresh_left_panel()
	)
	left_vbox.add_child(_btn_preventative_maintenance)
	
	_btn_buy_cctv = _create_button("📹 CCTV Güvenlik Kameraları Kur (12.000 TL)", func():
		EventManager.buy_cctv_network()
		if building_controller != null:
			building_controller.queue_redraw()
		_refresh_left_panel()
	)
	left_vbox.add_child(_btn_buy_cctv)
	
	_btn_buy_sprinklers = _create_button("🧯 Yangın Dedektörü & Sprinkler Kur (16.000 TL)", func():
		EventManager.buy_fire_sprinklers()
		if building_controller != null:
			building_controller.queue_redraw()
		_refresh_left_panel()
	)
	left_vbox.add_child(_btn_buy_sprinklers)
	
	_btn_toggle_insurance = _create_button("📑 Afet & Yangın Sigortası: PASİF", func():
		EventManager.toggle_disaster_insurance()
		_refresh_left_panel()
	)
	left_vbox.add_child(_btn_toggle_insurance)
	
	left_vbox.add_child(HSeparator.new())
	left_vbox.add_child(_create_label("🏆 BİNA SKORUNU ARTTIRAN PRESTİJ UNSURLARI", 15, Color(0.98, 0.82, 0.25)))
	_prestige_container = VBoxContainer.new()
	_prestige_container.add_theme_constant_override("separation", 4)
	left_vbox.add_child(_prestige_container)
	
	left_vbox.add_child(HSeparator.new())
	left_vbox.add_child(_create_label("📈 YILLIK KİRA ZAMMI & ÖDEME RİSKİ", 15, Color(0.95, 0.65, 0.35)))
	_lbl_affordability_risk = _create_label("", 11, Color.WHITE)
	_lbl_affordability_risk.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	left_vbox.add_child(_lbl_affordability_risk)
	
	_btn_rent_hike_all = _create_button("⚠️ TÜMÜNE FAHİŞ ZAM (İflas/Tahliye Riski!)", func():
		var hike: float = GameManager.get_max_annual_rent_hike_percent()
		GameManager.apply_annual_rent_hike(hike, false)
		_refresh_left_panel()
	)
	left_vbox.add_child(_btn_rent_hike_all)
	
	_btn_rent_hike_safe = _create_button("🛡️ Sadece Bütçesi Yetenlere Zam Yap", func():
		var hike: float = GameManager.get_max_annual_rent_hike_percent()
		GameManager.apply_annual_rent_hike(hike, true)
		_refresh_left_panel()
	)
	left_vbox.add_child(_btn_rent_hike_safe)
	
	left_vbox.add_child(HSeparator.new())
	left_vbox.add_child(_create_label("⚙️ HİZMET NOKTALARI (SERVICE POINTS)", 15, Color(0.98, 0.65, 0.25)))
	_lbl_service_points_status = _create_label("", 11, Color(0.88, 0.92, 0.98))
	_lbl_service_points_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	left_vbox.add_child(_lbl_service_points_status)
	
	var heat_hbox := HBoxContainer.new()
	_btn_toggle_heating = _create_button("🔥 Kazan: AÇIK", func():
		GameManager.heating_active = not GameManager.heating_active
		GameManager.recalculate_building_stars()
		GameManager.service_points_changed.emit()
	)
	_btn_upg_heating = _create_button("➕ Kapasite", func():
		GameManager.upgrade_service_point("heating")
	)
	heat_hbox.add_child(_btn_toggle_heating)
	heat_hbox.add_child(_btn_upg_heating)
	left_vbox.add_child(heat_hbox)
	
	var water_hbox := HBoxContainer.new()
	_btn_toggle_water = _create_button("💧 Hidrofor: AÇIK", func():
		GameManager.water_pump_active = not GameManager.water_pump_active
		GameManager.recalculate_building_stars()
		GameManager.service_points_changed.emit()
	)
	_btn_upg_water = _create_button("➕ Kapasite", func():
		GameManager.upgrade_service_point("water")
	)
	water_hbox.add_child(_btn_toggle_water)
	water_hbox.add_child(_btn_upg_water)
	left_vbox.add_child(water_hbox)
	
	var power_hbox := HBoxContainer.new()
	_btn_toggle_power = _create_button("⚡ Trafo: AÇIK", func():
		GameManager.power_grid_active = not GameManager.power_grid_active
		GameManager.recalculate_building_stars()
		GameManager.service_points_changed.emit()
	)
	_btn_upg_power = _create_button("➕ Kapasite", func():
		GameManager.upgrade_service_point("power")
	)
	power_hbox.add_child(_btn_toggle_power)
	power_hbox.add_child(_btn_upg_power)
	left_vbox.add_child(power_hbox)
	
	_btn_toggle_fiber = _create_button("🛜 Fiber İnternet: AÇIK", func():
		GameManager.fiber_internet_active = not GameManager.fiber_internet_active
		GameManager.recalculate_building_stars()
		GameManager.service_points_changed.emit()
	)
	left_vbox.add_child(_btn_toggle_fiber)
	
	left_vbox.add_child(HSeparator.new())
	left_vbox.add_child(_create_label("🔧 BİNA BAKIM & GÜVENLİK", 15, Color(0.45, 0.85, 0.98)))
	_lbl_infra_status = _create_label("", 11, Color.WHITE)
	_lbl_infra_status.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	left_vbox.add_child(_lbl_infra_status)
	
	_btn_repair_elevator = _create_button("🛗 Asansörü Tamir Et (%d TL)" % EventManager.ELEVATOR_REPAIR_COST, func():
		EventManager.repair_elevator()
	)
	left_vbox.add_child(_btn_repair_elevator)
	
	_btn_clean_garbage = _create_button("🧹 Apartmanı Temizlet (%d TL)" % EventManager.GARBAGE_CLEAN_COST, func():
		EventManager.clean_building_garbage()
	)
	left_vbox.add_child(_btn_clean_garbage)
	
	_btn_toggle_janitor = _create_button("👨‍🔧 Kapıcı Hizmeti: AÇIK", func():
		if building_controller != null:
			building_controller.has_janitor = not building_controller.has_janitor
			building_controller.queue_redraw()
			_refresh_left_panel()
	)
	left_vbox.add_child(_btn_toggle_janitor)
	
	_btn_upgrade_security = _create_button("🛡️ Güvenlik Sistemini Yükselt", func():
		GameManager.upgrade_security()
		if building_controller != null:
			building_controller.queue_redraw()
		_refresh_left_panel()
	)
	left_vbox.add_child(_btn_upgrade_security)
	
	# 3. SAĞ PANEL: DAİRE, KİRACI VE TAHLİYE / MÜDAHALE MENÜSÜ
	var right_panel := PanelContainer.new()
	right_panel.position = Vector2(1425, 70)
	right_panel.size = Vector2(485, 802)
	add_child(right_panel)
	
	var right_scroll := ScrollContainer.new()
	right_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	right_panel.add_child(right_scroll)
	
	var right_outer_vbox := VBoxContainer.new()
	right_outer_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_outer_vbox.add_theme_constant_override("separation", 8)
	right_scroll.add_child(right_outer_vbox)
	
	_lbl_right_title = _create_label("🏠 SEÇİLİ DAİRE YÖNETİMİ", 17, Color(0.98, 0.82, 0.25))
	right_outer_vbox.add_child(_lbl_right_title)
	
	_right_content_vbox = VBoxContainer.new()
	_right_content_vbox.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_right_content_vbox.add_theme_constant_override("separation", 6)
	right_outer_vbox.add_child(_right_content_vbox)
	
	# 4. ALT OLAY VE BİLDİRİM KAYDI (BOTTOM LOG)
	var bottom_panel := PanelContainer.new()
	bottom_panel.position = Vector2(10, 880)
	bottom_panel.size = Vector2(1900, 188)
	add_child(bottom_panel)
	
	var bottom_vbox := VBoxContainer.new()
	bottom_panel.add_child(bottom_vbox)
	bottom_vbox.add_child(_create_label("📢 APARTMAN OLAY GÜNLÜĞÜ VE BİLDİRİMLER", 13, Color(0.75, 0.85, 0.98)))
	
	_lbl_notifications = RichTextLabel.new()
	_lbl_notifications.bbcode_enabled = true
	_lbl_notifications.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_lbl_notifications.scroll_following = true
	bottom_vbox.add_child(_lbl_notifications)
	
	GameManager.push_notification(
		"Doğal Aşınma & Yangın/Güvenlik Simülasyonu Başladı!",
		"Asansör ve tesisat zamanla doğal olarak aşınır. Önleyici bakım yaptırmazsanız arızalar patlar, yangın tertibatı kurmazsanız sakar komşular yüzünden daireler kül olabilir!",
		false
	)

func _refresh_top_bar() -> void:
	if _lbl_money == null:
		return
	_lbl_money.text = "💰 %d TL" % GameManager.money
	var season_str: String = "❄️ KIŞ" if GameManager.is_winter_month() else "☀️ NORMAL"
	var day_name: String = GameManager.get_day_of_week_name()
	var weekend_tag: String = " (Hafta Sonu)" if GameManager.is_weekend() else ""
	_lbl_date.text = "📅 %s G%02d/A%02d/Y%d (%s%s) %02d:00" % [
		day_name,
		GameManager.current_day,
		GameManager.current_month,
		GameManager.current_year,
		season_str,
		weekend_tag,
		GameManager.current_hour
	]
	_lbl_stars.text = "⭐ %.1f★ | Yeni Kiralama Şansı: %%%d" % [
		GameManager.building_star_rating,
		int(GameManager.rental_demand_chance)
	]
	_lbl_reputation.text = "🛡️ İtibar: %%%d | Terk Eden: %d" % [
		int(GameManager.neighborhood_reputation),
		GameManager.recent_abandonments_count
	]

func _refresh_left_panel() -> void:
	if building_controller == null or _btn_build_floor == null:
		return
	var next_floor: int = building_controller.floors.size() + 1
	var cost: int = building_controller.get_next_floor_cost()
	_btn_build_floor.text = "➕ %d. Katı İnşa Et - 4 Daire (%d TL)" % [next_floor, cost]
	
	for ch in _floor_buttons_container.get_children():
		ch.queue_free()
	for fl in building_controller.floors:
		var f_num: int = fl.floor_number
		var fl_ref: FloorController = fl
		var title_btn: String = "1.K Dükkan" if fl.is_commercial_floor else "%d. Kat" % f_num
		var b := _create_button(title_btn, func():
			if camera_controller != null:
				var y_pos: float = BuildingController.GROUND_Y - (float(f_num) * FloorController.FLOOR_HEIGHT)
				camera_controller.focus_on_y(y_pos)
			building_controller.select_floor(fl_ref)
		)
		_floor_buttons_container.add_child(b)
	
	# Asansör Kulesi ve Kat Menzili Durumu
	var total_fl: int = building_controller.floors.size()
	var max_elev: int = GameManager.elevator_max_floor
	var uncovered: int = maxi(0, total_fl - max_elev)
	
	var elev_txt: String = "Menzil: %d. Kata Kadar Açık (Toplam: %d Kat)\n" % [max_elev, total_fl]
	if uncovered > 0:
		elev_txt += "⚠️ %d. Kat ve üzeri sakinler MERDİVEN çıkıyor!\nMemnuniyetsizlik bina skor kartından doğrudan -%.2f★ kırıyor!" % [
			max_elev + 1,
			float(uncovered) * 0.25
		]
		_lbl_elevator_reach.text = elev_txt
		_lbl_elevator_reach.add_theme_color_override("font_color", Color(1.0, 0.45, 0.45))
		
		var next_target: int = max_elev + 1
		var ext_cost: int = GameManager.get_elevator_extension_cost(next_target)
		_btn_extend_elevator.disabled = false
		_btn_extend_elevator.text = "🏗️ Asansörü %d. Kata Uzat (%d TL)" % [next_target, ext_cost]
	else:
		elev_txt += "✅ Asansör tüm katlara hizmet veriyor (Tam Konfor)"
		_lbl_elevator_reach.text = elev_txt
		_lbl_elevator_reach.add_theme_color_override("font_color", Color(0.45, 0.95, 0.55))
		_btn_extend_elevator.disabled = true
		_btn_extend_elevator.text = "✅ Asansör Tüm Katlara Açık"
	
	var fin: Dictionary = building_controller.get_monthly_financial_summary()
	var exp_detail: Dictionary = GameManager.get_monthly_service_expenses()
	_lbl_finance_summary.text = (
		"Brüt Kira+Aidat: +%d TL\n" % fin["gross_income"] +
		"Stopaj Vergisi (%%15): -%d TL\n" % fin["rent_tax"] +
		"Bina & Hizmet Giderleri: -%d TL\n" % fin["fixed_expenses"] +
		"👉 NET AYLIK AKIŞ: %d TL/Ay" % fin["net"]
	)
	_lbl_finance_summary.add_theme_color_override("font_color", Color(0.4, 0.95, 0.55) if fin["net"] >= 0 else Color(1.0, 0.4, 0.4))
	
	# Canlı Aşınma ve Güvenlik Göstergeleri
	_lbl_wear_and_safety.text = (
		"🛗 Asansör Aşınması: %%%d | 💧 Tesisat Aşınması: %%%d\n" % [int(EventManager.elevator_wear), int(EventManager.plumbing_wear)] +
		"⚡ Elektrik Aşınması: %%%d | 🔥 Kazan Aşınması: %%%d\n" % [int(EventManager.electrical_wear), int(EventManager.heating_wear)] +
		"📹 CCTV Kamera: %s | 🧯 Yangın Sprinkler: %s\n" % ["Kurulu ✅" if EventManager.has_cctv_network else "YOK ❌", "Kurulu ✅" if EventManager.has_fire_sprinklers else "YOK ❌"] +
		"📑 Afet & Yangın Sigortası: %s" % ("AKTİF (1200 TL/Ay) 🛡️" if EventManager.has_disaster_insurance else "YOK (Tüm hasar sizden!) ⚠️")
	)
	
	_btn_buy_cctv.disabled = EventManager.has_cctv_network
	_btn_buy_cctv.text = "✅ CCTV Kameralar Kurulu" if EventManager.has_cctv_network else "📹 CCTV Kamera Ağı Kur (12.000 TL)"
	
	_btn_buy_sprinklers.disabled = EventManager.has_fire_sprinklers
	_btn_buy_sprinklers.text = "✅ Yangın Sprinkleri Kurulu" if EventManager.has_fire_sprinklers else "🧯 Yangın Sprinkler Kur (16.000 TL)"
	
	_btn_toggle_insurance.text = "📑 Afet Sigortası: %s" % ("AÇIK (İptal Et)" if EventManager.has_disaster_insurance else "PASİF (Başlat)")
	
	# Prestij Unsurları
	for ch in _prestige_container.get_children():
		ch.queue_free()
	
	var prestige_catalog := [
		{"key": "rooftop_terrace", "name": "🌿 Çatı Botanik Bahçesi (+0.4★)", "cost": 28000},
		{"key": "luxury_lobby", "name": "🏛️ Lüks Mermer Lobi (+0.5★)", "cost": 35000},
		{"key": "solar_energy", "name": "☀️ Güneş Panelleri (+0.4★ / %40 Tasarruf)", "cost": 30000},
		{"key": "thermal_insulation", "name": "🏢 Dış Yalıtım & Cam Cephe (+0.5★)", "cost": 32000},
		{"key": "gym_fitness", "name": "🏋️ Spor Salonu & Kulüp (+0.5★)", "cost": 38000},
		{"key": "ev_parking", "name": "⚡ Otopark & EV Şarj (+0.4★)", "cost": 25000}
	]
	
	for item in prestige_catalog:
		var k: String = item["key"]
		var is_owned: bool = GameManager.prestige_upgrades_owned.get(k, false)
		var btn_txt: String = "✅ " + item["name"] if is_owned else "%s (%d TL)" % [item["name"], item["cost"]]
		var btn := _create_button(btn_txt, func():
			GameManager.buy_prestige_upgrade(k)
		)
		btn.disabled = is_owned
		_prestige_container.add_child(btn)
	
	# Yıllık Kira Zammı Risk Analizi
	var max_hike: float = GameManager.get_max_annual_rent_hike_percent()
	var risk: Dictionary = GameManager.analyze_rent_hike_risk(max_hike)
	var risk_color := Color(0.4, 0.95, 0.55) if risk["bankrupt"] == 0 else Color(1.0, 0.4, 0.4)
	
	var victim_str: String = ""
	if risk["bankrupt"] > 0:
		victim_str = "\nBorca Girecekler: " + ", ".join(risk["victims"].slice(0, 3))
	
	_lbl_affordability_risk.text = (
		"Maks Yasal Zam Tavanı: %%%.0f (Skor: %.1f★)\n" % [max_hike * 100.0, GameManager.building_star_rating] +
		"🟢 Rahat: %d | 🟡 Zorlanır: %d | 🔴 İflas: %d%s" % [risk["safe"], risk["stressed"], risk["bankrupt"], victim_str]
	)
	_lbl_affordability_risk.add_theme_color_override("font_color", risk_color)
	
	_btn_rent_hike_all.text = "⚠️ TÜMÜNE %%%.0f ZAM (Risk: %d İflas)" % [max_hike * 100.0, risk["bankrupt"]]
	_btn_rent_hike_safe.text = "🛡️ Yalnızca Bütçesi Yetenlere %%%.0f Zam Yap" % (max_hike * 100.0)
	
	# Hizmet Noktaları Durumu
	var occ_count: int = building_controller.get_all_occupied_slots().size()
	var gen_str: String = "Kurulu (Hazırda) ⚡" if GameManager.backup_generator_installed else "YOK (Kesinti Riski) ❌"
	_lbl_service_points_status.text = (
		"Aktif Dolu Daire: %d Daire\n" % occ_count +
		"🔥 Kazan: %d Daire (%s)\n" % [GameManager.get_service_capacity(GameManager.heating_level), "Yeterli ✅" if GameManager.is_heating_sufficient() else "YETERSİZ ⚠️"] +
		"💧 Hidrofor: %d Daire (%s)\n" % [GameManager.get_service_capacity(GameManager.water_pump_level), "Yeterli ✅" if GameManager.is_water_pump_sufficient() else "YETERSİZ ⚠️"] +
		"🚽 Pis Su Gideri: %d Daire (%s)\n" % [GameManager.get_service_capacity(GameManager.sewage_pipe_level), "Sorunsuz ✅" if GameManager.is_sewage_sufficient() else "TIKANMA RİSKİ ⚠️"] +
		"⚡ Trafo: %d Daire (%s)\n" % [GameManager.get_service_capacity(GameManager.power_grid_level), "Yeterli ✅" if GameManager.is_power_grid_sufficient() else "YETERSİZ ⚠️"] +
		"🔌 Jeneratör: %s | 🛜 Fiber: %s" % [gen_str, "Açık ✅" if GameManager.fiber_internet_active else "Kapalı ❌"]
	)
	
	_btn_toggle_heating.text = "🔥 Kazan: %s" % ("AÇIK" if GameManager.heating_active else "KAPALI")
	_btn_upg_heating.text = "➕ Sv.%d (%d TL)" % [GameManager.heating_level + 1, GameManager.heating_level * 16000]
	
	_btn_toggle_water.text = "💧 Hidrofor: %s" % ("AÇIK" if GameManager.water_pump_active else "KAPALI")
	_btn_upg_water.text = "➕ Sv.%d (%d TL)" % [GameManager.water_pump_level + 1, GameManager.water_pump_level * 14000]
	
	_btn_toggle_power.text = "⚡ Trafo: %s" % ("AÇIK" if GameManager.power_grid_active else "KAPALI")
	_btn_upg_power.text = "➕ Sv.%d (%d TL)" % [GameManager.power_grid_level + 1, GameManager.power_grid_level * 15000]
	
	_btn_toggle_fiber.text = "🛜 Fiber İnternet: %s" % ("AÇIK" if GameManager.fiber_internet_active else "KAPALI")
	
	var elev_text: String = "ARIZALI ⚠️" if building_controller.is_elevator_broken else "Çalışıyor ✅"
	_lbl_infra_status.text = "Asansör: %s | Çöp: %%%d | Kapıcı: %s" % [
		elev_text,
		int(building_controller.garbage_level),
		"Aktif" if building_controller.has_janitor else "Pasif"
	]
	
	_btn_repair_elevator.disabled = not building_controller.is_elevator_broken
	_btn_toggle_janitor.text = "👨‍🔧 Kapıcı: %s" % ("AÇIK (Kapat)" if building_controller.has_janitor else "KAPALI (Aç)")
	
	if GameManager.security_level < 3:
		_btn_upgrade_security.disabled = false
		_btn_upgrade_security.text = "🛡️ Güvenliği Sv.%d Yap (%d TL)" % [GameManager.security_level + 1, GameManager.security_level * 18000]
	else:
		_btn_upgrade_security.disabled = true
		_btn_upgrade_security.text = "🛡️ Güvenlik Maksimum (Sv.3)"

func _refresh_right_panel(target: Variant = null) -> void:
	if target is ApartmentSlot:
		selected_apartment = target
		selected_shop = null
		selected_floor = null
	elif target is ShopSlot:
		selected_shop = target
		selected_apartment = null
		selected_floor = null
	elif target is FloorController:
		selected_floor = target
		selected_apartment = null
		selected_shop = null
	
	if _right_content_vbox == null:
		return
	for ch in _right_content_vbox.get_children():
		ch.queue_free()
	
	if selected_floor != null:
		_render_floor_summary_panel(selected_floor)
	elif selected_apartment != null:
		_render_apartment_panel(selected_apartment)
	elif selected_shop != null:
		_render_shop_panel(selected_shop)
	else:
		_lbl_right_title.text = "🏢 BİR ALAN VEYA KAT SEÇİN"
		_right_content_vbox.add_child(_create_label("Lütfen binadaki bir kata (asansör şaftına), konut dairesine veya dükkana dokunun.", 14, Color(0.8, 0.8, 0.8)))

func _render_floor_summary_panel(floor_node: FloorController) -> void:
	if floor_node == null:
		return
	var f_data: Dictionary = floor_node.get_floor_summary_data()
	var f_num: int = f_data["floor_number"]
	var is_comm: bool = f_data["is_commercial_floor"]
	
	_lbl_right_title.text = ("🏬 1. KAT: TİCARİ DÜKKANLAR" if is_comm else "🏢 %d. KAT GENEL DURUM RAPORU" % f_num)
	
	# Kat Tipi ve Asansör Bilgisi
	var elev_status: String = "✅ Asansör Hizmeti Var (Sorunsuz)" if f_data["has_elevator"] else "⚠️ ASANSÖR YOK (Merdiven Zorunlu!)"
	var elev_col: Color = Color(0.45, 0.95, 0.55) if f_data["has_elevator"] else Color(1.0, 0.42, 0.42)
	_right_content_vbox.add_child(_create_label("🛗 Asansör Erişimi: %s" % elev_status, 13, elev_col))
	
	if not f_data["has_elevator"]:
		var pen_fl: int = f_data["elevator_penalty_flights"]
		_right_content_vbox.add_child(_create_label("Sakinler her gün %d kat merdiven tırmanıyor. Yorgunluk ve şikayetler apartman skorunu düşürüyor!" % pen_fl, 11, Color(1.0, 0.65, 0.65)))
	
	# Mali Durum
	var total_inc: int = f_data["total_income"]
	var occ_cnt: int = f_data["occupied_slots"]
	_right_content_vbox.add_child(_create_label("💰 Kattan Aylık Gelir: %d TL (%d/4 Dolu)" % [total_inc, occ_cnt], 14, Color(0.98, 0.85, 0.35)))
	
	_right_content_vbox.add_child(HSeparator.new())
	
	if is_comm:
		# Ticari Kat İstatistikleri
		_right_content_vbox.add_child(_create_label("🏪 DÜKKAN MEMNUNİYETİ VE CİRO DURUMU", 14, Color(0.45, 0.88, 0.98)))
		var avg_sat: float = f_data["avg_happiness"]
		_right_content_vbox.add_child(_create_label("⭐ Ortalama Esnaf Memnuniyeti: %%%d" % int(avg_sat), 13, Color(0.35, 0.95, 0.45) if avg_sat >= 60.0 else Color(1.0, 0.45, 0.45)))
		
		# Dükkan Listesi
		for sh_info in f_data["shops"]:
			var card := PanelContainer.new()
			var c_vbox := VBoxContainer.new()
			card.add_child(c_vbox)
			c_vbox.add_child(_create_label("🏬 #%d %s (%s)" % [sh_info["slot_index"] + 1, sh_info["name"], sh_info["category"]], 13, Color(0.45, 0.95, 0.85)))
			c_vbox.add_child(_create_label("Kira: %d TL | Memnuniyet: %%%d" % [sh_info["rent"], int(sh_info["satisfaction"])], 11, Color.WHITE))
			
			var ref_sh: ShopSlot = sh_info["slot_ref"]
			c_vbox.add_child(_create_button("🔍 Dükkanı Yönet & İncele", func():
				_refresh_right_panel(ref_sh)
			))
			_right_content_vbox.add_child(card)
	else:
		# Konut Katı İstatistikleri ve 4 Temel Yaşam Barı
		_right_content_vbox.add_child(_create_label("📊 KATTAKİ SAKİNLERİN ORTALAMA DURUMU", 14, Color(0.98, 0.82, 0.25)))
		
		var avg_h: float = f_data["avg_happiness"]
		var avg_health: float = f_data["avg_health"]
		var avg_energy: float = f_data["avg_energy"]
		var avg_comfort: float = f_data["avg_comfort"]
		var avg_social: float = f_data["avg_social_morale"]
		
		_right_content_vbox.add_child(_create_vital_bar_label("😊 Genel Mutluluk", avg_h, Color(0.35, 0.95, 0.45)))
		_right_content_vbox.add_child(_create_vital_bar_label("❤️ Fiziksel Sağlık", avg_health, Color(0.95, 0.35, 0.45)))
		_right_content_vbox.add_child(_create_vital_bar_label("⚡ Dinlenme & Enerji", avg_energy, Color(0.95, 0.85, 0.25)))
		_right_content_vbox.add_child(_create_vital_bar_label("🏠 Ev Konforu / Hijyen", avg_comfort, Color(0.45, 0.85, 0.95)))
		_right_content_vbox.add_child(_create_vital_bar_label("☕ Sosyal Moral", avg_social, Color(0.85, 0.45, 0.95)))
		
		_right_content_vbox.add_child(HSeparator.new())
		_right_content_vbox.add_child(_create_label("👥 BU KATTAKİ DAİRELER (4 SLOT):", 14, Color(0.98, 0.82, 0.25)))
		
		for idx in range(FloorController.APARTMENTS_PER_FLOOR):
			var slot: ApartmentSlot = floor_node.apartment_slots[idx] if idx < floor_node.apartment_slots.size() else null
			if slot == null:
				continue
			
			var card := PanelContainer.new()
			var c_vbox := VBoxContainer.new()
			card.add_child(c_vbox)
			
			if slot.state == ApartmentSlot.SlotState.EMPTY_UNBUILT:
				c_vbox.add_child(_create_label("🏠 Daire #%d: [İnşa Edilmemiş Slot]" % [idx + 1], 12, Color(0.65, 0.65, 0.65)))
				var s_ref: ApartmentSlot = slot
				c_vbox.add_child(_create_button("🧱 Daireyi İnşa Et (%d TL)" % slot.build_cost, func():
					_refresh_right_panel(s_ref)
				))
			elif slot.state == ApartmentSlot.SlotState.VACANT_READY:
				c_vbox.add_child(_create_label("🏠 Daire #%d: [Boş & Kiraya Hazır]" % [idx + 1], 12, Color(0.45, 0.95, 0.55)))
				var s_ref: ApartmentSlot = slot
				c_vbox.add_child(_create_button("📝 İlan Ver & Kiracı Seç", func():
					_refresh_right_panel(s_ref)
				))
			elif slot.tenant_profile != null:
				var tp: TenantProfile = slot.tenant_profile
				var arch_title: String = _get_archetype_badge(tp.archetype)
				c_vbox.add_child(_create_label("🏠 Daire #%d: %s (%s)" % [idx + 1, tp.full_name, arch_title], 13, Color(0.45, 0.88, 0.98)))
				c_vbox.add_child(_create_label("🏃 Anlık Durum: %s" % tp.current_activity_title, 11, Color(0.98, 0.85, 0.35)))
				c_vbox.add_child(_create_label("❤️ Sağlık: %%%d | ⚡ Enerji: %%%d | 😊 Mutluluk: %%%d" % [int(tp.health), int(tp.energy), int(tp.happiness)], 11, Color(0.85, 0.92, 0.85)))
				c_vbox.add_child(_create_label("💰 Maaş: %d TL | Birikim: %d TL" % [tp.monthly_salary, tp.savings], 11, Color.WHITE))
				var s_ref: ApartmentSlot = slot
				c_vbox.add_child(_create_button("🔍 Daire ve Kiracı Detayı", func():
					_refresh_right_panel(s_ref)
				))
			
			_right_content_vbox.add_child(card)

func _render_apartment_panel(slot: ApartmentSlot) -> void:
	if slot == null:
		return
	_lbl_right_title.text = "🏠 %d. KAT - DAİRE #%d (Kalite: Sv.%d)" % [slot.floor_number, slot.slot_index + 1, slot.interior_level]
	
	var btn_back_fl := _create_button("🏢 %d. Kat Genel Durum Raporuna Bak" % slot.floor_number, func():
		if GameManager.building_controller != null and slot.floor_number <= GameManager.building_controller.floors.size():
			_refresh_right_panel(GameManager.building_controller.floors[slot.floor_number - 1])
	)
	_right_content_vbox.add_child(btn_back_fl)
	
	# YANGINDA KÜL OLMUŞ DAİRE DURUMU
	if slot.is_charred_burnt:
		_right_content_vbox.add_child(_create_label("🔥 BU DAİRE YANGIN SONRASI KÜL OLMUŞTUR!", 15, Color(1, 0.35, 0.35)))
		_right_content_vbox.add_child(_create_label("Duvarlar isle kaplı ve zemin yanık. Tekrar kiraya verebilmek için tadilat ve boya yaptırmalısınız.", 12, Color(0.9, 0.85, 0.85)))
		var btn_restore := _create_button("🛠️ Daireyi Onar ve Boya (12.000 TL)", func():
			if slot.restore_burnt_apartment():
				_refresh_right_panel(slot)
				_refresh_left_panel()
		)
		btn_restore.custom_minimum_size = Vector2(0, 44)
		_right_content_vbox.add_child(btn_restore)
		return
	
	if slot.state == ApartmentSlot.SlotState.EMPTY_UNBUILT:
		_right_content_vbox.add_child(_create_label("Bu katta henüz tamamlanmamış boş bir daire slotu bulunuyor.", 14, Color(0.85, 0.88, 0.92)))
		var btn_build := _create_button("🧱 Daireyi İnşa Et (%d TL)" % slot.build_cost, func():
			if slot.build_apartment():
				_refresh_right_panel(slot)
				_refresh_left_panel()
		)
		btn_build.custom_minimum_size = Vector2(0, 48)
		_right_content_vbox.add_child(btn_build)
		return
	
	if slot.interior_level < 3:
		var upg_cost: int = slot.get_upgrade_interior_cost()
		_right_content_vbox.add_child(_create_button("✨ Lüks Tadilat Yap -> Sv.%d (%d TL)" % [slot.interior_level + 1, upg_cost], func():
			if slot.upgrade_interior():
				_refresh_right_panel(slot)
				_refresh_left_panel()
		))
	
	var fair_max: int = slot.get_fair_market_rent()
	var current_total: int = slot.monthly_rent + slot.monthly_dues
	var fair_col := Color(0.45, 0.95, 0.55) if current_total <= fair_max else Color(1.0, 0.42, 0.42)
	_right_content_vbox.add_child(_create_label("⚖️ Piyasa Adil Kira+Aidat Tavanı: %d TL (Mevcut: %d TL)" % [fair_max, current_total], 12, fair_col))
	
	var rent_hbox := HBoxContainer.new()
	rent_hbox.add_child(_create_label("Kira: %d TL" % slot.monthly_rent, 14, Color(0.98, 0.85, 0.35)))
	rent_hbox.add_child(_create_button("-1000", func():
		slot.monthly_rent = maxi(3000, slot.monthly_rent - 1000)
		slot.queue_redraw()
		_refresh_right_panel(slot)
		_refresh_left_panel()
	))
	rent_hbox.add_child(_create_button("+1000", func():
		slot.monthly_rent += 1000
		if slot.tenant_profile != null:
			slot.tenant_profile.happiness = maxf(0.0, slot.tenant_profile.happiness - 4.0)
		slot.queue_redraw()
		_refresh_right_panel(slot)
		_refresh_left_panel()
	))
	_right_content_vbox.add_child(rent_hbox)
	
	var dues_hbox := HBoxContainer.new()
	dues_hbox.add_child(_create_label("Aidat: %d TL" % slot.monthly_dues, 14, Color(0.75, 0.92, 0.98)))
	dues_hbox.add_child(_create_button("-250", func():
		slot.monthly_dues = maxi(250, slot.monthly_dues - 250)
		slot.queue_redraw()
		_refresh_right_panel(slot)
		_refresh_left_panel()
	))
	dues_hbox.add_child(_create_button("+250", func():
		slot.monthly_dues += 250
		slot.queue_redraw()
		_refresh_right_panel(slot)
		_refresh_left_panel()
	))
	_right_content_vbox.add_child(dues_hbox)
	
	# DURUM 2: BOŞ VE KİRAYA VERİLMEYE HAZIR DAİRE
	if slot.state == ApartmentSlot.SlotState.VACANT_READY:
		_right_content_vbox.add_child(HSeparator.new())
		var demand_pct: int = int(GameManager.rental_demand_chance)
		var demand_lbl := _create_label("📉 Yeni Kiralama Şansı: %%%d (Terk Etme Cezası: %d)" % [demand_pct, GameManager.recent_abandonments_count], 13, Color(0.98, 0.82, 0.25) if demand_pct >= 45 else Color(1.0, 0.4, 0.4))
		_right_content_vbox.add_child(demand_lbl)
		
		var header_hbox := HBoxContainer.new()
		header_hbox.add_child(_create_label("👥 BAŞVURAN ADAYLAR:", 14, Color(0.98, 0.82, 0.25)))
		header_hbox.add_child(_create_button("🔄 Yeni İlan Ver (1000 TL)", func():
			if GameManager.spend_money(1000, "Yeni Kiracı İlanı"):
				_candidate_pool = TenantDatabase.create_candidate_pool()
				_candidate_pool.shuffle()
				_refresh_right_panel(slot)
		))
		_right_content_vbox.add_child(header_hbox)
		
		while _candidate_pool.size() < 4:
			_candidate_pool.append(TenantDatabase.generate_random_candidate())
		
		var total_due: int = slot.monthly_rent + slot.monthly_dues
		for candidate in _candidate_pool:
			var card := PanelContainer.new()
			var c_vbox := VBoxContainer.new()
			card.add_child(c_vbox)
			
			var p_power: int = int(candidate.get_payment_power(total_due))
			var tier: int = candidate.get_affordability_tier(total_due)
			var tier_badge: String = "🟢 Geliri Rahat" if tier == 0 else ("🟡 Bütçesi Sınırda" if tier == 1 else "🔴 GELİRİ YETMEZ!")
			
			c_vbox.add_child(_create_label("👤 %s (%s) — %s" % [candidate.full_name, candidate.profession, tier_badge], 13, Color(0.45, 0.88, 0.98)))
			c_vbox.add_child(_create_label("Maaş: %d TL | Birikim: %d TL | Ödeme Gücü: %%%d" % [
				candidate.monthly_salary,
				candidate.savings,
				p_power
			], 12, Color(0.85, 0.95, 0.80)))
			
			if candidate.is_clumsy:
				c_vbox.add_child(_create_label("⚠️ DİKKAT: Sakar/Dalgın Komşu! (%s)" % candidate.clumsy_trait_desc, 11, Color(1, 0.55, 0.35)))
			
			var bio_lbl := _create_label("📖 \"%s\"" % candidate.story_bio, 11, Color(0.82, 0.84, 0.88))
			bio_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			c_vbox.add_child(bio_lbl)
			
			var refuses_contract: bool = false
			var refuse_reason: String = ""
			if candidate.monthly_salary >= 45000 and demand_pct < 50:
				refuses_contract = true
				refuse_reason = "❌ Kiralama şansı düşük & kötü yorumlar yüzünden reddetti!"
			elif not GameManager.is_heating_sufficient() or not GameManager.is_water_pump_sufficient() or not GameManager.is_power_grid_sufficient():
				if candidate.monthly_salary >= 30000:
					refuses_contract = true
					refuse_reason = "❌ Hizmet noktaları (Kazan/Su/Trafo) yetersiz olduğu için reddetti!"
			elif total_due > int(float(fair_max) * 1.35):
				refuses_contract = true
				refuse_reason = "❌ İstenen kira bina kalitesine göre çok fahiş!"
			
			var chosen_candidate: TenantProfile = candidate
			var btn_assign := _create_button(
				refuse_reason if refuses_contract else ("✅ %s'e Kiraya Ver" % candidate.full_name),
				func():
					var copy_profile: TenantProfile = chosen_candidate.duplicate()
					if slot.assign_tenant(copy_profile):
						_candidate_pool.erase(chosen_candidate)
						_candidate_pool.append(TenantDatabase.generate_random_candidate())
						_refresh_right_panel(slot)
						_refresh_left_panel()
			)
			btn_assign.disabled = refuses_contract
			c_vbox.add_child(btn_assign)
			_right_content_vbox.add_child(card)
		return
	
	# DURUM 3: KİRACILI (DOLU) DAİRE
	var tp: TenantProfile = slot.tenant_profile
	var total_obligation: int = slot.monthly_rent + slot.monthly_dues
	var pay_power: int = int(tp.get_payment_power(total_obligation))
	var tier: int = tp.get_affordability_tier(total_obligation)
	var tier_badge: String = "🟢 Rahat Ödüyor" if tier == 0 else ("🟡 Bütçesi Sıkışık" if tier == 1 else "🔴 GELİRİ YETMİYOR (İFLAS RİSKİ!)")
	var arch_badge: String = _get_archetype_badge(tp.archetype)
	
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("👤 %s (%s)" % [tp.full_name, tp.profession], 16, Color(0.45, 0.88, 0.98)))
	_right_content_vbox.add_child(_create_label("Tipoloji: %s" % arch_badge, 12, Color(0.95, 0.78, 0.35)))
	_right_content_vbox.add_child(_create_label("Mevcut Ödeme Durumu: %s" % tier_badge, 12, Color(0.98, 0.85, 0.35)))
	
	# CANLI ANLIK AKTİVİTE & GÜN DÖNGÜSÜ KARTI
	var act_card := PanelContainer.new()
	var a_vbox := VBoxContainer.new()
	act_card.add_child(a_vbox)
	a_vbox.add_child(_create_label("🏃 CANLI ANLIK AKTİVİTE", 12, Color(0.98, 0.85, 0.35)))
	a_vbox.add_child(_create_label(tp.current_activity_title, 13, Color(0.45, 0.95, 0.85)))
	var act_det_lbl := _create_label(tp.current_activity_detail, 11, Color(0.85, 0.88, 0.92))
	act_det_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	a_vbox.add_child(act_det_lbl)
	_right_content_vbox.add_child(act_card)
	
	# HAYATİ İHTİYAÇLAR & YAŞAM BARLARI
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("📊 HAYATİ İHTİYAÇLAR & YAŞAM BARLARI", 14, Color(0.98, 0.82, 0.25)))
	_right_content_vbox.add_child(_create_vital_bar_label("❤️ Fiziksel Sağlık", tp.health, Color(0.95, 0.35, 0.45)))
	_right_content_vbox.add_child(_create_vital_bar_label("⚡ Enerji / Dinlenme", tp.energy, Color(0.95, 0.85, 0.25)))
	_right_content_vbox.add_child(_create_vital_bar_label("🏠 Ev Konforu / Hijyen", tp.comfort, Color(0.45, 0.85, 0.95)))
	_right_content_vbox.add_child(_create_vital_bar_label("☕ Sosyal Moral", tp.social_morale, Color(0.85, 0.45, 0.95)))
	_right_content_vbox.add_child(_create_vital_bar_label("😊 Genel Mutluluk", tp.happiness, Color(0.35, 0.95, 0.45)))
	
	if tp.is_clumsy:
		_right_content_vbox.add_child(_create_label("⚠️ SAKAR KİRACI: %s (Kaza ve yangın riski taşır!)" % tp.clumsy_trait_desc, 11, Color(1, 0.55, 0.35)))
	
	var story_lbl := _create_label("📖 Hikaye: %s" % tp.story_bio, 12, Color(0.85, 0.88, 0.92))
	story_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_right_content_vbox.add_child(story_lbl)
	
	var rent_burden_pct: int = int(float(total_obligation) / float(tp.monthly_salary) * 100.0) if tp.monthly_salary > 0 else 100
	var stats_text: String = (
		"👨‍👩‍👧 Aile: %s | Evcil Hayvan: %s\n" % [tp.get_family_status_text(), "Var 🐾" if tp.has_pet else "Yok"] +
		"💼 İş: %s\n" % tp.get_employment_status_text() +
		"🏦 Birikim: %d TL | Oturma Süresi: %d Ay\n" % [tp.savings, tp.months_resided] +
		"💵 Kira+Aidat: %d TL/Ay (Gelirin %%%d'i)\n" % [total_obligation, rent_burden_pct] +
		"💪 Ödeme Gücü: %%%d | ⚠️ Gecikme: %d Ay (Borç: %d TL)" % [pay_power, tp.unpaid_months_streak, tp.total_debt]
	)
	_right_content_vbox.add_child(_create_label(stats_text, 12, Color(0.95, 0.95, 0.85)))
	
	# MEMNUNİYET VE ASANSÖR ERİŞİMİ DETAYLI ANALİZİ
	var has_elev: bool = (slot.floor_number <= GameManager.elevator_max_floor)
	var mood_str: String = tp.get_satisfaction_mood()
	var mood_col: Color = Color(0.35, 0.95, 0.45) if tp.happiness >= 65.0 else (Color(0.98, 0.80, 0.25) if tp.happiness >= 40.0 else Color(1.0, 0.35, 0.35))
	
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("📊 CANLI MEMNUNİYET & ŞİKAYET ANALİZİ", 14, Color(0.98, 0.82, 0.25)))
	_right_content_vbox.add_child(_create_label("Ruh Hali: %s (Mutluluk: %%%d)" % [mood_str, int(tp.happiness)], 12, mood_col))
	
	if has_elev:
		_right_content_vbox.add_child(_create_label("🛗 Asansör Erişimi: Var ✅ (Dairesine asansörle rahat çıkıyor)", 11, Color(0.45, 0.95, 0.55)))
	else:
		var flights: int = slot.floor_number - GameManager.elevator_max_floor
		_right_content_vbox.add_child(_create_label("🪜 Asansör Yok ❌ (Her gün %d kat merdiven tırmanıyor!)" % flights, 11, Color(1.0, 0.45, 0.45)))
	
	# Artı ve Eksi Etkenler
	if not tp.recent_positives.is_empty():
		var pos_card := PanelContainer.new()
		var p_vbox := VBoxContainer.new()
		pos_card.add_child(p_vbox)
		p_vbox.add_child(_create_label("➕ Mutluluk Veren Faktörler:", 11, Color(0.45, 0.95, 0.55)))
		for pos in tp.recent_positives:
			p_vbox.add_child(_create_label("  • " + pos, 10, Color(0.85, 0.95, 0.85)))
		_right_content_vbox.add_child(pos_card)
	
	if not tp.recent_complaints.is_empty():
		var neg_card := PanelContainer.new()
		var n_vbox := VBoxContainer.new()
		neg_card.add_child(n_vbox)
		n_vbox.add_child(_create_label("➖ Memnuniyetsizlik & Şikayetler (Skor Düşürür!):", 11, Color(1.0, 0.45, 0.45)))
		for neg in tp.recent_complaints:
			n_vbox.add_child(_create_label("  • " + neg, 10, Color(1.0, 0.80, 0.80)))
		_right_content_vbox.add_child(neg_card)
	
	# Kiracının Apartman Değerlendirme Yorumu & Yıldızı
	var rev: Dictionary = tp.get_public_building_review(slot.floor_number)
	var rev_card := PanelContainer.new()
	var r_vbox := VBoxContainer.new()
	rev_card.add_child(r_vbox)
	
	var star_str: String = "★".repeat(rev["stars"]) + "☆".repeat(5 - rev["stars"])
	r_vbox.add_child(_create_label("⭐ Kiracının Puanı: %s (%d/5★)" % [star_str, rev["stars"]], 12, Color(0.98, 0.85, 0.25)))
	var quote_lbl := _create_label(rev["quote"], 11, Color(0.92, 0.92, 0.96))
	quote_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	r_vbox.add_child(quote_lbl)
	_right_content_vbox.add_child(rev_card)
	
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("🛠️ DAİRE MÜDAHALE & ONARIM", 14, Color(0.45, 0.92, 0.65)))
	
	if slot.has_plumbing_leak or slot.has_ceiling_leak:
		var leak_txt: String = "💧 Tesisat & Tavan Su Sızıntısını Onar (%d TL)" % EventManager.PLUMBING_REPAIR_COST
		_right_content_vbox.add_child(_create_button(leak_txt, func():
			EventManager.repair_plumbing(slot)
			_refresh_right_panel(slot)
		))
	if slot.has_power_outage:
		_right_content_vbox.add_child(_create_button("⚡ Elektrik Kesintisini Onar (%d TL)" % EventManager.POWER_REPAIR_COST, func():
			EventManager.repair_power(slot)
			_refresh_right_panel(slot)
		))
	if slot.has_noisy_party:
		_right_content_vbox.add_child(_create_button("🎵 Gürültülü Partiyi Uyar ve Bitir", func():
			EventManager.warn_noisy_party(slot)
			_refresh_right_panel(slot)
		))
	
	_right_content_vbox.add_child(_create_button("📉 Test: Kiracıyı İşsiz Bırak & Birikimini Sıfırla", func():
		tp.is_employed = false
		tp.savings = 0
		GameManager.push_notification("Test Uygulandı", "%s işsiz kaldı ve birikimi tükendi. Ay sonunda kirasını ödeyemeyecek!" % tp.full_name, true)
		_refresh_right_panel(slot)
	))
	
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("⚖️ YASAL TAHLİYE YOLLARI", 14, Color(0.98, 0.82, 0.25)))
	
	var btn_notary := _create_button("📄 Noter İhtarnamesi Çek (%d TL)" % EvictionManager.NOTARY_WARNING_COST, func():
		EvictionManager.send_notary_warning(slot)
		_refresh_right_panel(slot)
	)
	btn_notary.disabled = tp.received_notary_warning
	_right_content_vbox.add_child(btn_notary)
	
	var lawsuit_label: String = "⚖️ Tahliye Davası Aç (%d TL - 3 Ay)" % EvictionManager.EVICTION_LAWSUIT_COST
	if tp.active_eviction_lawsuit:
		lawsuit_label = "⚖️ Dava Sürüyor (%d Ay Kaldı)" % tp.lawsuit_months_remaining
	var btn_lawsuit := _create_button(lawsuit_label, func():
		EvictionManager.file_eviction_lawsuit(slot)
		_refresh_right_panel(slot)
	)
	btn_lawsuit.disabled = tp.active_eviction_lawsuit
	_right_content_vbox.add_child(btn_lawsuit)
	
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("🕶️ KARANLIK YOLLAR (Yasa Dışı & Polis Riskli)", 14, Color(0.98, 0.38, 0.38)))
	
	var janitor_btn_txt: String = "🧹 Kapıcıyı Yollama: %s" % ("AKTİF (İptal Et)" if tp.janitor_withheld else "PASİF (Uygula)")
	_right_content_vbox.add_child(_create_button(janitor_btn_txt, func():
		EvictionManager.toggle_withhold_janitor(slot)
		_refresh_right_panel(slot)
	))
	
	_right_content_vbox.add_child(_create_button("🔧 Kasıtlı Tesisat/Elektrik Sabotajı (%18 Polis Riski)", func():
		EvictionManager.sabotage_utilities(slot)
		_refresh_right_panel(slot)
	))
	
	_right_content_vbox.add_child(_create_button("🔊 Gece Gürültü Yaparak Bezdir (%15 Polis Riski)", func():
		EvictionManager.noise_harassment(slot)
		_refresh_right_panel(slot)
	))
	
	_right_content_vbox.add_child(_create_button("🕶️ Şüpheli Tiplerle Baskı Kur (%d TL | %%38 Polis Riski)" % EvictionManager.THUG_PRESSURE_COST, func():
		EvictionManager.hire_suspicious_thugs(slot)
		_refresh_right_panel(slot)
		_refresh_left_panel()
	))

func _render_shop_panel(shop: ShopSlot) -> void:
	if shop == null:
		return
	
	_lbl_right_title.text = "🏪 1. KAT - DÜKKAN #%d (%s)" % [
		shop.slot_index + 1,
		(shop.shop_profile.category_title if shop.is_occupied and shop.shop_profile != null else "KİRALIK ALAN")
	]
	
	if not shop.is_occupied or shop.shop_profile == null:
		# DURUM 1: KİRALIK TİCARİ DÜKKAN
		_right_content_vbox.add_child(_create_label("🏪 1. Kat Kiralık Ticari Dükkan (#%d)" % (shop.slot_index + 1), 16, Color(0.98, 0.82, 0.25)))
		_right_content_vbox.add_child(_create_label("Mevcut Bina Skoru: %.1f★ | Kiralama Talebi: %%%d" % [GameManager.building_star_rating, int(GameManager.rental_demand_chance)], 13, Color(0.45, 0.88, 0.98)))
		_right_content_vbox.add_child(_create_label("Apartmanın prestij skoru yükseldikçe daha elit markalar ve yüksek kira teklifleri buraya başvurur.", 11, Color(0.85, 0.88, 0.92)))
		
		_right_content_vbox.add_child(HSeparator.new())
		_right_content_vbox.add_child(_create_label("📋 GELEN KİRALAMA TEKLİFLERİ:", 14, Color(0.98, 0.85, 0.35)))
		
		var eligible_shops: Array[ShopProfile] = ShopDatabase.get_shops_for_score(GameManager.building_star_rating)
		for cand in eligible_shops:
			var card := PanelContainer.new()
			var c_vbox := VBoxContainer.new()
			card.add_child(c_vbox)
			
			c_vbox.add_child(_create_label("%s %s (%s)" % [cand.icon_symbol, cand.shop_name, cand.category_title], 14, cand.theme_color))
			c_vbox.add_child(_create_label("Kira Teklifi: %d TL/Ay | Aidat: %d TL/Ay | Sakin Mutluluğu: +%.1f 😊" % [cand.base_monthly_rent, shop.monthly_dues, cand.resident_happiness_bonus], 12, Color(0.85, 0.95, 0.85)))
			
			var desc_lbl := _create_label("📖 \"%s\"" % cand.description, 11, Color(0.82, 0.84, 0.88))
			desc_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			c_vbox.add_child(desc_lbl)
			
			var btn_rent := _create_button("✅ %s ile 1 Yıllık Sözleşme İmzala (%d TL/Ay)" % [cand.category_title, cand.base_monthly_rent], func():
				shop.rent_to_shop(cand.duplicate())
				_refresh_right_panel(shop)
				_refresh_left_panel()
			)
			c_vbox.add_child(btn_rent)
			_right_content_vbox.add_child(card)
		
		# Kilitli Lüks Markalar (Skor yetersizliği nedeniyle henüz teklif veremeyenler)
		var all_templates := ShopDatabase.create_all_shop_templates()
		var locked_shops: Array[ShopProfile] = []
		for tmpl in all_templates:
			if GameManager.building_star_rating < tmpl.min_stars_required:
				locked_shops.append(tmpl)
		
		if not locked_shops.is_empty():
			_right_content_vbox.add_child(HSeparator.new())
			_right_content_vbox.add_child(_create_label("🔒 KİLİTLİ LÜKS MARKALAR (Yüksek Bina Skoru Gerektirir):", 13, Color(0.75, 0.75, 0.80)))
			for locked in locked_shops:
				var l_card := PanelContainer.new()
				var l_vbox := VBoxContainer.new()
				l_card.add_child(l_vbox)
				
				l_vbox.add_child(_create_label("🔒 %s %s (Gereken Skor: %.1f★ — Şu An: %.1f★)" % [locked.icon_symbol, locked.shop_name, locked.min_stars_required, GameManager.building_star_rating], 12, Color(0.65, 0.68, 0.75)))
				l_vbox.add_child(_create_label("Potansiyel Kira: %d TL/Ay | %s" % [locked.base_monthly_rent, locked.category_title], 11, Color(0.55, 0.60, 0.68)))
				_right_content_vbox.add_child(l_card)
		return
	
	# DURUM 2: AKTİF KİRACILI TİCARİ DÜKKAN
	var profile: ShopProfile = shop.shop_profile
	_right_content_vbox.add_child(_create_label("%s %s" % [profile.icon_symbol, profile.shop_name], 16, profile.theme_color))
	_right_content_vbox.add_child(_create_label("Kategori: %s | Skor Seviyesi: %s" % [
		profile.category_title,
		("Geleneksel Esnaf (Düşük Skor)" if profile.tier == ShopProfile.ShopTier.TRADITIONAL_LOW else ("Popüler İşletme (Orta Skor)" if profile.tier == ShopProfile.ShopTier.MEDIUM_POPULAR else "Lüks Prestij Markası (Yüksek Skor)"))
	], 12, Color(0.85, 0.88, 0.92)))
	
	var desc_label := _create_label("📖 \"%s\"" % profile.description, 11, Color(0.80, 0.82, 0.86))
	desc_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_right_content_vbox.add_child(desc_label)
	
	var stats_str: String = (
		"💵 Aylık Kira: %d TL/Ay | 🏷️ Aidat: %d TL/Ay\n" % [shop.current_monthly_rent, shop.monthly_dues] +
		"😊 Sakinlere Prestij & Mutluluk Bonusu: +%.1f\n" % profile.resident_happiness_bonus +
		"📅 Sözleşme Durumu: %d Ay Kaldı / 12 Ay (%s)" % [
			shop.lease_months_remaining,
			"Aktif Yasal Dönem 🟢" if shop.lease_months_remaining > 0 else "Sözleşme Bitti 🟡"
		]
	)
	_right_content_vbox.add_child(_create_label(stats_str, 12, Color(0.95, 0.95, 0.88)))
	
	# Kira Ayarlama Butonları
	var rent_box := HBoxContainer.new()
	rent_box.add_child(_create_label("Kira: %d TL" % shop.current_monthly_rent, 13, Color(0.98, 0.85, 0.35)))
	rent_box.add_child(_create_button("-1000", func():
		shop.current_monthly_rent = maxi(5000, shop.current_monthly_rent - 1000)
		shop.queue_redraw()
		_refresh_right_panel(shop)
		_refresh_left_panel()
	))
	rent_box.add_child(_create_button("+1000", func():
		shop.current_monthly_rent += 1000
		shop.queue_redraw()
		_refresh_right_panel(shop)
		_refresh_left_panel()
	))
	_right_content_vbox.add_child(rent_box)
	
	# 1 Yıllık Sözleşme & Tazminat Feshi Bölümü
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("📜 1 YILLIK SÖZLEŞME & ERKEN FESİH TAZMİNATI", 14, Color(0.98, 0.82, 0.25)))
	
	var penalty: int = shop.get_early_termination_cost()
	var loss_comp: int = int(float(shop.current_monthly_rent) * 0.40)
	var penalty_explanation: String = ""
	if shop.lease_months_remaining > 0:
		penalty_explanation = "Tazminat Hesabı: %d Ay x (%d TL [%%40 Kira]) + 8.000 TL Taşınma Harcı = %d TL\n(Erken feshedilen sözleşmelerde esnafa yasal tazminat ödenir)." % [
			shop.lease_months_remaining,
			loss_comp,
			penalty
		]
	else:
		penalty_explanation = "1 Yıllık sözleşme süresi dolmuştur! Dükkanı TAZMİNATSIZ tahliye edebilir veya yeni markaya devredebilirsiniz."
	
	var math_lbl := _create_label(penalty_explanation, 11, Color(0.98, 0.75, 0.45) if shop.lease_months_remaining > 0 else Color(0.45, 0.95, 0.55))
	math_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_right_content_vbox.add_child(math_lbl)
	
	var btn_term_txt: String = "📄 Sözleşmeyi Feshet ve Tazminat Öde (%d TL)" % penalty if shop.lease_months_remaining > 0 else "📄 Sözleşme Bitti: Tazminatsız Boşalt (0 TL)"
	var btn_terminate := _create_button(btn_term_txt, func():
		if shop.terminate_lease_with_compensation():
			_refresh_right_panel(shop)
			_refresh_left_panel()
	)
	if shop.lease_months_remaining > 0 and GameManager.money < penalty:
		btn_terminate.disabled = true
		btn_terminate.text = "⚠️ Yetersiz Bakiye (Tazminat için %d TL Gerekli)" % penalty
	_right_content_vbox.add_child(btn_terminate)
	
	# Gelen Lüks Teklifler & Amortisman / Kazanç Analizi
	_right_content_vbox.add_child(HSeparator.new())
	_right_content_vbox.add_child(_create_label("✨ GELEN LÜKS TEKLİFLER & TAZMİNAT DÖNÜŞÜMÜ (ROI)", 14, Color(0.45, 0.88, 0.98)))
	
	var upgrade_offers: Array[ShopProfile] = ShopDatabase.get_higher_tier_offers(profile, GameManager.building_star_rating)
	if not upgrade_offers.is_empty():
		var note_lbl := _create_label("Apartmanın skoru (%.1f★) sayesinde lüks markalar bu dükkanı kiralamak istiyor. Esnafın tazminatını ödeyip hemen yeni markaya kiralayabilirsiniz:" % GameManager.building_star_rating, 11, Color(0.85, 0.90, 0.95))
		note_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		_right_content_vbox.add_child(note_lbl)
		
		for upg in upgrade_offers:
			var u_card := PanelContainer.new()
			var u_vbox := VBoxContainer.new()
			u_card.add_child(u_vbox)
			
			var rent_diff: int = upg.base_monthly_rent - shop.current_monthly_rent
			var roi_months: float = float(penalty) / float(rent_diff) if rent_diff > 0 else 0.0
			
			u_vbox.add_child(_create_label("%s %s (%s)" % [upg.icon_symbol, upg.shop_name, upg.category_title], 13, upg.theme_color))
			u_vbox.add_child(_create_label("Teklif Edilen Kira: %d TL/Ay (Mevcut: %d TL | Net Artış: +%d TL/Ay)" % [upg.base_monthly_rent, shop.current_monthly_rent, rent_diff], 12, Color(0.45, 0.95, 0.55)))
			
			var roi_text: String = ""
			if shop.lease_months_remaining > 0:
				roi_text = "💰 Finans Matematiği: %d TL tazminat, ayda +%d TL ek kira ile yaklaşık %.1f ayda amorti olur! Sonraki her ay net kar sağlar." % [
					penalty,
					rent_diff,
					roi_months
				]
			else:
				roi_text = "🎉 Sözleşme bittiği için tazminat 0 TL! Hemen devralarak ayda +%d TL net gelir artışı elde edebilirsiniz." % rent_diff
			
			var roi_lbl := _create_label(roi_text, 11, Color(0.98, 0.85, 0.35))
			roi_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			u_vbox.add_child(roi_lbl)
			
			var btn_upg_txt: String = "🚀 Tazminatı Öde & %s'a Kirala (%d TL)" % [upg.category_title, penalty] if penalty > 0 else "🚀 Doğrudan %s'a Kirala (0 TL)" % upg.category_title
			var btn_upg := _create_button(btn_upg_txt, func():
				if shop.buyout_and_upgrade_to_luxury(upg):
					_refresh_right_panel(shop)
					_refresh_left_panel()
			)
			if penalty > 0 and GameManager.money < penalty:
				btn_upg.disabled = true
				btn_upg.text = "⚠️ Yetersiz Bakiye (%d TL Tazminat Gerekli)" % penalty
			u_vbox.add_child(btn_upg)
			_right_content_vbox.add_child(u_card)
	else:
		var no_offer_card := PanelContainer.new()
		var n_vbox := VBoxContainer.new()
		no_offer_card.add_child(n_vbox)
		
		n_vbox.add_child(_create_label("⭐ Henüz Daha Yüksek Teklif Yok (Bina Skoru: %.1f★)" % GameManager.building_star_rating, 12, Color(0.85, 0.85, 0.88)))
		var tip_lbl := _create_label(
			"3. Nesil Kahveci (3.6★ - 68k TL), Lüks Butik (4.1★ - 78k TL) veya Özel Banka (4.5★ - 98k TL) gibi yüksek kira ödeyen kiracıları çekmek için sol menüden Çatı Bahçesi, Rezidans Lobisi, Güneş Paneli veya Dış Yalıtım satın alarak skor kartınızı yükseltin!",
			11,
			Color(0.75, 0.78, 0.82)
		)
		tip_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		n_vbox.add_child(tip_lbl)
		_right_content_vbox.add_child(no_offer_card)

func _on_notification_pushed(_title: String, _message: String, _is_urgent: bool) -> void:
	if _lbl_notifications == null:
		return
	_lbl_notifications.clear()
	for item in GameManager.notification_history:
		var color_hex: String = "#ff6b6b" if item["is_urgent"] else "#a5d8ff"
		_lbl_notifications.append_text("[color=#94a3b8][%s][/color] [b][color=%s]%s:[/color][/b] %s\n" % [
			item["date"],
			color_hex,
			item["title"],
			item["message"]
		])

func _create_label(txt: String, font_size: int, col: Color) -> Label:
	var lbl := Label.new()
	lbl.text = txt
	lbl.add_theme_font_size_override("font_size", font_size)
	lbl.add_theme_color_override("font_color", col)
	return lbl

func _create_button(txt: String, callback: Callable) -> Button:
	var btn := Button.new()
	btn.text = txt
	btn.custom_minimum_size = Vector2(0, 32)
	btn.pressed.connect(callback)
	return btn

func _create_vital_bar_label(title: String, val: float, col: Color) -> Control:
	var hbox := HBoxContainer.new()
	var lbl_name := _create_label(title, 11, col)
	lbl_name.custom_minimum_size = Vector2(135, 0)
	hbox.add_child(lbl_name)
	
	var bar_cnt := 10
	var filled := int(roundf(clampf(val, 0.0, 100.0) / 10.0))
	var bar_str := "█".repeat(filled) + "░".repeat(bar_cnt - filled)
	var lbl_bar := _create_label("%s %%%d" % [bar_str, int(val)], 11, col)
	hbox.add_child(lbl_bar)
	return hbox

func _get_archetype_badge(arch: TenantProfile.TenantArchetype) -> String:
	match arch:
		TenantProfile.TenantArchetype.WORKER:
			return "💼 Düzenli Mesai"
		TenantProfile.TenantArchetype.RETIREE:
			return "🧓 Emekli Sakin"
		TenantProfile.TenantArchetype.STUDENT:
			return "🎒 Üniversite Öğrencisi"
		TenantProfile.TenantArchetype.FREELANCER:
			return "💻 Serbest Çalışan"
	return "💼 Düzenli Mesai"
