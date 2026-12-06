/* Ask GodGom — content pack (cards, places, chat chips, offline answers).
   Plain script: defines window.KG_CONTENT. Facts checked against the project fact files
   (원본_md/99_아카이브_부록/APPENDIX_*.md, 03_콘텐츠/M07_론칭팩트패키지.md) as of 2026-10-09.
   House rules: 1330 is never called 24/7; "interpreters in about 8 languages";
   prices only where a fact file confirms them, with an as-of hint; changeable things say so.
   Offline topics are matched in array order (first keyword hit wins), so keep the order. */
window.KG_CONTENT = {
  version: "2026-10-09",

  emergency: { police: "112", fire: "119", hotline: "1330", hotlineAbroad: "+82-2-1330" },

  /* ------------------------------------------------------------------ cards */
  cards: [
    {
      key: "arrival",
      title: "Arrival day",
      ko: "도착 · dochak",
      img: "../assets/img/cards/arrival.webp",
      steps: [
        "Get online first: a prepaid SIM at the airport convenience store, or an eSIM by QR code.",
        "Buy a T-money card at the airport convenience store and top it up with cash.",
        "AREX Express: about 43 min to Seoul Station from Terminal 1 (about 51 from T2). The slower All-Stop train takes T-money.",
        "Landing late? Regular transit from the airport mostly ends around 11:30 pm. Airport night buses run after that, but you must buy a ticket first (no cash or transit card on board)."
      ],
      phrase: { ko: "서울역 어떻게 가요?", rom: "Seoullyeok eotteoke gayo?", en: "How do I get to Seoul Station?" },
      ask: "I just landed at Incheon. How do I get to Seoul?"
    },
    {
      key: "tmoney",
      title: "T-money card",
      ko: "티머니 · timeoni",
      img: "../assets/img/cards/tmoney.webp",
      steps: [
        "Buy one at a convenience store (CU, GS25, 7-Eleven) or a card machine in some subway stations. The card is about ₩3,000–5,000 (2026, may change).",
        "Top up with cash at the counter or a station machine. Foreign cards may not work for top-ups, so carry some cash.",
        "Tap in and out at subway gates. On buses, tap again when you get off to keep transfer discounts."
      ],
      phrase: { ko: "만 원 충전해 주세요.", rom: "Man won chungjeonhae juseyo.", en: "Please top up 10,000 won." },
      ask: "How do I top up my T-money card?"
    },
    {
      key: "subway",
      title: "Subway transfers",
      ko: "환승 · hwanseung",
      img: "../assets/img/cards/subway.webp",
      steps: [
        "Each line has its own colour, and most also have a number. Follow them on the signs and the floor.",
        "Look for 환승 (hwanseung) signs to change lines.",
        "Exits are numbered. Check which exit is closest to where you’re going before you leave the gates."
      ],
      phrase: { ko: "몇 번 출구예요?", rom: "Myeot beon chulguyeyo?", en: "Which exit number is it?" },
      ask: "How do I find the right subway exit?"
    },
    {
      key: "taxi",
      title: "Taking a taxi",
      ko: "택시 · taeksi",
      img: "../assets/img/cards/taxi.webp",
      steps: [
        "Hail one on the street, or book with k.ride, Kakao’s taxi app for visitors (foreign cards work).",
        "Show the driver your destination in Korean on a map app.",
        "Pay what the meter shows; no tip is needed. In Seoul, a regular taxi starts at ₩4,800 (city rate, 2026, may change).",
        "Late-night surcharge: 20% from 10 pm, 40% from 11 pm to 2 am, then 20% until 4 am. Pay by card, T-money or cash."
      ],
      phrase: { ko: "여기로 가 주세요.", rom: "Yeogiro ga juseyo.", en: "Please take me here." },
      ask: "How do I take a taxi in Seoul?"
    },
    {
      key: "store",
      title: "Convenience store",
      ko: "편의점 · pyeonuijeom",
      img: "../assets/img/cards/store.webp",
      steps: [
        "Hot water and a microwave are usually free to use for cup ramyeon and snacks.",
        "1+1 and 2+1 stickers mean free extras. Grab them!",
        "The counter can top up T-money (cash), and many stores have an ATM.",
        "Bags usually cost a little extra, so bring your own."
      ],
      phrase: { ko: "봉투 주세요.", rom: "Bongtu juseyo.", en: "A bag, please." },
      ask: "What can I do at a Korean convenience store?"
    },
    {
      key: "kiosk",
      title: "Kiosk ordering",
      ko: "키오스크 · kioseukeu",
      img: "../assets/img/cards/kiosk.webp",
      steps: [
        "Many kiosks have a language button (EN or a globe icon) on the first screen.",
        "Pick your items and choose 매장 (maejang, eat here) or 포장 (pojang, take out).",
        "Pay with a card at the reader. If it’s declined, try another card or ask the staff.",
        "Keep your receipt and watch the screen for your order number."
      ],
      phrase: { ko: "주문 좀 도와주세요.", rom: "Jumun jom dowajuseyo.", en: "Could you help me order?" },
      ask: "How do I order at a kiosk when the screen is all in Korean?"
    },
    {
      key: "atm",
      title: "ATMs & cash",
      ko: "현금인출기 · hyeongeum-inchulgi",
      img: "../assets/img/cards/atm.webp",
      steps: [
        "Not every ATM takes foreign cards. Look for your card’s logo or a “Foreign card” / “Global” button.",
        "Try airports, banks and convenience stores, and switch the screen to English.",
        "Fees and limits depend on the ATM’s bank and yours. Read the screen before you confirm.",
        "Keep some cash for markets and T-money top-ups."
      ],
      phrase: { ko: "ATM 어디 있어요?", rom: "Eitiem eodi isseoyo?", en: "Where is an ATM?" },
      ask: "Where can I withdraw cash with a foreign card?"
    },
    {
      key: "wifi",
      title: "Wi-Fi & SIM",
      ko: "와이파이 · waipai",
      img: "../assets/img/cards/wifi.webp",
      steps: [
        "Free public Wi-Fi is common at airports, subway and train stations, and on Seoul city buses.",
        "In Seoul, join SEOUL_Secure. The ID and password are both “seoul”, lowercase (may change).",
        "For data everywhere, get a prepaid SIM (1 to 90 days) at the airport, or an eSIM by QR code."
      ],
      phrase: { ko: "와이파이 비밀번호가 뭐예요?", rom: "Waipai bimilbeonhoga mwoyeyo?", en: "What’s the Wi-Fi password?" },
      ask: "How do I get free Wi-Fi in Seoul?"
    },
    {
      key: "pharmacy",
      title: "Pharmacy",
      ko: "약국 · yakguk",
      img: "../assets/img/cards/pharmacy.webp",
      steps: [
        "Look for the big 약 (yak) sign.",
        "Tell the pharmacist your symptoms. Pointing works too.",
        "Late at night, many 24-hour convenience stores sell a few basic medicines, like fever reducers and digestive aids.",
        "Serious or sudden? Call 119."
      ],
      phrase: { ko: "머리가 아파요.", rom: "Meoriga apayo.", en: "I have a headache." },
      ask: "Where can I get medicine at night?"
    },
    {
      key: "help",
      title: "Help & emergencies",
      ko: "도움 · doum",
      img: "../assets/img/cards/help.webp",
      steps: [
        "112: police",
        "119: fire and ambulance",
        "1330: Korea Travel Hotline, interpreters in about 8 languages (+82-2-1330 from abroad)",
        "Can’t speak Korean? 112 can connect an interpreter."
      ],
      phrase: { ko: "도와주세요!", rom: "Dowajuseyo!", en: "Please help me!" },
      ask: "Who do I call in an emergency?"
    },
    {
      key: "jjimjilbang",
      title: "Jjimjilbang spa",
      ko: "찜질방 · jjimjilbang",
      img: "../assets/img/cards/jjimjilbang.webp",
      steps: [
        "Pay at the front desk. You get a locker key and an outfit to wear.",
        "Baths and locker rooms are split by gender, and swimsuits aren’t the custom there. Shower before you soak.",
        "The shared rest area is for everyone: wear the outfit and keep your voice low.",
        "Reward yourself with sikhye (sweet rice drink) and baked eggs."
      ],
      phrase: { ko: "수건 더 주세요.", rom: "Sugeon deo juseyo.", en: "More towels, please." },
      ask: "What should I know before visiting a jjimjilbang?"
    },
    {
      key: "korean",
      title: "Say it like a local",
      ko: "한국어 · hangugeo",
      img: "../assets/img/cards/korean.webp",
      steps: [
        "안녕하세요 (annyeonghaseyo): hello",
        "감사합니다 (gamsahamnida): thank you",
        "이거 주세요 (igeo juseyo): this one, please",
        "얼마예요? (eolmayeyo?): how much is it?"
      ],
      phrase: { ko: "아이고!", rom: "Aigo!", en: "Oh my! Korea’s all-purpose sigh." },
      ask: "How do I say thank you in Korean?"
    }
  ],

  /* ----------------------------------------------------------------- places */
  places: [
    {
      key: "palace",
      title: "Palace day",
      sub: "Seoul’s grand palaces",
      img: "../assets/img/places/palace.webp",
      story: "Seoul’s royal palaces are centuries of history you can stroll through. GodGom wears his hanbok here strictly for cultural reasons. And the photos.",
      tip: "Closed days differ: Gyeongbokgung rests on Tuesdays, Changdeokgung and Deoksugung on Mondays (if that day is a public holiday, they close the next day instead). A proper hanbok (wrap-collar jacket plus skirt or trousers) gets you in free. Rules may change, so check 1330 or visitkorea.or.kr.",
      ask: "When are Seoul’s palaces closed?"
    },
    {
      key: "han-river",
      title: "Han River picnic",
      sub: "Ramyeon by the water",
      img: "../assets/img/places/han-river.webp",
      story: "Sunset, a picnic mat and a steaming bowl of ramyeon. GodGom calls it the most Seoul dinner there is, and he has tested many dinners.",
      tip: "Many riverside convenience stores have ramyeon machines that cook the noodles for you. Take your trash to the bins before you leave.",
      ask: "Where can I get ramyeon by the Han River?"
    },
    {
      key: "namsan",
      title: "Seoul after dark",
      sub: "N Seoul Tower on Namsan",
      img: "../assets/img/places/namsan.webp",
      story: "From the top of Namsan, the whole city glows. GodGom pretends he isn’t moved. He is.",
      tip: "Walking up Namsan is free; the tower observatory is paid. Go around sunset and stay for the lights. Official pages list different opening hours, so check the tower’s site on the day.",
      ask: "What’s the best way up to N Seoul Tower?"
    },
    {
      key: "blossom",
      title: "Cherry blossom season",
      sub: "Spring in Seoul",
      img: "../assets/img/places/blossom.webp",
      story: "For a couple of weeks every spring, the city turns pink and GodGom’s gat collects petals. He insists it’s on purpose.",
      tip: "Seoul’s blossoms usually peak around early April, but the date shifts every year. Check the bloom forecast and go early in the morning to beat the crowds.",
      ask: "When do cherry blossoms bloom in Seoul?"
    },
    {
      key: "market",
      title: "Market munchies",
      sub: "Traditional markets",
      img: "../assets/img/places/market.webp",
      story: "Traditional markets are the best snack tour in town: fresh fruit, sweet hotteok and crispy mung bean pancakes (bindaetteok). GodGom samples everything. For research.",
      tip: "Carry some cash, since small stalls may prefer it. Ask “얼마예요?” (eolmayeyo?) for the price.",
      ask: "What should I eat at a traditional market?"
    }
  ],

  /* ------------------------------------------------- chat suggestion chips */
  suggestions: [
    { lang: "EN", q: "Who do I call in an emergency?", topic: "emergency" },
    { lang: "EN", q: "I just landed at Incheon. Now what?", topic: "arrival" },
    { lang: "ES", q: "¿Cómo digo «gracias» en coreano?", topic: "thanks" },
    { lang: "ID", q: "Di mana beli kartu T-money?", topic: "tmoney" },
    { lang: "JA", q: "地下鉄の出口はどう探せばいい？", topic: "subway_exit" },
    { lang: "TH", q: "นั่งแท็กซี่ในโซลต้องรู้อะไรบ้าง", topic: "taxi" },
    { lang: "ID", q: "Di mana beli obat kalau sudah malam?", topic: "medicine" },
    { lang: "ES", q: "¿Dónde saco dinero con mi tarjeta extranjera?", topic: "atm" }
  ],

  /* --------------------------------------------------------- offline mode */
  offline: {
    topics: [
      {
        id: "emergency",
        keywords: [
          "emergenc", "police", "ambulance", "hospital", "112", "119", "1330", "hotline", "accident", "stolen", "robbed", "lost my", "injur",
          "emergencia", "policía", "policia", "ambulancia", "socorro", "accidente", "me robaron",
          "darurat", "polisi", "ambulans", "rumah sakit", "kecelakaan", "kecopetan", "dicuri",
          "緊急", "警察", "救急", "助けて", "病院", "事故", "盗まれ",
          "ฉุกเฉิน", "ตำรวจ", "รถพยาบาล", "โรงพยาบาล", "ช่วยด้วย", "อุบัติเหตุ", "โดนขโมย",
          "응급", "경찰", "구급차", "병원", "도와주세요"
        ],
        answers: {
          en: "112: police. 119: fire and ambulance. 1330: Korea Travel Hotline, with interpreters in about 8 languages (+82-2-1330 from abroad). If someone is hurt or in danger, call 112 or 119 right away; 112 can connect an interpreter. To ask people nearby for help, say “도와주세요!” (dowajuseyo).",
          es: "112: policía. 119: bomberos y ambulancia. 1330: Korea Travel Hotline, la línea de atención al turista, con intérpretes en unos 8 idiomas (+82-2-1330 desde el extranjero). Si alguien está herido o en peligro, llama al 112 o al 119 de inmediato; el 112 puede conectarte con un intérprete. Para pedir ayuda a la gente que tengas cerca, di «도와주세요!» (dowajuseyo).",
          id: "112: polisi. 119: pemadam kebakaran dan ambulans. 1330: Korea Travel Hotline, dengan penerjemah dalam sekitar 8 bahasa (+82-2-1330 dari luar negeri). Jika ada yang terluka atau dalam bahaya, segera hubungi 112 atau 119; 112 bisa menyambungkan Anda dengan penerjemah. Untuk minta tolong kepada orang di sekitar, ucapkan “도와주세요!” (dowajuseyo).",
          ja: "112は警察、119は消防・救急です。1330は観光通訳案内電話（Korea Travel Hotline）で、約8言語の通訳に対応しています（海外からは+82-2-1330）。けが人がいる、または危険を感じたら、すぐに112か119へ。112では通訳につないでもらえます。周りの人に助けを求めるときは「도와주세요!（トワジュセヨ／dowajuseyo）」です。",
          th: "112 คือตำรวจ 119 คือดับเพลิงและรถพยาบาล ส่วน 1330 คือสายด่วนท่องเที่ยวเกาหลี (Korea Travel Hotline) มีล่ามประมาณ 8 ภาษา (โทรจากต่างประเทศ +82-2-1330) ถ้ามีคนบาดเจ็บหรือตกอยู่ในอันตราย โทร 112 หรือ 119 ทันทีครับ 112 สามารถต่อสายล่ามให้ได้ ถ้าจะขอให้คนรอบข้างช่วย พูดว่า “도와주세요!” (dowajuseyo / โทวาจูเซโย)"
        }
      },
      {
        id: "taxi",
        keywords: [
          "taxi", "uber", "k.ride", "kride", "kakao t ", "kakao t?", "kakaot",
          "taksi",
          "タクシー",
          "แท็กซี่",
          "택시"
        ],
        answers: {
          en: "Hail one on the street, or book with k.ride, Kakao’s taxi app for visitors that takes foreign cards. In Seoul, a regular taxi starts at ₩4,800 (city rate, 2026, may change). Pay what the meter shows: no tip, and card, T-money or cash all work. Late at night there’s a surcharge: 20% from 10 pm, 40% from 11 pm to 2 am, then 20% until 4 am. Show your destination and say “여기로 가 주세요” (yeogiro ga juseyo), “Please take me here.”",
          es: "Puedes parar un taxi en la calle o pedirlo con k.ride, la app de taxis de Kakao para visitantes, que acepta tarjetas extranjeras. En Seúl, la bajada de bandera de un taxi normal es de ₩4.800 (tarifa municipal, 2026, puede cambiar). Pagas lo que marque el taxímetro, sin propina, con tarjeta, T-money o efectivo. De noche hay recargo: un 20 % desde las 22:00, un 40 % de 23:00 a 2:00 y otra vez un 20 % hasta las 4:00. Muestra tu destino y di «여기로 가 주세요» (yeogiro ga juseyo), «Lléveme a este lugar, por favor».",
          id: "Cegat taksi di jalan, atau pesan lewat k.ride, aplikasi taksi Kakao untuk wisatawan yang menerima kartu luar negeri. Di Seoul, tarif awal taksi biasa ₩4.800 (tarif kota, 2026, bisa berubah). Bayar saja sesuai argo, tidak perlu tip, dan bisa dengan kartu, T-money, atau tunai. Malam hari ada tarif tambahan: 20% mulai pukul 22.00, 40% pukul 23.00–02.00, lalu 20% lagi sampai pukul 04.00. Tunjukkan tujuan Anda dan katakan “여기로 가 주세요” (yeogiro ga juseyo), artinya “Tolong antar saya ke sini.”",
          ja: "タクシーは道で手を挙げて拾えるほか、外国人旅行者向けのカカオのアプリ「k.ride」でも呼べます（海外発行カードOK）。ソウルの一般タクシーは初乗り4,800ウォン（市の料金、2026年時点、変更の可能性あり）。料金はメーターどおりで、チップは不要。カード・T-money・現金で払えます。深夜は割増があり、22時から20%、23時〜翌2時は40%、その後4時までは20%です。行き先を見せて「여기로 가 주세요（ヨギロ カ ジュセヨ／yeogiro ga juseyo）」＝「ここまでお願いします」と言いましょう。",
          th: "โบกเรียกตามถนนได้เลย หรือเรียกผ่าน k.ride แอปแท็กซี่ของ Kakao สำหรับนักท่องเที่ยว ใช้บัตรต่างประเทศได้ครับ ในโซล แท็กซี่ธรรมดาเริ่มต้นที่ ₩4,800 (อัตราของเมือง ข้อมูลปี 2026 อาจเปลี่ยนแปลง) จ่ายตามมิเตอร์ ไม่ต้องให้ทิป จ่ายด้วยบัตร T-money หรือเงินสดก็ได้ ตอนกลางคืนมีค่าบริการเพิ่ม: 20% ตั้งแต่ 22:00 น. 40% ช่วง 23:00–02:00 น. แล้วกลับเป็น 20% จนถึง 04:00 น. ให้โชว์ที่หมายแล้วพูดว่า “여기로 가 주세요” (yeogiro ga juseyo) แปลว่า “ช่วยไปส่งที่นี่หน่อยครับ”"
        }
      },
      {
        id: "arrival",
        keywords: [
          "airport", "incheon", "arex", "arrival", "just arrived", "arrive in korea", "arrive in seoul", "landed", "landing", "immigration", "gimpo",
          "aeropuerto", "aterricé", "acabo de llegar",
          "bandara", "baru mendarat", "baru tiba",
          "空港", "仁川", "到着",
          "สนามบิน", "อินชอน", "เพิ่งมาถึง", "เพิ่งถึง",
          "공항", "인천", "입국"
        ],
        answers: {
          en: "Get online first (a SIM or eSIM at the airport), then buy a T-money card at the airport convenience store and top it up with cash. AREX Express reaches Seoul Station in about 43 minutes from Terminal 1 (about 51 from T2); the slower All-Stop train takes T-money. Landing late? Regular transit from the airport mostly ends around 11:30 pm, and the airport night buses after that need a ticket bought in advance (no cash or transit card on board). To ask the way: “서울역 어떻게 가요?” (Seoullyeok eotteoke gayo?), “How do I get to Seoul Station?”",
          es: "Primero conéctate (SIM o eSIM en el aeropuerto) y luego compra una tarjeta T-money en la tienda de conveniencia del aeropuerto; se recarga con efectivo. El AREX Express llega a la estación de Seúl en unos 43 minutos desde la Terminal 1 (unos 51 desde la T2); el tren All-Stop es más lento, pero acepta T-money. ¿Llegas tarde? El transporte regular desde el aeropuerto suele terminar hacia las 23:30, y para los autobuses nocturnos que salen después hay que comprar el boleto antes (a bordo no se acepta efectivo ni tarjeta de transporte). Para preguntar: «서울역 어떻게 가요?» (Seoullyeok eotteoke gayo?), «¿Cómo llego a la estación de Seúl?».",
          id: "Pertama, pastikan Anda bisa online (SIM atau eSIM di bandara), lalu beli kartu T-money di minimarket bandara dan isi saldonya dengan uang tunai. AREX Express sampai di Stasiun Seoul sekitar 43 menit dari Terminal 1 (sekitar 51 menit dari T2); kereta All-Stop lebih lambat, tetapi bisa pakai T-money. Mendarat larut malam? Transportasi reguler dari bandara umumnya berhenti sekitar pukul 23.30. Setelah itu ada bus malam bandara, tetapi tiketnya harus dibeli lebih dulu (tidak bisa bayar tunai atau pakai kartu transportasi di dalam bus). Untuk bertanya arah: “서울역 어떻게 가요?” (Seoullyeok eotteoke gayo?), artinya “Bagaimana cara ke Stasiun Seoul?”",
          ja: "まずは空港でSIMかeSIMを用意して、空港のコンビニでT-moneyカードを買い、現金でチャージしましょう。AREXの直通列車なら、ソウル駅まで第1ターミナルから約43分（第2ターミナルから約51分）。一般列車は時間がかかりますが、T-moneyで乗れます。夜遅く着く場合、空港からの通常の交通機関はだいたい23時30分ごろに終わります。その後の空港発の深夜バスは、事前に乗車券を買う必要があります（車内で現金や交通カードは使えません）。道を聞くなら「서울역 어떻게 가요?（ソウルリョク オットケ カヨ／Seoullyeok eotteoke gayo?）」＝「ソウル駅へはどう行きますか？」です。",
          th: "อย่างแรกให้ต่อเน็ตก่อน (ซื้อซิมหรือ eSIM ที่สนามบิน) แล้วซื้อบัตร T-money ที่ร้านสะดวกซื้อในสนามบิน เติมเงินด้วยเงินสดครับ รถไฟ AREX Express ไปถึงสถานีโซลประมาณ 43 นาทีจากอาคารผู้โดยสาร 1 (ประมาณ 51 นาทีจากอาคาร 2) ส่วนรถไฟ All-Stop ช้ากว่าแต่ใช้ T-money ได้ ถ้าถึงดึก ขนส่งปกติจากสนามบินส่วนใหญ่หยุดราว 23:30 น. หลังจากนั้นมีรถบัสกลางคืนจากสนามบิน แต่ต้องซื้อตั๋วก่อนขึ้นครับ (บนรถจ่ายเงินสดหรือแตะบัตรโดยสารไม่ได้) ถามทางว่า “서울역 어떻게 가요?” (Seoullyeok eotteoke gayo?) แปลว่า “ไปสถานีโซลยังไงครับ”"
        }
      },
      {
        id: "medicine",
        keywords: [
          "medicine", "medication", "pharmac", "drugstore", "painkiller", "headache", "fever", "sick", "stomach", "treatment",
          "medicina", "medicamento", "farmacia", "dolor de cabeza", "fiebre", "pastilla",
          "obat", "apotek", "sakit kepala", "demam", "pusing",
          "薬", "頭痛", "熱が", "風邪",
          "ร้านขายยา", "ซื้อยา", "ยาแก้", "กินยา", "ปวดหัว", "ไม่สบาย", "เป็นไข้",
          "약국", "두통", "감기약", "소화제", "아파요"
        ],
        answers: {
          en: "Look for a pharmacy with the big 약 (yak) sign and describe your symptoms; pointing works too. Late at night, many 24-hour convenience stores sell a short list of basic medicines, like fever reducers, digestive aids and pain patches. Try “머리가 아파요” (meoriga apayo), “I have a headache.” If it’s serious, call 119.",
          es: "Busca una farmacia con el gran letrero 약 (yak) y explica tus síntomas; señalar también funciona. De noche, muchas tiendas de conveniencia abiertas 24 horas venden una lista corta de medicamentos básicos, como antitérmicos, digestivos y parches para el dolor. Puedes decir «머리가 아파요» (meoriga apayo), «Me duele la cabeza». Si es grave, llama al 119.",
          id: "Cari apotek dengan papan besar bertuliskan 약 (yak), lalu jelaskan gejala Anda; menunjuk juga boleh. Malam hari, banyak minimarket 24 jam yang menjual beberapa obat dasar, seperti penurun demam, obat pencernaan, dan plester pereda nyeri. Coba katakan “머리가 아파요” (meoriga apayo), artinya “Kepala saya sakit.” Kalau serius, segera hubungi 119.",
          ja: "「약（ヤク）」の大きな看板が薬局の目印です。症状を伝えれば大丈夫、指さしでも通じます。夜は24時間営業のコンビニの多くで、解熱鎮痛剤や胃腸薬、湿布など、ごく基本的な薬だけ買えます。「머리가 아파요（モリガ アパヨ／meoriga apayo）」は「頭が痛いです」。重い症状なら、すぐに119へ。",
          th: "มองหาร้านขายยาที่มีป้ายตัวใหญ่ว่า 약 (yak) แล้วบอกอาการ จะชี้เอาก็ได้ครับ ตอนดึก ร้านสะดวกซื้อ 24 ชั่วโมงหลายแห่งมียาพื้นฐานขายอยู่ไม่กี่อย่าง เช่น ยาลดไข้แก้ปวด ยาช่วยย่อย และแผ่นแปะแก้ปวด ลองพูดว่า “머리가 아파요” (meoriga apayo) แปลว่า “ปวดหัวครับ” ถ้าอาการหนัก โทร 119 ทันที"
        }
      },
      {
        id: "atm",
        keywords: [
          "atm", "withdraw", "cash machine", "get cash",
          "cajero", "sacar dinero", "saco dinero", "retirar dinero",
          "tarik tunai", "ambil uang",
          "引き出", "お金をおろ", "出金",
          "ถอนเงิน", "เอทีเอ็ม",
          "현금인출", "인출", "출금"
        ],
        answers: {
          en: "Not every Korean ATM takes foreign cards. Look for one with your card’s logo or a “Foreign card” / “Global” button (try airports, banks and convenience stores) and switch the screen to English. Fees and limits depend on the ATM’s bank and yours, so read the screen before you confirm. To find one: “ATM 어디 있어요?” (eitiem eodi isseoyo?), “Where is an ATM?”",
          es: "No todos los cajeros de Corea aceptan tarjetas extranjeras. Busca uno con el logo de tu tarjeta o un botón de «Foreign card» o «Global» (prueba en aeropuertos, bancos y tiendas de conveniencia) y pon la pantalla en inglés. Las comisiones y los límites dependen del banco del cajero y del tuyo, así que lee la pantalla antes de confirmar. Para encontrar uno: «ATM 어디 있어요?» (eitiem eodi isseoyo?), «¿Dónde hay un cajero?».",
          id: "Tidak semua ATM di Korea menerima kartu luar negeri. Cari ATM dengan logo kartu Anda atau tombol “Foreign card”/“Global” (coba di bandara, bank, atau minimarket), lalu ubah bahasa layar ke bahasa Inggris. Biaya dan batas penarikan tergantung bank pemilik ATM dan bank Anda, jadi baca layar sebelum konfirmasi. Untuk mencarinya: “ATM 어디 있어요?” (eitiem eodi isseoyo?), artinya “ATM di mana?”",
          ja: "韓国のATMがすべて海外カードに対応しているわけではありません。カードのブランドロゴや「Foreign card」「Global」ボタンがあるATMを空港や銀行、コンビニで探して、画面を英語に切り替えましょう。手数料や上限額はATMの銀行とご自身の銀行によって違うので、確定する前に画面をよく確認してください。探すときは「ATM 어디 있어요?（エイティエム オディ イッソヨ／eitiem eodi isseoyo?）」＝「ATMはどこですか？」。",
          th: "ตู้ ATM ในเกาหลีไม่ได้รับบัตรต่างประเทศทุกตู้ครับ ให้มองหาตู้ที่มีโลโก้บัตรของคุณ หรือมีปุ่ม “Foreign card” / “Global” (ลองหาที่สนามบิน ธนาคาร หรือร้านสะดวกซื้อ) แล้วเปลี่ยนหน้าจอเป็นภาษาอังกฤษ ค่าธรรมเนียมและวงเงินขึ้นอยู่กับธนาคารเจ้าของตู้และธนาคารของคุณ อ่านหน้าจอให้ดีก่อนกดยืนยันนะครับ ถามหาตู้ว่า “ATM 어디 있어요?” (eitiem eodi isseoyo?) แปลว่า “ตู้ ATM อยู่ที่ไหนครับ”"
        }
      },
      {
        id: "wifi",
        keywords: [
          "wifi", "wi-fi", "wi fi", "internet", "sim card", "esim", "e-sim", "mobile data", "roaming",
          "tarjeta sim", "datos móviles",
          "kartu sim", "paket data", "pulsa",
          "ワイファイ", "ネット", "simカード",
          "ไวไฟ", "อินเทอร์เน็ต", "ซิม", "เน็ต",
          "와이파이", "인터넷", "유심", "이심"
        ],
        answers: {
          en: "Free public Wi-Fi is common at airports, subway and train stations, and on Seoul city buses. In Seoul, pick SEOUL_Secure and log in with ID and password both “seoul”, lowercase (details may change). For data everywhere, airport stores sell prepaid SIMs for 1 to 90 days, and eSIMs install by QR code. If you’re in a café, ask “와이파이 비밀번호가 뭐예요?” (waipai bimilbeonhoga mwoyeyo?), “What’s the Wi-Fi password?”",
          es: "Hay Wi-Fi público gratis en aeropuertos, estaciones de metro y tren, y en los autobuses urbanos de Seúl. En Seúl, elige SEOUL_Secure e inicia sesión con usuario y contraseña «seoul», en minúsculas (los datos pueden cambiar). Para tener datos en todas partes, en el aeropuerto venden SIM prepago de 1 a 90 días, y las eSIM se instalan con un código QR. En una cafetería, pregunta «와이파이 비밀번호가 뭐예요?» (waipai bimilbeonhoga mwoyeyo?), «¿Cuál es la contraseña del wifi?».",
          id: "Wi-Fi publik gratis banyak tersedia di bandara, stasiun subway dan kereta, serta bus kota di Seoul. Di Seoul, pilih SEOUL_Secure lalu masuk dengan ID dan kata sandi “seoul”, huruf kecil (bisa berubah). Supaya selalu ada data, beli SIM prabayar di bandara (1–90 hari) atau pasang eSIM lewat kode QR. Di kafe, tanyakan “와이파이 비밀번호가 뭐예요?” (waipai bimilbeonhoga mwoyeyo?), artinya “Apa kata sandi Wi-Fi-nya?”",
          ja: "空港、地下鉄や鉄道の駅、ソウルの市内バスでは無料の公共Wi-Fiが使えます。ソウルでは「SEOUL_Secure」を選び、IDとパスワードはどちらも小文字の「seoul」です（変更の可能性あり）。どこでもネットを使いたいなら、空港でプリペイドSIM（1〜90日）を買うか、QRコードでeSIMを入れましょう。カフェでは「와이파이 비밀번호가 뭐예요?（ワイパイ ピミルボノガ ムォエヨ／waipai bimilbeonhoga mwoyeyo?）」＝「Wi-Fiのパスワードは何ですか？」と聞けばOK。",
          th: "สนามบิน สถานีรถไฟใต้ดินและรถไฟ รวมถึงรถเมล์ในโซลมี Wi-Fi สาธารณะฟรีครับ ในโซลให้เลือก SEOUL_Secure แล้วล็อกอินด้วย ID และรหัสผ่าน “seoul” ตัวพิมพ์เล็ก (อาจเปลี่ยนแปลง) ถ้าอยากมีเน็ตใช้ตลอด ซื้อซิมเติมเงินที่สนามบิน (1–90 วัน) หรือติดตั้ง eSIM ด้วย QR code ถ้าอยู่ในคาเฟ่ ถามว่า “와이파이 비밀번호가 뭐예요?” (waipai bimilbeonhoga mwoyeyo?) แปลว่า “รหัส Wi-Fi คืออะไรครับ”"
        }
      },
      {
        id: "tmoney",
        keywords: [
          "t-money", "tmoney", "t money", "transit card", "transport card", "travel card", "top up", "top-up", "recharge", "wowpass", "climate card",
          "recargar", "recarga", "tarjeta de transporte",
          "isi ulang", "isi saldo", "kartu transportasi",
          "交通カード", "チャージ",
          "บัตรเดินทาง", "เติมเงิน", "ทีมันนี่",
          "티머니", "교통카드", "충전"
        ],
        answers: {
          en: "Buy a T-money card at a convenience store (CU, GS25, 7-Eleven) or a card machine in some subway stations; the card itself is about ₩3,000–5,000 (2026, may change). Top it up with cash at the counter or a station machine, since foreign cards may not work for top-ups. Tap in and out on the subway, and tap again when you get off the bus to keep transfer discounts. At the counter: “만 원 충전해 주세요” (man won chungjeonhae juseyo), “Please top up 10,000 won.”",
          es: "Compra una tarjeta T-money en una tienda de conveniencia (CU, GS25, 7-Eleven) o en la máquina de algunas estaciones de metro; la tarjeta cuesta unos ₩3.000–5.000 (2026, puede cambiar). Recárgala con efectivo en la caja o en una máquina de la estación, porque puede que las tarjetas extranjeras no sirvan para recargar. Pásala al entrar y al salir del metro, y también al bajar del autobús para conservar el descuento por transbordo. En la caja: «만 원 충전해 주세요» (man won chungjeonhae juseyo), «Recárgueme 10.000 wones, por favor».",
          id: "Beli kartu T-money di minimarket (CU, GS25, 7-Eleven) atau mesin di sebagian stasiun subway; harga kartunya sekitar ₩3.000–5.000 (2026, bisa berubah). Isi saldonya dengan uang tunai di kasir atau mesin stasiun, karena kartu luar negeri mungkin tidak bisa dipakai untuk isi ulang. Tempelkan kartu saat masuk dan keluar subway, juga saat turun dari bus supaya dapat diskon transfer. Di kasir, katakan “만 원 충전해 주세요” (man won chungjeonhae juseyo), artinya “Tolong isi 10.000 won.”",
          ja: "T-moneyカードはコンビニ（CU、GS25、セブン-イレブン）や、一部の地下鉄駅にある機械で買えます。カード代は約3,000〜5,000ウォンです（2026年時点、変更の可能性あり）。チャージはレジか駅の機械で、現金が基本。海外カードではチャージできないこともあります。地下鉄は乗るときと降りるときにタッチ、バスも降りるときにタッチすると乗り換え割引が受けられます。レジでは「만 원 충전해 주세요（マヌォン チュンジョネ ジュセヨ／man won chungjeonhae juseyo）」＝「1万ウォンチャージしてください」。",
          th: "ซื้อบัตร T-money ได้ที่ร้านสะดวกซื้อ (CU, GS25, 7-Eleven) หรือตู้ในสถานีรถไฟใต้ดินบางแห่ง ตัวบัตรราคาราว ₩3,000–5,000 (ข้อมูลปี 2026 อาจเปลี่ยนแปลง) เติมเงินด้วยเงินสดที่เคาน์เตอร์หรือตู้ในสถานี เพราะบัตรต่างประเทศอาจใช้เติมเงินไม่ได้ครับ แตะบัตรตอนเข้าและออกรถไฟใต้ดิน และแตะอีกครั้งตอนลงรถเมล์เพื่อรับส่วนลดต่อรถ ที่เคาน์เตอร์พูดว่า “만 원 충전해 주세요” (man won chungjeonhae juseyo) แปลว่า “ช่วยเติมเงิน 10,000 วอนครับ”"
        }
      },
      {
        id: "subway_exit",
        keywords: [
          "subway", "metro", "exit", "station", "transfer", "train",
          "salida", "estación", "estacion", "transbordo",
          "stasiun", "pintu keluar", "kereta", "mrt",
          "地下鉄", "出口", "乗り換え", "駅",
          "รถไฟใต้ดิน", "ทางออก", "สถานี", "เปลี่ยนสาย", "รถไฟ",
          "지하철", "출구", "환승"
        ],
        answers: {
          en: "Each line has its own colour, and most also have a number, so follow them on the signs and the floor. To change lines, look for 환승 (hwanseung, transfer). Exits are numbered: check which exit is closest to your destination before you leave the gates. Lost? Ask “몇 번 출구예요?” (myeot beon chulguyeyo?), “Which exit number is it?”",
          es: "Cada línea tiene su propio color y la mayoría también un número: síguelos en los letreros y en el suelo. Para cambiar de línea, busca 환승 (hwanseung, transbordo). Las salidas están numeradas: antes de pasar los torniquetes, mira qué salida queda más cerca de tu destino. ¿Te perdiste? Pregunta «몇 번 출구예요?» (myeot beon chulguyeyo?), «¿Qué número de salida es?».",
          id: "Setiap jalur punya warna sendiri, dan sebagian besar juga punya nomor, jadi ikuti saja petunjuk di papan dan di lantai. Untuk pindah jalur, cari tulisan 환승 (hwanseung, transfer). Pintu keluar diberi nomor: cek dulu pintu keluar yang paling dekat ke tujuan Anda sebelum melewati gerbang. Bingung? Tanyakan “몇 번 출구예요?” (myeot beon chulguyeyo?), artinya “Pintu keluar nomor berapa?”",
          ja: "路線ごとに色が決まっていて、多くの路線には番号もあるので、案内板や床の表示をたどりましょう。乗り換えは「환승（ファンスン／hwanseung）」の表示が目印です。出口には番号があるので、改札を出る前に目的地に近い出口番号を確認しておきましょう。迷ったら「몇 번 출구예요?（ミョッ ポン チュルグエヨ／myeot beon chulguyeyo?）」＝「何番出口ですか？」と聞けばOKです。",
          th: "รถไฟใต้ดินแต่ละสายมีสีประจำสาย และส่วนใหญ่มีหมายเลขด้วย เดินตามป้ายและสัญลักษณ์บนพื้นได้เลยครับ ถ้าจะเปลี่ยนสาย ให้มองหาป้าย 환승 (hwanseung แปลว่าเปลี่ยนสาย) ทางออกมีหมายเลขกำกับ ก่อนออกจากประตูกั้น ให้เช็กก่อนว่าทางออกไหนใกล้ที่หมายที่สุด ถ้าหลง ถามว่า “몇 번 출구예요?” (myeot beon chulguyeyo?) แปลว่า “ทางออกหมายเลขอะไรครับ”"
        }
      },
      {
        id: "store",
        keywords: [
          "convenience", "gs25", "7-eleven", "seven eleven", "7 eleven", "ramyeon", "ramen", "cup noodle", "snack", "plastic bag",
          "tienda de conveniencia", "tienda 24",
          "minimarket", "mini market",
          "コンビニ", "ラーメン",
          "ร้านสะดวกซื้อ", "เซเว่น", "รามยอน",
          "편의점", "라면"
        ],
        answers: {
          en: "Korean convenience stores are tiny survival bases. Hot water and a microwave are usually free for cup ramyeon, and 1+1 or 2+1 stickers mean free extras. Many also top up T-money (cash) and have an ATM, but bags usually cost a little extra. Need one? “봉투 주세요” (bongtu juseyo), “A bag, please.”",
          es: "Las tiendas de conveniencia coreanas son pequeñas bases de supervivencia. El agua caliente y el microondas suelen ser gratis para el ramyeon instantáneo, y las etiquetas 1+1 o 2+1 significan productos de regalo. Muchas también recargan T-money (en efectivo) y tienen cajero, pero la bolsa normalmente se cobra aparte. ¿Necesitas una? «봉투 주세요» (bongtu juseyo), «Una bolsa, por favor».",
          id: "Minimarket di Korea itu markas kecil untuk bertahan hidup. Air panas dan microwave biasanya gratis untuk ramyeon cup, dan stiker 1+1 atau 2+1 berarti ada bonus gratis. Banyak juga yang bisa isi ulang T-money (tunai) dan punya ATM, tetapi kantong plastik biasanya harus bayar sedikit. Perlu kantong? Katakan “봉투 주세요” (bongtu juseyo), artinya “Minta kantongnya.”",
          ja: "韓国のコンビニは小さなサバイバル基地です。カップラーメン用のお湯と電子レンジはたいてい無料で、「1+1」「2+1」のシールはおまけ付きの合図。T-moneyのチャージ（現金）やATMがある店も多いですが、レジ袋はたいてい有料です。袋がほしいときは「봉투 주세요（ポントゥ ジュセヨ／bongtu juseyo）」＝「袋をください」。",
          th: "ร้านสะดวกซื้อเกาหลีคือฐานเอาตัวรอดขนาดย่อมครับ น้ำร้อนกับไมโครเวฟมักใช้ได้ฟรีสำหรับรามยอนถ้วย ส่วนสติกเกอร์ 1+1 หรือ 2+1 แปลว่ามีของแถมฟรี หลายร้านเติมเงิน T-money ได้ (เงินสด) และมีตู้ ATM แต่ถุงมักต้องจ่ายเพิ่มนิดหน่อย อยากได้ถุงให้พูดว่า “봉투 주세요” (bongtu juseyo) แปลว่า “ขอถุงด้วยครับ”"
        }
      },
      {
        id: "thanks",
        keywords: [
          "thank", "thx",
          "gracias",
          "terima kasih", "makasih",
          "ありがとう", "お礼", "感謝",
          "ขอบคุณ",
          "감사", "고마워", "고맙"
        ],
        answers: {
          en: "Say “감사합니다” (gamsahamnida), the polite thank-you that works everywhere. With close friends, “고마워” (gomawo) is fine. Add a tiny nod and you’re basically Joseon nobility.",
          es: "Se dice «감사합니다» (gamsahamnida), el «gracias» educado que sirve en cualquier situación. Con amigos cercanos basta con «고마워» (gomawo). Acompáñalo de una pequeña inclinación de cabeza y parecerás todo un noble de la dinastía Joseon.",
          id: "Ucapkan “감사합니다” (gamsahamnida), ucapan terima kasih sopan yang cocok untuk segala situasi. Dengan teman dekat, cukup “고마워” (gomawo). Tambahkan sedikit anggukan, dan Anda langsung terlihat seperti bangsawan Joseon.",
          ja: "「감사합니다（カムサハムニダ／gamsahamnida）」が、どこでも使える丁寧な「ありがとう」です。親しい友だちには「고마워（コマウォ／gomawo）」でOK。軽く会釈を添えれば、朝鮮王朝の貴族のような品格が出ますよ。",
          th: "พูดว่า “감사합니다” (gamsahamnida / คัมซาฮัมนีดา) เป็นคำขอบคุณแบบสุภาพที่ใช้ได้ทุกที่ครับ ถ้าเป็นเพื่อนสนิท พูดว่า “고마워” (gomawo / โคมาวอ) ก็พอ ก้มศีรษะนิดหน่อยด้วย จะดูสง่าเหมือนขุนนางสมัยโชซอนเลย"
        }
      }
    ],

    fallback: {
      en: "Hmm, that one is beyond this offline demo, friend. Right now I only know a few survival topics. Tap a suggested question or open a survival card, and I’ll do my best. In an emergency, call 112 (police) or 119 (fire and ambulance).",
      es: "Mmm, esa pregunta se escapa de esta demo sin conexión. Por ahora solo conozco algunos temas básicos de supervivencia. Toca una de las preguntas sugeridas o abre una tarjeta, y haré lo que pueda. En una emergencia, llama al 112 (policía) o al 119 (bomberos y ambulancia).",
      id: "Hmm, pertanyaan itu di luar kemampuan demo offline ini. Untuk sekarang saya baru tahu beberapa topik dasar bertahan di Korea. Silakan ketuk salah satu pertanyaan saran atau buka kartu, ya. Dalam keadaan darurat, hubungi 112 (polisi) atau 119 (pemadam kebakaran dan ambulans).",
      ja: "うーん、その質問はこのオフラインデモではまだ答えられません。今は旅のサバイバル知識をいくつか知っているだけなんです。下の質問例をタップするか、カードを開いてみてください。緊急時は112（警察）か119（消防・救急）へ。",
      th: "อืม คำถามนี้เกินความสามารถของเดโมแบบออฟไลน์นี้ครับ ตอนนี้ผมรู้แค่เรื่องเอาตัวรอดพื้นฐานไม่กี่เรื่อง ลองแตะคำถามแนะนำหรือเปิดการ์ดดูนะครับ กรณีฉุกเฉิน โทร 112 (ตำรวจ) หรือ 119 (ดับเพลิงและรถพยาบาล)"
    }
  }
};
