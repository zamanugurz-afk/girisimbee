class_name TenantProfile
extends Resource

enum FamilyStatus {
	SINGLE,
	MARRIED,
	MARRIED_WITH_KIDS
}

enum TenantArchetype {
	WORKER,      # Düzenli mesai (Hafta içi işe gider, hafta sonu evde/terasta)
	RETIREE,     # Emekli (Mesai yok; fırından ekmek alır, parkta yürür, komşuyla sohbet eder)
	STUDENT,     # Öğrenci (Üniversite/kurs, 1. kat kahvecide ders çalışır, bütçesi dardır)
	FREELANCER   # Serbest Çalışan (Evden çalışır, geç yatar, esnek saatlerde kahveye iner)
}

@export var id: String = ""
@export var full_name: String = ""
@export var profession: String = ""
@export var archetype: TenantArchetype = TenantArchetype.WORKER
@export var monthly_salary: int = 25000
@export var savings: int = 15000
@export_multiline var story_bio: String = ""

# Temel İhtiyaçlar ve Yaşam Barları (0.0 - 100.0)
@export var happiness: float = 80.0       # Genel Mutluluk
@export var health: float = 92.0          # Fiziksel Sağlık (Soğuk, rutubet, merdiven yorgunluğu etkiler)
@export var energy: float = 85.0          # Enerji / Dinlenme (Gece uykusu ile dolar)
@export var social_morale: float = 78.0   # Sosyallik / Moral (Alt kat dükkanlar, teras, komşuluk)
@export var comfort: float = 75.0         # Ev Konforu / Hijyen (Daire kalitesi, asansör)

# Doğal Aktivite Durumu
var current_activity_title: String = "Evde Dinleniyor"
var current_activity_detail: String = "Salonda dinleniyor"

@export var is_employed: bool = true
@export var has_pet: bool = false
@export var is_noisy_type: bool = false
@export var is_clumsy: bool = false # Sakar / Dalgın komşu (Musluğu açık unutma, ocakta tencere yakma)
@export var clumsy_trait_desc: String = ""
@export var family_status: FamilyStatus = FamilyStatus.SINGLE
@export var avatar_color: Color = Color(0.25, 0.65, 0.95)

# Kira ve yaşam süresi takibi
var months_resided: int = 0
var unpaid_months_streak: int = 0
var total_debt: int = 0

# Yasal ve karanlık müdahale bayrakları
var received_notary_warning: bool = false
var active_eviction_lawsuit: bool = false
var lawsuit_months_remaining: int = 0
var janitor_withheld: bool = false

# Canlı Memnuniyet ve Şikayet Faktörleri
var recent_complaints: Array[String] = []
var recent_positives: Array[String] = []

func get_satisfaction_mood() -> String:
	if happiness >= 85.0:
		return "🌟 Çok Memnun & Huzurlu"
	elif happiness >= 65.0:
		return "😊 Memnun"
	elif happiness >= 40.0:
		return "😐 Huzursuz / Şikayetçi"
	elif happiness >= 20.0:
		return "😠 Öfkeli & Tahammülsüz"
	else:
		return "🚪 Terk Etmeye Hazırlanıyor!"

func get_public_building_review(floor_number: int) -> Dictionary:
	var stars: int = 5
	var quote: String = ""
	
	if floor_number > GameManager.elevator_max_floor:
		var flights: int = floor_number - GameManager.elevator_max_floor
		stars = 1 if flights >= 2 else 2
		if profession == "Emekli Memur" or monthly_salary < 25000:
			quote = "\"35 yıl çalıştım, böyle eziyet görmedim! %d. kata merdivenle çıkmaktan dizlerimde kıkırdak kalmadı. Asansör şart!\"" % floor_number
		elif family_status == FamilyStatus.MARRIED_WITH_KIDS:
			quote = "\"Bebek arabası ve pazar poşetleriyle %d kat merdiven çıkmak tam bir kabus. Asansör açılana kadar kimseye önermem!\"" % flights
		elif is_clumsy:
			quote = "\"Merdivenlerde ayağım kaydı, poşetler dağıldı. %d. kata asansörsüz yaşamak can güvenliği tehlikesi!\"" % floor_number
		else:
			quote = "\"Her gün iş dönüşü %d kat merdiven tırmanmaktan kan ter içinde kalıyorum. Rezillik.\"" % flights
		return {"stars": stars, "quote": quote}
	
	if happiness <= 30.0:
		stars = 1
		quote = "\"Hizmetler sürekli aksıyor, yönetim hiç ilgilenmiyor. Yakında taşınacağım!\""
	elif happiness <= 55.0:
		stars = 2
		quote = "\"Kira parasına göre konfor çok zayıf. Sorunların çözülmesini bekliyoruz.\""
	elif happiness <= 75.0:
		stars = 4
		quote = "\"Genel olarak memnunuz, asansörümüz çalışıyor ve komşular iyi.\""
	else:
		stars = 5
		quote = "\"Harika bir apartman! 1. kattaki dükkanlar, asansör konforu ve nezih komşular sayesinde çok huzurluyuz.\""
	
	return {"stars": stars, "quote": quote}

# Ödeme Gücü (0.0 - 100.0)
func get_payment_power(total_monthly_obligation: int) -> float:
	if total_monthly_obligation <= 0:
		return 100.0
	var active_salary: float = float(monthly_salary if is_employed else 0)
	var effective_capability: float = (active_salary * 0.65) + (float(savings) * 0.25)
	var ratio: float = effective_capability / float(total_monthly_obligation)
	return clampf(ratio * 55.0, 0.0, 100.0)

# Zam Sonrası Karşılayabilirlik Durumu (0: Rahat, 1: Zorlanır, 2: İflas/Karşılayamaz)
func get_affordability_tier(total_monthly_obligation: int) -> int:
	var active_income: int = monthly_salary if (is_employed or profession == "Emekli Memur") else 0
	var disposable: int = int(float(active_income) * 0.70)
	
	if disposable >= total_monthly_obligation:
		return 0
	elif (active_income + savings * 0.2) >= total_monthly_obligation:
		return 1
	else:
		return 2

func get_family_status_text() -> String:
	match family_status:
		FamilyStatus.SINGLE:
			return "Bekar"
		FamilyStatus.MARRIED:
			return "Evli"
		FamilyStatus.MARRIED_WITH_KIDS:
			return "Çocuklu Aile"
	return "Bekar"

func get_employment_status_text() -> String:
	if profession == "Emekli Memur":
		return "Emekli (Düzenli Maaş)"
	return "Çalışıyor (%d TL/Ay)" % monthly_salary if is_employed else "İşsiz (Gelir Yok!)"

func can_afford(amount: int) -> bool:
	var available: int = (monthly_salary if (is_employed or profession == "Emekli Memur") else 0) + savings
	return available >= amount

func try_pay_monthly_obligation(amount: int) -> bool:
	var active_income: int = monthly_salary if (is_employed or profession == "Emekli Memur") else 0
	var disposable_income: int = int(float(active_income) * 0.65)
	
	if disposable_income >= amount:
		var leftover: int = disposable_income - amount
		savings += leftover
		if total_debt > 0 and savings >= amount:
			savings -= amount
			total_debt = maxi(0, total_debt - amount)
		return true
	else:
		var deficit: int = amount - disposable_income
		if savings >= deficit:
			savings -= deficit
			return true
		else:
			total_debt += amount
			return false
