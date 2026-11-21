class_name ApartmentSlot
extends Node2D

signal slot_clicked(slot: ApartmentSlot)
signal slot_state_updated(slot: ApartmentSlot)

enum SlotState {
	EMPTY_UNBUILT,
	VACANT_READY,
	OCCUPIED
}

const SLOT_WIDTH: float = 215.0
const SLOT_HEIGHT: float = 132.0

@export var floor_number: int = 1
@export var slot_index: int = 0
@export var build_cost: int = 16000
@export var monthly_rent: int = 9500
@export var monthly_dues: int = 1500
@export var interior_level: int = 1

var state: SlotState = SlotState.EMPTY_UNBUILT
var is_selected: bool = false
var tenant_profile: TenantProfile = null
var tenant_node: TenantController = null

# Daire içi aktif sorunlar ve krizler
var has_plumbing_leak: bool = false
var has_ceiling_leak: bool = false # Üst kattaki sakar komşudan sızan su
var has_power_outage: bool = false
var has_noisy_party: bool = false
var is_on_fire: bool = false # Canlı alevler
var is_charred_burnt: bool = false # Kül olmuş, tadilat bekleyen daire

var _fx_time: float = 0.0
var ceiling_lamp_light: PointLight2D = null

func _ready() -> void:
	_fx_time = randf() * 10.0
	GameManager.day_passed.connect(_on_day_passed)
	GameManager.month_ended.connect(_on_month_ended)
	
	# Fallout Shelter Tarzı Dinamik Tavan Işığı (PointLight2D)
	ceiling_lamp_light = PointLight2D.new()
	ceiling_lamp_light.texture = GameManager.get_radial_light_texture(256)
	ceiling_lamp_light.position = Vector2(SLOT_WIDTH * 0.48, 22.0)
	ceiling_lamp_light.texture_scale = 1.35
	ceiling_lamp_light.energy = 1.45
	ceiling_lamp_light.color = Color(1.0, 0.88, 0.55, 1.0)
	add_child(ceiling_lamp_light)
	
	queue_redraw()

func _process(delta: float) -> void:
	if state == SlotState.OCCUPIED or has_plumbing_leak or has_ceiling_leak or has_power_outage or has_noisy_party or is_on_fire:
		_fx_time += delta * 6.0
	
	# Dinamik Lamba Durumu Güncellemesi
	if ceiling_lamp_light != null:
		var has_power: bool = not has_power_outage and GameManager.is_power_grid_sufficient()
		if state != SlotState.OCCUPIED or not has_power:
			ceiling_lamp_light.enabled = false
		else:
			var is_sleeping: bool = tenant_profile != null and tenant_profile.is_sleeping
			if is_sleeping:
				ceiling_lamp_light.enabled = true
				ceiling_lamp_light.energy = 0.28 # Gece loş mavi lamba
				ceiling_lamp_light.color = Color(0.35, 0.55, 0.95, 1.0)
			else:
				ceiling_lamp_light.enabled = true
				var base_energy: float = 1.35 + (float(interior_level) * 0.2)
				ceiling_lamp_light.energy = base_energy + sin(_fx_time * 2.0) * 0.06 # Sıcak ampul mikro-titreşimi
				ceiling_lamp_light.color = Color(1.0, 0.88, 0.55, 1.0) if interior_level <= 2 else Color(1.0, 0.94, 0.75, 1.0)
	
	queue_redraw()

func setup_slot(p_floor: int, p_index: int, start_built: bool) -> void:
	floor_number = p_floor
	slot_index = p_index
	build_cost = 15000 + ((p_floor - 1) * 3500) + (p_index * 1000)
	monthly_rent = 9000 + ((p_floor - 1) * 1200)
	monthly_dues = 1500 + ((p_floor - 1) * 200)
	interior_level = 1
	state = SlotState.VACANT_READY if start_built else SlotState.EMPTY_UNBUILT
	queue_redraw()

func get_fair_market_rent() -> int:
	var base_fair: float = 7500.0 + (GameManager.building_star_rating * 2500.0) + (float(interior_level - 1) * 3500.0)
	return int(base_fair)

func get_upgrade_interior_cost() -> int:
	return interior_level * 12500

func upgrade_interior() -> bool:
	if state == SlotState.EMPTY_UNBUILT or interior_level >= 3 or is_charred_burnt:
		return false
	var cost: int = get_upgrade_interior_cost()
	if GameManager.spend_money(cost, "%d. Kat Daire #%d Lüks Tadilat (Sv.%d)" % [floor_number, slot_index + 1, interior_level + 1]):
		interior_level += 1
		monthly_rent += 2500
		if tenant_profile != null:
			tenant_profile.happiness = minf(100.0, tenant_profile.happiness + 15.0)
		GameManager.recalculate_building_stars()
		slot_state_updated.emit(self)
		queue_redraw()
		GameManager.push_notification(
			"✨ Daire Lüks Tadilattan Geçti!",
			"%d. Kat Daire #%d Seviye %d oldu. Kira tavanı ve bina skoru yükseldi!" % [floor_number, slot_index + 1, interior_level],
			false
		)
		return true
	return false

func restore_burnt_apartment() -> bool:
	if not is_charred_burnt:
		return false
	var restore_cost: int = 12000
	if GameManager.spend_money(restore_cost, "%d. Kat Daire #%d Yangın Sonrası Tadilat & Boya" % [floor_number, slot_index + 1]):
		is_charred_burnt = false
		state = SlotState.VACANT_READY
		slot_state_updated.emit(self)
		queue_redraw()
		GameManager.push_notification(
			"🛠️ Yanan Daire Yenilendi",
			"%d. Kat Daire #%d tamamen onarıldı, boyandı ve yeniden kiraya hazır!" % [floor_number, slot_index + 1],
			false
		)
		return true
	return false

func build_apartment() -> bool:
	if state != SlotState.EMPTY_UNBUILT:
		return false
	if GameManager.spend_money(build_cost, "%d. Kat Daire #%d İnşaatı" % [floor_number, slot_index + 1]):
		state = SlotState.VACANT_READY
		slot_state_updated.emit(self)
		queue_redraw()
		GameManager.push_notification(
			"Daire İnşa Edildi!",
			"%d. Kat Daire #%d kiraya verilmeye hazır." % [floor_number, slot_index + 1],
			false
		)
		return true
	return false

func assign_tenant(profile: TenantProfile) -> bool:
	if state != SlotState.VACANT_READY or profile == null or is_charred_burnt:
		return false
	tenant_profile = profile
	state = SlotState.OCCUPIED
	_spawn_tenant_controller()
	GameManager.recalculate_building_stars()
	slot_state_updated.emit(self)
	queue_redraw()
	GameManager.push_notification(
		"Yeni Kiracı Taşındı!",
		"%s (%s) %d. Kat Daire #%d'e yerleşti. Kira: %d TL + Aidat: %d TL" % [
			profile.full_name,
			profile.profession,
			floor_number,
			slot_index + 1,
			monthly_rent,
			monthly_dues
		],
		false
	)
	return true

func evict_or_vacate_tenant(reason: String, is_abandonment: bool = false) -> void:
	if tenant_profile == null:
		return
	var departed_name: String = tenant_profile.full_name
	tenant_profile = null
	has_noisy_party = false
	if tenant_node != null:
		tenant_node.queue_free()
		tenant_node = null
	state = SlotState.VACANT_READY
	if is_abandonment:
		GameManager.register_tenant_abandonment(departed_name, reason)
	else:
		GameManager.recalculate_building_stars()
		GameManager.push_notification(
			"Daire Boşaldı (%d. Kat #%d)" % [floor_number, slot_index + 1],
			"%s daireden ayrıldı. Sebep: %s" % [departed_name, reason],
			true
		)
	slot_state_updated.emit(self)
	queue_redraw()

func _spawn_tenant_controller() -> void:
	if tenant_node != null:
		tenant_node.queue_free()
	tenant_node = TenantController.new()
	add_child(tenant_node)
	# Asansör ve merdiven sol şaftta olduğu için kiracı dairesine sol koridordan giriş yapar
	var elevator_local_x: float = - (float(slot_index) * SLOT_WIDTH) - 48.0
	tenant_node.setup(tenant_profile, Vector2(SLOT_WIDTH * 0.45, SLOT_HEIGHT - 14.0), elevator_local_x, floor_number)

func _on_day_passed(_day: int, _month: int, _year: int) -> void:
	if state != SlotState.OCCUPIED or tenant_profile == null:
		return
	
	tenant_profile.recent_complaints.clear()
	tenant_profile.recent_positives.clear()
	
	var delta_happy: float = 0.20 + (float(interior_level - 1) * 0.35)
	if interior_level > 1:
		tenant_profile.recent_positives.append("✨ Sv.%d Lüks İç Mekan Konforu" % interior_level)
	
	var complaint: String = ""
	var bld = GameManager.building_controller
	
	# 1. ASANSÖRSÜZLÜK VE MERDİVEN EZİYETİ (Kat Bazlı Maliyet ve Memnuniyetsizlik)
	if floor_number > GameManager.elevator_max_floor:
		var flights: int = floor_number - GameManager.elevator_max_floor
		var stair_penalty: float = float(flights) * 3.6
		var stair_complaint: String = "🪜 %d KAT MERDİVEN ÇIKMAKTAN BIKTIM!" % flights
		
		# Kiracı profiline göre merdiven tepkisi:
		if tenant_profile.profession == "Emekli Memur" or tenant_profile.monthly_salary < 25000:
			stair_penalty *= 2.4
			stair_complaint = "🧓 DİZLERİM BİTTİ, ASANSÖR İSTİYORUZ! (%d KAT)" % flights
		elif tenant_profile.family_status == TenantProfile.FamilyStatus.MARRIED_WITH_KIDS:
			stair_penalty *= 2.0
			stair_complaint = "🍼 BEBEK ARABASIYLA %d KAT MERDİVEN ÇIKILMAZ!" % flights
		elif tenant_profile.is_clumsy:
			stair_penalty *= 1.5
			stair_complaint = "🛒 PAZAR POŞETLERİYLE MERDİVENDE DÜŞECEĞİM!"
		
		delta_happy -= stair_penalty
		complaint = stair_complaint
		tenant_profile.recent_complaints.append("🪜 Asansör Yok: %d Kat Merdiven Eziyeti (-%.1f)" % [flights, stair_penalty])
	else:
		if floor_number >= 2:
			tenant_profile.recent_positives.append("🛗 Hızlı Kat Asansörü Konforu")
	
	# Asansör Arızası
	if bld != null and bld.is_elevator_broken and floor_number <= GameManager.elevator_max_floor and floor_number >= 2:
		delta_happy -= 2.6 * float(floor_number)
		if complaint.is_empty(): complaint = "🛗 ASANSÖR ARIZALI, MERDİVENE KALDIK!"
		tenant_profile.recent_complaints.append("⚠️ Asansör Halatı Bozuk & Merdiven Çıkıyor")
	
	# 2. 1. KAT TİCARİ DÜKKAN MUTLULUK VE PRESTİJ KATKISI
	if bld != null:
		var shop_bonus_sum: float = 0.0
		for sh in bld.get_all_shop_slots():
			if sh.is_occupied and sh.shop_profile != null:
				shop_bonus_sum += sh.shop_profile.resident_happiness_bonus
		if shop_bonus_sum > 0.0:
			var daily_shop_boost: float = shop_bonus_sum * 0.12
			delta_happy += daily_shop_boost
			tenant_profile.recent_positives.append("☕ 1. Kat Prestij Dükkanları (+%.1f)" % daily_shop_boost)
	
	# Çatı Botanik Bahçesi & Rezidans Lobisi
	if GameManager.prestige_upgrades_owned.get("rooftop_terrace", false):
		delta_happy += 0.35
		tenant_profile.recent_positives.append("🌿 Çatı Botanik Bahçesi & Sosyal Teras")
	if GameManager.prestige_upgrades_owned.get("luxury_lobby", false):
		delta_happy += 0.35
		tenant_profile.recent_positives.append("🏛️ Lüks Giriş Lobisi & Güven")
	
	# 3. HİZMET KESİNTİLERİ
	if not GameManager.is_heating_sufficient():
		var cold_pen: float = 5.2 if GameManager.is_winter_month() else 3.0
		delta_happy -= cold_pen
		if complaint.is_empty(): complaint = "❄️ ISINMA YOK!"
		tenant_profile.recent_complaints.append("❄️ Kaloriferler Yanmıyor / Soğuk")
	if not GameManager.is_water_pump_sufficient():
		delta_happy -= 4.2
		if complaint.is_empty(): complaint = "🚱 SU KESİK!"
		tenant_profile.recent_complaints.append("🚱 Su Basıncı Yok / Kesik")
	if not GameManager.is_power_grid_sufficient():
		delta_happy -= 4.5
		if complaint.is_empty(): complaint = "⚡ TRAFO YETERSİZ!"
		tenant_profile.recent_complaints.append("⚡ Elektrik Panosu Yetersiz")
	if not GameManager.fiber_internet_active:
		delta_happy -= 2.6
		if complaint.is_empty(): complaint = "🛜 İNTERNET YOK!"
		tenant_profile.recent_complaints.append("🛜 Fiber İnternet Kesik")
	
	# 4. DAİRE ARIZALARI & KOMŞULUK
	if has_plumbing_leak or has_ceiling_leak:
		delta_happy -= 3.5
		if complaint.is_empty(): complaint = "💧 TAVANDAN SU DAMLIYOR!"
		tenant_profile.recent_complaints.append("💧 Tesisat / Tavan Akıntısı")
	if has_power_outage:
		delta_happy -= 4.0
		if complaint.is_empty(): complaint = "⚡ ELEKTRİK KESİK!"
		tenant_profile.recent_complaints.append("⚡ Sigorta Attı / Elektrik Yok")
	if tenant_profile.janitor_withheld:
		delta_happy -= 3.0
		if complaint.is_empty(): complaint = "🧹 ÇÖP ALINMIYOR!"
		tenant_profile.recent_complaints.append("🧹 Kapıcı Hizmeti Verilmiyor")
	if bld != null and bld.garbage_level > 40.0:
		delta_happy -= (bld.garbage_level - 40.0) * 0.08
		if complaint.is_empty(): complaint = "🪳 ÇÖP & KOKU!"
		tenant_profile.recent_complaints.append("🪳 Koridorlarda Çöp & Koku")
	
	# 5. KİRA VE AİDAT YÜKÜ
	var total_obligation: int = monthly_rent + monthly_dues
	var fair_max: int = get_fair_market_rent()
	if total_obligation > fair_max:
		var overprice_ratio: float = float(total_obligation - fair_max) / float(fair_max)
		var rent_pen: float = clampf(overprice_ratio * 8.0, 1.0, 6.5)
		delta_happy -= rent_pen
		if complaint.is_empty(): complaint = "💸 KİRA ÇOK FAHİŞ!"
		tenant_profile.recent_complaints.append("💸 Fahiş Kira / Bütçe Baskısı (-%.1f)" % rent_pen)
	
	if tenant_node != null:
		tenant_node.active_complaint_text = complaint
	
	tenant_profile.happiness = clampf(tenant_profile.happiness + delta_happy, 0.0, 100.0)
	
	if tenant_profile.happiness <= 0.0:
		var leave_reason: String = complaint if not complaint.is_empty() else "Hizmet yetersizliği ve kötü yönetim"
		evict_or_vacate_tenant("Hizmet noktalarından faydalanamadığı ve memnuniyetsizlik tavan yaptığı için (%s) apartmanı terk etti!" % leave_reason, true)
		return
	
	queue_redraw()

func _on_month_ended(_month: int, _year: int) -> void:
	if state != SlotState.OCCUPIED or tenant_profile == null:
		return
	
	var total_obligation: int = monthly_rent + monthly_dues
	var paid: bool = tenant_profile.try_pay_monthly_obligation(total_obligation)
	
	if paid:
		tenant_profile.unpaid_months_streak = 0
		GameManager.add_money(total_obligation, "%d. Kat #%d (%s) Kira+Aidat" % [floor_number, slot_index + 1, tenant_profile.full_name])
	else:
		tenant_profile.unpaid_months_streak += 1
		GameManager.push_notification(
			"⚠️ Kira Ödenmedi! (%d. Ay)" % tenant_profile.unpaid_months_streak,
			"%s (%d. Kat #%d) bu ayki %d TL kira ve aidatı ödeyemedi!" % [
				tenant_profile.full_name,
				floor_number,
				slot_index + 1,
				total_obligation
			],
			true
		)
		if tenant_profile.unpaid_months_streak >= 3:
			GameManager.push_notification(
				"⚖️ 3 Ay Kira Gecikti - Müdahale Gerekli!",
				"%s 3 ay üst üste kira ödemedi! Sağ menüden Tahliye Davası açabilir veya Karanlık Yollara başvurabilirsiniz." % tenant_profile.full_name,
				true
			)
	
	if tenant_profile != null and tenant_profile.active_eviction_lawsuit:
		tenant_profile.lawsuit_months_remaining -= 1
		if tenant_profile.lawsuit_months_remaining <= 0:
			evict_or_vacate_tenant("Mahkeme tahliye kararı kesinleşti ve icra ile çıkarıldı.", false)
			return
	
	slot_state_updated.emit(self)
	queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	var clicked_pos: Vector2 = Vector2.INF
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		clicked_pos = get_local_mouse_position()
	elif event is InputEventScreenTouch and event.pressed:
		clicked_pos = get_canvas_transform().affine_inverse() * event.position - global_position
	
	if clicked_pos != Vector2.INF:
		var rect := Rect2(Vector2.ZERO, Vector2(SLOT_WIDTH, SLOT_HEIGHT))
		if rect.has_point(clicked_pos):
			slot_clicked.emit(self)
			get_viewport().set_input_as_handled()

func to_dict() -> Dictionary:
	var data := {
		"floor_number": floor_number,
		"slot_index": slot_index,
		"build_cost": build_cost,
		"monthly_rent": monthly_rent,
		"monthly_dues": monthly_dues,
		"interior_level": interior_level,
		"state": int(state),
		"has_plumbing_leak": has_plumbing_leak,
		"has_ceiling_leak": has_ceiling_leak,
		"has_power_outage": has_power_outage,
		"has_noisy_party": has_noisy_party,
		"is_charred_burnt": is_charred_burnt,
		"tenant": null
	}
	if tenant_profile != null:
		data["tenant"] = {
			"id": tenant_profile.id,
			"full_name": tenant_profile.full_name,
			"profession": tenant_profile.profession,
			"monthly_salary": tenant_profile.monthly_salary,
			"savings": tenant_profile.savings,
			"story_bio": tenant_profile.story_bio,
			"happiness": tenant_profile.happiness,
			"is_employed": tenant_profile.is_employed,
			"has_pet": tenant_profile.has_pet,
			"is_noisy_type": tenant_profile.is_noisy_type,
			"is_clumsy": tenant_profile.is_clumsy,
			"clumsy_trait_desc": tenant_profile.clumsy_trait_desc,
			"family_status": int(tenant_profile.family_status),
			"avatar_color": tenant_profile.avatar_color.to_html(),
			"months_resided": tenant_profile.months_resided,
			"unpaid_months_streak": tenant_profile.unpaid_months_streak,
			"total_debt": tenant_profile.total_debt,
			"received_notary_warning": tenant_profile.received_notary_warning,
			"active_eviction_lawsuit": tenant_profile.active_eviction_lawsuit,
			"lawsuit_months_remaining": tenant_profile.lawsuit_months_remaining,
			"janitor_withheld": tenant_profile.janitor_withheld
		}
	return data

func from_dict(data: Dictionary) -> void:
	monthly_rent = int(data.get("monthly_rent", monthly_rent))
	monthly_dues = int(data.get("monthly_dues", monthly_dues))
	interior_level = int(data.get("interior_level", 1))
	state = int(data.get("state", 0)) as SlotState
	has_plumbing_leak = bool(data.get("has_plumbing_leak", false))
	has_ceiling_leak = bool(data.get("has_ceiling_leak", false))
	has_power_outage = bool(data.get("has_power_outage", false))
	has_noisy_party = bool(data.get("has_noisy_party", false))
	is_charred_burnt = bool(data.get("is_charred_burnt", false))
	
	if tenant_node != null:
		tenant_node.queue_free()
		tenant_node = null
	tenant_profile = null
	
	var t_data = data.get("tenant", null)
	if t_data is Dictionary:
		var tp := TenantProfile.new()
		tp.id = str(t_data.get("id", "tenant_loaded"))
		tp.full_name = str(t_data.get("full_name", "Kiracı"))
		tp.profession = str(t_data.get("profession", "Çalışan"))
		tp.monthly_salary = int(t_data.get("monthly_salary", 25000))
		tp.savings = int(t_data.get("savings", 10000))
		tp.story_bio = str(t_data.get("story_bio", ""))
		tp.happiness = float(t_data.get("happiness", 80.0))
		tp.is_employed = bool(t_data.get("is_employed", true))
		tp.has_pet = bool(t_data.get("has_pet", false))
		tp.is_noisy_type = bool(t_data.get("is_noisy_type", false))
		tp.is_clumsy = bool(t_data.get("is_clumsy", false))
		tp.clumsy_trait_desc = str(t_data.get("clumsy_trait_desc", ""))
		tp.family_status = int(t_data.get("family_status", 0)) as TenantProfile.FamilyStatus
		tp.avatar_color = Color.html(str(t_data.get("avatar_color", "40a6f2")))
		tp.months_resided = int(t_data.get("months_resided", 0))
		tp.unpaid_months_streak = int(t_data.get("unpaid_months_streak", 0))
		tp.total_debt = int(t_data.get("total_debt", 0))
		tp.received_notary_warning = bool(t_data.get("received_notary_warning", false))
		tp.active_eviction_lawsuit = bool(t_data.get("active_eviction_lawsuit", false))
		tp.lawsuit_months_remaining = int(t_data.get("lawsuit_months_remaining", 0))
		tp.janitor_withheld = bool(t_data.get("janitor_withheld", false))
		tenant_profile = tp
		_spawn_tenant_controller()
	
	queue_redraw()

func _draw() -> void:
	var rect := Rect2(Vector2.ZERO, Vector2(SLOT_WIDTH, SLOT_HEIGHT))
	var font: Font = ThemeDB.fallback_font
	
	# Yangın sonrası kül olmuş daire görseli
	if is_charred_burnt:
		draw_rect(rect, Color(0.10, 0.08, 0.08), true)
		draw_rect(rect, Color(0.45, 0.12, 0.12), false, 2.5)
		draw_string(font, Vector2(25, 52), "🔥 KÜL OLMUŞ DAİRE", HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(1, 0.35, 0.35))
		draw_string(font, Vector2(20, 76), "Tadilat Gerekir (12.000 TL)", HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(0.9, 0.7, 0.7))
		return
	
	if state == SlotState.EMPTY_UNBUILT:
		draw_rect(rect, Color(0.12, 0.15, 0.20, 0.92), true)
		draw_line(Vector2(8, 8), Vector2(SLOT_WIDTH - 8, SLOT_HEIGHT - 8), Color(0.35, 0.45, 0.58, 0.35), 2.0)
		draw_line(Vector2(SLOT_WIDTH - 8, 8), Vector2(8, SLOT_HEIGHT - 8), Color(0.35, 0.45, 0.58, 0.35), 2.0)
		draw_string(font, Vector2(22, 56), "DAİRE #%d SLOTU" % (slot_index + 1), HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color(0.75, 0.82, 0.92))
		draw_string(font, Vector2(28, 80), "İnşa: %d TL" % build_cost, HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(0.98, 0.80, 0.25))
	
	elif state == SlotState.VACANT_READY:
		# 2.5D Fallout Shelter Boş Daire Diorama Kutusu
		# 1. Arka Duvar
		var back_wall_col := Color(0.24, 0.28, 0.34) if interior_level == 1 else (Color(0.26, 0.32, 0.40) if interior_level == 2 else Color(0.34, 0.30, 0.24))
		draw_rect(Rect2(Vector2(12, 14), Vector2(SLOT_WIDTH - 24, SLOT_HEIGHT - 32)), back_wall_col, true)
		
		# 2. Perspektif Tavan (Karanlık tavan tabliyesi)
		var ceil_poly := PackedVector2Array([
			Vector2(0, 0), Vector2(SLOT_WIDTH, 0),
			Vector2(SLOT_WIDTH - 12, 14), Vector2(12, 14)
		])
		draw_colored_polygon(ceil_poly, Color(0.16, 0.18, 0.22))
		
		# 3. Perspektif Zemin (Parke)
		var floor_poly := PackedVector2Array([
			Vector2(12, SLOT_HEIGHT - 18), Vector2(SLOT_WIDTH - 12, SLOT_HEIGHT - 18),
			Vector2(SLOT_WIDTH, SLOT_HEIGHT), Vector2(0, SLOT_HEIGHT)
		])
		draw_colored_polygon(floor_poly, Color(0.20, 0.16, 0.12))
		
		# 4. Yan Duvar Kırılımları (Gölgeli iç köşe)
		draw_colored_polygon(PackedVector2Array([Vector2(0, 0), Vector2(12, 14), Vector2(12, SLOT_HEIGHT - 18), Vector2(0, SLOT_HEIGHT)]), Color(0.14, 0.16, 0.20))
		draw_colored_polygon(PackedVector2Array([Vector2(SLOT_WIDTH, 0), Vector2(SLOT_WIDTH - 12, 14), Vector2(SLOT_WIDTH - 12, SLOT_HEIGHT - 18), Vector2(SLOT_WIDTH, SLOT_HEIGHT)]), Color(0.12, 0.14, 0.18))
		
		# Kiralık Tabelası ve Pencere
		draw_rect(Rect2(Vector2(142, 26), Vector2(50, 40)), Color(0.45, 0.72, 0.90, 0.45), true)
		draw_rect(Rect2(Vector2(142, 26), Vector2(50, 40)), Color(0.8, 0.85, 0.9), false, 1.5)
		draw_rect(Rect2(Vector2(16, 34), Vector2(118, 54)), Color(0.12, 0.52, 0.34), true)
		draw_string(font, Vector2(22, 54), "KİRALIK #%d (Sv.%d)" % [slot_index + 1, interior_level], HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color.WHITE)
		draw_string(font, Vector2(22, 74), "%d+%d TL" % [monthly_rent, monthly_dues], HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(0.9, 0.96, 0.8))
	
	elif state == SlotState.OCCUPIED and tenant_profile != null:
		var no_power: bool = has_power_outage or not GameManager.is_power_grid_sufficient()
		var no_heat: bool = not GameManager.is_heating_sufficient()
		var hr: int = GameManager.current_hour
		var is_night: bool = (hr >= 22 or hr <= 6)
		
		# =====================================================================
		# 2.5D FALLOUT SHELTER DERİNLİKLİ ODA DİORAMA KUTUSU
		# =====================================================================
		
		# 1. ARKA DUVAR (Derinlikli Arka Düzlem: x: 12..SLOT_WIDTH-12, y: 14..SLOT_HEIGHT-18)
		var base_wallpaper := Color(0.32, 0.29, 0.24) if interior_level == 1 else (Color(0.24, 0.32, 0.38) if interior_level == 2 else Color(0.38, 0.30, 0.20))
		if no_heat:
			base_wallpaper = base_wallpaper.lerp(Color(0.18, 0.30, 0.46), 0.50) # Soğuk mavi renk
		if no_power:
			base_wallpaper = base_wallpaper.lerp(Color(0.08, 0.09, 0.12), 0.75) # Karanlık
		
		var back_rect := Rect2(Vector2(12, 14), Vector2(SLOT_WIDTH - 24, SLOT_HEIGHT - 32))
		draw_rect(back_rect, base_wallpaper, true)
		
		# Arka Duvar Dekorasyonları (Tablo, Duvar Kağıdı Çizgileri, Kitaplık)
		if not no_power:
			# Duvar Tablosu
			draw_rect(Rect2(Vector2(26, 26), Vector2(28, 20)), Color(0.48, 0.36, 0.22), true)
			draw_rect(Rect2(Vector2(28, 28), Vector2(24, 16)), Color(0.75, 0.82, 0.88), true)
			# Duvar Rafı / Kitaplar
			draw_rect(Rect2(Vector2(62, 32), Vector2(48, 4)), Color(0.45, 0.32, 0.20), true)
			draw_rect(Rect2(Vector2(66, 24), Vector2(8, 8)), Color(0.85, 0.25, 0.25), true)
			draw_rect(Rect2(Vector2(76, 22), Vector2(10, 10)), Color(0.25, 0.55, 0.85), true)
			draw_rect(Rect2(Vector2(88, 25), Vector2(7, 7)), Color(0.35, 0.75, 0.35), true)
		
		# 2. PERSPEKTİF TAVAN (Yukarıdan aşağıya açılan derinlik düzlemi)
		var ceil_poly := PackedVector2Array([
			Vector2(0, 0), Vector2(SLOT_WIDTH, 0),
			Vector2(SLOT_WIDTH - 12, 14), Vector2(12, 14)
		])
		var ceil_col := Color(0.14, 0.16, 0.20) if not no_power else Color(0.07, 0.08, 0.10)
		draw_colored_polygon(ceil_poly, ceil_col)
		
		# 3. PERSPEKTİF ZEMİN (Ahşap Parke & Halı)
		var floor_poly := PackedVector2Array([
			Vector2(12, SLOT_HEIGHT - 18), Vector2(SLOT_WIDTH - 12, SLOT_HEIGHT - 18),
			Vector2(SLOT_WIDTH, SLOT_HEIGHT), Vector2(0, SLOT_HEIGHT)
		])
		var floor_col := Color(0.26, 0.18, 0.12) if interior_level == 1 else (Color(0.22, 0.20, 0.18) if interior_level == 2 else Color(0.18, 0.12, 0.08))
		draw_colored_polygon(floor_poly, floor_col)
		
		# Parke fuga çizgileri (Perspektif)
		for pk in range(4):
			var px_top: float = 35.0 + float(pk) * 40.0
			var px_bot: float = 25.0 + float(pk) * 46.0
			draw_line(Vector2(px_top, SLOT_HEIGHT - 18), Vector2(px_bot, SLOT_HEIGHT), Color(0.15, 0.10, 0.06, 0.6), 1.0)
		
		# Orta Halı (Rug)
		var rug_poly := PackedVector2Array([
			Vector2(65, SLOT_HEIGHT - 16), Vector2(145, SLOT_HEIGHT - 16),
			Vector2(155, SLOT_HEIGHT - 2), Vector2(55, SLOT_HEIGHT - 2)
		])
		var rug_col := Color(0.55, 0.22, 0.20) if interior_level == 1 else (Color(0.25, 0.42, 0.55) if interior_level == 2 else Color(0.65, 0.50, 0.25))
		draw_colored_polygon(rug_poly, rug_col)
		
		# 4. YAN DUVAR PERSPEKTİF DERİNLİĞİ & İÇ KAPI GEÇİŞİ (Fallout Shelter Tarzı)
		# Sol Duvar (İç odaya geçiş kapısı boşluğu)
		var left_wall_poly := PackedVector2Array([
			Vector2(0, 0), Vector2(12, 14),
			Vector2(12, SLOT_HEIGHT - 18), Vector2(0, SLOT_HEIGHT)
		])
		draw_colored_polygon(left_wall_poly, Color(0.12, 0.14, 0.18))
		# Sol kapı pervazı
		draw_rect(Rect2(Vector2(2, 28), Vector2(10, SLOT_HEIGHT - 38)), Color(0.06, 0.07, 0.10), true)
		
		# Sağ Duvar
		var right_wall_poly := PackedVector2Array([
			Vector2(SLOT_WIDTH, 0), Vector2(SLOT_WIDTH - 12, 14),
			Vector2(SLOT_WIDTH - 12, SLOT_HEIGHT - 18), Vector2(SLOT_WIDTH, SLOT_HEIGHT)
		])
		draw_colored_polygon(right_wall_poly, Color(0.10, 0.12, 0.15))
		
		# 5. DIŞ CEPHE PENCERESİ (Şehir Sokak Manzarası)
		var win_rect := Rect2(Vector2(148, 24), Vector2(46, 44))
		var win_sky := Color(0.12, 0.18, 0.28) if is_night else (Color(0.45, 0.65, 0.88) if hr < 18 else Color(0.85, 0.45, 0.30))
		draw_rect(win_rect, win_sky, true)
		# Sokak silueti / bina pencereleri dışarıda
		if is_night:
			draw_rect(Rect2(Vector2(152, 42), Vector2(12, 24)), Color(0.08, 0.10, 0.16), true)
			draw_circle(Vector2(156, 48), 1.5, Color(0.98, 0.88, 0.45, 0.8)) # Sokaktaki ışık
		# Pencere ahşap/alüminyum çerçevesi
		draw_rect(win_rect, Color(0.88, 0.90, 0.95), false, 2.0)
		draw_line(Vector2(171, 24), Vector2(171, 68), Color(0.88, 0.90, 0.95), 1.5) # Dikey bölüntü
		draw_line(Vector2(148, 46), Vector2(194, 46), Color(0.88, 0.90, 0.95), 1.5) # Yatay bölüntü
		
		# 6. FALLOUT TARZI SARKIT TAVAN LAMBASI VE IŞIK KONİSİ
		if not no_power:
			var lamp_x: float = SLOT_WIDTH * 0.48
			# Askı teli
			draw_line(Vector2(lamp_x, 4), Vector2(lamp_x, 16), Color(0.2, 0.2, 0.2), 1.5)
			# Lamba abajuru
			draw_circle(Vector2(lamp_x, 17), 5.5, Color(0.85, 0.72, 0.35))
			# Yanan ampul
			draw_circle(Vector2(lamp_x, 19), 3.0, Color(1.0, 0.95, 0.75))
			
			# Işık Konisi (Tavandan yere yayılan sıcak sarı aydınlatma hüzmesi)
			if not is_night or not tenant_profile.is_sleeping:
				var cone_poly := PackedVector2Array([
					Vector2(lamp_x - 4, 19), Vector2(lamp_x + 4, 19),
					Vector2(lamp_x + 65, SLOT_HEIGHT - 12), Vector2(lamp_x - 65, SLOT_HEIGHT - 12)
				])
				draw_colored_polygon(cone_poly, Color(1.0, 0.90, 0.50, 0.10))
		
		# 7. ZENGİN İÇ MEKAN MOBİLYALARI
		# Koltuk (Sofa)
		var sofa_x: float = 24.0
		var sofa_y: float = SLOT_HEIGHT - 38.0
		var sofa_col := Color(0.55, 0.24, 0.20) if interior_level == 1 else (Color(0.20, 0.42, 0.62) if interior_level == 2 else Color(0.72, 0.55, 0.18))
		# Koltuk sırtlığı
		draw_rect(Rect2(Vector2(sofa_x, sofa_y), Vector2(46, 22)), sofa_col, true)
		# Koltuk minderi & kollukları
		draw_rect(Rect2(Vector2(sofa_x - 3, sofa_y + 8), Vector2(52, 14)), sofa_col.darkened(0.15), true)
		draw_circle(Vector2(sofa_x + 10, sofa_y + 14), 4.0, sofa_col.lightened(0.2)) # Yastık
		
		# Çalışma Masası / TV Ünitesi (Sağ tarafta)
		var desk_x: float = 142.0
		var desk_y: float = SLOT_HEIGHT - 34.0
		draw_rect(Rect2(Vector2(desk_x, desk_y), Vector2(42, 18)), Color(0.38, 0.25, 0.16), true)
		if not no_power and not is_night:
			# Laptop / TV ekranı parıltısı
			draw_rect(Rect2(Vector2(desk_x + 10, desk_y - 12), Vector2(22, 14)), Color(0.15, 0.18, 0.22), true)
			draw_rect(Rect2(Vector2(desk_x + 12, desk_y - 10), Vector2(18, 10)), Color(0.40, 0.75, 1.0, 0.85), true)
		
		# CANLI YANGIN VE DUMAN ANİMASYONU (is_on_fire ise)
		if is_on_fire:
			for fi in range(5):
				var fl_x: float = 25.0 + float(fi) * 36.0 + sin(_fx_time + float(fi)) * 6.0
				var fl_h: float = 35.0 + abs(sin(_fx_time * 2.0 + float(fi))) * 25.0
				draw_rect(Rect2(Vector2(fl_x, SLOT_HEIGHT - fl_h - 10), Vector2(24, fl_h)), Color(1.0, 0.28, 0.10, 0.85), true)
				draw_rect(Rect2(Vector2(fl_x + 4, SLOT_HEIGHT - fl_h - 4), Vector2(16, fl_h * 0.7)), Color(1.0, 0.85, 0.20, 0.9), true)
		
		# 2D Su Sızıntısı & Tavandan Akıntı
		if has_plumbing_leak or has_ceiling_leak:
			var drop_y: float = 24.0 + fmod(_fx_time * 18.0, 78.0)
			draw_circle(Vector2(65, drop_y), 4.0, Color(0.25, 0.68, 0.98))
			draw_circle(Vector2(95, 24.0 + fmod(_fx_time * 18.0 + 35.0, 78.0)), 3.5, Color(0.25, 0.68, 0.98))
			draw_rect(Rect2(Vector2(45, SLOT_HEIGHT - 16), Vector2(65, 4)), Color(0.20, 0.60, 0.95, 0.75), true)
			if has_ceiling_leak:
				draw_rect(Rect2(Vector2(40, 4), Vector2(75, 4)), Color(0.20, 0.60, 0.95, 0.85), true)
		
		# Parti Ses Dalgaları
		if has_noisy_party:
			var pulse_r: float = 12.0 + sin(_fx_time * 3.0) * 6.0
			draw_arc(Vector2(110, 65), pulse_r, 0.0, TAU, 16, Color(0.95, 0.3, 0.85, 0.7), 2.0)
		
		# Üst Bilgi Şeridi
		draw_rect(Rect2(Vector2(3, 3), Vector2(SLOT_WIDTH - 6, 20)), Color(0.08, 0.10, 0.14, 0.88), true)
		draw_string(font, Vector2(6, 17), "#%d %s" % [slot_index + 1, tenant_profile.full_name], HORIZONTAL_ALIGNMENT_LEFT, 142, 11, Color.WHITE)
		
		var bar_bg := Rect2(Vector2(SLOT_WIDTH - 56, 7), Vector2(50, 10))
		draw_rect(bar_bg, Color(0.2, 0.2, 0.2), true)
		var fill_w: float = 50.0 * (tenant_profile.happiness / 100.0)
		var happy_col := Color(0.2, 0.85, 0.35) if tenant_profile.happiness >= 60.0 else (Color(0.95, 0.75, 0.15) if tenant_profile.happiness >= 30.0 else Color(0.95, 0.22, 0.22))
		draw_rect(Rect2(bar_bg.position, Vector2(fill_w, 10)), happy_col, true)
		
		if tenant_profile.unpaid_months_streak > 0:
			var warn_col := Color(0.88, 0.15, 0.15) if tenant_profile.unpaid_months_streak >= 3 else Color(0.90, 0.45, 0.10)
			draw_rect(Rect2(Vector2(6, 26), Vector2(96, 17)), warn_col, true)
			draw_string(font, Vector2(10, 38), "BORÇ: %d AY" % tenant_profile.unpaid_months_streak, HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color.WHITE)
		if tenant_profile.active_eviction_lawsuit:
			draw_rect(Rect2(Vector2(106, 26), Vector2(98, 17)), Color(0.45, 0.12, 0.65), true)
			draw_string(font, Vector2(110, 38), "⚖️ DAVA (%dA)" % tenant_profile.lawsuit_months_remaining, HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color.WHITE)
	
	# Ağır Endüstriyel Çerçeve & Perçin Detayları (Fallout Vault Çerçevesi)
	var border_color := Color(0.98, 0.82, 0.18) if is_selected else Color(0.36, 0.40, 0.48)
	var border_width: float = 3.5 if is_selected else 2.0
	draw_rect(rect, border_color, false, border_width)
	# Perçin noktaları (Köşelerde endüstriyel civatalar)
	draw_circle(Vector2(4, 4), 1.8, Color(0.65, 0.70, 0.78))
	draw_circle(Vector2(SLOT_WIDTH - 4, 4), 1.8, Color(0.65, 0.70, 0.78))
	draw_circle(Vector2(4, SLOT_HEIGHT - 4), 1.8, Color(0.65, 0.70, 0.78))
	draw_circle(Vector2(SLOT_WIDTH - 4, SLOT_HEIGHT - 4), 1.8, Color(0.65, 0.70, 0.78))
