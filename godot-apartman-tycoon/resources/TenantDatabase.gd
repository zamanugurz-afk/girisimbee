class_name TenantDatabase
extends RefCounted

static func create_candidate_pool() -> Array[TenantProfile]:
	var list: Array[TenantProfile] = []
	
	# 1. Emekli Ahmet Bey (Çok Titiz, Sakar Değil)
	var ahmet := TenantProfile.new()
	ahmet.id = "tenant_ahmet_" + str(randi() % 99999)
	ahmet.full_name = "Emekli Ahmet Bey"
	ahmet.profession = "Emekli Memur"
	ahmet.archetype = TenantProfile.TenantArchetype.RETIREE
	ahmet.monthly_salary = 22000
	ahmet.savings = 55000
	ahmet.story_bio = "35 yıl devlet memurluğundan sonra sakin bir daire arıyor. Ocağı, vanayı üç kere kontrol eder; son derece titizdir."
	ahmet.happiness = 85.0
	ahmet.health = 82.0
	ahmet.energy = 78.0
	ahmet.comfort = 88.0
	ahmet.social_morale = 80.0
	ahmet.has_pet = false
	ahmet.is_noisy_type = false
	ahmet.is_clumsy = false
	ahmet.family_status = TenantProfile.FamilyStatus.MARRIED
	ahmet.avatar_color = Color(0.55, 0.45, 0.32)
	list.append(ahmet)
	
	# 2. Grafiker Elif (Kedisi var, bazen dalgın)
	var elif_p := TenantProfile.new()
	elif_p.id = "tenant_elif_" + str(randi() % 99999)
	elif_p.full_name = "Grafiker Elif"
	elif_p.profession = "Serbest Grafiker"
	elif_p.archetype = TenantProfile.TenantArchetype.FREELANCER
	elif_p.monthly_salary = 34000
	elif_p.savings = 18000
	elif_p.story_bio = "Ajanslara uzaktan tasarım yapıyor, kedisi 'Tarçın' ile yaşıyor. Sabahlara kadar çalıştığı için bazen cezveyi ocakta unutabilir."
	elif_p.happiness = 82.0
	elif_p.health = 90.0
	elif_p.energy = 80.0
	elif_p.comfort = 84.0
	elif_p.social_morale = 85.0
	elif_p.has_pet = true
	elif_p.is_noisy_type = false
	elif_p.is_clumsy = true
	elif_p.clumsy_trait_desc = "Uykusuzken cezveyi ocakta unutabilir"
	elif_p.family_status = TenantProfile.FamilyStatus.SINGLE
	elif_p.avatar_color = Color(0.88, 0.36, 0.62)
	list.append(elif_p)
	
	# 3. Cerrah Serkan (Çok Dikkatli, Zengin)
	var serkan := TenantProfile.new()
	serkan.id = "tenant_serkan_" + str(randi() % 99999)
	serkan.full_name = "Cerrah Serkan"
	serkan.profession = "Kalp Cerrahı"
	serkan.archetype = TenantProfile.TenantArchetype.WORKER
	serkan.monthly_salary = 98000
	serkan.savings = 180000
	serkan.story_bio = "Hastane nöbetleri yüzünden evde az bulunur. Güvenliğe ve yangın tedbirlerine çok önem verir."
	serkan.happiness = 78.0
	serkan.health = 94.0
	serkan.energy = 72.0
	serkan.comfort = 92.0
	serkan.social_morale = 74.0
	serkan.has_pet = false
	serkan.is_noisy_type = false
	serkan.is_clumsy = false
	serkan.family_status = TenantProfile.FamilyStatus.SINGLE
	serkan.avatar_color = Color(0.16, 0.72, 0.68)
	list.append(serkan)
	
	# 4. Müzisyen Berk (Sakar & Dikkatsiz!)
	var berk := TenantProfile.new()
	berk.id = "tenant_berk_" + str(randi() % 99999)
	berk.full_name = "Müzisyen Berk"
	berk.profession = "Bateri & Gitar Eğitmeni"
	berk.archetype = TenantProfile.TenantArchetype.FREELANCER
	berk.monthly_salary = 24000
	berk.savings = 6000
	berk.story_bio = "Ev partilerinde mum yakmayı sever, bazen banyo musluğunu açık unutup alt kata su sızdırabilir."
	berk.happiness = 90.0
	berk.health = 92.0
	berk.energy = 95.0
	berk.comfort = 70.0
	berk.social_morale = 95.0
	berk.has_pet = true
	berk.is_noisy_type = true
	berk.is_clumsy = true
	berk.clumsy_trait_desc = "Parti mumları ve açık musluk tehlikesi!"
	berk.family_status = TenantProfile.FamilyStatus.SINGLE
	berk.avatar_color = Color(0.95, 0.55, 0.18)
	list.append(berk)
	
	# 5. Yazılımcı Mert (Teknolojiye meraklı, dikkatli)
	var mert := TenantProfile.new()
	mert.id = "tenant_mert_" + str(randi() % 99999)
	mert.full_name = "Yazılımcı Mert"
	mert.profession = "Kıdemli Oyun Geliştirici"
	mert.archetype = TenantProfile.TenantArchetype.WORKER
	mert.monthly_salary = 68000
	mert.savings = 95000
	mert.story_bio = "Akıllı ev aletleri kullanır, elektrik tesisatının sağlam olmasını ister."
	mert.happiness = 84.0
	mert.health = 88.0
	mert.energy = 82.0
	mert.comfort = 90.0
	mert.social_morale = 78.0
	mert.has_pet = false
	mert.is_noisy_type = false
	mert.is_clumsy = false
	mert.family_status = TenantProfile.FamilyStatus.SINGLE
	mert.avatar_color = Color(0.32, 0.52, 0.96)
	list.append(mert)
	
	# 6. Öğretmen Zeynep (Düzenli aile)
	var zeynep := TenantProfile.new()
	zeynep.id = "tenant_zeynep_" + str(randi() % 99999)
	zeynep.full_name = "Öğretmen Zeynep"
	zeynep.profession = "Edebiyat Öğretmeni"
	zeynep.archetype = TenantProfile.TenantArchetype.WORKER
	zeynep.monthly_salary = 38000
	zeynep.savings = 32000
	zeynep.story_bio = "Düzenli bir kiracıdır, apartman kurallarına ve temizliğe harfiyen uyar."
	zeynep.happiness = 86.0
	zeynep.health = 90.0
	zeynep.energy = 84.0
	zeynep.comfort = 86.0
	zeynep.social_morale = 88.0
	zeynep.has_pet = false
	zeynep.is_noisy_type = false
	zeynep.is_clumsy = false
	zeynep.family_status = TenantProfile.FamilyStatus.MARRIED
	zeynep.avatar_color = Color(0.45, 0.78, 0.35)
	list.append(zeynep)
	
	# 7. Avukat Canan (Haklarını iyi bilir)
	var canan := TenantProfile.new()
	canan.id = "tenant_canan_" + str(randi() % 99999)
	canan.full_name = "Avukat Canan"
	canan.profession = "Ceza Avukatı"
	canan.archetype = TenantProfile.TenantArchetype.WORKER
	canan.monthly_salary = 76000
	canan.savings = 120000
	canan.story_bio = "Yangın güvenliği ve kamera kayıtları eksikse bina yönetimine ihtar çekebilir."
	canan.happiness = 80.0
	canan.health = 89.0
	canan.energy = 80.0
	canan.comfort = 90.0
	canan.social_morale = 75.0
	canan.has_pet = true
	canan.is_noisy_type = false
	canan.is_clumsy = false
	canan.family_status = TenantProfile.FamilyStatus.SINGLE
	canan.avatar_color = Color(0.68, 0.28, 0.75)
	list.append(canan)
	
	# 8. Dalgın Kimyager Onur (Sakar & Deneyci)
	var onur := TenantProfile.new()
	onur.id = "tenant_onur_" + str(randi() % 99999)
	onur.full_name = "Dalgın Kimyager Onur"
	onur.profession = "Laboratuvar Uzmanı"
	onur.archetype = TenantProfile.TenantArchetype.WORKER
	onur.monthly_salary = 42000
	onur.savings = 25000
	onur.story_bio = "Kafası sürekli bilimsel formüllerle doludur. Ütüyü prizde unutma potansiyeli vardır."
	onur.happiness = 82.0
	onur.health = 86.0
	onur.energy = 81.0
	onur.comfort = 80.0
	onur.social_morale = 80.0
	onur.has_pet = false
	onur.is_noisy_type = false
	onur.is_clumsy = true
	onur.clumsy_trait_desc = "Ütüyü prizde veya aspiratörü açık unutabilir!"
	onur.family_status = TenantProfile.FamilyStatus.SINGLE
	onur.avatar_color = Color(0.85, 0.42, 0.28)
	list.append(onur)
	
	# 9. Bebekli Aile (Mimar Burak & Ailesi) - Bebek arabası taşır!
	var burak := TenantProfile.new()
	burak.id = "tenant_burak_" + str(randi() % 99999)
	burak.full_name = "Mimar Burak (Bebekli Aile)"
	burak.profession = "Peyzaj Mimarı"
	burak.archetype = TenantProfile.TenantArchetype.WORKER
	burak.monthly_salary = 56000
	burak.savings = 48000
	burak.story_bio = "Eşi ve 1 yaşındaki bebeğiyle taşınıyor. Bebek arabasını merdivenlerden taşımak zorunda kalırsa çok çabuk öfkelenir; asansör onun için hayati önemdedir."
	burak.happiness = 84.0
	burak.health = 92.0
	burak.energy = 76.0
	burak.comfort = 82.0
	burak.social_morale = 86.0
	burak.has_pet = false
	burak.is_noisy_type = false
	burak.is_clumsy = false
	burak.family_status = TenantProfile.FamilyStatus.MARRIED_WITH_KIDS
	burak.avatar_color = Color(0.25, 0.68, 0.55)
	list.append(burak)
	
	# 10. Emekli Öğretmen Meliha Teyze (Diz romatizması var!)
	var meliha := TenantProfile.new()
	meliha.id = "tenant_meliha_" + str(randi() % 99999)
	meliha.full_name = "Meliha Hanım"
	meliha.profession = "Emekli Memur"
	meliha.archetype = TenantProfile.TenantArchetype.RETIREE
	meliha.monthly_salary = 24000
	meliha.savings = 62000
	meliha.story_bio = "Dizlerinde eklem romatizması vardır. Dairesine asansör çıkmıyorsa merdivenleri güçlükle tırmanır ve apartman puanına en sert yorumları yazar."
	meliha.happiness = 80.0
	meliha.health = 70.0
	meliha.energy = 68.0
	meliha.comfort = 85.0
	meliha.social_morale = 82.0
	meliha.has_pet = false
	meliha.is_noisy_type = false
	meliha.is_clumsy = false
	meliha.family_status = TenantProfile.FamilyStatus.SINGLE
	meliha.avatar_color = Color(0.72, 0.52, 0.38)
	list.append(meliha)
	
	# 11. Üniversiteli Kaan (Öğrenci Döngüsü)
	var kaan := TenantProfile.new()
	kaan.id = "tenant_kaan_" + str(randi() % 99999)
	kaan.full_name = "Üniversiteli Kaan"
	kaan.profession = "Mimarlık Öğrencisi"
	kaan.archetype = TenantProfile.TenantArchetype.STUDENT
	kaan.monthly_salary = 18000
	kaan.savings = 8000
	kaan.story_bio = "Üniversitede mimarlık okuyor, geceleri maket yapar. 1. kattaki kafede laptopla ders çalışmayı çok sever; bütçesi dardır ama sessizdir."
	kaan.happiness = 88.0
	kaan.health = 95.0
	kaan.energy = 88.0
	kaan.comfort = 76.0
	kaan.social_morale = 92.0
	kaan.has_pet = false
	kaan.is_noisy_type = false
	kaan.is_clumsy = false
	kaan.family_status = TenantProfile.FamilyStatus.SINGLE
	kaan.avatar_color = Color(0.92, 0.40, 0.20)
	list.append(kaan)
	
	# 12. Tıp Stajyeri Selin (Öğrenci / Nöbetçi)
	var selin := TenantProfile.new()
	selin.id = "tenant_selin_" + str(randi() % 99999)
	selin.full_name = "Stajyer Doktor Selin"
	selin.profession = "Tıp Fakültesi Stajyeri"
	selin.archetype = TenantProfile.TenantArchetype.STUDENT
	selin.monthly_salary = 20000
	selin.savings = 11000
	selin.story_bio = "Tıp son sınıf intern doktor. Yoğun kütüphane ve hastane saatleri vardır. Sessiz bir yuva arar."
	selin.happiness = 82.0
	selin.health = 90.0
	selin.energy = 72.0
	selin.comfort = 80.0
	selin.social_morale = 80.0
	selin.has_pet = false
	selin.is_noisy_type = false
	selin.is_clumsy = false
	selin.family_status = TenantProfile.FamilyStatus.SINGLE
	selin.avatar_color = Color(0.20, 0.65, 0.85)
	list.append(selin)
	
	return list

static func generate_random_candidate() -> TenantProfile:
	var names := ["Mimar Selin", "Muhasebeci Tarık", "Diş Hekimi Burak", "Dalgın Ressam Can", "Bankacı Sinem", "Girişimci Kaan", "Eczacı Hale", "Pilot Onur", "Yüksek Lisans Cem", "Emekli Albay Rıza"]
	var jobs := ["İç Mimar", "Serbest Muhasebeci", "Diş Hekimi", "Ressam & Heykeltıraş", "Banka Uzmanı", "E-Ticaret Girişimcisi", "Eczacı", "Yolcu Pilotu", "Araştırma Görevlisi", "Emekli Memur"]
	var archetypes := [
		TenantProfile.TenantArchetype.WORKER,
		TenantProfile.TenantArchetype.WORKER,
		TenantProfile.TenantArchetype.WORKER,
		TenantProfile.TenantArchetype.FREELANCER,
		TenantProfile.TenantArchetype.WORKER,
		TenantProfile.TenantArchetype.FREELANCER,
		TenantProfile.TenantArchetype.WORKER,
		TenantProfile.TenantArchetype.WORKER,
		TenantProfile.TenantArchetype.STUDENT,
		TenantProfile.TenantArchetype.RETIREE
	]
	var salaries := [44000, 31000, 82000, 26000, 42000, 36000, 62000, 115000, 22000, 27000]
	var clumsy_flags := [false, false, false, true, false, true, false, false, false, false]
	var bios := [
		"Estetik ve temizliğe önem verir.",
		"Hesabını bilir, fahiş zamlardan hoşlanmaz.",
		"Düzenli bir hayatı vardır, yangın ve güvenliğe dikkat eder.",
		"Atölye gibi yaşar; boya tinerleri ve dalgınlık yüzünden kaza riski taşır.",
		"Sabah çıkar, akşam döner; sorunsuz bir kiracıdır.",
		"Sürekli kargo paketleri biriktirir, bazen kapı önünü tıkayabilir.",
		"Mahalle itibarına ve komşuluk ilişkilerine dikkat eder.",
		"Uçuşlar nedeniyle evde az bulunur, yüksek kira ödeyebilir.",
		"Akademik tez yazıyor; sessizlik arar ve alt kattaki kafede kahve içer.",
		"Disiplinli, gürültüye tahammülsüzdür; asansörün çalışmasını bekler."
	]
	
	var idx: int = randi() % names.size()
	var p := TenantProfile.new()
	p.id = "tenant_gen_" + str(randi() % 999999)
	p.full_name = names[idx]
	p.profession = jobs[idx]
	p.archetype = archetypes[idx]
	p.monthly_salary = salaries[idx]
	p.savings = int(float(salaries[idx]) * randf_range(0.6, 2.2))
	p.story_bio = bios[idx]
	p.happiness = randf_range(75.0, 90.0)
	p.health = randf_range(78.0, 96.0)
	p.energy = randf_range(75.0, 95.0)
	p.comfort = randf_range(72.0, 92.0)
	p.social_morale = randf_range(70.0, 90.0)
	p.has_pet = randf() < 0.35
	p.is_noisy_type = randf() < 0.20
	p.is_clumsy = clumsy_flags[idx]
	if p.is_clumsy:
		p.clumsy_trait_desc = "Dalgınlığı yüzünden ev içi kazalara meyillidir"
	p.family_status = TenantProfile.FamilyStatus.MARRIED if randf() < 0.4 else TenantProfile.FamilyStatus.SINGLE
	p.avatar_color = Color.from_hsv(randf(), 0.65, 0.88)
	return p
