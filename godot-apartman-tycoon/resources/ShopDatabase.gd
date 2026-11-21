class_name ShopDatabase
extends RefCounted

static func create_all_shop_templates() -> Array[ShopProfile]:
	var list: Array[ShopProfile] = []
	
	# 1. Mahalle Berberi (Düşük Skor / Geleneksel)
	var berber := ShopProfile.new()
	berber.id = "shop_berber"
	berber.shop_name = "Sıhhatler Olsun Erkek Berberi"
	berber.category_title = "Mahalle Berberi"
	berber.tier = ShopProfile.ShopTier.TRADITIONAL_LOW
	berber.base_monthly_rent = 18000
	berber.min_stars_required = 1.0
	berber.resident_happiness_bonus = 1.0
	berber.description = "Eski usul berber. Kirasını düzenli öder ama ciro ve kira tavanı düşüktür."
	berber.theme_color = Color(0.22, 0.45, 0.85)
	berber.icon_symbol = "💈"
	list.append(berber)
	
	# 2. Taş Fırın & Ekmek Fırını (Düşük Skor)
	var firin := ShopProfile.new()
	firin.id = "shop_firin"
	firin.shop_name = "Hakiki Odun Ekmeği Taş Fırın"
	firin.category_title = "Taş Fırın & Unlu Mamul"
	firin.tier = ShopProfile.ShopTier.TRADITIONAL_LOW
	firin.base_monthly_rent = 22000
	firin.min_stars_required = 1.0
	firin.resident_happiness_bonus = 2.0
	firin.description = "Sabahları taze ekmek ve poğaça kokusu yayar. Sadık bir esnaftır."
	firin.theme_color = Color(0.85, 0.52, 0.22)
	firin.icon_symbol = "🥖"
	list.append(firin)
	
	# 3. Geleneksel Bakkal & Çay Ocağı
	var bakkal := ShopProfile.new()
	bakkal.id = "shop_bakkal"
	bakkal.shop_name = "Huzur Bakkaliyesi & Çay Ocağı"
	bakkal.category_title = "Mahalle Bakkalı"
	bakkal.tier = ShopProfile.ShopTier.TRADITIONAL_LOW
	bakkal.base_monthly_rent = 16000
	bakkal.min_stars_required = 1.0
	bakkal.resident_happiness_bonus = 1.5
	bakkal.description = "Mahallelinin ayaküstü sohbet ettiği klasik bakkal."
	bakkal.theme_color = Color(0.45, 0.65, 0.35)
	bakkal.icon_symbol = "🥫"
	list.append(bakkal)
	
	# 4. Mahalle Eczanesi (Orta Skor - 2.5★)
	var eczane := ShopProfile.new()
	eczane.id = "shop_eczane"
	eczane.shop_name = "Şifa Eczanesi"
	eczane.category_title = "Eczane & Sağlık"
	eczane.tier = ShopProfile.ShopTier.MEDIUM_POPULAR
	eczane.base_monthly_rent = 36000
	eczane.min_stars_required = 2.4
	eczane.resident_happiness_bonus = 4.0
	eczane.description = "Apartman sakinlerine büyük güven verir. Ödemeleri son derece düzenlidir."
	eczane.theme_color = Color(0.18, 0.75, 0.42)
	eczane.icon_symbol = "⚕️"
	list.append(eczane)
	
	# 5. Gurme Şarküteri & Doğal Market (Orta Skor - 2.8★)
	var gurme := ShopProfile.new()
	gurme.id = "shop_gurme"
	gurme.shop_name = "Ege Çiftliği Gurme Şarküteri"
	gurme.category_title = "Gurme Market"
	gurme.tier = ShopProfile.ShopTier.MEDIUM_POPULAR
	gurme.base_monthly_rent = 42000
	gurme.min_stars_required = 2.8
	gurme.resident_happiness_bonus = 4.5
	gurme.description = "Doğal peynirler, zeytinler satar. Binanın prestijini artırır."
	gurme.theme_color = Color(0.72, 0.58, 0.28)
	gurme.icon_symbol = "🧀"
	list.append(gurme)
	
	# 6. 3. Nesil Kahve Dükkanı (Yüksek Skor - 3.6★)
	var kahve := ShopProfile.new()
	kahve.id = "shop_kahve"
	kahve.shop_name = "Artisan Roastery & 3. Nesil Kahve"
	kahve.category_title = "Specialty Coffee Roastery"
	kahve.tier = ShopProfile.ShopTier.LUXURY_PRESTIGE
	kahve.base_monthly_rent = 68000
	kahve.min_stars_required = 3.6
	kahve.resident_happiness_bonus = 7.0
	kahve.description = "Tasarımcıların ve gençlerin gözdesidir. Yüksek kira öder ve binaya elit bir hava katar."
	kahve.theme_color = Color(0.48, 0.32, 0.22)
	kahve.icon_symbol = "☕"
	list.append(kahve)
	
	# 7. Lüks Butik & Konsept Tasarım (Yüksek Skor - 4.2★)
	var butik := ShopProfile.new()
	butik.id = "shop_butik"
	butik.shop_name = "Atelier Couture Lüks Butik"
	butik.category_title = "Moda & Tasarım Butiği"
	butik.tier = ShopProfile.ShopTier.LUXURY_PRESTIGE
	butik.base_monthly_rent = 78000
	butik.min_stars_required = 4.1
	butik.resident_happiness_bonus = 6.0
	butik.description = "Özel tasarım kıyafetler satar. Çok yüksek kira öder."
	butik.theme_color = Color(0.78, 0.25, 0.65)
	butik.icon_symbol = "👗"
	list.append(butik)
	
	# 8. Özel Banka Şubesi / Kuyumcu (Zirve Skor - 4.6★)
	var banka := ShopProfile.new()
	banka.id = "shop_banka"
	banka.shop_name = "Merkez Özel Banka & Varlık Yönetimi"
	banka.category_title = "Banka Şubesi & Finans"
	banka.tier = ShopProfile.ShopTier.LUXURY_PRESTIGE
	banka.base_monthly_rent = 98000
	banka.min_stars_required = 4.5
	banka.resident_happiness_bonus = 8.0
	banka.description = "Zirve seviye kurumsal kiracı. Maksimum kira öder ve binaya güvenlik prestiji sağlar."
	banka.theme_color = Color(0.12, 0.35, 0.65)
	banka.icon_symbol = "🏦"
	list.append(banka)
	
	return list

static func get_shops_for_score(stars: float) -> Array[ShopProfile]:
	var all_shops := create_all_shop_templates()
	var eligible: Array[ShopProfile] = []
	for s in all_shops:
		if stars >= s.min_stars_required:
			eligible.append(s)
	return eligible

static func get_higher_tier_offers(current_shop: ShopProfile, current_stars: float) -> Array[ShopProfile]:
	var all_shops := create_all_shop_templates()
	var offers: Array[ShopProfile] = []
	for s in all_shops:
		if current_stars >= s.min_stars_required and s.base_monthly_rent > (current_shop.base_monthly_rent if current_shop != null else 0):
			offers.append(s)
	return offers
