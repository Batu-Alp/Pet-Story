# pet-story

[English](README.md) · **Türkçe**

Evcil hayvanınızın hayat hikâyesini ve birkaç fotoğrafını; kısa ekran yazıları, müzik ve ses efektleri olan
çizgi bir animasyon videosuna dönüştüren ücretsiz bir [Claude Code](https://claude.com/claude-code) skill'i.

![Dört sahne: turuncu bir kedi sokakta biriyle tanışıyor, bir köpek topun peşinden koşuyor, bir köpek barınaktan sahipleniliyor, bir köpek rüyasında topunu görüyor](docs/scenes.jpg)

- **Hikâye sizin.** Sahneler hazır bir şablondan değil, anlattıklarınızdan çıkar: sokaktan kurtarma, barınaktan sahiplenme, büyüme, veda.
- **Dostunuz kendine benzer.** Çizilen kedi ya da köpek rengini, desenini, kulağını ve kuyruğunu fotoğraflarınızdan alır. Araya gerçek fotoğraflar girer, sonunda çizim gerçek bir fotoğrafa dönüşür.
- **Karar sizin.** Video yapılmadan önce senaryoyu ve çizimi siz onaylarsınız.
- **Yaklaşık 1,5-2 dakika**, 1920x1080 MP4, Türkçe ya da İngilizce.

> Bu erken bir sürüm. Şimdilik kedi ve köpek çiziyor, başka hayvanlar sonra gelebilir.
> Windows ve macOS için yazıldı ama **sadece Windows'ta test edildi**.

## Kurulum

Gerekenler: [Claude Code](https://claude.com/claude-code), [Node.js](https://nodejs.org) 20 veya üstü ve
[ffmpeg](https://ffmpeg.org/download.html).

```
git clone https://github.com/Batu-Alp/Pet-Story.git ~/.claude/skills/pet-story
cd ~/.claude/skills/pet-story
npm install
npm run setup
```

`setup`, arka planda çalışan bir tarayıcıyı bu klasöre indirir. ffmpeg `PATH` üzerinde değilse `config.local.json`
dosyası açıp içine `{ "ffmpegDir": "ffmpeg/bin/klasörünün/yolu" }` yazın.

## Kullanım

Claude Code'u açın, hikâyenizi 3-4 fotoğrafla birlikte anlatın:

> /pet-story Fındık'ı üç yıl önce barınakta bulduk. Tenis topu dışında her şeyden korkuyordu…

1. Claude sadece eksik kalanları sorar ve senaryoyu yazar. Siz onaylarsınız.
2. Fotoğraflara bakarak dostunuzu çizer. Benzeyene kadar neyin değişeceğini söylersiniz.
3. Videoyu yapar. Yazılar, renkler ve tek tek sahneler sonradan da değişebilir.

Kedinizin ya da köpeğinizin kendi sesini ekleyebilir, hikâyeyi kendi sesinizle okuyabilirsiniz. Zamanlama kaydınıza uyar.

## Gizlilik

Çizim, ses ve video bilgisayarınızda hazırlanır, bu proje hiçbir yere bir şey yüklemez. Claude Code ise her Claude
konuşmasında olduğu gibi, yazdıklarınızı ve gösterdiğiniz fotoğrafları Anthropic'e gönderir. Hikâyeleriniz `stories/`,
videolar `build/` klasöründe kalır; git ikisini de yok sayar.

## Claude olmadan

Hikâyeler düz JSON dosyalarıdır, elle de yazabilirsiniz. Ayrıntılar: [hikâye formatı](docs/story-format.md) (İngilizce).

| Komut | Ne yapar |
|---|---|
| `npm run preview -- examples/tarcin` | http://127.0.0.1:4173 adresinde önizleme açar |
| `npm run character -- examples/tarcin` | Karakterleri farklı pozlarda çizer |
| `npm run still -- examples/tarcin 5 12.5` | Bu saniyelerdeki kareleri kaydeder |
| `npm run render -- examples/tarcin` | `build/<hikâye>/video.mp4` dosyasını yazar, birkaç dakika sürer |
| `npm test` | Zamanlamayı, sesleri ve karelerin tekrarlanabilirliğini kontrol eder |

İki örnek de kurgusaldır: kedi Tarçın (Türkçe) ve köpek Hazel (İngilizce).

## Seslendirme (isteğe bağlı)

Videolarda varsayılan olarak seslendirme yoktur. Kendi kaydınızın dışında, bilgisayarınızda çalışan yapay bir Türkçe ses de
var: `npm run setup -- --voice` (Python 3.9 veya üstü gerekir), ardından hikâyeye
`"voice": { "model": "tr_TR-dfki-medium" }` ekleyin. Bu sesin lisansı ticari kullanıma **izin vermez**.

## Lisans

Kod: [MIT](LICENSE). Müzik, sesler, fotoğraflar, yazı tipi ve araçların kendi lisansları var:
[THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
