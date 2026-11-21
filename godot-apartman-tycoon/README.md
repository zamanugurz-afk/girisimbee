# Apartman Tycoon 2D (Godot Engine 4 - Mobil Yatay Prototip)

"Mad Tower Tycoon" tarzı, 2D yandan görünümlü (side-scroller), mobil dokunmatik odaklı apartman yönetim ve simülasyon oyunu prototipi.

## Projeyi Godot Engine 4'e Aktarma ve Taşıma Rehberi

1. **Doğrudan Buradan Açma:**
   - Godot Engine 4'ü açın -> **Import (İçe Aktar)** butonuna tıklayın.
   - `c:\Users\ugurz\Downloads\project\godot-apartman-tycoon\project.godot` dosyasını seçin ve **Import & Edit** deyin.
2. **Başka Klasöre Taşıma:**
   - Tüm proje içi referanslar `res://` göreceli yollarını kullandığı için `godot-apartman-tycoon` klasörünü istediğiniz zaman masaüstüne veya başka bir diske kopyalayıp taşıyabilirsiniz; hiçbir script veya sahne bağlantısı bozulmaz.
3. **Çalıştırma:**
   - Godot içerisinde **F5** (veya sağ üstteki **Play**) tuşuna basarak `scenes/Main.tscn` sahnesini hemen oynayabilirsiniz.

## Mekanikler ve Kontroller

- **Kamera (Mobil & Masaüstü):**
  - Mobil ekranda tek parmakla sürükleyerek (pan) katlar arasında gezin, iki parmakla (pinch-to-zoom) yakınlaştırıp uzaklaştırın.
  - Bilgisayarda test ederken fare tekerleği ile yakınlaşabilir, sağ/orta fare tuşuyla basılı tutarak kaydırabilirsiniz.
- **Sol Panel (Kat ve Altyapı Yönetimi):**
  - Yukarıya doğru yeni katlar inşa edin (`+ Yeni Kat İnşa Et`).
  - Asansör arızasını onarın, apartman çöplerini temizletin, kapıcıyı açıp kapatın, güvenlik seviyesini yükseltin ve bina yıldızına göre yıllık kira zammı uygulayın.
- **Sağ Panel (Daire, Kiracı Hikayeleri ve Tahliye):**
  - Boş slotları daireye dönüştürün (`Daireyi İnşa Et`).
  - Hazır dairelere *Emekli Ahmet Bey*, *Grafiker Elif*, *Cerrah Serkan*, *Müzisyen Berk*, *Yazılımcı Mert*, *Öğretmen Zeynep* gibi farklı bütçe ve hikayelere sahip kiracıları yerleştirin.
  - Kirası 3 ay geciken veya sorun çıkaran kiracılara **Yasal Yollar** (Noter İhtarnamesi, Avukatlı Tahliye Davası) veya **Karanlık Yollar** (Kapıcı Ambargosu, Tesisat/Elektrik Sabotajı, Gece Gürültü Tacizi, Şüpheli Tiplerle Baskı Kurma - *Polis Baskını ve İtibar Kaybı Riskli!*) uygulayın.
