extends Node

signal eviction_action_performed(slot: Node, action_name: String)
signal police_raid_occurred(crime_description: String)

const NOTARY_WARNING_COST: int = 1800
const EVICTION_LAWSUIT_COST: int = 14000 # Avukat + Mahkeme masrafı
const LAWSUIT_DURATION_MONTHS: int = 3
const THUG_PRESSURE_COST: int = 9000
const POLICE_RAID_FINE: int = 28000

# ==============================================================================
# 1. YASAL YOLLAR (İHTARNAME & TAHLİYE DAVASI)
# ==============================================================================

func send_notary_warning(slot: Node) -> bool:
	if slot == null or slot.tenant_profile == null:
		return false
	var tp: TenantProfile = slot.tenant_profile
	if tp.received_notary_warning:
		GameManager.push_notification("İhtarname Zaten Gönderildi", "%s için resmi noter ihtarnamesi zaten mevcut." % tp.full_name, false)
		return false
	
	if not GameManager.spend_money(NOTARY_WARNING_COST, "Noter İhtarnamesi (%s)" % tp.full_name):
		return false
	
	tp.received_notary_warning = true
	tp.happiness = maxf(0.0, tp.happiness - 15.0)
	
	var obligation: int = slot.monthly_rent + slot.monthly_dues
	if tp.unpaid_months_streak > 0 and tp.savings >= obligation:
		tp.savings -= obligation
		tp.unpaid_months_streak -= 1
		tp.total_debt = maxi(0, tp.total_debt - obligation)
		GameManager.add_money(obligation, "%s İhtar Sonrası Kira Tahsilatı" % tp.full_name)
		GameManager.push_notification(
			"İhtarname Sonuç Verdi!",
			"%s noter ihtarnamesinden çekinerek gecikmiş %d TL borcunu ödedi." % [tp.full_name, obligation],
			false
		)
	else:
		GameManager.push_notification(
			"Resmi İhtarname Tebliğ Edildi",
			"%s ihtarnameyi teslim aldı. Kira gecikmesi 3 aya ulaştığında tahliye davası açabilirsiniz." % tp.full_name,
			false
		)
	
	slot.queue_redraw()
	eviction_action_performed.emit(slot, "notary_warning")
	return true

func file_eviction_lawsuit(slot: Node) -> bool:
	if slot == null or slot.tenant_profile == null:
		return false
	var tp: TenantProfile = slot.tenant_profile
	
	if tp.active_eviction_lawsuit:
		GameManager.push_notification("Dava Devam Ediyor", "%s için tahliye davası zaten sürüyor (%d ay kaldı)." % [tp.full_name, tp.lawsuit_months_remaining], false)
		return false
	
	if tp.unpaid_months_streak < 3 and not (tp.received_notary_warning and tp.unpaid_months_streak >= 1):
		GameManager.push_notification(
			"Yasal Tahliye Şartı Oluşmadı!",
			"Tahliye davası açabilmek için kiracının 3 ay üst üste ödeme yapmaması veya ihtarnameye rağmen geciktirmesi gerekir (Mevcut gecikme: %d ay)." % tp.unpaid_months_streak,
			true
		)
		return false
	
	if not GameManager.spend_money(EVICTION_LAWSUIT_COST, "Tahliye Davası (Avukat + Mahkeme)"):
		return false
	
	tp.active_eviction_lawsuit = true
	tp.lawsuit_months_remaining = LAWSUIT_DURATION_MONTHS
	tp.happiness = maxf(0.0, tp.happiness - 25.0)
	
	GameManager.push_notification(
		"Yasal Tahliye Davası Açıldı!",
		"%s aleyhine avukat aracılığıyla dava açıldı (%d TL). Mahkeme süreci %d ay sürecek." % [
			tp.full_name,
			EVICTION_LAWSUIT_COST,
			LAWSUIT_DURATION_MONTHS
		],
		false
	)
	slot.queue_redraw()
	eviction_action_performed.emit(slot, "lawsuit")
	return true

# ==============================================================================
# 2. YASAL OLMAYAN / KARANLIK YOLLAR (RİSKLİ MÜDAHALELER)
# ==============================================================================

func toggle_withhold_janitor(slot: Node) -> void:
	if slot == null or slot.tenant_profile == null:
		return
	var tp: TenantProfile = slot.tenant_profile
	tp.janitor_withheld = not tp.janitor_withheld
	if tp.janitor_withheld:
		tp.happiness = maxf(0.0, tp.happiness - 10.0)
		GameManager.modify_reputation(-2.0)
		GameManager.push_notification(
			"Karanlık Yöntem: Kapıcı Ambargosu",
			"Kapıcıya %s dairesinin çöpünü almama ve servis yapmama talimatı verdiniz. Kiracı her gün mutsuz olacak." % tp.full_name,
			false
		)
	else:
		GameManager.push_notification(
			"Kapıcı Hizmeti Normale Döndü",
			"%s dairesine kapıcı hizmeti yeniden başlatıldı." % tp.full_name,
			false
		)
	slot.queue_redraw()
	eviction_action_performed.emit(slot, "withhold_janitor")

func sabotage_utilities(slot: Node) -> void:
	if slot == null or slot.tenant_profile == null:
		return
	var tp: TenantProfile = slot.tenant_profile
	slot.has_plumbing_leak = true
	slot.has_power_outage = true
	tp.happiness = maxf(0.0, tp.happiness - 35.0)
	GameManager.modify_reputation(-6.0)
	
	GameManager.push_notification(
		"Karanlık Yöntem: Tesisat ve Elektrik Sabotajı!",
		"Gece gizlice %s dairesinin vanalarını ve sigortasını bozdunuz! Mutluluğu hızla çöküyor." % tp.full_name,
		true
	)
	
	_roll_police_raid_risk(0.18, "%s dairesine yapılan kasıtlı tesisat sabotajı tespit edildi" % tp.full_name)
	
	if tp != null and tp.happiness <= 5.0:
		slot.evict_or_vacate_tenant("Sabotajlar yüzünden yaşanmaz hale gelen daireyi terk etti!")
	else:
		slot.queue_redraw()
	eviction_action_performed.emit(slot, "sabotage")

func noise_harassment(slot: Node) -> void:
	if slot == null or slot.tenant_profile == null:
		return
	var tp: TenantProfile = slot.tenant_profile
	tp.happiness = maxf(0.0, tp.happiness - 28.0)
	GameManager.modify_reputation(-5.0)
	
	if GameManager.building_controller != null:
		GameManager.building_controller.apply_neighbor_noise_penalty(slot, 8.0)
	
	GameManager.push_notification(
		"Karanlık Yöntem: Kasıtlı Gürültü Tacizi",
		"%s dairesinin duvarlarına gece boyu matkap ve yüksek sesle baskı kuruldu!" % tp.full_name,
		true
	)
	
	_roll_police_raid_risk(0.15, "Gece yarısı kasıtlı gürültü ve huzur bozma ihbarı yapıldı")
	
	if slot.tenant_profile != null and slot.tenant_profile.happiness <= 8.0:
		slot.evict_or_vacate_tenant("Gürültü baskısına daha fazla dayanamayıp taşındı!")
	else:
		slot.queue_redraw()
	eviction_action_performed.emit(slot, "noise_harassment")

func hire_suspicious_thugs(slot: Node) -> bool:
	if slot == null or slot.tenant_profile == null:
		return false
	var tp: TenantProfile = slot.tenant_profile
	if not GameManager.spend_money(THUG_PRESSURE_COST, "Şüpheli Tiplerle Baskı Kurma"):
		return false
	
	var target_name: String = tp.full_name
	GameManager.modify_reputation(-16.0)
	
	var raided: bool = _roll_police_raid_risk(
		0.38,
		"%s dairesinin kapısına gönderdiğiniz şüpheli tipler polis tarafından suçüstü yakalandı" % target_name
	)
	
	if raided:
		if randf() < 0.5:
			slot.evict_or_vacate_tenant("Polis baskını ve kargaşa sonrası korkup evi boşalttı.")
		else:
			tp.happiness = 5.0
			slot.queue_redraw()
	else:
		slot.evict_or_vacate_tenant("Şüpheli tiplerin gözdağı vermesi üzerine aynı gün eşyalarını toplayıp kaçtı!")
	
	eviction_action_performed.emit(slot, "hire_thugs")
	return true

func _roll_police_raid_risk(probability: float, crime_description: String) -> bool:
	if randf() < probability:
		GameManager.spend_money_forced(POLICE_RAID_FINE, "Polis Baskını & İdari Para Cezası")
		GameManager.modify_reputation(-18.0)
		police_raid_occurred.emit(crime_description)
		GameManager.push_notification(
			"🚨 POLİS BASKINI VE CEZA!",
			"%s! Apartmana polis baskını düzenlendi, %d TL ceza kesildi ve mahalle itibarınız ağır yara aldı!" % [
				crime_description,
				POLICE_RAID_FINE
			],
			true
		)
		return true
	return false
