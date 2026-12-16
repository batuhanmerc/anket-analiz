# Anket analiz masası

Excel'deki anket verisini tarayıcıda denetleyen, puanlayan ve istatistik tablolarını Word olarak veren araç.

## Kullanım

1. GitHub Pages adresini açın ve Excel'i yükleyin.
2. Değişken türlerini doğrulayın, bulunan hatalara karar verin.
3. Ölçekleri ve karşılaştırmaları seçin, sonucu Word olarak indirin.
4. Teslimden önce sonuçları ikinci bir programla (jamovi) ve bir uzmanla kontrol edin.

## Veri güvenliği

Dosya yalnızca tarayıcıda işlenir. Sayfanın güvenlik kuralı (`connect-src 'none'`) sayfanın veri göndermesini engeller. Bu depo herkese açıksa **buraya asla kişi verisi yüklemeyin**. `.gitignore` Excel, Word, CSV ve PDF dosyalarını git ile eklemeyi engeller, ama GitHub'ın web sayfasından elle yüklemeyi engellemez.

## Testler

`npm test` hesapları SciPy ve statsmodels ile üretilmiş 719 uydurma durumla karşılaştırır. Her yüklemede GitHub Actions da çalıştırır. Yeni bir hesap eklerken önce `tests/referans.py` içine doğru cevabını ekleyin.

## Sınırlar

- Yalnızca bağımsız gruplu, tek ölçümlü anketler. Önce-sonra ölçümü, sağkalım analizi ve doğrusal regresyon yok.
- Yatış ve kalkış saatinin mantıksız olması gibi hataları henüz yakalamaz.
- SheetJS 0.18.5 kullanılır. Bu sürümde bilinen güvenlik açıkları var; yalnızca tanıdığınız kişilerden gelen dosyaları açın.

## Yol haritası

- [ ] Mantık denetimleri: uyku süresi yatakta kalınan süreden uzun olamaz, yatakta 14 saatten uzun kalma
- [ ] SheetJS'i güncel sürüme geçirmek
- [ ] Ayarları kaydedip yeniden yüklemek
- [ ] jamovi ile karşılaştırılmış üç farklı gerçek çalışma
- [ ] Yeni ölçekler, yayımlanmış puanlama kuralıyla
