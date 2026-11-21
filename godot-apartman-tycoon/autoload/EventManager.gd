extends Node

enum EventType {
	ELEVATOR_BREAKDOWN,
	PLUMBING_LEAK,
	POWER_OUTAGE,
	GARBAGE_OVERFLOW,
	NOISY_PARTY,
	PET_COMPLAINT,
	BURGLARY,
	FIRE_OUTBREAK,
	CLUMSY_FLOOD,
	MUNICIPAL_SAFETY_FINE
}

signal event_triggered(event_type: EventType, target_slot: Node)
signal infrastructure_updated()
signal safety_upgrades_changed()

# --- AŞINMA VE YIPRANMA ORANLARI (%0 - %100) ---
# Bakım yapılmadıkça doğal olarak yavaşça aşınır. Aşınma %60'ı geçtikçe arıza riski katlanarak patlar!
var elevator_wear: float = 8.0
var plumbing_wear: float = 12.0
var electrical_wear: float = 6.0
var heating_wear: float = 10.0

# --- GÜVENLİK VE ÖNLEYİCİ TEDBİR DONANIMLARI ---
var has_cctv_network: bool = false # Hırsızlık riskini %75 keser
var has_fire_sprinklers: bool = false # Yangın hasarını %80 keser, yayılmayı önler
var has_disaster_insurance: bool = false # Aylık 1200 TL, yangın ve büyük arızalarda hasarın %80'ini sigorta öder!

const ELEVATOR_REPAIR_COST: int = 4500
const PLUMBING_REPAIR_COST: int = 2500
const POWER_REPAIR_COST: int = 2000
const GARBAGE_CLEAN_COST: int = 1200
const PREVENTATIVE_MAINTENANCE_COST: int = 3500

func _ready() -> void:
	GameManager.day_passed.connect(_on_day_passed)
	GameManager.month_ended.connect(_on_month_ended)

func _on_month_ended(_month: int, _year: int) -> void:
	# Afet ve Yangın Sigortası aylık primi
	if has_disaster_insurance:
		GameManager.spend_money_forced(1200, "Aylık Bina Afet & Yangın Sigortası Primi")

func _on_day_passed(_day: int, _month: int, _year: int) -> void:
	var bld = GameManager.building_controller
	if bld == null:
		return
	
	# 1. Doğal Günlük Aşınma Tıkı (Dolu daire sayısı ve kullanım yoğunluğuna göre organik artar)
	var occ_count: int = bld.get_all_occupied_slots().size()
	var usage_mult: float = 1.0 + (float(occ_count) * 0.08)
	
	elevator_wear = minf(100.0, elevator_wear + randf_range(0.15, 0.35) * usage_mult)
	plumbing_wear = minf(100.0, plumbing_wear + randf_range(0.12, 0.30) * usage_mult)
	electrical_wear = minf(100.0, electrical_wear + randf_range(0.10, 0.28) * usage_mult)
	heating_wear = minf(100.0, heating_wear + randf_range(0.10, 0.25) * usage_mult)
	
	# 2. Çöp birikimi
	var daily_trash_add: float = float(occ_count) * 2.5
	if bld.has_janitor:
		bld.garbage_level = maxf(0.0, bld.garbage_level + daily_trash_add - 12.0)
	else:
		bld.garbage_level = minf(100.0, bld.garbage_level + daily_trash_add + 4.0)
		if bld.garbage_level >= 65.0 and randf() < 0.20:
			GameManager.push_notification(
				"Çöp ve Koku Sorunu!",
				"Kapıcı çalışmadığı için apartmanı çöp götürüyor (%%%d). Kiracılar mutsuz oluyor!" % int(bld.garbage_level),
				true
			)
	
	infrastructure_updated.emit()
	
	# 3. Organik ve Olasılıklı Olay Motoru
	_simulate_organic_hazards()

func _simulate_organic_hazards() -> void:
	var bld = GameManager.building_controller
	if bld == null:
		return
	var occupied: Array = bld.get_all_occupied_slots()
	
	# ASANSÖR ARIZASI RİSKİ (Aşınma karesel etki eder: %20 aşınmada %0.4 iken, %80 aşınmada %16 günlük riske çıkar!)
	if not bld.is_elevator_broken and bld.floors.size() > 1:
		var elev_risk: float = pow(elevator_wear / 100.0, 2.5) * 0.35
		if randf() < elev_risk:
			bld.is_elevator_broken = true
			bld.queue_redraw()
			GameManager.recalculate_building_stars()
			infrastructure_updated.emit()
			event_triggered.emit(EventType.ELEVATOR_BREAKDOWN, null)
			GameManager.push_notification(
				"⚠️ Asansör Halatı Aşındı ve Arızalandı!",
				"Düzenli bakım yapılmadığı için asansör arızalandı! Aşınma: %%%d. Üst kat kiracıları merdiven çıkmaktan mutsuz." % int(elevator_wear),
				true
			)
			return
	
	if occupied.is_empty():
		return
	
	# TESİSAT SU PATLAĞI RİSKİ (Tesisat aşınmasına bağlı organik risk)
	var plumb_risk: float = pow(plumbing_wear / 100.0, 2.3) * 0.32
	if randf() < plumb_risk:
		var target_slot = occupied[randi() % occupied.size()]
		if not target_slot.has_plumbing_leak:
			target_slot.has_plumbing_leak = true
			target_slot.queue_redraw()
			event_triggered.emit(EventType.PLUMBING_LEAK, target_slot)
			GameManager.push_notification(
				"💧 Tesisat Aşınması: Su Borusu Patladı!",
				"%d. Kat Daire #%d tesisatında boru patladı! Aşınma: %%%d." % [target_slot.floor_number, target_slot.slot_index + 1, int(plumbing_wear)],
				true
			)
			return
	
	# ELEKTRİK / TRAFO ARIZASI RİSKİ
	var elec_risk: float = pow(electrical_wear / 100.0, 2.3) * 0.28
	if randf() < elec_risk:
		var target_slot = occupied[randi() % occupied.size()]
		if not target_slot.has_power_outage:
			target_slot.has_power_outage = true
			target_slot.queue_redraw()
			event_triggered.emit(EventType.POWER_OUTAGE, target_slot)
			GameManager.push_notification(
				"⚡ Elektrik Panosu Yandı!",
				"%d. Kat Daire #%d sigorta kutusu aşırı yükten eridi! Aşınma: %%%d." % [target_slot.floor_number, target_slot.slot_index + 1, int(electrical_wear)],
				true
			)
			return
	
	# SAKAR VE DİKKATSİZ KOMŞU OLAYLARI (Unattended stove, open faucet)
	var clumsy_tenants: Array = occupied.filter(func(s): return s.tenant_profile != null and s.tenant_profile.is_clumsy)
	if not clumsy_tenants.is_empty() and randf() < 0.12:
		var clumsy_slot = clumsy_tenants[randi() % clumsy_tenants.size()]
		var roll_accident: float = randf()
		
		# Kaza 1: Musluğu açık unutup alt katın tavanını akıtma!
		if roll_accident < 0.55 and clumsy_slot.floor_number > 1:
			var downstairs_slot = bld.get_slot_directly_below(clumsy_slot)
			clumsy_slot.has_plumbing_leak = true
			clumsy_slot.queue_redraw()
			if downstairs_slot != null:
				downstairs_slot.has_ceiling_leak = true
				if downstairs_slot.tenant_profile != null:
					downstairs_slot.tenant_profile.happiness = maxf(0.0, downstairs_slot.tenant_profile.happiness - 18.0)
				downstairs_slot.queue_redraw()
			event_triggered.emit(EventType.CLUMSY_FLOOD, clumsy_slot)
			GameManager.push_notification(
				"🚿 Sakar Komşu Kazası: Su Taştı!",
				"%s (%d. Kat) banyoda musluğu açık unuttu! Alt kattaki komşunun tavanı aktı ve tartışma çıktı." % [
					clumsy_slot.tenant_profile.full_name,
					clumsy_slot.floor_number
				],
				true
			)
			return
		
		# Kaza 2: Ocakta tencere / prizde ütü unutma -> YANGIN TEHLİKESİ!
		else:
			trigger_fire_in_apartment(clumsy_slot, "Dikkatsizce ocakta unutulan tencere")
			return
	
	# HIRSIZLIK OLAYI (Kamera ve Güvenlik Seviyesine göre organik olasılık)
	var burglary_base_chance: float = 0.04
	if has_cctv_network:
		burglary_base_chance *= 0.25 # Kamera varsa %75 düşer
	if GameManager.security_level == 2:
		burglary_base_chance *= 0.50
	elif GameManager.security_level == 3:
		burglary_base_chance = 0.002 # 7/24 Güvenlikte sıfıra yakın!
	
	if randf() < burglary_base_chance:
		var victim = occupied[randi() % occupied.size()]
		victim.tenant_profile.happiness = maxf(0.0, victim.tenant_profile.happiness - 24.0)
		var stolen_amount: int = mini(victim.tenant_profile.savings, 12000)
		victim.tenant_profile.savings -= stolen_amount
		GameManager.modify_reputation(-12.0)
		victim.queue_redraw()
		event_triggered.emit(EventType.BURGLARY, victim)
		
		if has_cctv_network:
			var recovered: int = int(float(stolen_amount) * 0.65)
			victim.tenant_profile.savings += recovered
			GameManager.push_notification(
				"📹 Hırsızlık Kameraya Yakalandı!",
				"%s dairesine giren hırsız CCTV kameraları sayesinde yakalandı! Çalınan paranın bir kısmı (%d TL) polisle kurtarıldı." % [
					victim.tenant_profile.full_name,
					recovered
				],
				false
			)
		else:
			GameManager.push_notification(
				"🚨 HIRSIZLIK: Güvenlik Kamerası Yok!",
				"%s (%d. Kat) dairesine hırsız girdi! Kamera ve güvenlik olmadığı için hırsız kaçtı. Mahalle itibarı darbe aldı." % [
					victim.tenant_profile.full_name,
					victim.floor_number
				],
				true
			)
		return
	
	# BELEDİYE YANGIN & ZABITA DENETİMİ (Yangın tertibatı eksikse ani ceza!)
	if randf() < 0.04 and not has_fire_sprinklers:
		var fine_amount: int = 8500
		GameManager.spend_money_forced(fine_amount, "Belediye Yangın Güvenlik Denetim Cezası")
		GameManager.modify_reputation(-8.0)
		event_triggered.emit(EventType.MUNICIPAL_SAFETY_FINE, null)
		GameManager.push_notification(
			"📋 ZABITA DENETİMİ & CEZA!",
			"Belediye itfaiye ekipleri binayı denetledi! Yangın dedektörü ve yangın tüpü tertibatı eksik olduğu için %d TL ceza kesildi." % fine_amount,
			true
		)

func trigger_fire_in_apartment(slot: Node, fire_cause: String) -> void:
	if slot == null or slot.is_on_fire or slot.is_charred_burnt:
		return
	slot.is_on_fire = true
	slot.queue_redraw()
	event_triggered.emit(EventType.FIRE_OUTBREAK, slot)
	
	if has_fire_sprinklers:
		# Yağmurlama sistemi varsa anında söner!
		slot.is_on_fire = false
		slot.has_plumbing_leak = true # Suyla söndüğü için hafif su lekesi kalır
		var cleaning_cost: int = 2400
		GameManager.spend_money_forced(cleaning_cost, "Sprinkler Sonrası Yangın Temizliği")
		if slot.tenant_profile != null:
			slot.tenant_profile.happiness = maxf(0.0, slot.tenant_profile.happiness - 12.0)
		slot.queue_redraw()
		GameManager.push_notification(
			"🧯 YANGIN SÖNDÜRÜLDÜ (SPRİNKLER DEVREDE!)",
			"%s nedeniyle %d. Kat Daire #%d'de yangın çıktı! Otomatik yangın dedektörü ve yağmurlama sistemi devreye girerek faciayı önledi (%d TL temizlik masrafı)." % [
				fire_cause,
				slot.floor_number,
				slot.slot_index + 1,
				cleaning_cost
			],
			false
		)
	else:
		# Yangın dedektörü ve sprinkler YOKSA daire kül olur!
		slot.is_on_fire = false
		slot.is_charred_burnt = true
		var base_damage_cost: int = 26000
		var actual_cost: int = base_damage_cost
		
		if has_disaster_insurance:
			actual_cost = int(float(base_damage_cost) * 0.20) # Sigorta %80'ini karşılar!
			GameManager.spend_money_forced(actual_cost, "Yangın Hasar Katkı Payı (Sigorta Kalanı)")
			GameManager.push_notification(
				"🔥 YANGIN FACİASI (SİGORTA HASARI KARŞILADI!)",
				"%s nedeniyle %d. Kat Daire #%d yandı! %d TL hasarın %%%d'ini afet sigortası karşıladı (Ödenen: %d TL)." % [
					fire_cause,
					slot.floor_number,
					slot.slot_index + 1,
					base_damage_cost,
					80,
					actual_cost
				],
				true
			)
		else:
			GameManager.spend_money_forced(actual_cost, "Yangın Söndürme ve Hasar Maliyeti")
			GameManager.modify_reputation(-20.0)
			GameManager.push_notification(
				"🚨 BÜYÜK YANGIN FACİASI (SİGORTA VE SPRİNKLER YOK!)",
				"%s nedeniyle %d. Kat Daire #%d kül oldu! Yangın tertibatı ve sigorta olmadığı için %d TL cebinizden gitti ve itibarınız çöktü!" % [
					fire_cause,
					slot.floor_number,
					slot.slot_index + 1,
					actual_cost
				],
				true
			)
		
		if slot.tenant_profile != null:
			slot.evict_or_vacate_tenant("Yangın felaketi sonrası daire kullanılamaz hale geldi!")
		slot.queue_redraw()

# --- ÖNLEYİCİ BAKIM VE GÜVENLİK DONANIMLARI SATIN ALMA ---
func perform_preventative_maintenance() -> bool:
	if not GameManager.spend_money(PREVENTATIVE_MAINTENANCE_COST, "Genel Önleyici Tesisat & Asansör Bakımı"):
		return false
	elevator_wear = 2.0
	plumbing_wear = 4.0
	electrical_wear = 3.0
	heating_wear = 3.0
	infrastructure_updated.emit()
	GameManager.push_notification(
		"🔧 Önleyici Bakım Tamamlandı",
		"Asansör motoru yağlandı, elektrik panosu kontrol edildi ve su vanaları yenilendi. Aşınma oranları sıfırlandı; uzun süre arıza yaşanmayacak!",
		false
	)
	return true

func buy_cctv_network() -> bool:
	if has_cctv_network:
		return false
	if GameManager.spend_money(12000, "CCTV Güvenlik Kamera Ağı"):
		has_cctv_network = true
		GameManager.modify_reputation(6.0)
		safety_upgrades_changed.emit()
		GameManager.push_notification("📹 Güvenlik Kameraları Kuruldu", "Tüm katlara ve bina girişine HD kameralar takıldı. Hırsızlık riski %75 azaldı!", false)
		return true
	return false

func buy_fire_sprinklers() -> bool:
	if has_fire_sprinklers:
		return false
	if GameManager.spend_money(16000, "Yangın Dedektörü & Sprinkler Yağmurlama"):
		has_fire_sprinklers = true
		GameManager.modify_reputation(8.0)
		safety_upgrades_changed.emit()
		GameManager.push_notification("🧯 Yangın Yağmurlama Sistemi Kuruldu", "Dairelere ve şaftlara duman dedektörleri ve otomatik su püskürtücüler yerleştirildi. Yangın hasarları önlendi!", false)
		return true
	return false

func toggle_disaster_insurance() -> void:
	has_disaster_insurance = not has_disaster_insurance
	safety_upgrades_changed.emit()
	if has_disaster_insurance:
		GameManager.push_notification("📑 Afet & Yangın Sigortası Başlatıldı", "Aylık 1200 TL primle tüm yangın ve su patlağı hasarlarının %80'i sigorta güvencesinde.", false)
	else:
		GameManager.push_notification("Afet Sigortası İptal Edildi", "Bina sigorta teminatından çıkarıldı.", false)

# --- KLASİK ONARIM FONKSİYONLARI ---
func repair_elevator() -> bool:
	var bld = GameManager.building_controller
	if bld == null or not bld.is_elevator_broken:
		return false
	if GameManager.spend_money(ELEVATOR_REPAIR_COST, "Asansör Onarımı"):
		bld.is_elevator_broken = false
		elevator_wear = 5.0
		bld.queue_redraw()
		GameManager.recalculate_building_stars()
		infrastructure_updated.emit()
		GameManager.push_notification("Asansör Onarıldı", "Asansör halatı yenilendi ve asansör çalışır duruma getirildi.", false)
		return true
	return false

func clean_building_garbage() -> bool:
	var bld = GameManager.building_controller
	if bld == null or bld.garbage_level <= 1.0:
		return false
	if GameManager.spend_money(GARBAGE_CLEAN_COST, "Detaylı Apartman Temizliği"):
		bld.garbage_level = 0.0
		bld.queue_redraw()
		GameManager.recalculate_building_stars()
		infrastructure_updated.emit()
		GameManager.push_notification("Apartman Temizlendi", "Tüm katların çöpleri toplandı, bina puanı yükseldi.", false)
		return true
	return false

func repair_plumbing(slot: Node) -> bool:
	if slot == null:
		return false
	if slot.has_plumbing_leak or slot.get("has_ceiling_leak"):
		if GameManager.spend_money(PLUMBING_REPAIR_COST, "%d. Kat Tesisat Tamiri" % slot.floor_number):
			slot.has_plumbing_leak = false
			slot.has_ceiling_leak = false
			plumbing_wear = maxf(5.0, plumbing_wear - 15.0)
			if slot.tenant_profile != null:
				slot.tenant_profile.happiness = minf(100.0, slot.tenant_profile.happiness + 10.0)
			slot.queue_redraw()
			GameManager.push_notification("Tesisat Tamir Edildi", "%d. Kat Daire #%d su sızıntısı giderildi." % [slot.floor_number, slot.slot_index + 1], false)
			return true
	return false

func repair_power(slot: Node) -> bool:
	if slot == null or not slot.has_power_outage:
		return false
	if GameManager.spend_money(POWER_REPAIR_COST, "%d. Kat Elektrik Tamiri" % slot.floor_number):
		slot.has_power_outage = false
		electrical_wear = maxf(4.0, electrical_wear - 15.0)
		if slot.tenant_profile != null:
			slot.tenant_profile.happiness = minf(100.0, slot.tenant_profile.happiness + 10.0)
		slot.queue_redraw()
		GameManager.push_notification("Elektrik Onarıldı", "%d. Kat Daire #%d elektriği verildi." % [slot.floor_number, slot.slot_index + 1], false)
		return true
	return false

func warn_noisy_party(slot: Node) -> void:
	if slot == null or not slot.has_noisy_party:
		return
	slot.has_noisy_party = false
	if slot.tenant_profile != null:
		slot.tenant_profile.happiness = maxf(0.0, slot.tenant_profile.happiness - 6.0)
	slot.queue_redraw()
	GameManager.push_notification("Gürültü Uyarısı Yapıldı", "%s partiyi sonlandırdı, komşular rahatladı." % slot.tenant_profile.full_name, false)
