class_name ShopSlot
extends Node2D

signal shop_clicked(slot: ShopSlot)
signal shop_state_changed(slot: ShopSlot)

const SLOT_WIDTH: float = 215.0
const SLOT_HEIGHT: float = 132.0

@export var slot_index: int = 0 # 0, 1, 2, 3 (1. Kattaki 4 Dükkan)
@export var monthly_dues: int = 2500

var is_occupied: bool = false
var is_selected: bool = false
var shop_profile: ShopProfile = null
var current_monthly_rent: int = 18000
var lease_months_remaining: int = 12

var _anim_phase: float = 0.0
var shop_light: PointLight2D = null

func _ready() -> void:
	_anim_phase = randf() * 10.0
	GameManager.month_ended.connect(_on_month_ended)
	
	# Cadde Dükkan Vitrin Işığı (PointLight2D)
	shop_light = PointLight2D.new()
	shop_light.texture = GameManager.get_radial_light_texture(256)
	shop_light.position = Vector2(SLOT_WIDTH * 0.5, 25.0)
	shop_light.texture_scale = 1.4
	shop_light.energy = 1.5
	shop_light.color = Color(1.0, 0.95, 0.85, 1.0)
	add_child(shop_light)
	
	queue_redraw()

func _process(delta: float) -> void:
	if is_occupied:
		_anim_phase += delta * 4.5
	
	if shop_light != null:
		var has_power: bool = GameManager.is_power_grid_sufficient()
		if not is_occupied or not has_power:
			shop_light.enabled = false
		else:
			var hr: int = GameManager.current_hour
			var is_open: bool = (hr >= 8 and hr <= 22)
			shop_light.enabled = true
			if is_open:
				shop_light.energy = 1.55
				# Dükkan türüne göre özel renk
				if slot_index == 0: shop_light.color = Color(1.0, 0.96, 0.90) # Berber
				elif slot_index == 1: shop_light.color = Color(1.0, 0.85, 0.50) # Sıcak fırın
				elif slot_index == 2: shop_light.color = Color(0.85, 1.0, 0.90) # Eczane
				else: shop_light.color = Color(1.0, 0.95, 0.80) # Market
			else:
				shop_light.energy = 0.35 # Gece vitrin bekçi ışığı
				shop_light.color = Color(0.6, 0.8, 1.0)
	
	queue_redraw()

func setup_shop_slot(p_index: int, default_template: ShopProfile = null) -> void:
	slot_index = p_index
	if default_template != null:
		rent_to_shop(default_template.duplicate())
	else:
		is_occupied = false
		shop_profile = null
	queue_redraw()

func rent_to_shop(p_profile: ShopProfile) -> void:
	shop_profile = p_profile
	is_occupied = true
	current_monthly_rent = p_profile.base_monthly_rent
	lease_months_remaining = 12 # 1 Yıllık sözleşme
	shop_state_changed.emit(self)
	queue_redraw()
	GameManager.push_notification(
		"🏪 Yeni Dükkan Açıldı!",
		"1. Kat Dükkan #%d: %s (%s) 1 yıllık sözleşmeyle kiralandı. Kira: %d TL/Ay" % [
			slot_index + 1,
			p_profile.shop_name,
			p_profile.category_title,
			current_monthly_rent
		],
		false
	)

func get_early_termination_cost() -> int:
	if not is_occupied or shop_profile == null:
		return 0
	return shop_profile.get_early_termination_penalty(current_monthly_rent, lease_months_remaining)

# Tazminat ödeyerek mevcut esnafın sözleşmesini erkenden feshetme
func terminate_lease_with_compensation() -> bool:
	if not is_occupied or shop_profile == null:
		return false
	var penalty: int = get_early_termination_cost()
	if not GameManager.spend_money(penalty, "%s Sözleşme Fesih Tazminatı" % shop_profile.shop_name):
		return false
	
	var old_name: String = shop_profile.shop_name
	shop_profile = null
	is_occupied = false
	shop_state_changed.emit(self)
	queue_redraw()
	GameManager.push_notification(
		"📄 Dükkan Sözleşmesi Feshedildi",
		"%s için %d TL tazminat ödendi ve dükkan boşaltıldı. Artık yüksek teklif veren lüks bir dükkana kiralayabilirsiniz!" % [
			old_name,
			penalty
		],
		false
	)
	return true

# Doğrudan yeni lüks dükkana geçiş (Tazminatı öder ve yeni dükkanı kiralar)
func buyout_and_upgrade_to_luxury(new_shop: ShopProfile) -> bool:
	if not terminate_lease_with_compensation():
		return false
	rent_to_shop(new_shop.duplicate())
	return true

func _on_month_ended(_month: int, _year: int) -> void:
	if not is_occupied or shop_profile == null:
		return
	
	# Dükkan kirası ve aidatı tahsil edilir
	var total_shop_income: int = current_monthly_rent + monthly_dues
	GameManager.add_money(total_shop_income, "1. Kat Dükkan #%d (%s) Kira" % [slot_index + 1, shop_profile.shop_name])
	
	# 1 Yıllık sözleşme sayacı
	lease_months_remaining = maxi(0, lease_months_remaining - 1)
	if lease_months_remaining == 0:
		GameManager.push_notification(
			"📜 Dükkan Sözleşmesi Doldu",
			"1. Kat Dükkan #%d (%s) 1 yıllık sözleşmesi bitti. Dilerseniz TAZMİNATSIZ tahliye edip lüks bir markaya kiralayabilirsiniz!" % [
				slot_index + 1,
				shop_profile.shop_name
			],
			false
		)
	
	shop_state_changed.emit(self)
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
			shop_clicked.emit(self)
			get_viewport().set_input_as_handled()

func to_dict() -> Dictionary:
	var data := {
		"slot_index": slot_index,
		"is_occupied": is_occupied,
		"current_monthly_rent": current_monthly_rent,
		"monthly_dues": monthly_dues,
		"lease_months_remaining": lease_months_remaining,
		"shop_template_id": (shop_profile.id if shop_profile != null else "")
	}
	return data

func from_dict(data: Dictionary) -> void:
	slot_index = int(data.get("slot_index", slot_index))
	current_monthly_rent = int(data.get("current_monthly_rent", 18000))
	monthly_dues = int(data.get("monthly_dues", 2500))
	lease_months_remaining = int(data.get("lease_months_remaining", 12))
	is_occupied = bool(data.get("is_occupied", false))
	
	var t_id = str(data.get("shop_template_id", ""))
	if is_occupied and not t_id.is_empty():
		for tmpl in ShopDatabase.create_all_shop_templates():
			if tmpl.id == t_id:
				shop_profile = tmpl.duplicate()
				break
	else:
		shop_profile = null
		is_occupied = false
	queue_redraw()

func _draw() -> void:
	var rect := Rect2(Vector2.ZERO, Vector2(SLOT_WIDTH, SLOT_HEIGHT))
	var font: Font = ThemeDB.fallback_font
	
	if not is_occupied or shop_profile == null:
		# KİRALIK TİCARİ DÜKKAN
		draw_rect(rect, Color(0.18, 0.22, 0.28), true)
		draw_rect(Rect2(Vector2(12, 12), Vector2(SLOT_WIDTH - 24, SLOT_HEIGHT - 24)), Color(0.24, 0.30, 0.38), false, 2.0)
		draw_string(font, Vector2(28, 56), "KİRALIK TİCARİ DÜKKAN", HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color(0.98, 0.82, 0.25))
		draw_string(font, Vector2(34, 80), "Teklifleri İncele (#%d)" % (slot_index + 1), HORIZONTAL_ALIGNMENT_LEFT, -1, 11, Color(0.85, 0.95, 0.85))
	else:
		# AKTİF TİCARİ DÜKKAN GÖRSELİ
		draw_rect(rect, Color(0.20, 0.22, 0.26), true)
		
		# Dükkan Tentesi (Çizgili 2D Tente)
		var awning_h: float = 24.0
		for stripe in range(7):
			var st_x: float = float(stripe) * (SLOT_WIDTH / 7.0)
			var st_w: float = SLOT_WIDTH / 7.0
			var st_col := shop_profile.theme_color if (stripe % 2 == 0) else Color(0.95, 0.95, 0.95)
			draw_rect(Rect2(Vector2(st_x, 0), Vector2(st_w, awning_h)), st_col, true)
		
		# Vitrin Camı
		var win_rect := Rect2(Vector2(14, awning_h + 8), Vector2(SLOT_WIDTH - 28, SLOT_HEIGHT - awning_h - 22))
		draw_rect(win_rect, Color(0.35, 0.65, 0.85, 0.4), true)
		draw_rect(win_rect, Color(0.85, 0.90, 0.95), false, 1.8)
		
		# Tabela ve Logo
		draw_rect(Rect2(Vector2(20, awning_h + 12), Vector2(SLOT_WIDTH - 40, 24)), Color(0.08, 0.10, 0.14, 0.92), true)
		draw_string(font, Vector2(28, awning_h + 29), "%s %s" % [shop_profile.icon_symbol, shop_profile.category_title], HORIZONTAL_ALIGNMENT_LEFT, 160, 11, Color.WHITE)
		
		# Dükkan İçi Canlı 2D Animasyonlar:
		if shop_profile.id == "shop_berber":
			# Dönen berber direği animasyonu
			var pole_x: float = 35.0
			draw_rect(Rect2(Vector2(pole_x, 62), Vector2(10, 36)), Color(0.9, 0.9, 0.9), true)
			var spin_phase: float = fmod(_anim_phase * 12.0, 12.0)
			draw_line(Vector2(pole_x, 66 + spin_phase), Vector2(pole_x + 10, 72 + spin_phase), Color(0.85, 0.2, 0.2), 3.0)
			draw_line(Vector2(pole_x, 78 + spin_phase), Vector2(pole_x + 10, 84 + spin_phase), Color(0.2, 0.4, 0.85), 3.0)
		elif shop_profile.id == "shop_kahve":
			# Kahve buharı animasyonu
			var steam_y: float = 75.0 - fmod(_anim_phase * 15.0, 24.0)
			draw_circle(Vector2(45 + sin(_anim_phase) * 3.0, steam_y), 3.5, Color(1, 1, 1, 0.4))
			draw_rect(Rect2(Vector2(38, 78), Vector2(16, 12)), Color(0.45, 0.30, 0.20), true)
		elif shop_profile.id == "shop_firin":
			# Fırın ateşi parıltısı
			var flame_glow: float = abs(sin(_anim_phase * 2.5)) * 0.3 + 0.6
			draw_rect(Rect2(Vector2(32, 68), Vector2(24, 24)), Color(0.95, 0.45 * flame_glow, 0.1, 0.8), true)
		
		# Tezgah / Kasa
		draw_rect(Rect2(Vector2(85, SLOT_HEIGHT - 38), Vector2(85, 24)), Color(0.32, 0.36, 0.42), true)
		# Esnaf Karakteri
		draw_circle(Vector2(125, SLOT_HEIGHT - 44), 6.5, Color(0.96, 0.82, 0.68))
		draw_rect(Rect2(Vector2(118, SLOT_HEIGHT - 38), Vector2(14, 18)), shop_profile.theme_color, true)
		
		# Alt Kira ve Sözleşme Şeridi
		var footer_col := Color(0.12, 0.45, 0.25) if lease_months_remaining > 0 else Color(0.75, 0.25, 0.25)
		draw_rect(Rect2(Vector2(4, SLOT_HEIGHT - 18), Vector2(SLOT_WIDTH - 8, 16)), Color(0.08, 0.10, 0.14, 0.88), true)
		draw_string(font, Vector2(8, SLOT_HEIGHT - 6), "%d TL/Ay | Sözleşme: %dA" % [current_monthly_rent, lease_months_remaining], HORIZONTAL_ALIGNMENT_LEFT, 195, 10, Color.WHITE)
	
	# Zemin döşemesi ve Seçim Çerçevesi
	var border_color := Color(0.98, 0.82, 0.18) if is_selected else Color(0.42, 0.48, 0.56)
	var border_width: float = 3.5 if is_selected else 1.8
	draw_rect(rect, border_color, false, border_width)
