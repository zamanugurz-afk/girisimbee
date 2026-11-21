extends Node

# --- GLOBAL SİNYALLER (EVENT BUS) ---
signal hour_passed(current_hour: int)
signal day_passed(current_day: int, current_month: int, current_year: int)
signal month_ended(month: int, year: int)
signal year_ended(year: int, max_rent_hike_percent: float)

signal money_changed(new_balance: int, delta: int, reason: String)
signal star_rating_changed(new_stars: float)
signal reputation_changed(new_reputation: float)
signal rental_demand_changed(new_demand_percent: float)
signal service_points_changed()
signal prestige_upgrades_changed()
signal security_level_changed(new_level: int)
signal notification_pushed(title: String, message: String, is_urgent: bool)

# --- ZORLAYICI EKONOMİ VE BİNA SKOR DEĞERLERİ ---
var money: int = 58000 # Başlangıç sermayesi
var building_star_rating: float = 1.5 # 1.0 - 5.0 Skor Puanı
var neighborhood_reputation: float = 60.0 # 0.0 - 100.0 arası
var rental_demand_chance: float = 68.0 # %0 - %100 arası (Yeni kiracı bulma şansı)
var recent_abandonments_count: int = 0 # Hizmet yetersizliği veya fahiş kiradan kaçan kiracı sayısı
var security_level: int = 1 # 1: Zayıf, 2: Kamera Sistemi, 3: 7/24 Özel Güvenlik

# --- HİZMET NOKTALARI & ZEMİN ALTI ALTYAPI (SERVICE & BASEMENT INFRASTRUCTURE) ---
var heating_active: bool = true
var heating_level: int = 1

var water_pump_active: bool = true
var water_pump_level: int = 1

var power_grid_active: bool = true
var power_grid_level: int = 1

var fiber_internet_active: bool = true

# Pis Su & Kanalizasyon Altyapısı
var sewage_pipe_level: int = 1
var sewage_pump_active: bool = true
var sewage_backed_up: bool = false

# Acil Durum Jeneratörü & Yangın Pompası
var backup_generator_installed: bool = false
var backup_generator_running: bool = false
var fire_pump_active: bool = true
var recycling_compactor_active: bool = true

# --- ASANSÖR MENZİLİ VE MALİYET SİSTEMİ ---
var elevator_max_floor: int = 2 # Asansörün hizmet verdiği en üst kat (Başlangıç: 2. Kat)

# --- BİNA SKORUNU ARTTIRAN PRESTİJ UNSURLARI (PRESTIGE UPGRADES) ---
# Skor kartını yükseltir, sonraki yıl kira tavanını artırır ama kiracıların ödeme gücünü zorlar!
var prestige_upgrades_owned: Dictionary = {
	"rooftop_terrace": false,   # +0.4★ Skor | Maliyet: 28.000 TL | Bakım: 800 TL/Ay
	"luxury_lobby": false,      # +0.5★ Skor | Maliyet: 35.000 TL | Bakım: 1200 TL/Ay
	"solar_energy": false,      # +0.4★ Skor | Maliyet: 30.000 TL | Elektrik faturasını %40 düşürür!
	"thermal_insulation": false,# +0.5★ Skor | Maliyet: 32.000 TL | Kış ısıtma faturasını %35 düşürür!
	"gym_fitness": false,       # +0.5★ Skor | Maliyet: 38.000 TL | Bakım: 1500 TL/Ay
	"ev_parking": false         # +0.4★ Skor | Maliyet: 25.000 TL | Bakım: 900 TL/Ay
}

# --- OYUN İÇİ TAKVİM ---
const HOURS_PER_DAY: int = 24
const DAYS_PER_MONTH: int = 30
const MONTHS_PER_YEAR: int = 12

var current_hour: int = 8
var current_day: int = 1
var current_month: int = 1
var current_year: int = 1
var current_day_of_week: int = 1 # 1: Pazartesi ... 5: Cuma, 6: Cumartesi, 7: Pazar

@export var real_seconds_per_game_hour: float = 0.42
var time_speed_multiplier: float = 1.0
var is_paused: bool = false
var _time_accumulator: float = 0.0

var building_controller: Node = null
var notification_history: Array[Dictionary] = []

func _ready() -> void:
	randomize()

func _process(delta: float) -> void:
	if is_paused or time_speed_multiplier <= 0.0:
		return
	_time_accumulator += delta * time_speed_multiplier
	if _time_accumulator >= real_seconds_per_game_hour:
		_time_accumulator -= real_seconds_per_game_hour
		_advance_hour()

func _advance_hour() -> void:
	current_hour += 1
	if current_hour >= HOURS_PER_DAY:
		current_hour = 0
		current_day += 1
		current_day_of_week = (current_day_of_week % 7) + 1
		day_passed.emit(current_day, current_month, current_year)
		
		if current_day > DAYS_PER_MONTH:
			current_day = 1
			_process_month_end()
	
	hour_passed.emit(current_hour)

func get_day_of_week_name() -> String:
	match current_day_of_week:
		1: return "Pzt"
		2: return "Sal"
		3: return "Çar"
		4: return "Per"
		5: return "Cum"
		6: return "Cmt"
		7: return "Paz"
	return "Pzt"

func is_weekend() -> bool:
	return current_day_of_week == 6 or current_day_of_week == 7

# --- HİZMET NOKTASI & PRESTİJ KAPASİTELERİ ---
func get_service_capacity(level: int) -> int:
	return level * 4

func is_heating_sufficient() -> bool:
	if not heating_active or building_controller == null:
		return false
	return building_controller.get_all_occupied_slots().size() <= get_service_capacity(heating_level)

func is_water_pump_sufficient() -> bool:
	if not water_pump_active or building_controller == null:
		return false
	return building_controller.get_all_occupied_slots().size() <= get_service_capacity(water_pump_level)

func is_power_grid_sufficient() -> bool:
	if not power_grid_active or building_controller == null:
		return false
	return building_controller.get_all_occupied_slots().size() <= get_service_capacity(power_grid_level)

func is_sewage_sufficient() -> bool:
	if not sewage_pump_active or sewage_backed_up or building_controller == null:
		return false
	return building_controller.get_all_occupied_slots().size() <= get_service_capacity(sewage_pipe_level)

func is_winter_month() -> bool:
	return current_month in [1, 2, 11, 12]

func get_monthly_service_expenses() -> Dictionary:
	var fl_count: int = building_controller.floors.size() if building_controller != null else 1
	var occ_count: int = building_controller.get_all_occupied_slots().size() if building_controller != null else 0
	
	var janitor_cost: int = (4500 + (fl_count - 1) * 1200) if (building_controller != null and building_controller.has_janitor) else 0
	var sec_cost: int = 0 if security_level == 1 else (4500 if security_level == 2 else 9500)
	
	var winter_mult: float = 1.65 if is_winter_month() else 1.0
	if prestige_upgrades_owned.get("thermal_insulation", false):
		winter_mult = 1.05 # Yalıtım sayesinde kış doğalgaz tasarrufu!
	
	var heating_cost: int = int((2200 * heating_level + occ_count * 450) * winter_mult) if heating_active else 0
	var water_cost: int = (1500 * water_pump_level + occ_count * 300) if water_pump_active else 0
	var sewage_cost: int = (1200 * sewage_pipe_level + occ_count * 250) if sewage_pump_active else 0
	var gen_upkeep: int = 750 if backup_generator_installed else 0
	
	var power_cost: int = (1800 * power_grid_level + fl_count * 600) if power_grid_active else 0
	if prestige_upgrades_owned.get("solar_energy", false):
		power_cost = int(float(power_cost) * 0.60) # Güneş paneli tasarrufu!
		
	var fiber_cost: int = (1400 + fl_count * 350) if fiber_internet_active else 0
	var municipal_tax: int = fl_count * 1600
	var elevator_upkeep: int = elevator_max_floor * 550 # Kat başına motor & ray bakım muayenesi
	
	# Prestij unsurları sabit bakım giderleri
	var prestige_upkeep: int = 0
	if prestige_upgrades_owned.get("rooftop_terrace", false): prestige_upkeep += 800
	if prestige_upgrades_owned.get("luxury_lobby", false): prestige_upkeep += 1200
	if prestige_upgrades_owned.get("gym_fitness", false): prestige_upkeep += 1500
	if prestige_upgrades_owned.get("ev_parking", false): prestige_upkeep += 900
	
	var total_fixed: int = janitor_cost + sec_cost + heating_cost + water_cost + sewage_cost + gen_upkeep + power_cost + fiber_cost + municipal_tax + elevator_upkeep + prestige_upkeep
	return {
		"janitor": janitor_cost,
		"security": sec_cost,
		"heating": heating_cost,
		"water": water_cost,
		"sewage": sewage_cost,
		"power": power_cost,
		"generator": gen_upkeep,
		"fiber": fiber_cost,
		"elevator_upkeep": elevator_upkeep,
		"municipal_tax": municipal_tax,
		"prestige_upkeep": prestige_upkeep,
		"total_fixed": total_fixed
	}

func _process_month_end() -> void:
	var money_before_rent: int = money
	month_ended.emit(current_month, current_year)
	var collected_gross: int = maxi(0, money - money_before_rent)
	
	var rent_tax: int = int(float(collected_gross) * 0.15)
	if rent_tax > 0:
		spend_money_forced(rent_tax, "Aylık Kira Stopaj Vergisi (%15)")
	
	var expenses: Dictionary = get_monthly_service_expenses()
	var total_exp: int = expenses["total_fixed"]
	
	if money >= total_exp:
		spend_money_forced(total_exp, "Aylık Hizmet Noktaları & Bina Giderleri")
	else:
		spend_money_forced(total_exp, "Aylık Hizmet Giderleri (Bütçe Açığı!)")
		heating_active = false
		fiber_internet_active = false
		if building_controller != null:
			building_controller.has_janitor = false
		service_points_changed.emit()
		push_notification(
			"🚨 İFLAS UYARISI: HİZMETLER KESİLDİ!",
			"Aylık işletme giderleri ödenemediği için Isıtma, İnternet ve Kapıcı hizmetleri durduruldu! Kiracılar apartmanı terk edebilir!",
			true
		)
	
	if recent_abandonments_count > 0 and randf() < 0.45:
		recent_abandonments_count -= 1
	
	recalculate_building_stars()
	
	current_month += 1
	if current_month > MONTHS_PER_YEAR:
		current_month = 1
		current_year += 1
		var max_hike: float = get_max_annual_rent_hike_percent()
		year_ended.emit(current_year, max_hike)
		push_notification(
			"🎆 Yeni Yıl Başladı (%d. Yıl)",
			"Bina Skoru: %.1f★. Skor artışı sayesinde bu yıl yasal olarak en fazla %%%.0f kira zammı yapabilirsiniz! (DİKKAT: Kiracılarınızın bütçesini kontrol edin!)" % [
				building_star_rating,
				max_hike * 100.0
			],
			false
		)

func buy_prestige_upgrade(upgrade_key: String) -> bool:
	if prestige_upgrades_owned.get(upgrade_key, false):
		return false
	
	var catalog := {
		"rooftop_terrace": {"cost": 28000, "name": "Çatı Botanik Bahçesi & Teras"},
		"luxury_lobby": {"cost": 35000, "name": "Lüks Mermer Lobi & Resepsiyon"},
		"solar_energy": {"cost": 30000, "name": "Çatı Güneş Enerji Panelleri"},
		"thermal_insulation": {"cost": 32000, "name": "Dış Cephe Yalıtımı & Cam Kaplama"},
		"gym_fitness": {"cost": 38000, "name": "Apartman Spor Salonu & Lounge"},
		"ev_parking": {"cost": 25000, "name": "Kapalı Otopark & Şarj İstasyonu"}
	}
	
	if not catalog.has(upgrade_key):
		return false
	
	var item = catalog[upgrade_key]
	if spend_money(item["cost"], item["name"] + " Satın Alımı"):
		prestige_upgrades_owned[upgrade_key] = true
		modify_reputation(6.0)
		recalculate_building_stars()
		prestige_upgrades_changed.emit()
		if building_controller != null:
			building_controller.queue_redraw()
		push_notification(
			"🏆 Bina Prestiji Arttı!",
			"%s tamamlandı! Bina skor puanı yükseldi ve sonraki yıl yapabileceğiniz kira zammı tavanı arttı." % item["name"],
			false
		)
		return true
	return false

# --- ASANSÖR İNŞAAT & KAT UZATMA SİSTEMİ ---
func get_elevator_extension_cost(target_floor: int) -> int:
	# Asansör kulesi ve ray montajı çok maliyetlidir!
	return 26000 + (target_floor * 14000)

func extend_elevator_to_floor(target_floor: int) -> bool:
	if target_floor <= elevator_max_floor:
		return false
	var cost: int = get_elevator_extension_cost(target_floor)
	if not spend_money(cost, "Asansörü %d. Kata Uzatma İnşaatı" % target_floor):
		return false
	
	elevator_max_floor = target_floor
	service_points_changed.emit()
	recalculate_building_stars()
	if building_controller != null:
		building_controller.queue_redraw()
		for fl in building_controller.floors:
			fl.queue_redraw()
	
	push_notification(
		"🛗 Asansör %d. Kata Uzatıldı!",
		"Asansör kabini ve rayları %d. kata kadar genişletildi. Artık bu kattaki sakinler merdiven tırmanmak zorunda kalmayacak ve memnuniyetleri artacak!",
		false
	)
	return true

# --- SKOR VE KİRA ZAMMI / ÖDEME GÜCÜ RİSK ANALİZİ ---
func recalculate_building_stars() -> void:
	if building_controller == null:
		return
	var infra_score: float = building_controller.get_infrastructure_quality_ratio()
	var rep_score: float = neighborhood_reputation / 100.0
	var sec_score: float = clampf(float(security_level) / 3.0, 0.0, 1.0)
	
	var service_score: float = 0.0
	if is_heating_sufficient(): service_score += 0.28
	if is_water_pump_sufficient(): service_score += 0.28
	if is_power_grid_sufficient(): service_score += 0.28
	if fiber_internet_active: service_score += 0.16
	
	# Satın alınan prestij unsurlarının skor bonusu
	var prestige_bonus: float = 0.0
	if prestige_upgrades_owned.get("rooftop_terrace", false): prestige_bonus += 0.40
	if prestige_upgrades_owned.get("luxury_lobby", false): prestige_bonus += 0.50
	if prestige_upgrades_owned.get("solar_energy", false): prestige_bonus += 0.40
	if prestige_upgrades_owned.get("thermal_insulation", false): prestige_bonus += 0.50
	if prestige_upgrades_owned.get("gym_fitness", false): prestige_bonus += 0.50
	if prestige_upgrades_owned.get("ev_parking", false): prestige_bonus += 0.40
	
	# MEMNUNİYET VE ASANSÖRSÜZLÜK ETKİSİ
	var total_floors: int = building_controller.floors.size()
	var uncovered_floors: int = maxi(0, total_floors - elevator_max_floor)
	var elevator_penalty: float = float(uncovered_floors) * 0.25 # Asansörsüz her kat doğrudan -0.25★ kırar
	
	var avg_happiness: float = 75.0
	var occ_slots = building_controller.get_all_occupied_slots()
	if not occ_slots.is_empty():
		var sum_h: float = 0.0
		for s in occ_slots:
			sum_h += s.tenant_profile.happiness
		avg_happiness = sum_h / float(occ_slots.size())
	
	# Kiracıların ortalama mutluluğu (50 altı memnuniyetsizlik cezası verir, 75 üstü skor bonusu sağlar)
	var happiness_mod: float = (avg_happiness - 50.0) / 70.0
	
	var raw_stars: float = 0.8 + (infra_score * 1.0) + (service_score * 1.0) + (rep_score * 0.6) + (sec_score * 0.3) + prestige_bonus + (happiness_mod * 0.6) - elevator_penalty
	building_star_rating = snappedf(clampf(raw_stars, 1.0, 5.0), 0.1)
	star_rating_changed.emit(building_star_rating)
	
	var base_demand: float = (building_star_rating / 5.0) * 55.0 + (service_score * 30.0) + (rep_score * 15.0)
	var abandonment_penalty: float = float(recent_abandonments_count) * 14.0
	if building_controller.is_elevator_broken: base_demand -= 18.0
	if building_controller.garbage_level > 50.0: base_demand -= 20.0
	if uncovered_floors > 0: base_demand -= float(uncovered_floors) * 6.0 # Asansörsüz katlar kiralama talebini düşürür
	
	rental_demand_chance = clampf(base_demand - abandonment_penalty, 5.0, 100.0)
	rental_demand_changed.emit(rental_demand_chance)

func get_max_annual_rent_hike_percent() -> float:
	# 1.0★ Skor -> %15 zam tavanı
	# 5.0★ Skor -> %85 zam tavanı!
	return 0.15 + ((building_star_rating - 1.0) * 0.175)

# ZAM ÖNCESİ KİRACI ÖDEME GÜCÜ SİMÜLASYONU VE RİSK ANALİZİ
func analyze_rent_hike_risk(hike_percent: float) -> Dictionary:
	var safe_count: int = 0
	var stressed_count: int = 0
	var bankrupt_count: int = 0
	var victims: Array[String] = []
	
	if building_controller != null:
		for s in building_controller.get_all_occupied_slots():
			var tp: TenantProfile = s.tenant_profile
			var simulated_rent: int = int(round(float(s.monthly_rent) * (1.0 + hike_percent)))
			var sim_obligation: int = simulated_rent + s.monthly_dues
			var tier: int = tp.get_affordability_tier(sim_obligation)
			
			match tier:
				0: safe_count += 1
				1: stressed_count += 1
				2:
					bankrupt_count += 1
					victims.append(tp.full_name)
	
	return {
		"safe": safe_count,
		"stressed": stressed_count,
		"bankrupt": bankrupt_count,
		"victims": victims
	}

func apply_annual_rent_hike(hike_percent: float, only_affordable: bool = false) -> void:
	if building_controller == null:
		return
	
	var applied_count: int = 0
	var defaulted_tenants: Array[String] = []
	
	for s in building_controller.get_all_occupied_slots():
		var tp: TenantProfile = s.tenant_profile
		var new_rent: int = int(round(float(s.monthly_rent) * (1.0 + hike_percent)))
		var new_obligation: int = new_rent + s.monthly_dues
		var tier: int = tp.get_affordability_tier(new_obligation)
		
		# Eğer sadece ödeme gücü yetenler seçildiyse, bütçesi yetmeyen kiracı korunur
		if only_affordable and tier == 2:
			continue
		
		s.monthly_rent = new_rent
		applied_count += 1
		
		if tier == 0:
			tp.happiness = maxf(0.0, tp.happiness - 5.0)
		elif tier == 1:
			tp.happiness = maxf(0.0, tp.happiness - 16.0)
		elif tier == 2:
			# Kiracının bütçesi iflas eder!
			tp.happiness = maxf(0.0, tp.happiness - 32.0)
			defaulted_tenants.append(tp.full_name)
		
		s.queue_redraw()
	
	if defaulted_tenants.is_empty():
		push_notification(
			"Kira Zammı Uygulandı (%%%.0f)" % (hike_percent * 100.0),
			"%.1f★ bina skoruna dayanarak %d daireye zam yapıldı. Kiracıların ödeme gücü yeterli." % [building_star_rating, applied_count],
			false
		)
	else:
		push_notification(
			"⚠️ FAHİŞ ZAM KRİZİ! (%d Kiracı Karşılayamıyor)" % defaulted_tenants.size(),
			"%s vb. kiracıların maaşı bu zammı karşılamaya yetmiyor! Borç biriktirecek veya apartmanı terk edecekler!" % [
				", ".join(defaulted_tenants.slice(0, 2))
			],
			true
		)

func register_tenant_abandonment(tenant_name: String, reason: String) -> void:
	recent_abandonments_count += 1
	modify_reputation(-6.0)
	recalculate_building_stars()
	push_notification(
		"🏃 KİRACI APARTMANI TERK ETTİ!",
		"%s (%s) yüzünden evi boşalttı! Apartmanın kiralama şansı (%%%d) ve itibarı düştü!" % [
			tenant_name,
			reason,
			int(rental_demand_chance)
		],
		true
	)

func upgrade_service_point(service_type: String) -> bool:
	var cost: int = 0
	match service_type:
		"heating":
			cost = heating_level * 16000
			if spend_money(cost, "Merkezi Kazan Kapasite Artışı (Sv.%d)" % (heating_level + 1)):
				heating_level += 1
				heating_active = true
				service_points_changed.emit()
				recalculate_building_stars()
				return true
		"water":
			cost = water_pump_level * 14000
			if spend_money(cost, "Su Hidroforu Kapasite Artışı (Sv.%d)" % (water_pump_level + 1)):
				water_pump_level += 1
				water_pump_active = true
				service_points_changed.emit()
				recalculate_building_stars()
				return true
		"power":
			cost = power_grid_level * 15000
			if spend_money(cost, "Elektrik Trafosu Kapasite Artışı (Sv.%d)" % (power_grid_level + 1)):
				power_grid_level += 1
				power_grid_active = true
				service_points_changed.emit()
				recalculate_building_stars()
				return true
	return false

func skip_to_end_of_month() -> void:
	current_day = DAYS_PER_MONTH
	current_hour = 23
	_advance_hour()

func add_money(amount: int, reason: String = "") -> void:
	money += amount
	money_changed.emit(money, amount, reason)

func spend_money(amount: int, reason: String = "") -> bool:
	if money < amount:
		push_notification("Yetersiz Bakiye!", "%s için %d TL gerekiyor (Mevcut: %d TL)." % [reason, amount, money], true)
		return false
	money -= amount
	money_changed.emit(money, -amount, reason)
	return true

func spend_money_forced(amount: int, reason: String = "") -> void:
	money -= amount
	money_changed.emit(money, -amount, reason)

func modify_reputation(delta_rep: float) -> void:
	neighborhood_reputation = clampf(neighborhood_reputation + delta_rep, 0.0, 100.0)
	reputation_changed.emit(neighborhood_reputation)
	recalculate_building_stars()

func upgrade_security() -> bool:
	if security_level >= 3:
		push_notification("Güvenlik Maksimum", "Apartman güvenliği zaten en üst seviyede (Seviye 3).", false)
		return false
	var upgrade_cost: int = security_level * 18000
	if spend_money(upgrade_cost, "Güvenlik Sistemi Seviye %d" % (security_level + 1)):
		security_level += 1
		modify_reputation(8.0)
		security_level_changed.emit(security_level)
		recalculate_building_stars()
		push_notification(
			"Güvenlik Yükseltildi!",
			"Güvenlik Seviye %d oldu. Hırsızlık riski düştü ve kiralama cazibesi arttı!" % security_level,
			false
		)
		return true
	return false

func push_notification(title: String, message: String, is_urgent: bool = false) -> void:
	var entry := {
		"date": "G%02d/A%02d/Y%d %02d:00" % [current_day, current_month, current_year, current_hour],
		"title": title,
		"message": message,
		"is_urgent": is_urgent
	}
	notification_history.push_front(entry)
	if notification_history.size() > 35:
		notification_history.pop_back()
	notification_pushed.emit(title, message, is_urgent)

var _cached_light_tex: GradientTexture2D = null

func get_radial_light_texture(size: int = 256) -> GradientTexture2D:
	if _cached_light_tex != null:
		return _cached_light_tex
	var grad := Gradient.new()
	grad.colors = PackedColorArray([Color(1.0, 1.0, 1.0, 1.0), Color(1.0, 1.0, 1.0, 0.0)])
	grad.offsets = PackedFloat32Array([0.0, 1.0])
	var grad_tex := GradientTexture2D.new()
	grad_tex.gradient = grad
	grad_tex.fill = GradientTexture2D.FILL_RADIAL
	grad_tex.fill_from = Vector2(0.5, 0.5)
	grad_tex.fill_to = Vector2(0.5, 0.0)
	grad_tex.width = size
	grad_tex.height = size
	_cached_light_tex = grad_tex
	return _cached_light_tex
