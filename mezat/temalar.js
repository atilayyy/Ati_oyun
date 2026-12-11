/* Mezat temaları. Ürün: [ad, emoji, gizli puan, etiket]. Jüri kuralları:
   need: etiketten hiç yoksa ceza · max: etiketten k taneden fazlası için her fazla başına · many: etiketten en az k tane varsa
   combo: listedeki ürünlerin hepsi varsa · with: ürün + etiketten başka biri varsa */
const TEMALAR = {
  burger: {
    name: 'Hamburger', emoji: '🍔', desc: 'En lezzetli hamburgeri kim yapacak? 5 malzeme seç.',
    hints: ['Jüri ekmeksiz ya da köftesiz burger kabul etmez.', 'Bazı malzemeler birbirine çok yakışır.', 'Her şey hamburgerin içine girmez.'],
    tags: { ekmek: 'Ekmek', et: 'Et', peynir: 'Peynir', sebze: 'Sebze', sos: 'Sos', ekstra: 'Ekstra' },
    items: [
      ['Brioche ekmek', '🍞', 9, 'ekmek'], ['Susamlı ekmek', '🍔', 8, 'ekmek'], ['Tam buğday ekmek', '🍞', 6, 'ekmek'], ['Lavaş', '🫓', 3, 'ekmek'],
      ['Dana köfte', '🥩', 14, 'et'], ['Çift köfte', '🥩', 16, 'et'], ['Kuzu köfte', '🍖', 12, 'et'], ['Tavuk göğsü', '🍗', 9, 'et'], ['Vegan köfte', '🌱', 7, 'et'],
      ['Cheddar', '🧀', 8, 'peynir'], ['Kaşar', '🧀', 6, 'peynir'], ['Mozzarella', '🧀', 5, 'peynir'], ['Keçi peyniri', '🐐', 5, 'peynir'],
      ['Marul', '🥬', 4, 'sebze'], ['Domates', '🍅', 4, 'sebze'], ['Soğan', '🧅', 4, 'sebze'], ['Karamelize soğan', '🧅', 7, 'sebze'], ['Turşu', '🥒', 5, 'sebze'],
      ['Jalapeño', '🌶️', 5, 'sebze'], ['Mantar', '🍄', 5, 'sebze'], ['Avokado', '🥑', 6, 'sebze'],
      ['Ketçap', '🍅', 4, 'sos'], ['Mayonez', '🥚', 4, 'sos'], ['Hardal', '🌭', 3, 'sos'], ['Barbekü sosu', '🔥', 6, 'sos'], ['Ranch sos', '🥛', 5, 'sos'], ['Acı sos', '🌶️', 4, 'sos'],
      ['Bacon', '🥓', 10, 'ekstra'], ['Kızarmış yumurta', '🍳', 7, 'ekstra'], ['Soğan halkası', '⭕', 6, 'ekstra'], ['Ananas', '🍍', 2, 'ekstra'],
      ['Patates kızartması', '🍟', 5, 'ekstra'], ['Çikolata sosu', '🍫', -6, 'ekstra'], ['Lokum', '🍬', -4, 'ekstra']
    ],
    rules: [
      { t: 'need', tag: 'ekmek', pts: -12, msg: 'Ekmeksiz hamburger mi olur?' },
      { t: 'need', tag: 'et', pts: -10, msg: 'Köftesiz burger salata olmuş.' },
      { t: 'max', tag: 'ekmek', k: 1, pts: -6, msg: 'Bu kadar ekmek fazla, hamur yiyoruz.' },
      { t: 'max', tag: 'sos', k: 2, pts: -3, msg: 'Burger sosun içinde yüzüyor.' },
      { t: 'many', tag: 'sebze', k: 2, pts: 4, msg: 'Taze ve dengeli.' },
      { t: 'combo', items: ['Cheddar', 'Bacon'], pts: 6, msg: 'Cheddar ve bacon, efsane ikili.' },
      { t: 'combo', items: ['Dana köfte', 'Cheddar'], pts: 4, msg: 'Klasik cheeseburger.' },
      { t: 'combo', items: ['Karamelize soğan', 'Keçi peyniri'], pts: 5, msg: 'Gurme dokunuş.' },
      { t: 'combo', items: ['Turşu', 'Hardal'], pts: 3, msg: 'Turşu ve hardal birbirini tamamlıyor.' },
      { t: 'combo', items: ['Ketçap', 'Mayonez'], pts: 3, msg: 'Ketçap-mayonez, herkesin sevdiği.' },
      { t: 'combo', items: ['Ananas', 'Barbekü sosu'], pts: 5, msg: 'Hawaii usulü, jüri şaşırdı ama sevdi.' },
      { t: 'combo', items: ['Jalapeño', 'Acı sos'], pts: 3, msg: 'Ağızda yangın, cesaret ödülü.' },
      { t: 'combo', items: ['Avokado', 'Tavuk göğsü'], pts: 3, msg: 'Fit burger.' },
      { t: 'combo', items: ['Barbekü sosu', 'Soğan halkası'], pts: 4, msg: 'Barbekü ve soğan halkası, tam kıvamında.' }
    ]
  },
  pizza: {
    name: 'Pizza', emoji: '🍕', desc: 'Hayalindeki pizzayı kur. Hamur, sos, peynir, üstü sende.',
    hints: ['Hamursuz ve peynirsiz pizza jüriyi kızdırır.', 'İtalyan klasikleri ekstra puan alır.', 'Tartışmalı malzemeler riskli.'],
    tags: { hamur: 'Hamur', sos: 'Sos', peynir: 'Peynir', et: 'Et', sebze: 'Sebze', garip: 'Sürpriz' },
    items: [
      ['İnce hamur', '🫓', 9, 'hamur'], ['Napoliten hamur', '🍕', 10, 'hamur'], ['Kalın hamur', '🥖', 6, 'hamur'],
      ['Domates sosu', '🍅', 8, 'sos'], ['Pesto', '🌿', 6, 'sos'], ['Krema sosu', '🥛', 5, 'sos'], ['Barbekü sosu', '🔥', 4, 'sos'],
      ['Mozzarella', '🧀', 10, 'peynir'], ['Parmesan', '🧀', 7, 'peynir'], ['Gorgonzola', '🧀', 6, 'peynir'], ['Kaşar', '🧀', 5, 'peynir'],
      ['Sucuk', '🌭', 8, 'et'], ['Pepperoni', '🍕', 9, 'et'], ['Salam', '🥓', 6, 'et'], ['Jambon', '🍖', 6, 'et'], ['Tavuk', '🍗', 6, 'et'],
      ['Kavurma', '🥩', 7, 'et'], ['Ton balığı', '🐟', 4, 'et'], ['Ançüez', '🐟', 3, 'et'],
      ['Mantar', '🍄', 5, 'sebze'], ['Zeytin', '🫒', 5, 'sebze'], ['Fesleğen', '🌿', 6, 'sebze'], ['Roka', '🥬', 5, 'sebze'], ['Cherry domates', '🍅', 5, 'sebze'],
      ['Biber', '🫑', 4, 'sebze'], ['Mısır', '🌽', 3, 'sebze'], ['Soğan', '🧅', 3, 'sebze'], ['Enginar', '🌱', 4, 'sebze'], ['Ananas', '🍍', 1, 'sebze'],
      ['Yumurta', '🥚', 3, 'garip'], ['Patates kızartması', '🍟', 1, 'garip'], ['Ketçap', '🍅', -3, 'garip'], ['Çikolata', '🍫', -6, 'garip']
    ],
    rules: [
      { t: 'need', tag: 'hamur', pts: -12, msg: 'Hamursuz pizza, tabakta malzeme yığını.' },
      { t: 'need', tag: 'peynir', pts: -6, msg: 'Peynirsiz pizza mı?' },
      { t: 'max', tag: 'hamur', k: 1, pts: -6, msg: 'İki hamur üst üste, lazanya oldu.' },
      { t: 'max', tag: 'sos', k: 1, pts: -3, msg: 'Soslar birbirine karıştı.' },
      { t: 'combo', items: ['Domates sosu', 'Mozzarella', 'Fesleğen'], pts: 9, msg: 'Margarita! Jüri ayağa kalktı.' },
      { t: 'combo', items: ['Napoliten hamur', 'Mozzarella'], pts: 3, msg: 'Napoli usulü temel.' },
      { t: 'combo', items: ['Sucuk', 'Kaşar'], pts: 4, msg: 'Türk usulü, sucuklu kaşarlı.' },
      { t: 'combo', items: ['Pepperoni', 'Mozzarella'], pts: 4, msg: 'Pepperoni klasiği.' },
      { t: 'combo', items: ['Roka', 'Parmesan'], pts: 4, msg: 'Roka ve parmesan, şık bir bitiş.' },
      { t: 'combo', items: ['Gorgonzola', 'Parmesan'], pts: 3, msg: 'Peynir sever pizzası.' },
      { t: 'combo', items: ['Ananas', 'Jambon'], pts: 4, msg: 'Hawaii pizza: tartışmalı ama tutuyor.' },
      { t: 'combo', items: ['Ton balığı', 'Ananas'], pts: -4, msg: 'Ton balığı ve ananas... jüri ağladı.' },
      { t: 'combo', items: ['Pesto', 'Tavuk'], pts: 3, msg: 'Pestolu tavuk, hafif ve lezzetli.' }
    ]
  },
  kahvalti: {
    name: 'Türk Kahvaltısı', emoji: '🍳', desc: 'Pazar sabahı efsane bir kahvaltı sofrası kur.',
    hints: ['Çaysız, ekmeksiz, peynirsiz kahvaltı olmaz.', 'Bazı ikililer sofranın yıldızıdır.', 'İki sıcak yumurta yemeği fazla gelebilir.'],
    tags: { peynir: 'Peynir', zeytin: 'Zeytin', sicak: 'Yumurta', hamur: 'Ekmek & hamur işi', tatli: 'Tatlı', sebze: 'Sebze', et: 'Şarküteri', icecek: 'İçecek' },
    items: [
      ['Beyaz peynir', '🧀', 8, 'peynir'], ['Kaşar', '🧀', 7, 'peynir'], ['Tulum peyniri', '🧀', 8, 'peynir'], ['Çökelek', '🧀', 5, 'peynir'], ['Hellim', '🧀', 7, 'peynir'],
      ['Siyah zeytin', '🫒', 7, 'zeytin'], ['Yeşil zeytin', '🫒', 6, 'zeytin'],
      ['Menemen', '🍳', 12, 'sicak'], ['Sucuklu yumurta', '🍳', 12, 'sicak'], ['Haşlanmış yumurta', '🥚', 6, 'sicak'], ['Omlet', '🍳', 7, 'sicak'], ['Kuymak', '🫕', 11, 'sicak'],
      ['Simit', '🥯', 9, 'hamur'], ['Taze ekmek', '🍞', 8, 'hamur'], ['Pişi', '🫓', 9, 'hamur'], ['Su böreği', '🥧', 10, 'hamur'], ['Poğaça', '🥐', 7, 'hamur'], ['Gözleme', '🫓', 9, 'hamur'], ['Sigara böreği', '🥖', 8, 'hamur'],
      ['Bal-kaymak', '🍯', 12, 'tatli'], ['Reçel', '🍓', 6, 'tatli'], ['Tahin-pekmez', '🥄', 8, 'tatli'], ['Fındık kreması', '🍫', 5, 'tatli'],
      ['Domates', '🍅', 5, 'sebze'], ['Salatalık', '🥒', 5, 'sebze'], ['Biber', '🫑', 3, 'sebze'],
      ['Sucuk', '🌭', 9, 'et'], ['Pastırma', '🥩', 8, 'et'], ['Patates kızartması', '🍟', 6, 'et'],
      ['Demlik çay', '🫖', 12, 'icecek'], ['Türk kahvesi', '☕', 6, 'icecek'], ['Portakal suyu', '🍊', 5, 'icecek'], ['Kola', '🥤', 0, 'icecek']
    ],
    rules: [
      { t: 'need', tag: 'icecek', pts: -8, msg: 'Çaysız kahvaltı, boğazda kaldı.' },
      { t: 'need', tag: 'hamur', pts: -6, msg: 'Ekmeksiz kahvaltı olmaz.' },
      { t: 'need', tag: 'peynir', pts: -5, msg: 'Sofrada peynir yok!' },
      { t: 'max', tag: 'sicak', k: 1, pts: -3, msg: 'İki yumurta yemeği, ağır geldi.' },
      { t: 'many', tag: 'peynir', k: 2, pts: 3, msg: 'Zengin peynir tabağı.' },
      { t: 'combo', items: ['Simit', 'Demlik çay'], pts: 5, msg: 'Simit ve çay, klasik.' },
      { t: 'combo', items: ['Bal-kaymak', 'Taze ekmek'], pts: 4, msg: 'Bal-kaymağı ekmeğe sürmek.' },
      { t: 'combo', items: ['Menemen', 'Taze ekmek'], pts: 4, msg: 'Menemene ekmek banmak paha biçilemez.' },
      { t: 'combo', items: ['Beyaz peynir', 'Domates'], pts: 3, msg: 'Peynir-domates, sade ve güzel.' },
      { t: 'combo', items: ['Tahin-pekmez', 'Simit'], pts: 3, msg: 'Tahin-pekmezle simit.' },
      { t: 'combo', items: ['Kola', 'Demlik çay'], pts: -3, msg: 'Kahvaltıda kola? Jüri kaşlarını çattı.' },
      { t: 'combo', items: ['Siyah zeytin', 'Beyaz peynir'], pts: 3, msg: 'Zeytin ve peynir, sofranın temeli.' }
    ]
  },
  kahraman: {
    name: 'Süper Kahraman Kadrosu', emoji: '🦸', desc: 'Dünyayı kurtaracak en güçlü 5 kişilik kadroyu kur.',
    hints: ['Aynı ekipten olanlar birlikte daha güçlü.', 'Bazı kahramanlar birbirini tamamlar.', 'Kötü adam almak riskli olabilir.'],
    tags: { dc: 'DC', marvel: 'Marvel', yerli: 'Bizden', kotu: 'Kötü adam' },
    items: [
      ['Superman', '🦸‍♂️', 16, 'dc'], ['Wonder Woman', '🦸‍♀️', 13, 'dc'], ['Batman', '🦇', 11, 'dc'], ['Flash', '⚡', 12, 'dc'], ['Aquaman', '🔱', 8, 'dc'],
      ['Yeşil Fener', '💚', 11, 'dc'], ['Shazam', '⚡', 10, 'dc'], ['Robin', '🐦', 4, 'dc'],
      ['Thor', '🔨', 14, 'marvel'], ['Hulk', '💪', 13, 'marvel'], ['Demir Adam', '🤖', 11, 'marvel'], ['Kaptan Amerika', '🛡️', 9, 'marvel'], ['Örümcek Adam', '🕷️', 10, 'marvel'],
      ['Doktor Strange', '🌀', 13, 'marvel'], ['Scarlet Witch', '🔮', 14, 'marvel'], ['Kaptan Marvel', '✨', 14, 'marvel'], ['Kara Panter', '🐆', 9, 'marvel'],
      ['Wolverine', '🗡️', 10, 'marvel'], ['Kara Dul', '🕸️', 7, 'marvel'], ['Ant-Man', '🐜', 6, 'marvel'], ['Hawkeye', '🏹', 5, 'marvel'], ['Deadpool', '😈', 8, 'marvel'],
      ['Kara Murat', '⚔️', 9, 'yerli'], ['Temel Reis', '🥫', 8, 'yerli'], ['Terlikli Anne', '🩴', 12, 'yerli'], ['Mahalle Teyzesi', '👵', 6, 'yerli'],
      ['Kanepe Adam', '🛋️', 1, 'yerli'], ['Uykucu Kedi', '🐈', 2, 'yerli'],
      ['Joker', '🃏', -4, 'kotu'], ['Thanos', '🧤', 15, 'kotu']
    ],
    rules: [
      { t: 'many', tag: 'dc', k: 3, pts: 5, msg: 'Adalet Birliği kuruldu.' },
      { t: 'many', tag: 'marvel', k: 3, pts: 5, msg: 'Yenilmezler toplandı.' },
      { t: 'many', tag: 'yerli', k: 2, pts: 3, msg: 'Yerli ve milli güç.' },
      { t: 'with', item: 'Thanos', tag: 'marvel', pts: -12, msg: 'Thanos şıklattı, Marvel kahramanlarının yarısı yok oldu.' },
      { t: 'combo', items: ['Superman', 'Batman'], pts: 6, msg: 'Dünyanın en iyi ikilisi.' },
      { t: 'combo', items: ['Batman', 'Robin'], pts: 4, msg: 'Batman ve Robin, eski dostlar.' },
      { t: 'combo', items: ['Superman', 'Wonder Woman'], pts: 4, msg: 'Göklerin hâkimleri.' },
      { t: 'combo', items: ['Thor', 'Hulk'], pts: 4, msg: 'Güç ikilisi.' },
      { t: 'combo', items: ['Demir Adam', 'Kaptan Amerika'], pts: 3, msg: 'Kavgalı ama birlikte güçlüler.' },
      { t: 'combo', items: ['Hulk', 'Kara Dul'], pts: 3, msg: 'Hulk\'u sakinleştirebilen tek kişi yanında.' },
      { t: 'combo', items: ['Temel Reis', 'Terlikli Anne'], pts: 4, msg: 'Ispanak ve terlik, durdurulamaz ikili.' },
      { t: 'combo', items: ['Joker', 'Batman'], pts: -5, msg: 'Joker kadroda, Batman işini yapamıyor.' },
      { t: 'combo', items: ['Kanepe Adam', 'Uykucu Kedi'], pts: 3, msg: 'Hiçbir şey yapmadılar ama moral verdiler.' }
    ]
  },
  futbol: {
    name: 'Rüya Futbol Takımı', emoji: '⚽', desc: 'Efsanelerden 5 kişilik halı saha kadrosu kur.',
    hints: ['Kalecisiz takım gol yağmuruna tutulur.', 'Defans ve forvet de lazım.', 'Aynı takımda oynamış ikililer bonus getirir.'],
    tags: { kaleci: 'Kaleci', defans: 'Defans', orta: 'Orta saha', forvet: 'Forvet' },
    items: [
      ['Lev Yaşin', '🧤', 11, 'kaleci'], ['Gianluigi Buffon', '🧤', 10, 'kaleci'], ['Manuel Neuer', '🧤', 10, 'kaleci'], ['Rüştü Reçber', '🧤', 8, 'kaleci'], ['Volkan Demirel', '🧤', 6, 'kaleci'],
      ['Paolo Maldini', '🛡️', 12, 'defans'], ['Franz Beckenbauer', '🛡️', 12, 'defans'], ['Sergio Ramos', '🛡️', 10, 'defans'], ['Virgil van Dijk', '🛡️', 10, 'defans'],
      ['Cafu', '🛡️', 10, 'defans'], ['Roberto Carlos', '🛡️', 10, 'defans'], ['Carles Puyol', '🛡️', 9, 'defans'], ['Bülent Korkmaz', '🛡️', 7, 'defans'],
      ['Zinedine Zidane', '🎯', 14, 'orta'], ['Andrés Iniesta', '🎯', 12, 'orta'], ['Xavi', '🎯', 11, 'orta'], ['Luka Modrić', '🎯', 12, 'orta'], ['Andrea Pirlo', '🎯', 11, 'orta'],
      ['Gheorghe Hagi', '🎯', 11, 'orta'], ['Alex de Souza', '🎯', 10, 'orta'], ['Emre Belözoğlu', '🎯', 8, 'orta'], ['Tugay Kerimoğlu', '🎯', 8, 'orta'], ['Arda Turan', '🎯', 8, 'orta'],
      ['Pelé', '⚽', 16, 'forvet'], ['Lionel Messi', '⚽', 16, 'forvet'], ['Diego Maradona', '⚽', 15, 'forvet'], ['Cristiano Ronaldo', '⚽', 15, 'forvet'], ['Ronaldo Nazário', '⚽', 14, 'forvet'],
      ['Zlatan İbrahimović', '⚽', 11, 'forvet'], ['Hakan Şükür', '⚽', 10, 'forvet'], ['Metin Oktay', '⚽', 9, 'forvet']
    ],
    rules: [
      { t: 'need', tag: 'kaleci', pts: -12, msg: 'Kalecisiz takım, kale bomboş.' },
      { t: 'max', tag: 'kaleci', k: 1, pts: -7, msg: 'İki kaleci aynı anda kaleye giremez.' },
      { t: 'need', tag: 'defans', pts: -6, msg: 'Defans yok, her atak gol.' },
      { t: 'need', tag: 'forvet', pts: -6, msg: 'Gol atacak kimse yok.' },
      { t: 'max', tag: 'forvet', k: 2, pts: -3, msg: 'Herkes forvet, kimse geri dönmüyor.' },
      { t: 'combo', items: ['Xavi', 'Andrés Iniesta'], pts: 5, msg: 'Barcelona orta sahası, top hiç kaybedilmez.' },
      { t: 'combo', items: ['Lionel Messi', 'Xavi'], pts: 3, msg: 'Xavi\'den Messi\'ye, ezber pas.' },
      { t: 'combo', items: ['Gheorghe Hagi', 'Bülent Korkmaz'], pts: 4, msg: '2000 UEFA Kupası ruhu.' },
      { t: 'combo', items: ['Rüştü Reçber', 'Hakan Şükür'], pts: 3, msg: '2002 Dünya Kupası üçüncülüğü.' },
      { t: 'combo', items: ['Paolo Maldini', 'Andrea Pirlo'], pts: 3, msg: 'Milan uyumu.' },
      { t: 'combo', items: ['Sergio Ramos', 'Cristiano Ronaldo'], pts: 3, msg: 'Real Madrid yılları.' },
      { t: 'combo', items: ['Lionel Messi', 'Cristiano Ronaldo'], pts: 2, msg: 'Penaltıyı kim atacak, kavga çıktı ama yine de güçlü.' },
      { t: 'combo', items: ['Pelé', 'Diego Maradona'], pts: 2, msg: 'İki efsane aynı sahada.' }
    ]
  },
  zombi: {
    name: 'Zombi Kıyameti Çantası', emoji: '🧟', desc: 'Zombiler geldi! Çantana 5 şey alabilirsin.',
    hints: ['Silahsız ve yiyeceksiz hayatta kalamazsın.', 'Bazı eşyalar ancak ikilisiyle işe yarar.', 'Gürültü zombileri çeker.'],
    tags: { silah: 'Silah', temel: 'Temel ihtiyaç', alet: 'Alet', arac: 'Araç', dost: 'Dost', gereksiz: 'Keyfî' },
    items: [
      ['Beyzbol sopası', '🏏', 7, 'silah'], ['Katana', '🗡️', 10, 'silah'], ['Av tüfeği', '🔫', 11, 'silah'], ['Pala', '🔪', 8, 'silah'], ['Tava', '🍳', 6, 'silah'], ['Çivi tabancası', '🔨', 6, 'silah'],
      ['10 litre su', '💧', 12, 'temel'], ['Konserve kolisi', '🥫', 10, 'temel'], ['İlk yardım çantası', '🩹', 11, 'temel'],
      ['Fener', '🔦', 7, 'alet'], ['Pil', '🔋', 4, 'alet'], ['Telsiz', '📻', 6, 'alet'], ['Harita', '🗺️', 6, 'alet'], ['Çakı', '🔪', 8, 'alet'], ['Kibrit', '🔥', 6, 'alet'],
      ['Koli bandı', '🩶', 7, 'alet'], ['Dürbün', '🔭', 5, 'alet'], ['Çadır', '⛺', 6, 'alet'], ['Uyku tulumu', '🛌', 6, 'alet'],
      ['Bisiklet', '🚲', 8, 'arac'], ['Motosiklet', '🏍️', 9, 'arac'], ['Benzin bidonu', '⛽', 5, 'arac'], ['Kaykay', '🛹', 3, 'arac'],
      ['Sadık köpek', '🐕', 9, 'dost'], ['Kedi', '🐈', 3, 'dost'],
      ['Gitar', '🎸', 2, 'gereksiz'], ['Kolonya', '🧴', 3, 'gereksiz'], ['Selfie çubuğu', '🤳', 0, 'gereksiz'], ['Davul', '🥁', -4, 'gereksiz'], ['Zombi rehber kitabı', '📕', 4, 'gereksiz']
    ],
    rules: [
      { t: 'need', tag: 'silah', pts: -10, msg: 'Silah yok, ilk zombide yakalandın.' },
      { t: 'need', tag: 'temel', pts: -8, msg: 'Su ve yiyecek yok, üçüncü gün bitti.' },
      { t: 'max', tag: 'arac', k: 1, pts: -3, msg: 'İki araç birden kullanılmaz.' },
      { t: 'combo', items: ['Motosiklet', 'Benzin bidonu'], pts: 5, msg: 'Benzinli motor, uzaklara kaçış.' },
      { t: 'combo', items: ['Fener', 'Pil'], pts: 4, msg: 'Fener pilsiz yanmaz, sende ikisi de var.' },
      { t: 'combo', items: ['Telsiz', 'Pil'], pts: 3, msg: 'Telsiz çalışıyor, kurtarma ekibine ulaştın.' },
      { t: 'combo', items: ['Çadır', 'Uyku tulumu'], pts: 3, msg: 'Geceyi rahat geçirdin.' },
      { t: 'combo', items: ['Sadık köpek', 'Konserve kolisi'], pts: 2, msg: 'Köpeğin de karnı doydu, seni koruyor.' },
      { t: 'combo', items: ['Harita', 'Dürbün'], pts: 3, msg: 'Güvenli yolu buldun.' },
      { t: 'combo', items: ['Gitar', 'Kibrit'], pts: 2, msg: 'Kamp ateşi başında moral yükseldi.' },
      { t: 'combo', items: ['Davul', 'Gitar'], pts: -3, msg: 'Konser verdin, bütün zombiler geldi.' }
    ]
  },
  sokak: {
    name: 'Sokak Lezzetleri Gecesi', emoji: '🌯', desc: 'Gece 2, acıktınız. 5 sokak lezzetiyle efsane bir gece menüsü kur.',
    hints: ['Gece menüsünde içecek olmazsa jüri boğulur.', 'Bazı lezzetler birbirini çağırır.', 'Tatlısız gece eksik kalır.'],
    tags: { ana: 'Ana yemek', ara: 'Atıştırmalık', tatli: 'Tatlı', icecek: 'İçecek' },
    items: [
      ['Et döner dürüm', '🌯', 14, 'ana'], ['Tavuk döner', '🌯', 11, 'ana'], ['İskender', '🍖', 13, 'ana'], ['Kokoreç', '🥖', 12, 'ana'], ['Islak hamburger', '🍔', 10, 'ana'],
      ['Tantuni', '🌮', 12, 'ana'], ['Çiğ köfte dürüm', '🌯', 8, 'ana'], ['Lahmacun', '🫓', 11, 'ana'], ['Pide', '🥖', 10, 'ana'], ['Balık ekmek', '🐟', 11, 'ana'],
      ['Midye dolma', '🦪', 10, 'ara'], ['Kumpir', '🥔', 9, 'ara'], ['Tost', '🥪', 7, 'ara'], ['Simit', '🥯', 5, 'ara'], ['Mısır', '🌽', 5, 'ara'], ['Kestane', '🌰', 5, 'ara'],
      ['Çiğ köfte (tabak)', '🥗', 6, 'ara'], ['Patates kızartması', '🍟', 6, 'ara'], ['Gözleme', '🫓', 8, 'ara'], ['Kokina turşu', '🥒', 4, 'ara'],
      ['Künefe', '🧀', 12, 'tatli'], ['Baklava', '🍯', 11, 'tatli'], ['Sütlaç', '🍮', 7, 'tatli'], ['Dondurma', '🍦', 7, 'tatli'], ['Pamuk şeker', '🍭', 3, 'tatli'], ['Lokma', '🍩', 8, 'tatli'],
      ['Ayran', '🥛', 9, 'icecek'], ['Şalgam', '🍷', 9, 'icecek'], ['Çay', '🫖', 7, 'icecek'], ['Boza', '🥤', 6, 'icecek'], ['Kola', '🥤', 5, 'icecek'], ['Salep', '☕', 6, 'icecek']
    ],
    rules: [
      { t: 'need', tag: 'icecek', pts: -8, msg: 'İçecek yok, lokmalar boğazda kaldı.' },
      { t: 'need', tag: 'ana', pts: -8, msg: 'Ana yemek yok, gece aç bitti.' },
      { t: 'need', tag: 'tatli', pts: -3, msg: 'Tatlısız gece eksik kaldı.' },
      { t: 'max', tag: 'ana', k: 2, pts: -4, msg: 'Üç ana yemek, mide isyan etti.' },
      { t: 'combo', items: ['Kokoreç', 'Ayran'], pts: 4, msg: 'Kokoreç ve ayran, gece klasiği.' },
      { t: 'combo', items: ['Et döner dürüm', 'Ayran'], pts: 4, msg: 'Döner-ayran, milli ikili.' },
      { t: 'combo', items: ['Tantuni', 'Şalgam'], pts: 5, msg: 'Tantuni ve şalgam, Mersin usulü.' },
      { t: 'combo', items: ['Lahmacun', 'Ayran'], pts: 4, msg: 'Lahmacun yanında ayran.' },
      { t: 'combo', items: ['Simit', 'Çay'], pts: 3, msg: 'Simit-çay, her saatte iyi gider.' },
      { t: 'combo', items: ['Balık ekmek', 'Kokina turşu'], pts: 4, msg: 'Balık ekmeğe turşu suyu, Eminönü hissi.' },
      { t: 'combo', items: ['Boza', 'Kestane'], pts: 3, msg: 'Kış gecesi: boza ve kestane.' },
      { t: 'combo', items: ['Künefe', 'Dondurma'], pts: 3, msg: 'Sıcak künefe üstüne dondurma.' },
      { t: 'combo', items: ['Midye dolma', 'Kola'], pts: -3, msg: 'Midyeye kola mı? Jüri itiraz etti.' }
    ]
  },
  guc: {
    name: 'Süper Güçler', emoji: '⚡', desc: 'Sadece senin olacak 5 süper güç seç. En işe yarar güç seti kazanır.',
    hints: ['Bazı güçler birlikte çok daha işe yarar.', 'Çok sayıda saldırı gücü kafa karıştırır.', 'Komik güçler de bazen kurtarır.'],
    tags: { hareket: 'Hareket', zihin: 'Zihin', savas: 'Savaş', doga: 'Doğa', gunluk: 'Günlük hayat' },
    items: [
      ['Uçmak', '🕊️', 12, 'hareket'], ['Işınlanma', '✨', 14, 'hareket'], ['Süper hız', '⚡', 12, 'hareket'], ['Duvardan geçmek', '🧱', 9, 'hareket'], ['Su altında nefes', '🫧', 6, 'hareket'],
      ['Zaman durdurma', '⏸️', 16, 'zihin'], ['Zihin okuma', '🧠', 13, 'zihin'], ['Geleceği görme', '🔮', 13, 'zihin'], ['Her dili konuşmak', '🗣️', 8, 'zihin'], ['Fotografik hafıza', '📸', 7, 'zihin'],
      ['Görünmezlik', '👻', 11, 'savas'], ['Süper güç', '💪', 11, 'savas'], ['Ölümsüzlük', '♾️', 15, 'savas'], ['Kendini iyileştirme', '❤️‍🩹', 12, 'savas'], ['Lazer göz', '👁️', 9, 'savas'], ['Kalkan', '🛡️', 8, 'savas'],
      ['Ateş kontrolü', '🔥', 10, 'doga'], ['Buz kontrolü', '❄️', 9, 'doga'], ['Hava durumu kontrolü', '⛈️', 10, 'doga'], ['Hayvanlarla konuşmak', '🐾', 7, 'doga'], ['Bitkileri büyütmek', '🌱', 6, 'doga'],
      ['Hiç uykusuz kalmamak', '😴', 8, 'gunluk'], ['Trafikte hep yeşil ışık', '🚦', 6, 'gunluk'], ['Kaybolanı bulmak', '🔍', 7, 'gunluk'], ['Her yemeği yakmadan pişirmek', '🍳', 5, 'gunluk'],
      ['Şarjı hiç bitmeyen telefon', '🔋', 6, 'gunluk'], ['Asla ıslanmamak', '☂️', 3, 'gunluk'], ['Kalabalıkta hep boş koltuk', '💺', 4, 'gunluk'],
      ['Hapşırınca ışınlanmak', '🤧', 1, 'hareket'], ['Sadece kimse bakmazken görünmezlik', '🙈', -2, 'savas']
    ],
    rules: [
      { t: 'max', tag: 'savas', k: 2, pts: -3, msg: 'Fazla savaş gücü, kafa karıştı.' },
      { t: 'many', tag: 'gunluk', k: 2, pts: 4, msg: 'Günlük hayatı kolaylaştıran pratik kahraman.' },
      { t: 'need', tag: 'hareket', pts: -3, msg: 'Hiç hareket gücü yok, her yere yürüyorsun.' },
      { t: 'combo', items: ['Zaman durdurma', 'Süper hız'], pts: 5, msg: 'Zamanı durdur, hızla çık, kimse anlamaz.' },
      { t: 'combo', items: ['Ölümsüzlük', 'Kendini iyileştirme'], pts: -4, msg: 'Ölümsüzsen iyileşmeye gerek yok, israf.' },
      { t: 'combo', items: ['Uçmak', 'Lazer göz'], pts: 4, msg: 'Uçan lazer, tam bir süper kahraman.' },
      { t: 'combo', items: ['Zihin okuma', 'Geleceği görme'], pts: 4, msg: 'Kimse seni kandıramaz.' },
      { t: 'combo', items: ['Ateş kontrolü', 'Buz kontrolü'], pts: 3, msg: 'Ateş ve buz, iki element birden.' },
      { t: 'combo', items: ['Görünmezlik', 'Duvardan geçmek'], pts: 4, msg: 'Hayalet gibisin, hiçbir kapı durduramaz.' },
      { t: 'combo', items: ['Hiç uykusuz kalmamak', 'Şarjı hiç bitmeyen telefon'], pts: 3, msg: 'Gece boyu dizi, sabah zinde.' },
      { t: 'combo', items: ['Hayvanlarla konuşmak', 'Bitkileri büyütmek'], pts: 3, msg: 'Doğanın dostu.' }
    ]
  },
  tatil: {
    name: 'Rüya Tatil', emoji: '🏖️', desc: 'Rüya tatilini 5 parçadan kur: yer, konaklama, ulaşım ve keyif.',
    hints: ['Gidecek yer ve kalacak yer olmadan tatil olmaz.', 'Ulaşımı unutma.', 'Yere uygun aktiviteler bonus getirir.'],
    tags: { yer: 'Destinasyon', konak: 'Konaklama', ulasim: 'Ulaşım', aktivite: 'Aktivite', ekstra: 'Ekstra' },
    items: [
      ['Maldivler', '🏝️', 14, 'yer'], ['Kapadokya', '🎈', 11, 'yer'], ['Paris', '🗼', 11, 'yer'], ['Tokyo', '🗾', 12, 'yer'], ['Bodrum', '⛵', 10, 'yer'],
      ['İsviçre Alpleri', '🏔️', 12, 'yer'], ['Kaş', '🌊', 9, 'yer'], ['New York', '🗽', 11, 'yer'], ['Karadeniz yaylası', '🌲', 8, 'yer'],
      ['Su üstü villa', '🛖', 13, 'konak'], ['Mağara otel', '🪨', 10, 'konak'], ['5 yıldızlı her şey dahil', '🏨', 11, 'konak'], ['Dağ evi', '🏡', 9, 'konak'], ['Çadır', '⛺', 4, 'konak'], ['Kuzenin evi', '🛋️', 2, 'konak'],
      ['Business class uçuş', '✈️', 12, 'ulasim'], ['Özel jet', '🛩️', 15, 'ulasim'], ['Ekonomi uçuş', '✈️', 6, 'ulasim'], ['Karavan', '🚐', 8, 'ulasim'], ['Gece otobüsü', '🚌', 2, 'ulasim'],
      ['Balon turu', '🎈', 9, 'aktivite'], ['Tüplü dalış', '🤿', 9, 'aktivite'], ['Kayak', '⛷️', 9, 'aktivite'], ['Tekne turu', '🚤', 8, 'aktivite'], ['Müze gezisi', '🖼️', 6, 'aktivite'],
      ['Sushi kursu', '🍣', 7, 'aktivite'], ['Yayla kahvaltısı', '🍳', 7, 'aktivite'],
      ['Spa günü', '💆', 8, 'ekstra'], ['Sınırsız alışveriş', '🛍️', 9, 'ekstra'], ['Yanında kayınvalide', '👵', -5, 'ekstra'], ['Yağmurlu hafta', '🌧️', -6, 'ekstra'], ['İş maili açık telefon', '📧', -7, 'ekstra']
    ],
    rules: [
      { t: 'need', tag: 'yer', pts: -12, msg: 'Tatile çıktın ama nereye gittiğin belli değil.' },
      { t: 'need', tag: 'konak', pts: -7, msg: 'Kalacak yer yok, parkta yattın.' },
      { t: 'need', tag: 'ulasim', pts: -5, msg: 'Ulaşım yok, yürüyerek gittin.' },
      { t: 'max', tag: 'yer', k: 1, pts: -4, msg: 'İki yeri birden gezmeye çalıştın, yol yorgunu oldun.' },
      { t: 'combo', items: ['Maldivler', 'Su üstü villa'], pts: 6, msg: 'Maldivlerde su üstü villa, kartpostal gibi.' },
      { t: 'combo', items: ['Maldivler', 'Tüplü dalış'], pts: 4, msg: 'Mercanların arasında dalış.' },
      { t: 'combo', items: ['Kapadokya', 'Balon turu'], pts: 6, msg: 'Kapadokya\'da gün doğumunda balon.' },
      { t: 'combo', items: ['Kapadokya', 'Mağara otel'], pts: 5, msg: 'Peri bacalarında mağara otel.' },
      { t: 'combo', items: ['İsviçre Alpleri', 'Kayak'], pts: 5, msg: 'Alplerde kayak.' },
      { t: 'combo', items: ['İsviçre Alpleri', 'Dağ evi'], pts: 4, msg: 'Şömineli dağ evi.' },
      { t: 'combo', items: ['Tokyo', 'Sushi kursu'], pts: 4, msg: 'Tokyo\'da sushi ustasından ders.' },
      { t: 'combo', items: ['Paris', 'Müze gezisi'], pts: 4, msg: 'Louvre gezisi.' },
      { t: 'combo', items: ['Bodrum', 'Tekne turu'], pts: 4, msg: 'Bodrum koylarında tekne.' },
      { t: 'combo', items: ['Kaş', 'Tüplü dalış'], pts: 4, msg: 'Kaş\'ın berrak suyunda dalış.' },
      { t: 'combo', items: ['Karadeniz yaylası', 'Yayla kahvaltısı'], pts: 4, msg: 'Yaylada kuymaklı kahvaltı.' },
      { t: 'combo', items: ['New York', 'Sınırsız alışveriş'], pts: 4, msg: 'Manhattan\'da alışveriş çılgınlığı.' },
      { t: 'combo', items: ['Karavan', 'Çadır'], pts: 2, msg: 'Kamp ruhu.' }
    ]
  },
  ev: {
    name: 'Hayalindeki Ev', emoji: '🏡', desc: 'Hayalindeki evi 5 özellikle kur. Jüri en yaşanır evi seçecek.',
    hints: ['Mutfaksız ve yatak odasız ev olmaz.', 'Bazı odalar birlikte daha güzel.', 'Kötü komşular evin puanını düşürür.'],
    tags: { temel: 'Temel oda', keyif: 'Keyif odası', dis: 'Dış mekân', teknik: 'Teknoloji', komsu: 'Komşuluk' },
    items: [
      ['Kocaman mutfak', '🍳', 12, 'temel'], ['Giyinme odalı yatak odası', '🛏️', 12, 'temel'], ['Jakuzili banyo', '🛁', 10, 'temel'], ['Geniş salon', '🛋️', 10, 'temel'], ['Çalışma odası', '💻', 7, 'temel'],
      ['Sinema odası', '🎬', 11, 'keyif'], ['Oyun odası', '🎮', 10, 'keyif'], ['Kütüphane', '📚', 8, 'keyif'], ['Spor salonu', '🏋️', 8, 'keyif'], ['Şarap mahzeni', '🍷', 7, 'keyif'], ['Sauna', '🧖', 8, 'keyif'], ['Gizli oda', '🚪', 9, 'keyif'],
      ['Havuz', '🏊', 13, 'dis'], ['Deniz manzarası', '🌊', 14, 'dis'], ['Bahçe', '🌳', 10, 'dis'], ['Mangal köşesi', '🔥', 9, 'dis'], ['Çatı terası', '🌇', 10, 'dis'], ['Hamak', '🏝️', 5, 'dis'],
      ['Akıllı ev sistemi', '🤖', 9, 'teknik'], ['Robot süpürge', '🧹', 6, 'teknik'], ['Güneş paneli', '☀️', 7, 'teknik'], ['Fiber internet', '📶', 9, 'teknik'], ['Asansör', '🛗', 6, 'teknik'],
      ['Kapıcı', '🧑‍🔧', 7, 'komsu'], ['Sessiz komşular', '🤫', 8, 'komsu'], ['Alt katta fırın', '🥖', 8, 'komsu'],
      ['Duvar arkasında tadilat', '🔨', -6, 'komsu'], ['Her akşam karaoke yapan komşu', '🎤', -5, 'komsu'], ['Sadece 1 priz', '🔌', -4, 'teknik'], ['5. kat asansörsüz', '🪜', -4, 'temel']
    ],
    rules: [
      { t: 'need', tag: 'temel', pts: -8, msg: 'Evde mutfak da yatak odası da yok, burası ofis.' },
      { t: 'many', tag: 'dis', k: 2, pts: 4, msg: 'Dışarıda yaşam, bol hava.' },
      { t: 'combo', items: ['Havuz', 'Deniz manzarası'], pts: 6, msg: 'Sonsuzluk havuzundan denize bakış.' },
      { t: 'combo', items: ['Mangal köşesi', 'Bahçe'], pts: 4, msg: 'Pazar günü bahçede mangal.' },
      { t: 'combo', items: ['Sinema odası', 'Fiber internet'], pts: 3, msg: 'Kesintisiz film gecesi.' },
      { t: 'combo', items: ['Oyun odası', 'Fiber internet'], pts: 4, msg: 'Lag yok, oyun var.' },
      { t: 'combo', items: ['Kütüphane', 'Gizli oda'], pts: 5, msg: 'Kitaplığın arkasında gizli kapı!' },
      { t: 'combo', items: ['Spor salonu', 'Sauna'], pts: 3, msg: 'Antrenman sonrası sauna.' },
      { t: 'combo', items: ['Kocaman mutfak', 'Alt katta fırın'], pts: 2, msg: 'Sabah taze ekmek, mutfakta keyif.' },
      { t: 'combo', items: ['Akıllı ev sistemi', 'Robot süpürge'], pts: 3, msg: 'Ev kendi kendini temizliyor.' },
      { t: 'combo', items: ['Çalışma odası', 'Duvar arkasında tadilat'], pts: -4, msg: 'Toplantıdayken matkap sesi.' }
    ]
  },
  evarkadasi: {
    name: 'Ev Arkadaşı', emoji: '🏠', desc: 'Aynı evi paylaşacağın 5 ev arkadaşını seç. En huzurlu ev kazanır.',
    hints: ['Herkes temizlik yapmazsa ev batar.', 'Bazı tipler birbiriyle anlaşamaz.', 'Gürültücüler uyku düşmanıdır.'],
    tags: { temiz: 'Düzenli', eglence: 'Eğlenceli', sakin: 'Sakin', dert: 'Dertli' },
    items: [
      ['Bulaşığı hemen yıkayan', '🧽', 12, 'temiz'], ['Her hafta temizlik yapan', '🧹', 12, 'temiz'], ['Faturaları zamanında ödeyen', '🧾', 11, 'temiz'], ['Çöpü kendiliğinden atan', '🗑️', 9, 'temiz'],
      ['Buzdolabını dolduran', '🧊', 10, 'temiz'], ['Her şeyi tamir eden', '🔧', 10, 'temiz'],
      ['Harika yemek yapan', '👩‍🍳', 14, 'eglence'], ['Oyun gecesi düzenleyen', '🎲', 9, 'eglence'], ['Netflix şifresini paylaşan', '📺', 8, 'eglence'], ['Gitar çalıp şarkı söyleyen', '🎸', 6, 'eglence'],
      ['Esprili olan', '😂', 8, 'eglence'], ['Kedisi olan', '🐈', 7, 'eglence'], ['Köpeği olan', '🐕', 7, 'eglence'], ['Börek yapan teyzesi gelen', '🥧', 8, 'eglence'],
      ['Hep işte olan', '💼', 8, 'sakin'], ['Erken yatan', '🌙', 6, 'sakin'], ['Kitap kurdu', '📚', 6, 'sakin'], ['Yoga yapan', '🧘', 6, 'sakin'], ['Çok tatile çıkan', '✈️', 9, 'sakin'],
      ['Gece 3\'te davul çalan', '🥁', -8, 'dert'], ['Yemeğini çalan', '🍕', -7, 'dert'], ['Banyoyu 1 saat işgal eden', '🚿', -5, 'dert'], ['Sevgilisi hep evde olan', '💑', -5, 'dert'],
      ['Faturayı hep unutan', '💸', -6, 'dert'], ['Sürekli misafir getiren', '🎉', -3, 'dert'], ['Horlayan', '😴', -4, 'dert'], ['Bulaşığı haftalarca bekleten', '🍽️', -8, 'dert'],
      ['Gizemli, hiç görünmeyen', '👻', 4, 'sakin'], ['Kriptodan zengin olacağını söyleyen', '📈', -2, 'dert'], ['Ev bitkilerine bakan', '🪴', 6, 'temiz']
    ],
    rules: [
      { t: 'need', tag: 'temiz', pts: -10, msg: 'Kimse temizlik yapmıyor, ev çöplüğe döndü.' },
      { t: 'many', tag: 'eglence', k: 2, pts: 4, msg: 'Evde hep keyif var.' },
      { t: 'max', tag: 'dert', k: 1, pts: -4, msg: 'Dertli tipler birbirini buldu, kaos.' },
      { t: 'combo', items: ['Harika yemek yapan', 'Bulaşığı hemen yıkayan'], pts: 6, msg: 'Biri pişiriyor, biri yıkıyor. Cennet.' },
      { t: 'combo', items: ['Harika yemek yapan', 'Yemeğini çalan'], pts: -5, msg: 'Yemek yapılıyor ama yarısı kayboluyor.' },
      { t: 'combo', items: ['Erken yatan', 'Gece 3\'te davul çalan'], pts: -6, msg: 'Erken yatan uyuyamadı, ev savaş alanı.' },
      { t: 'combo', items: ['Kedisi olan', 'Köpeği olan'], pts: -2, msg: 'Kedi ve köpek kavgası.' },
      { t: 'combo', items: ['Faturaları zamanında ödeyen', 'Faturayı hep unutan'], pts: 2, msg: 'Biri unutuyor, öbürü kurtarıyor.' },
      { t: 'combo', items: ['Oyun gecesi düzenleyen', 'Esprili olan'], pts: 3, msg: 'Oyun gecesi kahkaha dolu.' },
      { t: 'combo', items: ['Yoga yapan', 'Kitap kurdu'], pts: 2, msg: 'Evde huzur var.' },
      { t: 'combo', items: ['Gitar çalıp şarkı söyleyen', 'Erken yatan'], pts: -3, msg: 'Gece konserine erken yatan itiraz etti.' }
    ]
  },
  grup: {
    name: 'Müzik Grubu', emoji: '🎸', desc: '5 kişilik grubunu kur, sahneye çık. En iyi konseri jüri seçecek.',
    hints: ['Vokalsiz ve davulcusuz grup olmaz.', 'Bazı ikililer sahnede ateş gibi.', 'Herkes vokal olmak isterse kavga çıkar.'],
    tags: { vokal: 'Vokal', ritim: 'Ritim', melodi: 'Melodi', sahne: 'Sahne ekibi', garip: 'Sürpriz' },
    items: [
      ['Güçlü kadın vokal', '🎤', 13, 'vokal'], ['Rock vokal', '🎤', 12, 'vokal'], ['Arabesk vokal', '🎙️', 11, 'vokal'], ['Rap yapan', '🧢', 9, 'vokal'], ['Opera sanatçısı', '🎭', 8, 'vokal'],
      ['Davulcu', '🥁', 12, 'ritim'], ['Bas gitarist', '🎸', 10, 'ritim'], ['Darbuka ustası', '🪘', 9, 'ritim'], ['Beatbox yapan', '👄', 6, 'ritim'],
      ['Elektro gitarist', '🎸', 12, 'melodi'], ['Klavyeci', '🎹', 10, 'melodi'], ['Bağlama ustası', '🪕', 10, 'melodi'], ['Kemancı', '🎻', 9, 'melodi'], ['Saksofoncu', '🎷', 9, 'melodi'],
      ['Klarnetçi', '🎶', 9, 'melodi'], ['Kanun çalan', '🎼', 8, 'melodi'], ['Akustik gitarist', '🎸', 8, 'melodi'],
      ['DJ', '🎧', 9, 'sahne'], ['Ses mühendisi', '🎚️', 9, 'sahne'], ['Işık ustası', '💡', 7, 'sahne'], ['Dansçı', '💃', 7, 'sahne'], ['Menajer', '📋', 6, 'sahne'],
      ['Ziller çalan amca', '🔔', 3, 'garip'], ['Üçgen çalan', '🔺', 2, 'garip'], ['Yan flütle Titanik çalan', '🪈', 1, 'garip'], ['Sürekli akort yapan', '🔧', -3, 'garip'],
      ['Sahnede uyuyan', '😴', -5, 'garip'], ['Mikrofonu bırakmayan dayı', '🎤', -4, 'vokal'], ['Tef çalan teyze', '🪇', 4, 'ritim'], ['Kaval çalan çoban', '🐑', 5, 'melodi']
    ],
    rules: [
      { t: 'need', tag: 'vokal', pts: -10, msg: 'Vokal yok, enstrümantal konser oldu, seyirci uyudu.' },
      { t: 'need', tag: 'ritim', pts: -6, msg: 'Ritim yok, herkes başka tempoda çalıyor.' },
      { t: 'max', tag: 'vokal', k: 1, pts: -4, msg: 'İki vokal mikrofon kavgasına tutuştu.' },
      { t: 'many', tag: 'melodi', k: 2, pts: 3, msg: 'Zengin melodiler.' },
      { t: 'combo', items: ['Rock vokal', 'Elektro gitarist'], pts: 5, msg: 'Rock\'n roll! Sahne yıkıldı.' },
      { t: 'combo', items: ['Davulcu', 'Bas gitarist'], pts: 4, msg: 'Sağlam ritim bölümü.' },
      { t: 'combo', items: ['Arabesk vokal', 'Kanun çalan'], pts: 4, msg: 'Arabesk gecesi, gözler doldu.' },
      { t: 'combo', items: ['Arabesk vokal', 'Kemancı'], pts: 3, msg: 'Keman ve arabesk, hüzün tavan.' },
      { t: 'combo', items: ['Bağlama ustası', 'Darbuka ustası'], pts: 4, msg: 'Türkü bar havası.' },
      { t: 'combo', items: ['Rap yapan', 'Beatbox yapan'], pts: 4, msg: 'Sokak sesi.' },
      { t: 'combo', items: ['Rap yapan', 'DJ'], pts: 3, msg: 'DJ ve rap, kulüp gecesi.' },
      { t: 'combo', items: ['Opera sanatçısı', 'Arabesk vokal'], pts: -3, msg: 'Opera ve arabesk düet... jüri şaşkın.' },
      { t: 'combo', items: ['Klarnetçi', 'Darbuka ustası'], pts: 3, msg: 'Roman havası, herkes kalktı oynadı.' },
      { t: 'combo', items: ['Ses mühendisi', 'Işık ustası'], pts: 3, msg: 'Profesyonel prodüksiyon.' }
    ]
  },
  kamp: {
    name: 'Kamp Çantası', emoji: '🏕️', desc: 'Hafta sonu doğada kamp! Çantana 5 şey sığıyor.',
    hints: ['Çadırsız ve uyku tulumsuz gece zor geçer.', 'Ateş yakmadan mangal olmaz.', 'Doğaya gidip ofiste gibi davranma.'],
    tags: { barinak: 'Barınak', ates: 'Ateş & yemek', alet: 'Alet', keyif: 'Keyif', gereksiz: 'Gereksiz' },
    items: [
      ['Çadır', '⛺', 13, 'barinak'], ['Uyku tulumu', '🛌', 12, 'barinak'], ['Kamp matı', '🟩', 7, 'barinak'], ['Hamak', '🏝️', 6, 'barinak'], ['Branda', '🟫', 5, 'barinak'],
      ['Kibrit', '🔥', 9, 'ates'], ['Çakmak', '🔥', 8, 'ates'], ['Mangal', '🍖', 8, 'ates'], ['Sucuk', '🌭', 7, 'ates'], ['Köfte', '🥩', 7, 'ates'], ['Konserve', '🥫', 6, 'ates'],
      ['Kamp ocağı', '🍳', 8, 'ates'], ['Termos çay', '🫖', 8, 'ates'], ['Marshmallow', '🍡', 5, 'ates'], ['5 litre su', '💧', 11, 'ates'],
      ['Kafa feneri', '🔦', 9, 'alet'], ['Çakı', '🔪', 9, 'alet'], ['Powerbank', '🔋', 6, 'alet'], ['Sinek kovucu', '🦟', 8, 'alet'], ['İlk yardım çantası', '🩹', 9, 'alet'], ['Pusula', '🧭', 5, 'alet'],
      ['Gitar', '🎸', 6, 'keyif'], ['Okey takımı', '🀄', 6, 'keyif'], ['Olta', '🎣', 6, 'keyif'], ['Kamp sandalyesi', '🪑', 7, 'keyif'], ['Bluetooth hoparlör', '🔊', 4, 'keyif'],
      ['Takım elbise', '🤵', -3, 'gereksiz'], ['Saç kurutma makinesi', '💇', -4, 'gereksiz'], ['Dizüstü bilgisayar', '💻', -2, 'gereksiz'], ['Topuklu ayakkabı', '👠', -5, 'gereksiz'], ['Avize', '💡', -6, 'gereksiz']
    ],
    rules: [
      { t: 'need', tag: 'barinak', pts: -10, msg: 'Çadır yok, tulum yok; geceyi çimenlerde titreyerek geçirdin.' },
      { t: 'combo', items: ['Mangal', 'Köfte'], pts: 4, msg: 'Mangalda köfte, kampın kralı.' },
      { t: 'combo', items: ['Mangal', 'Sucuk'], pts: 4, msg: 'Közde sucuk kokusu bütün kampa yayıldı.' },
      { t: 'combo', items: ['Mangal', 'Kibrit'], pts: 3, msg: 'Ateş yandı, mangal hazır.' },
      { t: 'combo', items: ['Mangal', 'Çakmak'], pts: 3, msg: 'Ateş yandı, mangal hazır.' },
      { t: 'combo', items: ['Marshmallow', 'Kibrit'], pts: 3, msg: 'Ateşte marshmallow, film sahnesi gibi.' },
      { t: 'combo', items: ['Çadır', 'Uyku tulumu'], pts: 4, msg: 'Sıcacık bir gece uykusu.' },
      { t: 'combo', items: ['Gitar', 'Termos çay'], pts: 3, msg: 'Ateş başında çay ve şarkılar.' },
      { t: 'combo', items: ['Olta', 'Kamp ocağı'], pts: 3, msg: 'Tuttuğun balığı pişirdin.' },
      { t: 'combo', items: ['Saç kurutma makinesi', 'Powerbank'], pts: -3, msg: 'Fön makinesi powerbank\'i 10 saniyede bitirdi.' },
      { t: 'many', tag: 'gereksiz', k: 2, pts: -4, msg: 'Kampa değil, AVM\'ye gidiyorsun sanki.' },
      { t: 'max', tag: 'ates', k: 3, pts: -2, msg: 'Yemek getirdin ama yatacak yer yok.' }
    ]
  },
  dugun: {
    name: 'Düğün', emoji: '💍', desc: 'Unutulmaz bir düğün organize et: 5 şeyle en güzel düğünü kim yapacak?',
    hints: ['Mekânsız ve müziksiz düğün olmaz.', 'Bazı ikililer düğünü efsaneye çevirir.', 'Bazı misafirler olay çıkarır.'],
    tags: { mekan: 'Mekân', muzik: 'Müzik', yemek: 'Yemek', ekstra: 'Ekstra', olay: 'Olay' },
    items: [
      ['Boğaz\'da kır bahçesi', '🌊', 13, 'mekan'], ['Tarihi köşk', '🏛️', 12, 'mekan'], ['Köy meydanı', '🌳', 8, 'mekan'], ['Otel balo salonu', '🏨', 10, 'mekan'], ['Sahil kenarı', '🏖️', 11, 'mekan'], ['Belediye nikâh salonu', '🏢', 5, 'mekan'],
      ['Canlı orkestra', '🎻', 12, 'muzik'], ['DJ', '🎧', 10, 'muzik'], ['Davul zurna', '🥁', 10, 'muzik'], ['Roman havası grubu', '🎶', 9, 'muzik'], ['Halay ekibi', '💃', 8, 'muzik'],
      ['Düğün pilavı', '🍚', 9, 'yemek'], ['Kuzu tandır', '🍖', 11, 'yemek'], ['5 katlı pasta', '🎂', 10, 'yemek'], ['Kokteyl büfesi', '🍢', 8, 'yemek'], ['Baklava', '🍯', 8, 'yemek'], ['Tavuk sote', '🍗', 5, 'yemek'],
      ['Havai fişek', '🎆', 9, 'ekstra'], ['Fotoğrafçı', '📸', 9, 'ekstra'], ['Drone çekimi', '🚁', 7, 'ekstra'], ['Gelin arabası', '🚗', 7, 'ekstra'], ['Kına gecesi', '🔴', 8, 'ekstra'], ['Takı töreni', '💰', 8, 'ekstra'], ['Çiçek süslemesi', '💐', 7, 'ekstra'],
      ['Yağmur', '🌧️', -6, 'olay'], ['Eski sevgili', '💔', -8, 'olay'], ['Elektrik kesintisi', '🔌', -7, 'olay'], ['Kavgacı kuzen', '🥊', -6, 'olay'], ['Mikrofonu bırakmayan dayı', '🎤', -4, 'olay'], ['Yemeği beğenmeyen hala', '😤', -3, 'olay']
    ],
    rules: [
      { t: 'need', tag: 'mekan', pts: -10, msg: 'Mekân yok, düğün sokakta yapıldı.' },
      { t: 'need', tag: 'muzik', pts: -7, msg: 'Müzik yok, kimse oynamadı.' },
      { t: 'max', tag: 'mekan', k: 1, pts: -5, msg: 'Misafirler iki mekân arasında kayboldu.' },
      { t: 'combo', items: ['Köy meydanı', 'Davul zurna'], pts: 6, msg: 'Davul zurnayla köy düğünü, herkes halaya kalktı.' },
      { t: 'combo', items: ['Davul zurna', 'Halay ekibi'], pts: 4, msg: 'Halay bitmek bilmedi.' },
      { t: 'combo', items: ['Köy meydanı', 'Düğün pilavı'], pts: 4, msg: 'Kazanlarda düğün pilavı, tam gelenek.' },
      { t: 'combo', items: ['Boğaz\'da kır bahçesi', 'Canlı orkestra'], pts: 5, msg: 'Boğaz manzarasında orkestra, masal gibi.' },
      { t: 'combo', items: ['Sahil kenarı', 'Havai fişek'], pts: 5, msg: 'Denizin üstünde havai fişekler.' },
      { t: 'combo', items: ['Fotoğrafçı', 'Drone çekimi'], pts: 3, msg: 'Düğün videosu film gibi oldu.' },
      { t: 'combo', items: ['Sahil kenarı', 'Yağmur'], pts: -5, msg: 'Açık havada sağanak, herkes sırılsıklam.' },
      { t: 'combo', items: ['Boğaz\'da kır bahçesi', 'Yağmur'], pts: -5, msg: 'Açık havada sağanak, herkes sırılsıklam.' },
      { t: 'combo', items: ['DJ', 'Elektrik kesintisi'], pts: -5, msg: 'Elektrik gitti, DJ sustu.' },
      { t: 'combo', items: ['Eski sevgili', 'Kavgacı kuzen'], pts: -5, msg: 'Kuzen eski sevgiliyi gördü, ortalık karıştı.' }
    ]
  },
  parti: {
    name: 'Doğum Günü Partisi', emoji: '🎉', desc: 'Arkadaşın için sürpriz doğum günü partisi hazırla!',
    hints: ['Pastasız doğum günü olmaz.', 'Sürpriz parti sürpriz kalmalı.', 'Bazı şeyler birlikte daha eğlenceli.'],
    tags: { pasta: 'Pasta & tatlı', eglence: 'Eğlence', yemek: 'Yemek', susleme: 'Süsleme', dert: 'Felaket' },
    items: [
      ['Çikolatalı pasta', '🎂', 12, 'pasta'], ['Meyveli pasta', '🍰', 10, 'pasta'], ['Cupcake', '🧁', 7, 'pasta'], ['Dondurma', '🍦', 7, 'pasta'], ['Mumlar', '🕯️', 8, 'pasta'],
      ['Karaoke makinesi', '🎤', 9, 'eglence'], ['Masa oyunları', '🎲', 8, 'eglence'], ['DJ seti', '🎧', 9, 'eglence'], ['Sihirbaz', '🎩', 7, 'eglence'], ['Fotoğraf köşesi', '📸', 7, 'eglence'], ['Konfeti topu', '🎊', 7, 'eglence'], ['Dans pisti', '🪩', 8, 'eglence'],
      ['Pizza', '🍕', 10, 'yemek'], ['Hamburger', '🍔', 9, 'yemek'], ['Cips ve çerez', '🥨', 6, 'yemek'], ['Mantı', '🥟', 7, 'yemek'], ['Meyve tabağı', '🍇', 5, 'yemek'], ['Limonata', '🍋', 6, 'yemek'], ['Mısır patlağı', '🍿', 5, 'yemek'],
      ['Balonlar', '🎈', 8, 'susleme'], ['"İyi ki doğdun" pankartı', '🎀', 7, 'susleme'], ['Işık zinciri', '✨', 7, 'susleme'], ['Parti şapkaları', '🥳', 6, 'susleme'], ['Kostüm teması', '🦸', 7, 'eglence'], ['Hediye', '🎁', 10, 'susleme'],
      ['Sürprizi kaçıran arkadaş', '🙊', -6, 'dert'], ['Şikâyet eden komşu', '🚪', -5, 'dert'], ['Unutulan çakmak', '🚫', -4, 'dert'], ['Yanlış isim yazılı pasta', '😬', -5, 'dert'], ['Geç kalan pasta', '⏰', -4, 'dert']
    ],
    rules: [
      { t: 'need', tag: 'pasta', pts: -10, msg: 'Pasta yok! Mumu nereye dikeceğiz?' },
      { t: 'combo', items: ['Çikolatalı pasta', 'Mumlar'], pts: 4, msg: 'Mumlar üflendi, dilek tutuldu.' },
      { t: 'combo', items: ['Meyveli pasta', 'Mumlar'], pts: 4, msg: 'Mumlar üflendi, dilek tutuldu.' },
      { t: 'combo', items: ['Mumlar', 'Unutulan çakmak'], pts: -4, msg: 'Mumlar var ama yakacak bir şey yok.' },
      { t: 'combo', items: ['Karaoke makinesi', 'Şikâyet eden komşu'], pts: -4, msg: 'Komşu kapıya dayandı, karaoke bitti.' },
      { t: 'combo', items: ['DJ seti', 'Dans pisti'], pts: 5, msg: 'Pist hiç boş kalmadı.' },
      { t: 'combo', items: ['Pizza', 'Masa oyunları'], pts: 3, msg: 'Pizza ve oyun gecesi.' },
      { t: 'combo', items: ['Balonlar', 'Konfeti topu'], pts: 3, msg: 'Kapı açılınca balonlar ve konfeti: SÜRPRİZ!' },
      { t: 'combo', items: ['Fotoğraf köşesi', 'Parti şapkaları'], pts: 3, msg: 'Herkes şapkalı pozlar verdi.' },
      { t: 'combo', items: ['Hediye', 'Sürprizi kaçıran arkadaş'], pts: -3, msg: 'Hediyenin ne olduğu da söylendi, tadı kaçtı.' },
      { t: 'many', tag: 'susleme', k: 2, pts: 3, msg: 'Ev parti gibi parladı.' }
    ]
  },
  dizi: {
    name: 'Türk Dizisi Kadrosu', emoji: '📺', desc: 'Reyting rekorları kıracak bir Türk dizisi kur: karakterler ve sahneler senden.',
    hints: ['Aşk olmadan Türk dizisi olmaz.', 'Kötü karakter de lazım.', 'Klişeler bazen tutar bazen batar.'],
    tags: { ask: 'Aşk', kotu: 'Kötü karakter', aile: 'Aile', sahne: 'Sahne', klise: 'Klişe' },
    items: [
      ['Zengin yakışıklı', '🤵', 12, 'ask'], ['Fakir ama gururlu kız', '👩', 12, 'ask'], ['Çocukluk aşkı', '💞', 10, 'ask'], ['Yasak aşk', '💔', 9, 'ask'], ['Gizemli yabancı', '🕶️', 9, 'ask'],
      ['Entrikacı kayınvalide', '👵', 11, 'kotu'], ['Kıskanç eski sevgili', '😠', 10, 'kotu'], ['Mafya babası', '🕴️', 11, 'kotu'], ['Mirasa göz diken kuzen', '💸', 8, 'kotu'],
      ['Bilge dede', '👴', 8, 'aile'], ['Komik hizmetçi', '🧹', 8, 'aile'], ['Haylaz küçük kardeş', '👦', 6, 'aile'], ['Otoriter baba', '👨', 7, 'aile'], ['Fedakâr anne', '👩‍🍳', 8, 'aile'],
      ['Yalı', '🏡', 10, 'sahne'], ['Kapadokya sahnesi', '🎈', 7, 'sahne'], ['Hastane koridoru', '🏥', 6, 'sahne'], ['Yağmurda koşu', '🌧️', 8, 'sahne'], ['Düğün sahnesi', '💒', 8, 'sahne'], ['Mahalle kahvesi', '☕', 6, 'sahne'],
      ['Hafıza kaybı', '🤕', 5, 'klise'], ['Kayıp ikiz', '👯', 6, 'klise'], ['Yanlışlıkla duyulan konuşma', '👂', 7, 'klise'], ['Ağır çekim bakışma', '👀', 6, 'klise'], ['Final öncesi kaza', '🚑', 5, 'klise'],
      ['Mantıksız senaryo', '🤷', -5, 'klise'], ['3 saatlik bölüm', '⏳', -4, 'klise'], ['Sezon ortası final', '❌', -6, 'klise'], ['Kötü kurgu', '✂️', -4, 'klise'], ['Ürün yerleştirme', '🧃', -2, 'klise']
    ],
    rules: [
      { t: 'need', tag: 'ask', pts: -10, msg: 'Aşk yok, izleyici kanal değiştirdi.' },
      { t: 'need', tag: 'kotu', pts: -5, msg: 'Kötü karakter yok, gerilim sıfır.' },
      { t: 'max', tag: 'klise', k: 2, pts: -3, msg: 'Fazla klişe, sosyal medya dalga geçti.' },
      { t: 'combo', items: ['Zengin yakışıklı', 'Fakir ama gururlu kız'], pts: 6, msg: 'Klasik reyting formülü tuttu!' },
      { t: 'combo', items: ['Zengin yakışıklı', 'Entrikacı kayınvalide'], pts: 4, msg: 'Kayınvalide gelini istemiyor, ekran başında herkes sinirli.' },
      { t: 'combo', items: ['Yalı', 'Zengin yakışıklı'], pts: 3, msg: 'Boğaz\'da yalı sahneleri, tam dizi havası.' },
      { t: 'combo', items: ['Kayıp ikiz', 'Hafıza kaybı'], pts: 3, msg: 'Kim kimdir, kimse bilmiyor ama herkes izliyor.' },
      { t: 'combo', items: ['Yağmurda koşu', 'Ağır çekim bakışma'], pts: 4, msg: 'Yağmurda ağır çekim, sosyal medyada en çok paylaşılan sahne.' },
      { t: 'combo', items: ['Mafya babası', 'Gizemli yabancı'], pts: 3, msg: 'Aksiyonlu sezon finali.' },
      { t: 'combo', items: ['Komik hizmetçi', 'Haylaz küçük kardeş'], pts: 3, msg: 'Dizinin komedi ikilisi.' },
      { t: 'combo', items: ['Mahalle kahvesi', 'Bilge dede'], pts: 3, msg: 'Kahvede dede öğütleri.' }
    ]
  },
  araba: {
    name: 'Rüya Araba', emoji: '🏎️', desc: 'Parçaları topla, rüya arabanı yap. En iyi arabayı jüri seçecek.',
    hints: ['Motorsuz ve tekerleksiz araba gitmez.', 'Bazı parçalar birbirine uygun.', 'Abartı tuning jüriyi korkutabilir.'],
    tags: { motor: 'Motor', teker: 'Tekerlek', kasa: 'Kasa', ic: 'İç donanım', tuning: 'Tuning' },
    items: [
      ['V8 motor', '🔥', 14, 'motor'], ['Elektrik motoru', '⚡', 13, 'motor'], ['Turbo dizel', '🛢️', 10, 'motor'], ['Hibrit motor', '🔋', 11, 'motor'], ['Murat 131 motoru', '🔧', 4, 'motor'],
      ['Yarış lastikleri', '🛞', 10, 'teker'], ['Arazi lastikleri', '🛞', 8, 'teker'], ['Krom jantlar', '💿', 7, 'teker'], ['Kış lastikleri', '❄️', 7, 'teker'], ['Stepne', '⭕', 3, 'teker'],
      ['Spor coupe kasa', '🏎️', 12, 'kasa'], ['Cabrio kasa', '🌞', 11, 'kasa'], ['SUV kasa', '🚙', 10, 'kasa'], ['Klasik 70\'ler kasa', '🚗', 9, 'kasa'], ['Minibüs kasa', '🚐', 5, 'kasa'],
      ['Deri koltuklar', '💺', 8, 'ic'], ['Panoramik cam tavan', '🪟', 8, 'ic'], ['Premium ses sistemi', '🔊', 8, 'ic'], ['Masajlı koltuk', '💆', 7, 'ic'], ['Otopilot', '🤖', 9, 'ic'], ['Buzdolabı', '🧊', 5, 'ic'],
      ['Spoiler', '✈️', 6, 'tuning'], ['Neon alt ışık', '💜', 4, 'tuning'], ['Nazar boncuğu', '🧿', 3, 'tuning'], ['Egzoz patlatma', '💥', 2, 'tuning'], ['Arkada sallanan köpek', '🐶', 2, 'tuning'],
      ['Kornası bozuk', '📯', -4, 'tuning'], ['Kapı kolu kırık', '🚪', -5, 'kasa'], ['Klima çalışmıyor', '🥵', -5, 'ic'], ['Sürekli yanan motor ışığı', '⚠️', -6, 'motor']
    ],
    rules: [
      { t: 'need', tag: 'motor', pts: -12, msg: 'Motor yok, araba itilerek gidiyor.' },
      { t: 'need', tag: 'teker', pts: -8, msg: 'Tekerlek yok, araba tuğlaların üstünde.' },
      { t: 'max', tag: 'motor', k: 1, pts: -4, msg: 'İki motor? Mühendisler şaşkın.' },
      { t: 'max', tag: 'kasa', k: 1, pts: -4, msg: 'İki kasa birbirine kaynatılmış, garip oldu.' },
      { t: 'combo', items: ['V8 motor', 'Spor coupe kasa'], pts: 6, msg: 'Kükreyen V8 ve coupe, gerçek bir canavar.' },
      { t: 'combo', items: ['V8 motor', 'Yarış lastikleri'], pts: 4, msg: 'Pistte rakipsiz.' },
      { t: 'combo', items: ['Elektrik motoru', 'Otopilot'], pts: 5, msg: 'Kendi kendine giden sessiz gelecek arabası.' },
      { t: 'combo', items: ['SUV kasa', 'Arazi lastikleri'], pts: 4, msg: 'Dağ bayır demeden gider.' },
      { t: 'combo', items: ['Cabrio kasa', 'Premium ses sistemi'], pts: 3, msg: 'Üstü açık, müzik sonuna kadar.' },
      { t: 'combo', items: ['Klasik 70\'ler kasa', 'Krom jantlar'], pts: 4, msg: 'Klasik araba, parlayan jantlar.' },
      { t: 'combo', items: ['Murat 131 motoru', 'Spoiler'], pts: -3, msg: 'Spoiler takıldı ama araba 60\'ı geçmiyor.' },
      { t: 'combo', items: ['Nazar boncuğu', 'Arkada sallanan köpek'], pts: 3, msg: 'Dolmuş klasiği, şoför amca onayladı.' },
      { t: 'many', tag: 'tuning', k: 3, pts: -4, msg: 'Fazla tuning, araba yılbaşı ağacına döndü.' }
    ]
  },
  uzay: {
    name: 'Uzay Görevi', emoji: '🚀', desc: 'Mars\'a gidiyorsun! Görevi başarıyla tamamlayacak 5 şey seç.',
    hints: ['Roketsiz uzaya çıkılmaz.', 'Oksijen ve yemek hayati.', 'Bazı ekip üyeleri birbirini tamamlar.'],
    tags: { arac: 'Araç', hayat: 'Yaşam desteği', ekip: 'Ekip', bilim: 'Bilim', garip: 'Garip' },
    items: [
      ['Süper roket', '🚀', 14, 'arac'], ['Uzay mekiği', '🛸', 12, 'arac'], ['Mars aracı (rover)', '🛻', 10, 'arac'], ['Kaçış kapsülü', '🪂', 8, 'arac'],
      ['Oksijen tankları', '🫁', 13, 'hayat'], ['Uzay yemeği', '🍱', 10, 'hayat'], ['Su geri dönüşüm sistemi', '💧', 10, 'hayat'], ['Uzay giysisi', '👩‍🚀', 12, 'hayat'], ['Sera', '🌱', 8, 'hayat'],
      ['Deneyimli kaptan', '👨‍✈️', 12, 'ekip'], ['Doktor', '🩺', 10, 'ekip'], ['Mühendis', '🔧', 11, 'ekip'], ['Botanikçi', '🌿', 8, 'ekip'], ['Robot yardımcı', '🤖', 9, 'ekip'], ['Pilot', '🧑‍✈️', 10, 'ekip'],
      ['Teleskop', '🔭', 7, 'bilim'], ['Güneş panelleri', '☀️', 10, 'bilim'], ['Uydu anteni', '📡', 9, 'bilim'], ['3D yazıcı', '🖨️', 8, 'bilim'], ['Numune kutusu', '🧪', 6, 'bilim'],
      ['Uzay kedisi', '🐈', 4, 'garip'], ['Türk kahvesi makinesi', '☕', 4, 'garip'], ['Gitar', '🎸', 3, 'garip'], ['Uzaylı dostu', '👽', 6, 'garip'], ['Uzay dondurması', '🍨', 4, 'garip'],
      ['Yerçekimsiz tavla', '🎲', 2, 'garip'], ['Delik uzay giysisi', '🕳️', -8, 'hayat'], ['Bozuk pusula', '🧭', -3, 'garip'], ['Panik yapan astronot', '😱', -6, 'ekip'], ['Haritayı unutan pilot', '🗺️', -5, 'ekip']
    ],
    rules: [
      { t: 'need', tag: 'arac', pts: -12, msg: 'Roket yok, görev daha başlamadan bitti.' },
      { t: 'need', tag: 'hayat', pts: -8, msg: 'Oksijen ve yemek yok, görev kısa sürdü.' },
      { t: 'combo', items: ['Süper roket', 'Deneyimli kaptan'], pts: 5, msg: 'Kusursuz kalkış, kaptan her şeyi kontrol altında tuttu.' },
      { t: 'combo', items: ['Mars aracı (rover)', 'Numune kutusu'], pts: 4, msg: 'Mars\'tan ilk kaya örnekleri toplandı!' },
      { t: 'combo', items: ['Sera', 'Botanikçi'], pts: 5, msg: 'Mars\'ta ilk patates yetişti.' },
      { t: 'combo', items: ['Güneş panelleri', 'Mühendis'], pts: 3, msg: 'Enerji sorunu yok.' },
      { t: 'combo', items: ['Uydu anteni', 'Teleskop'], pts: 3, msg: 'Dünya\'yla bağlantı ve muhteşem gözlemler.' },
      { t: 'combo', items: ['Uzaylı dostu', 'Uzay kedisi'], pts: 3, msg: 'Uzaylı kediyi çok sevdi, barış sağlandı.' },
      { t: 'combo', items: ['Türk kahvesi makinesi', 'Yerçekimsiz tavla'], pts: 3, msg: 'Uzayda kahve ve tavla, moral tavan.' },
      { t: 'combo', items: ['Uzay giysisi', 'Delik uzay giysisi'], pts: 2, msg: 'Neyse ki yedek giysi vardı.' },
      { t: 'combo', items: ['Pilot', 'Haritayı unutan pilot'], pts: -2, msg: 'İki pilot da yolu bilmiyor.' },
      { t: 'max', tag: 'garip', k: 2, pts: -3, msg: 'Görev ciddiyetini kaybetti.' }
    ]
  },
  nostalji: {
    name: 'Eski Türk Dizileri', emoji: '📼', desc: 'Efsane dizilerin karakterlerinden 5 kişilik bir nostalji kadrosu kur.',
    hints: ['Aynı diziden karakterler bir aradayken daha güçlü.', 'Bazı ikililer efsane, bazıları düşman.', 'Farklı dizilerden karakterler de buluşabilir.'],
    tags: { avrupa: 'Avrupa Yakası', kurtlar: 'Kurtlar Vadisi', ezel: 'Ezel', ask: 'Aşk-ı Memnu', behzat: 'Behzat Ç.', leyla: 'Leyla ile Mecnun', cocuk: 'Çocuklar Duymasın', yaprak: 'Yaprak Dökümü', yabanci: 'Yabancı Damat', arka: 'Arka Sokaklar' },
    items: [
      ['Burhan', '👨', 11, 'avrupa'], ['Volkan', '🎤', 10, 'avrupa'], ['Şahika', '💅', 10, 'avrupa'], ['Aslı', '👩', 9, 'avrupa'],
      ['Polat Alemdar', '🕶️', 13, 'kurtlar'], ['Memati', '😤', 12, 'kurtlar'], ['Abdülhey', '🙂', 9, 'kurtlar'], ['Süleyman Çakır', '🔫', 11, 'kurtlar'],
      ['Ezel', '🎭', 13, 'ezel'], ['Ramiz Dayı', '🃏', 12, 'ezel'], ['Cengiz', '🎩', 10, 'ezel'], ['Eyşan', '💃', 9, 'ezel'],
      ['Bihter', '👗', 12, 'ask'], ['Behlül', '😏', 10, 'ask'], ['Adnan Bey', '🧔', 9, 'ask'], ['Firdevs Hanım', '👒', 10, 'ask'],
      ['Behzat Ç.', '🚬', 13, 'behzat'], ['Hayalet', '👻', 10, 'behzat'], ['Akbaba', '🦅', 9, 'behzat'], ['Harun', '🚓', 9, 'behzat'],
      ['Mecnun', '🌀', 12, 'leyla'], ['İsmail Abi', '🍽️', 12, 'leyla'], ['Erdal Bakkal', '🏪', 11, 'leyla'],
      ['Haluk', '👨‍👩‍👦', 10, 'cocuk'], ['Meltem', '👩‍👦', 10, 'cocuk'],
      ['Ali Rıza Bey', '👴', 11, 'yaprak'], ['Necla', '🍂', 8, 'yaprak'], ['Ferhunde Hanım', '👵', 8, 'yaprak'],
      ['Nazlı', '🇹🇷', 10, 'yabanci'], ['Niko', '🇬🇷', 10, 'yabanci'],
      ['Rıza Baba', '👮', 12, 'arka']
    ],
    rules: [
      { t: 'many', tag: 'avrupa', k: 2, pts: 4, msg: 'Avrupa Yakası ekibi bir arada, kahkaha garanti.' },
      { t: 'many', tag: 'kurtlar', k: 2, pts: 4, msg: 'Kurtlar Vadisi ekibi toplandı.' },
      { t: 'many', tag: 'ezel', k: 2, pts: 4, msg: 'Ezel kadrosu, entrika tavan.' },
      { t: 'many', tag: 'ask', k: 2, pts: 4, msg: 'Ziyagil konağı yeniden açıldı.' },
      { t: 'many', tag: 'behzat', k: 2, pts: 4, msg: 'Ankara emniyeti iş başında.' },
      { t: 'many', tag: 'leyla', k: 2, pts: 4, msg: 'Leyla ile Mecnun ekibi, absürt komedi şov.' },
      { t: 'combo', items: ['Polat Alemdar', 'Memati', 'Abdülhey'], pts: 5, msg: 'Polat, Memati ve Abdülhey: efsane üçlü.' },
      { t: 'combo', items: ['Mecnun', 'İsmail Abi', 'Erdal Bakkal'], pts: 6, msg: 'Mecnun, İsmail Abi ve Erdal Bakkal bir arada: Sinek Sekiz tekrar açıldı!' },
      { t: 'combo', items: ['Behzat Ç.', 'Hayalet', 'Akbaba'], pts: 5, msg: 'Behzat\'ın ekibi tam kadro.' },
      { t: 'combo', items: ['Bihter', 'Behlül'], pts: 4, msg: 'Yasak aşk, Türkiye ekran başına kilitlendi.' },
      { t: 'combo', items: ['Bihter', 'Firdevs Hanım'], pts: -2, msg: 'Anne kız yine kavgalı.' },
      { t: 'combo', items: ['Nazlı', 'Niko'], pts: 5, msg: 'Nazlı ile Niko, iki komşu ülkenin aşkı.' },
      { t: 'combo', items: ['Haluk', 'Meltem'], pts: 4, msg: 'Haluk ile Meltem tartışıyor, çocuklar duymasın!' },
      { t: 'combo', items: ['Ezel', 'Ramiz Dayı'], pts: 4, msg: 'Ezel ve Ramiz Dayı, intikam planı hazır.' },
      { t: 'combo', items: ['Ezel', 'Cengiz'], pts: -3, msg: 'Ezel ile Cengiz aynı kadroda, iş karıştı.' },
      { t: 'combo', items: ['Polat Alemdar', 'Behzat Ç.'], pts: 2, msg: 'Polat ile Behzat aynı sahnede: kim kimi tutuklayacak?' },
      { t: 'combo', items: ['Burhan', 'Volkan'], pts: 3, msg: 'Burhan ile Volkan, her sahne olay.' }
    ]
  },
  cizgi: {
    name: 'Çizgi Film Kahramanları', emoji: '🧸', desc: 'Çocukluğumuzun çizgi filmlerinden 5 kişilik en güçlü kadroyu kur.',
    hints: ['İkili çizgi film kahramanları birlikte daha güçlü.', 'Kötü karakterleri kadroya almak riskli.', 'Yerli çizgi filmler de unutulmasın.'],
    tags: { abd: 'Amerikan', japon: 'Japon', avrupa: 'Avrupa', yerli: 'Yerli' },
    items: [
      ['Tom', '🐱', 9, 'abd'], ['Jerry', '🐭', 10, 'abd'], ['Temel Reis', '💪', 12, 'abd'], ['Safinaz', '👩', 6, 'abd'], ['Kabasakal', '🧔', 7, 'abd'],
      ['Scooby-Doo', '🐶', 10, 'abd'], ['Shaggy', '🥪', 8, 'abd'], ['Pembe Panter', '🐆', 10, 'abd'], ['Leonardo', '🐢', 10, 'abd'], ['Raphael', '🐢', 9, 'abd'], ['Usta Splinter', '🐀', 9, 'abd'],
      ['Pikachu', '⚡', 13, 'japon'], ['Ash', '🧢', 9, 'japon'], ['Kaptan Tsubasa', '⚽', 12, 'japon'], ['Misaki', '⚽', 9, 'japon'], ['Şeker Kız Candy', '🎀', 9, 'japon'], ['Heidi', '🏔️', 9, 'japon'],
      ['Şirin Baba', '🧙', 10, 'avrupa'], ['Şirine', '👱‍♀️', 9, 'avrupa'], ['Gözlüklü Şirin', '🤓', 7, 'avrupa'], ['Gargamel', '🧌', 6, 'avrupa'], ['Red Kit', '🤠', 11, 'avrupa'], ['Dalton Kardeşler', '🦹', 6, 'avrupa'],
      ['Keloğlan', '👦', 11, 'yerli'], ['Pepee', '🧒', 9, 'yerli'], ['Kral Şakir', '🦁', 10, 'yerli'], ['Rafadan Tayfa', '🧑‍🤝‍🧑', 10, 'yerli'], ['Nasreddin Hoca', '🫏', 11, 'yerli'], ['Kukuli', '🐒', 8, 'yerli'], ['Niloya', '👧', 8, 'yerli']
    ],
    rules: [
      { t: 'many', tag: 'yerli', k: 2, pts: 4, msg: 'Yerli çizgi filmler güç birliği yaptı.' },
      { t: 'many', tag: 'japon', k: 3, pts: 3, msg: 'Anime takımı toplandı.' },
      { t: 'combo', items: ['Tom', 'Jerry'], pts: 5, msg: 'Tom ve Jerry, bitmeyen kovalamaca.' },
      { t: 'combo', items: ['Temel Reis', 'Safinaz'], pts: 3, msg: 'Temel Reis Safinaz\'ı kurtarmaya hazır.' },
      { t: 'combo', items: ['Temel Reis', 'Kabasakal'], pts: -2, msg: 'Kabasakal yine kavga çıkardı, ıspanak lazım.' },
      { t: 'combo', items: ['Scooby-Doo', 'Shaggy'], pts: 4, msg: 'Scooby ve Shaggy, korkak ama sevimli ikili.' },
      { t: 'combo', items: ['Ash', 'Pikachu'], pts: 5, msg: 'Ash ve Pikachu, ayrılmaz dostlar.' },
      { t: 'combo', items: ['Kaptan Tsubasa', 'Misaki'], pts: 4, msg: 'Altın ikili sahada!' },
      { t: 'combo', items: ['Leonardo', 'Raphael'], pts: 3, msg: 'Ninja kaplumbağalar iş başında.' },
      { t: 'combo', items: ['Leonardo', 'Usta Splinter'], pts: 2, msg: 'Usta Splinter öğrencisine yol gösteriyor.' },
      { t: 'combo', items: ['Şirin Baba', 'Şirine'], pts: 3, msg: 'Şirinler köyü huzurlu.' },
      { t: 'with', item: 'Gargamel', tag: 'avrupa', pts: -4, msg: 'Gargamel kadroda, Şirinler kaçıyor.' },
      { t: 'combo', items: ['Red Kit', 'Dalton Kardeşler'], pts: 2, msg: 'Red Kit yine Daltonların peşinde.' },
      { t: 'combo', items: ['Keloğlan', 'Nasreddin Hoca'], pts: 3, msg: 'Masal ve fıkra kahramanları buluştu.' },
      { t: 'combo', items: ['Pepee', 'Niloya'], pts: 2, msg: 'Minikler kadrosu çok tatlı.' }
    ]
  }
};
if (typeof module !== 'undefined') module.exports = TEMALAR;
