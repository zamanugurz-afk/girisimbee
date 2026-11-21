class_name TenantController
extends Node2D

enum RoutineState {
	AT_HOME,
	WALKING_TO_ELEVATOR,
	OUTSIDE,
	RETURNING_HOME,
	SLEEPING
}

enum CarriedItem {
	NONE,
	BRIEFCASE,
	BACKPACK,
	BREAD_BAG,
	COFFEE_CUP,
	STROLLER
}

var profile: TenantProfile = null
var state: RoutineState = RoutineState.AT_HOME
var carried_item: CarriedItem = CarriedItem.NONE

var home_local_pos: Vector2 = Vector2(105, 108)
var elevator_target_local_x: float = -40.0
var floor_number: int = 2

var _anim_time: float = 0.0
var _idle_patrol_x: float = 0.0
var _idle_dir: float = 1.0
var _facing_dir: float = 1.0
var _active_tween: Tween = null
var active_complaint_text: String = ""

# Günlük rastgele saat sapması (Dakika/Saat varyasyonu)
var _daily_time_offset: int = 0

func setup(p_profile: TenantProfile, p_home_pos: Vector2, p_elevator_local_x: float, p_floor: int = 2) -> void:
	profile = p_profile
	home_local_pos = p_home_pos
	elevator_target_local_x = p_elevator_local_x
	floor_number = p_floor
	position = home_local_pos
	_anim_time = randf() * 10.0
	_daily_time_offset = randi() % 2
	
	if profile != null and profile.family_status == TenantProfile.FamilyStatus.MARRIED_WITH_KIDS:
		carried_item = CarriedItem.STROLLER
	
	GameManager.hour_passed.connect(_on_hour_passed)
	GameManager.month_ended.connect(_on_month_ended)
	queue_redraw()

func _process(delta: float) -> void:
	if profile == null or not visible:
		return
	
	_anim_time += delta * 6.5
	
	# Evdeyken oda içinde canlı volta atma / gezinme
	if state == RoutineState.AT_HOME:
		_idle_patrol_x += _idle_dir * 14.0 * delta
		if _idle_patrol_x > 24.0:
			_idle_patrol_x = 24.0
			_idle_dir = -1.0
			_facing_dir = -1.0
		elif _idle_patrol_x < -24.0:
			_idle_patrol_x = -24.0
			_idle_dir = 1.0
			_facing_dir = 1.0
		position.x = home_local_pos.x + _idle_patrol_x
	
	queue_redraw()

func _on_hour_passed(hour: int) -> void:
	if profile == null:
		return
	
	_update_vital_needs(hour)
	_evaluate_daily_schedule(hour)
	queue_redraw()

func _update_vital_needs(hour: int) -> void:
	var is_sleep_time: bool = _is_sleeping_hour(hour)
	
	if is_sleep_time:
		profile.energy = minf(100.0, profile.energy + 8.5)
	else:
		profile.energy = maxf(0.0, profile.energy - 1.6)
	
	# Kış mevsiminde ısıtma yetersizse sağlık ve konfor düşer
	if GameManager.is_winter_month() and not GameManager.is_heating_sufficient():
		profile.health = maxf(10.0, profile.health - 0.7)
		profile.comfort = maxf(10.0, profile.comfort - 1.2)
	
	# Asansörsüzlük ve merdiven tırmanma eziyeti
	if floor_number > GameManager.elevator_max_floor:
		var flights: int = floor_number - GameManager.elevator_max_floor
		profile.energy = maxf(5.0, profile.energy - float(flights) * 0.8)
		profile.comfort = maxf(10.0, profile.comfort - float(flights) * 0.7)
		if profile.archetype == TenantProfile.TenantArchetype.RETIREE:
			profile.health = maxf(10.0, profile.health - 0.5) # Romatizma ağrısı
	
	# 1. Katta dükkanlar varsa sosyal moral artışı
	if GameManager.building_controller != null:
		var shops = GameManager.building_controller.get_all_shop_slots()
		for sh in shops:
			if sh.is_occupied and sh.shop_profile != null:
				profile.social_morale = minf(100.0, profile.social_morale + 0.3)
	
	# Genel mutluluk formülü (Hayati barların dengesi)
	profile.happiness = clampf(
		(profile.health * 0.25) + (profile.energy * 0.20) + (profile.comfort * 0.30) + (profile.social_morale * 0.25),
		0.0,
		100.0
	)

func _is_sleeping_hour(hour: int) -> bool:
	match profile.archetype:
		TenantProfile.TenantArchetype.WORKER:
			return hour >= 23 or hour < 7
		TenantProfile.TenantArchetype.RETIREE:
			return hour >= 22 or hour < 7
		TenantProfile.TenantArchetype.STUDENT:
			return hour >= 2 or hour < 9
		TenantProfile.TenantArchetype.FREELANCER:
			return hour >= 3 or hour < 10
	return hour >= 23 or hour < 7

func _evaluate_daily_schedule(hour: int) -> void:
	var is_weekend: bool = GameManager.is_weekend()
	var sleeping: bool = _is_sleeping_hour(hour)
	
	# 1. UYKU DURUMUNA GEÇİŞ
	if sleeping:
		if state != RoutineState.SLEEPING and state != RoutineState.OUTSIDE:
			state = RoutineState.SLEEPING
			profile.current_activity_title = "😴 Gece Uykusunda"
			profile.current_activity_detail = "Dairesinde uyuyor, enerjisi yenileniyor."
			carried_item = CarriedItem.NONE
			position.x = home_local_pos.x
		return
	
	# Uykudan uyanış
	if state == RoutineState.SLEEPING:
		state = RoutineState.AT_HOME
		profile.current_activity_title = "🌅 Uyandı / Kahvaltı"
		profile.current_activity_detail = "Sabah kalktı, yeni güne hazırlanıyor."
	
	# 2. TİPLEMEYE ÖZEL DOĞAL GÜN DÖNGÜSÜ
	match profile.archetype:
		TenantProfile.TenantArchetype.WORKER:
			_handle_worker_schedule(hour, is_weekend)
		TenantProfile.TenantArchetype.RETIREE:
			_handle_retiree_schedule(hour)
		TenantProfile.TenantArchetype.STUDENT:
			_handle_student_schedule(hour, is_weekend)
		TenantProfile.TenantArchetype.FREELANCER:
			_handle_freelancer_schedule(hour)

func _handle_worker_schedule(hour: int, is_weekend: bool) -> void:
	if not is_weekend and profile.is_employed:
		# Hafta İçi: Sabah Mesaiye Gidiş, Akşam Dönüş
		if hour == 8 and state == RoutineState.AT_HOME:
			var item := CarriedItem.STROLLER if profile.family_status == TenantProfile.FamilyStatus.MARRIED_WITH_KIDS else CarriedItem.BRIEFCASE
			_start_commute(
				"İşe Gidiyor",
				"💼 Hafta içi mesaisi için şirketine gidiyor.",
				item
			)
		elif hour == 18 and state == RoutineState.OUTSIDE:
			_start_return_home(
				"İşten Döndü",
				"Yorucu bir iş gününün ardından salonda dinleniyor."
			)
	else:
		# Hafta Sonu: İşe gitmez! Doğal gezi / fırından sıcak ekmek / teras
		if hour == 10 and state == RoutineState.AT_HOME:
			_start_commute(
				"Fırına İniyor",
				"🥖 Hafta sonu kahvaltısı için 1. kattaki fırından sıcak ekmek alıyor.",
				CarriedItem.BREAD_BAG
			)
		elif hour == 11 and state == RoutineState.OUTSIDE:
			_start_return_home(
				"Hafta Sonu Dinlenmesi",
				"Fırından taze ekmekle döndü, ailesiyle kahvaltı yapıyor."
			)
		elif hour == 15 and state == RoutineState.AT_HOME:
			profile.current_activity_title = "🌿 Dinleniyor / Balkon"
			profile.current_activity_detail = "Hafta sonu balkonunda çay içip dinleniyor."

func _handle_retiree_schedule(hour: int) -> void:
	# Emekli: Mesai yok! Fırın, park yürüyüşü, televizyon
	if hour == 8 and state == RoutineState.AT_HOME:
		_start_commute(
			"Fırın & Gazete",
			"🥖 1. kattaki fırından taze simit ve gazete almaya indi.",
			CarriedItem.BREAD_BAG
		)
	elif hour == 9 and state == RoutineState.OUTSIDE:
		_start_return_home(
			"Gazete Okuyor",
			"Kahvesini yudumlayıp günün gazetesini inceliyor."
		)
	elif hour == 14 and state == RoutineState.AT_HOME:
		_start_commute(
			"Park Yürüyüşü",
			"🌳 Temiz hava almak ve yürüyüş yapmak için dışarı çıktı.",
			CarriedItem.NONE
		)
	elif hour == 16 and state == RoutineState.OUTSIDE:
		_start_return_home(
			"Evde Dinleniyor",
			"Yürüyüşten döndü, televizyon karşısında istirahat ediyor."
		)

func _handle_student_schedule(hour: int, _is_weekend: bool) -> void:
	# Öğrenci: Üniversite amfisi, 1. kat kahvecide ders çalışma, geç saatlere kadar proje
	if hour == 10 and state == RoutineState.AT_HOME:
		_start_commute(
			"Üniversiteye Gidiyor",
			"🎒 Sırt çantasıyla üniversite dersine ve laboratuvara gidiyor.",
			CarriedItem.BACKPACK
		)
	elif hour == 14 and state == RoutineState.OUTSIDE:
		_start_return_home(
			"Odasında Dinleniyor",
			"Ders sonrası dairesine döndü, müzik dinliyor."
		)
	elif hour == 16 and state == RoutineState.AT_HOME:
		_start_commute(
			"Kahve & Ders Çalışma",
			"☕ 1. kattaki Kahve Dükkanına laptop ile proje çizmeye indi.",
			CarriedItem.COFFEE_CUP
		)
	elif hour == 19 and state == RoutineState.OUTSIDE:
		_start_return_home(
			"Proje & Maket Yapıyor",
			"Kahveciden döndü, masasında gece projesini hazırlıyor."
		)

func _handle_freelancer_schedule(hour: int) -> void:
	# Freelancer: Evden çalışır, esnek saatlerde 1. kata kahveye iner
	if hour == 11 and state == RoutineState.AT_HOME:
		_start_commute(
			"Kahve Molası",
			"☕ 1. kattaki kafeye filtre kahve almaya indi.",
			CarriedItem.COFFEE_CUP
		)
	elif hour == 12 and state == RoutineState.OUTSIDE:
		_start_return_home(
			"💻 Uzaktan Tasarım Yapıyor",
			"Bilgisayar başında müşterilerine grafik ve yazılım yetiştiriyor."
		)
	elif hour == 17 and state == RoutineState.AT_HOME:
		profile.current_activity_title = "💻 Kod / Çizim Seansı"
		profile.current_activity_detail = "Ajans teslimatı için ekran başında yoğun çalışıyor."

func _start_commute(act_title: String, act_detail: String, item: CarriedItem = CarriedItem.NONE) -> void:
	if _active_tween != null and _active_tween.is_running():
		_active_tween.kill()
	
	state = RoutineState.WALKING_TO_ELEVATOR
	carried_item = item
	profile.current_activity_title = act_title
	profile.current_activity_detail = act_detail
	_facing_dir = 1.0 if elevator_target_local_x > position.x else -1.0
	
	var duration: float = 1.2 + randf_range(0.0, 0.35)
	if GameManager.building_controller != null and GameManager.building_controller.is_elevator_broken:
		duration = 2.2
	
	_active_tween = create_tween()
	_active_tween.tween_property(self, "position:x", elevator_target_local_x, duration)
	_active_tween.tween_callback(func():
		state = RoutineState.OUTSIDE
		visible = false
		queue_redraw()
	)

func _start_return_home(act_title: String, act_detail: String) -> void:
	if _active_tween != null and _active_tween.is_running():
		_active_tween.kill()
	
	visible = true
	position.x = elevator_target_local_x
	state = RoutineState.RETURNING_HOME
	profile.current_activity_title = act_title
	profile.current_activity_detail = act_detail
	_facing_dir = 1.0 if home_local_pos.x > position.x else -1.0
	
	var duration: float = 1.2 + randf_range(0.0, 0.35)
	if GameManager.building_controller != null and GameManager.building_controller.is_elevator_broken:
		duration = 2.2
	
	_active_tween = create_tween()
	_active_tween.tween_property(self, "position:x", home_local_pos.x, duration)
	_active_tween.tween_callback(func():
		state = RoutineState.AT_HOME
		_idle_patrol_x = 0.0
		queue_redraw()
	)

func _on_month_ended(_month: int, _year: int) -> void:
	if profile == null:
		return
	profile.months_resided += 1
	_evaluate_life_and_career_events()
	queue_redraw()

func _evaluate_life_and_career_events() -> void:
	if profile.months_resided >= 3 and profile.happiness >= 72.0:
		if profile.family_status == TenantProfile.FamilyStatus.SINGLE and randf() < 0.18:
			profile.family_status = TenantProfile.FamilyStatus.MARRIED
			profile.monthly_salary = int(float(profile.monthly_salary) * 1.30)
			profile.happiness = minf(100.0, profile.happiness + 10.0)
			GameManager.push_notification(
				"💍 Aile Kurma Olayı: Evlilik!",
				"%s uzun süredir oturduğu dairenizde evlendi! Eşinin geliriyle ödeme gücü arttı." % profile.full_name,
				false
			)
		elif profile.family_status == TenantProfile.FamilyStatus.MARRIED and randf() < 0.15:
			profile.family_status = TenantProfile.FamilyStatus.MARRIED_WITH_KIDS
			profile.happiness = minf(100.0, profile.happiness + 8.0)
			carried_item = CarriedItem.STROLLER
			GameManager.push_notification(
				"👶 Aile Büyüyor: Bebek Doğdu!",
				"%s ailesinin bir bebeği oldu! Artık hizmet noktalarına (Isıtma, Su, Asansör) çok daha hassaslar." % profile.full_name,
				false
			)
	
	if profile.profession != "Emekli Memur" and profile.archetype != TenantProfile.TenantArchetype.STUDENT:
		if profile.is_employed and randf() < 0.09:
			profile.is_employed = false
			profile.happiness = maxf(0.0, profile.happiness - 15.0)
			GameManager.push_notification(
				"📉 Kiracı İşten Çıkarıldı!",
				"%s işini kaybetti! Birikimi (%d TL) biterse kirasını geciktirmeye başlayacak." % [profile.full_name, profile.savings],
				true
			)
		elif not profile.is_employed and randf() < 0.40:
			profile.is_employed = true
			profile.happiness = minf(100.0, profile.happiness + 12.0)
			GameManager.push_notification(
				"💼 Kiracı Yeni İş Buldu!",
				"%s yeniden işe başladı (%d TL/Ay). Kira ödeme gücü normale döndü." % [profile.full_name, profile.monthly_salary],
				false
			)

func _draw() -> void:
	if profile == null:
		return
	var font: Font = ThemeDB.fallback_font
	
	# UYKU MODU (SLEEPING) ÇİZİMİ
	if state == RoutineState.SLEEPING:
		var z_offset: float = fmod(_anim_time * 12.0, 30.0)
		# Yatakta/Kanepede dinlenen karakter
		draw_rect(Rect2(Vector2(-14, -14), Vector2(28, 14)), profile.avatar_color.darkened(0.3), true)
		draw_circle(Vector2(-8, -16), 7.0, Color(0.96, 0.82, 0.68).darkened(0.2))
		# Gözler kapalı çizgisi
		draw_line(Vector2(-11, -16), Vector2(-6, -16), Color(0.2, 0.2, 0.2), 1.5)
		
		# Gökyüzüne süzülen "Zzz" uyku harfleri
		draw_string(font, Vector2(6 + sin(_anim_time * 2.0) * 4.0, -22 - z_offset), "z", HORIZONTAL_ALIGNMENT_LEFT, -1, 10, Color(0.6, 0.8, 1.0, 0.85))
		draw_string(font, Vector2(14 + sin(_anim_time * 2.0 + 1.0) * 5.0, -32 - z_offset), "Z", HORIZONTAL_ALIGNMENT_LEFT, -1, 13, Color(0.7, 0.9, 1.0, 0.75))
		draw_string(font, Vector2(24 + sin(_anim_time * 2.0 + 2.0) * 6.0, -44 - z_offset), "Z", HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color(0.8, 0.95, 1.0, 0.55))
		return
	
	var is_moving: bool = (state == RoutineState.WALKING_TO_ELEVATOR or state == RoutineState.RETURNING_HOME)
	var speed_mult: float = 2.2 if is_moving else 1.0
	var bob: float = abs(sin(_anim_time * speed_mult)) * (3.5 if is_moving else 1.8)
	var leg_swing: float = sin(_anim_time * speed_mult * 1.6) * (6.5 if is_moving else 2.5)
	var arm_swing: float = -sin(_anim_time * speed_mult * 1.6) * (7.0 if is_moving else 2.5)
	
	# Bacaklar (2D yürüyüş adımları)
	draw_line(Vector2(-4, -10), Vector2(-4 + leg_swing, 0), Color(0.18, 0.22, 0.30), 3.0)
	draw_line(Vector2(4, -10), Vector2(4 - leg_swing, 0), Color(0.18, 0.22, 0.30), 3.0)
	
	# Sırt Çantası (Öğrenci veya seyahat)
	if carried_item == CarriedItem.BACKPACK or profile.archetype == TenantProfile.TenantArchetype.STUDENT:
		var bp_rect := Rect2(Vector2(-14.0 * _facing_dir - 4.0, -30 - bob), Vector2(7, 16))
		draw_rect(bp_rect, Color(0.20, 0.45, 0.75), true)
		draw_rect(bp_rect, Color.WHITE, false, 1.0)
	
	# Ana kiracı gövdesi
	var body_rect := Rect2(Vector2(-9, -32 - bob), Vector2(18, 22))
	draw_rect(body_rect, profile.avatar_color, true)
	draw_rect(body_rect, Color.WHITE, false, 1.2)
	
	# Kollar
	draw_line(Vector2(-9, -28 - bob), Vector2(-12 + arm_swing * 0.5, -16 - bob), profile.avatar_color.lightened(0.2), 2.5)
	draw_line(Vector2(9, -28 - bob), Vector2(12 - arm_swing * 0.5, -16 - bob), profile.avatar_color.lightened(0.2), 2.5)
	
	# Taşınan Eşyalar / Aksesuarlar (2D Çizim)
	var hand_pos := Vector2(11.0 * _facing_dir, -17.0 - bob)
	match carried_item:
		CarriedItem.BRIEFCASE:
			# Evrak çantası 💼
			var bc_rect := Rect2(hand_pos + Vector2(-3, 0), Vector2(9, 11))
			draw_rect(bc_rect, Color(0.22, 0.16, 0.10), true)
			draw_rect(bc_rect, Color(0.85, 0.75, 0.35), false, 1.0)
		CarriedItem.BREAD_BAG:
			# Fırın ekmek torbası 🥖
			var bg_rect := Rect2(hand_pos + Vector2(-3, -2), Vector2(8, 12))
			draw_rect(bg_rect, Color(0.88, 0.74, 0.50), true)
			draw_circle(hand_pos + Vector2(1, -4), 3.0, Color(0.92, 0.65, 0.30)) # Simit/Ekmek başı
		CarriedItem.COFFEE_CUP:
			# Karton kahve bardağı ☕
			var cf_rect := Rect2(hand_pos + Vector2(-2, -3), Vector2(6, 8))
			draw_rect(cf_rect, Color(0.95, 0.92, 0.85), true)
			draw_rect(cf_rect, Color(0.45, 0.25, 0.12), true) # Kahve kılıfı
		CarriedItem.STROLLER:
			# Bebek arabası 👶
			var str_x: float = hand_pos.x + (16.0 * _facing_dir)
			draw_rect(Rect2(Vector2(str_x - 8, -14 - bob), Vector2(16, 12)), Color(0.35, 0.70, 0.85), true)
			draw_circle(Vector2(str_x - 5, -2 - bob), 3.5, Color(0.2, 0.2, 0.2))
			draw_circle(Vector2(str_x + 5, -2 - bob), 3.5, Color(0.2, 0.2, 0.2))
			draw_circle(Vector2(str_x - 1, -11 - bob), 3.0, Color(0.96, 0.82, 0.68)) # Bebek
	
	# Baş ve Yüz Yönü
	draw_circle(Vector2(0, -41 - bob), 8.5, Color(0.96, 0.82, 0.68))
	draw_circle(Vector2(3.0 * _facing_dir, -42 - bob), 1.6, Color(0.1, 0.1, 0.1))
	
	# Eş (Evliyse dairede yanında gezinir)
	if state == RoutineState.AT_HOME and (profile.family_status == TenantProfile.FamilyStatus.MARRIED or profile.family_status == TenantProfile.FamilyStatus.MARRIED_WITH_KIDS):
		var sp_bob: float = abs(cos(_anim_time * 0.9)) * 2.0
		var spouse_rect := Rect2(Vector2(18, -30 - sp_bob), Vector2(16, 20))
		draw_rect(spouse_rect, profile.avatar_color.lightened(0.25), true)
		draw_circle(Vector2(26, -38 - sp_bob), 7.5, Color(0.95, 0.80, 0.66))
	
	# Çocuk (Zıplayan çocuk)
	if state == RoutineState.AT_HOME and profile.family_status == TenantProfile.FamilyStatus.MARRIED_WITH_KIDS:
		var kid_jump: float = abs(sin(_anim_time * 1.8)) * 4.0
		var kid_rect := Rect2(Vector2(38, -20 - kid_jump), Vector2(11, 13))
		draw_rect(kid_rect, Color(0.98, 0.78, 0.22), true)
		draw_circle(Vector2(43.5, -26 - kid_jump), 5.0, Color(0.96, 0.82, 0.68))
	
	# Evcil hayvan (Kedi/Köpek)
	if state == RoutineState.AT_HOME and profile.has_pet:
		var pet_offset: float = sin(_anim_time * 0.8) * 8.0
		draw_circle(Vector2(-22 + pet_offset, -7), 5.5, Color(0.90, 0.52, 0.20))
		draw_circle(Vector2(-25 + pet_offset, -11), 3.8, Color(0.90, 0.52, 0.20))
	
	# Mutluluk Durum Işığı
	var mood_color := Color(0.2, 0.9, 0.35) if profile.happiness >= 65.0 else (Color(0.95, 0.75, 0.15) if profile.happiness >= 35.0 else Color(0.95, 0.2, 0.2))
	draw_circle(Vector2(0, -54 - bob), 4.0, mood_color)
	
	# Asansörsüzlük / Terleme Efekti (Merdiven yorgunluğu)
	if floor_number > GameManager.elevator_max_floor:
		var sweat_y: float = -46.0 - bob + fmod(_anim_time * 8.0, 10.0)
		draw_circle(Vector2(10.0 * _facing_dir, sweat_y), 2.4, Color(0.35, 0.75, 1.0, 0.85))
	
	# Şikayet veya Durum Balonu
	if not active_complaint_text.is_empty():
		var bubble_y: float = -62.0 - bob + sin(_anim_time * 1.5) * 2.0
		var txt_w: float = clampf(float(active_complaint_text.length()) * 8.2, 70.0, 150.0)
		var bubble_rect := Rect2(Vector2(-txt_w * 0.5, bubble_y - 16), Vector2(txt_w, 18))
		draw_rect(bubble_rect, Color(0.08, 0.10, 0.14, 0.94), true)
		draw_rect(bubble_rect, Color(0.95, 0.45, 0.35), false, 1.2)
		draw_string(font, Vector2(-txt_w * 0.5 + 4, bubble_y - 3), active_complaint_text, HORIZONTAL_ALIGNMENT_LEFT, int(txt_w) - 6, 9, Color(1.0, 0.85, 0.85))
