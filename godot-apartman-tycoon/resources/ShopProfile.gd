class_name ShopProfile
extends Resource

enum ShopTier {
	TRADITIONAL_LOW,  # Düşük Skor (1.0★ - 2.5★ / 20-50 Skor): Berber, Fırın, Terzi, Bakkal
	MEDIUM_POPULAR,   # Orta Skor (2.5★ - 3.8★ / 50-75 Skor): Eczane, Gurme Market, Pet Shop
	LUXURY_PRESTIGE   # Yüksek Skor (3.8★ - 5.0★ / 75-100 Skor): 3. Nesil Kahveci, Lüks Butik, Banka
}

@export var id: String = ""
@export var shop_name: String = ""
@export var category_title: String = ""
@export var tier: ShopTier = ShopTier.TRADITIONAL_LOW
@export var base_monthly_rent: int = 16000
@export var min_stars_required: float = 1.0 # Kiralamak için gereken minimum bina skoru
@export var resident_happiness_bonus: float = 2.0 # Üst kat sakinlerine mutluluk katkısı
@export_multiline var description: String = ""
@export var theme_color: Color = Color(0.85, 0.55, 0.25)
@export var icon_symbol: String = "🏪"

var lease_months_remaining: int = 12 # 1 Yıllık sözleşme (12 aydan geri sayar)

func get_early_termination_penalty(current_rent: int, remaining_months: int = -1) -> int:
	var months: int = remaining_months if remaining_months >= 0 else lease_months_remaining
	if months <= 0:
		return 0 # Sözleşme bittiyse tazminatsız tahliye edilebilir
	# Tazminat Formülü: Kalan ay x (aylık kira x %40) + Taşınma ve tazminat harcı (8.000 TL)
	var monthly_loss_compensation: int = int(float(current_rent) * 0.40)
	return (months * monthly_loss_compensation) + 8000
