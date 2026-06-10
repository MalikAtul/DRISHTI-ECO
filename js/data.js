/* ============================================================
   दृष्टि · PROJECT DRISHTI — data.js
   All strings (EN + HI), ISL vocabulary, hardware manifests.
   Designed & engineered by Atul Malik, 16 — Gohana, Haryana.
   ============================================================ */
(function () {
  'use strict';
  window.D = window.D || {};

  /* ---------- bilingual dictionary ---------- */
  D.STRINGS = {
    /* overture */
    ov1:    { en: 'Close your eyes.', hi: 'अपनी आँखें बंद कीजिए।' },
    ov2:    { en: 'Now imagine they never open again.', hi: 'अब सोचिए — वे फिर कभी न खुलें।' },
    ov3:    { en: 'For 70,000,000 Indians, this is not imagination.', hi: 'सात करोड़ भारतीयों के लिए यह कल्पना नहीं — रोज़ की हक़ीक़त है।' },
    ov4:    { en: 'it means “vision”', hi: 'अर्थ — “देख पाने की शक्ति”' },
    ovskip: { en: 'skip →', hi: 'आगे बढ़ें →' },

    /* nav */
    'nav.kai':     { en: 'KAI Locket', hi: 'KAI लॉकेट' },
    'nav.gloves':  { en: 'Smart Gloves', hi: 'स्मार्ट दस्ताने' },
    'nav.signs':   { en: 'ISL Signs', hi: 'इशारे' },
    'nav.journey': { en: 'Journey', hi: 'सफ़र' },
    'nav.creator': { en: 'Creator', hi: 'निर्माता' },
    'nav.demo':    { en: 'Demo', hi: 'प्रस्तुति' },
    'demo.badge':  { en: 'PRESENTATION MODE — press Esc to exit, Space to pause', hi: 'प्रस्तुति मोड — बाहर निकलने के लिए Esc, रोकने के लिए Space' },

    /* hero */
    'hero.kicker': { en: 'Manak Inspire 2026 · Gohana, Haryana', hi: 'मानक इंस्पायर 2026 · गोहाना, हरियाणा' },
    'hero.tag':    { en: 'Vision, engineered at sixteen — for the seventy million India forgot.', hi: 'सोलह साल की उम्र में बनाई गई दृष्टि — उन सात करोड़ के लिए, जिन्हें दुनिया भूल गई।' },
    'hero.scroll': { en: 'scroll', hi: 'नीचे चलिए' },

    /* sight */
    'sight.kicker': { en: 'The first darkness', hi: 'पहला अंधेरा' },
    'sight.title':  { en: 'She cannot see the note in her own hand.', hi: 'अपने ही हाथ का नोट, वह देख नहीं सकती।' },
    'sight.body':   { en: 'A woman walks to the market. There is a note in her hand. It might be ₹10. It might be ₹500. She cannot tell. So she does the only thing she can — she holds it out and trusts a stranger. Every purchase. Every day. Her independence ends at her fingertips.', hi: 'एक महिला बाज़ार जाती है। हाथ में एक नोट है। शायद ₹10 का। शायद ₹500 का। वह बता नहीं सकती। इसलिए वह वही करती है जो कर सकती है — नोट आगे बढ़ाकर एक अजनबी पर भरोसा। हर ख़रीद पर। हर दिन। उसकी आज़ादी उसकी उँगलियों पर आकर ख़त्म हो जाती है।' },
    'sight.note':   { en: 'to her, identical', hi: 'उसके लिए — एक जैसे' },
    'sight.note2':  { en: 'to her, identical', hi: 'उसके लिए — एक जैसे' },
    'sight.hint':   { en: 'move your cursor over the paragraph — this is how she reads the world: one small circle of certainty at a time', hi: 'पैराग्राफ़ पर कर्सर घुमाइए — वह दुनिया ऐसे ही पढ़ती है: एक बार में बस एक छोटा-सा दायरा' },

    /* sound */
    'sound.kicker':  { en: 'The long silence', hi: 'लंबी ख़ामोशी' },
    'sound.title':   { en: 'His hands speak beautifully. No one is listening.', hi: 'उसके हाथ ख़ूबसूरती से बोलते हैं। सुनता कोई नहीं।' },
    'sound.body':    { en: 'A boy sits in the middle row of a classroom. His hands speak in full sentences — jokes, answers, questions. But no one in the room knows the language of his hands. He has been silent his entire life, in a world that never stops talking.', hi: 'एक लड़का क्लास की बीच वाली क़तार में बैठा है। उसके हाथ पूरे वाक्यों में बोलते हैं — मज़ाक़, जवाब, सवाल। पर कमरे में कोई उसके हाथों की भाषा नहीं जानता। आवाज़ों से भरी इस दुनिया में, वह पूरी ज़िंदगी ख़ामोश रहा है।' },
    'sound.caption': { en: 'This room is full of sound. For him, the line has always been flat.', hi: 'यह कमरा आवाज़ों से भरा है। उसके लिए यह रेखा हमेशा सीधी रही है।' },

    /* divide */
    'divide.kicker': { en: 'The market failure', hi: 'बाज़ार की नाकामी' },
    'divide.title':  { en: 'Help exists. Just not for them.', hi: 'मदद मौजूद है। बस उनके लिए नहीं।' },
    'divide.themh':  { en: 'Assistive tech today', hi: 'आज की सहायक तकनीक' },
    'divide.them1':  { en: 'Speaks English', hi: 'अंग्रेज़ी बोलती है' },
    'divide.them2':  { en: 'Needs the internet', hi: 'इंटरनेट माँगती है' },
    'divide.them3':  { en: 'Built for the West', hi: 'पश्चिम के लिए बनी है' },
    'divide.them4':  { en: "Costs a farmer's year", hi: 'क़ीमत — एक किसान की साल भर की कमाई' },
    'divide.vs':     { en: 'vs', hi: 'बनाम' },
    'divide.us1':    { en: 'Speaks Hindi', hi: 'हिंदी बोलती है' },
    'divide.us2':    { en: 'Fully offline', hi: 'पूरी तरह ऑफ़लाइन' },
    'divide.us3':    { en: 'Built in Haryana', hi: 'हरियाणा में बनी' },
    'divide.us4':    { en: '96% cheaper', hi: '96% सस्ती' },
    'divide.punch':  { en: 'So a sixteen-year-old from Gohana decided to build it himself.', hi: 'तो गोहाना के एक सोलह साल के लड़के ने तय किया — वह इसे ख़ुद बनाएगा।' },

    /* kai */
    'kai.kicker': { en: 'Product 01 — for eyes that cannot see', hi: 'उत्पाद 01 — उन आँखों के लिए जो देख नहीं सकतीं' },
    'kai.title':  { en: '— vision you wear', hi: '— गले में पहनी हुई दृष्टि' },
    'kai.s0h':    { en: 'A locket that watches the world for you', hi: 'एक लॉकेट, जो आपके लिए दुनिया देखता है' },
    'kai.s0p':    { en: 'It hangs at the chest — exactly where sight would look. Inside: an eye, an ear, a voice, and a window.', hi: 'यह सीने पर टिकता है — ठीक वहीं, जहाँ से नज़र दुनिया देखती। भीतर: एक आँख, एक कान, एक आवाज़, और एक खिड़की।' },
    'kai.s1h':    { en: 'Say the word', hi: 'बस एक शब्द कहिए' },
    'kai.s1who':  { en: 'Her:', hi: 'वह:' },
    'kai.latency':{ en: 'glance → Hindi voice', hi: 'नज़र → हिंदी आवाज़' },
    'kai.s2h':    { en: 'The note, finally certain', hi: 'नोट — अब पक्का यक़ीन' },
    'kai.s2p':    { en: 'No stranger required. Not today, not ever again.', hi: 'अब किसी अजनबी की ज़रूरत नहीं। न आज, न फिर कभी।' },
    'kai.s3h':    { en: 'She pays. Herself.', hi: 'वह ख़ुद भुगतान करती है।' },
    'kai.s3p':    { en: 'Any UPI QR code, read aloud in under half a second.', hi: 'कोई भी UPI QR कोड — आधे सेकंड से कम में, ज़ुबान पर।' },
    'kai.s4h':    { en: 'For ears that cannot hear, the back is a window', hi: 'जो कान सुन नहीं सकते, उनके लिए पीठ पर एक खिड़की है' },
    'kai.s4who':  { en: 'Teacher:', hi: 'टीचर:' },
    'kai.s4p':    { en: 'The rear screen writes down the world in real time. The voice travels through bone, so real sounds stay open.', hi: 'पीछे की स्क्रीन दुनिया को उसी पल लिख देती है। आवाज़ हड्डी से होकर पहुँचती है — असली आवाज़ों का रास्ता खुला रहता है।' },
    'kai.s5h':    { en: 'Nine honest components. ₹8,000.', hi: 'नौ ईमानदार पुर्ज़े। ₹8,000।' },
    'kai.s5p':    { en: '85 × 75 × 27 mm, 3D-printed in Gohana. The locket senses; a Raspberry Pi 4 in the pocket thinks. No internet anywhere.', hi: '85 × 75 × 27 मिमी, गोहाना में 3D-प्रिंटेड। लॉकेट महसूस करता है; जेब में रखा Raspberry Pi 4 सोचता है। इंटरनेट कहीं नहीं।' },

    /* gloves */
    'gl.kicker': { en: 'Product 02 — for hands that already speak', hi: 'उत्पाद 02 — उन हाथों के लिए जो पहले से बोलते हैं' },
    'gl.title0': { en: 'Smart Gloves', hi: 'स्मार्ट दस्ताने' },
    'gl.title':  { en: '— a voice for the hands', hi: '— हाथों को मिली आवाज़' },
    'gl.s0h':    { en: 'Two gloves. Fourteen numbers. One voice.', hi: 'दो दस्ताने। चौदह आँकड़े। एक आवाज़।' },
    'gl.s0p':    { en: 'Four flex sensors along the fingers of each hand. A gyroscope on each wrist. Together they paint a precise mathematical portrait of every sign.', hi: 'हर हाथ की उँगलियों पर चार फ्लेक्स सेंसर। हर कलाई पर एक जायरोस्कोप। मिलकर ये हर इशारे की एक सटीक गणितीय तस्वीर बनाते हैं।' },
    'gl.s1h':    { en: 'Fifty portraits per second', hi: 'हर सेकंड, पचास तस्वीरें' },
    'gl.s1p':    { en: 'Every bend of every finger, measured fifty times a second — to the degree.', hi: 'हर उँगली का हर मोड़ — सेकंड में पचास बार, डिग्री तक नापा हुआ।' },
    'gl.s2h':    { en: 'He signs “पानी”', hi: 'वह इशारे में कहता है — “पानी”' },
    'gl.s2p':    { en: 'Water. A word he has said with his hands ten thousand times, and no one ever heard.', hi: 'पानी। एक शब्द जो उसने हाथों से दस हज़ार बार कहा — और किसी ने कभी नहीं सुना।' },
    'gl.s3h':    { en: 'Finger → chip → air', hi: 'उँगली → चिप → हवा' },
    'gl.s3p':    { en: 'The fourteen numbers travel over WiFi to a laptop nearby.', hi: 'चौदह आँकड़े WiFi पर सफ़र करके पास रखे लैपटॉप तक पहुँचते हैं।' },
    'gl.s4h':    { en: 'The forest decides', hi: 'जंगल फ़ैसला करता है' },
    'gl.s4p':    { en: 'A RandomForest classifier, trained on 1,500 of his gestures, recognises the portrait.', hi: 'उसके 1,500 इशारों पर सीखा RandomForest एल्गोरिद्म उस तस्वीर को पहचान लेता है।' },
    'gl.s5h':    { en: 'The classroom hears him for the first time', hi: 'क्लास उसे पहली बार सुनती है' },
    'gl.s5who':  { en: 'Speaker:', hi: 'स्पीकर:' },
    'gl.st1':    { en: 'ISL signs', hi: 'इशारे' },
    'gl.st2':    { en: 'accuracy', hi: 'सटीकता' },
    'gl.st3':    { en: 'to voice', hi: 'आवाज़ तक' },

    /* together */
    'tg.kicker': { en: 'When both exist', hi: 'जब दोनों साथ हों' },
    'tg.sub':    { en: 'Two silences. One bridge.', hi: 'दो चुप्पियाँ। एक पुल।' },
    'tg.her':    { en: 'she cannot see', hi: 'वह देख नहीं सकतीं' },
    'tg.him':    { en: 'he cannot hear', hi: 'वह सुन नहीं सकता' },
    'tg.body':   { en: 'In one house in Haryana, a grandmother who cannot see sits beside a grandson who cannot hear. He signs — the gloves speak — she hears him. She speaks — the locket writes — he reads her. They have lived in the same room for thirteen years. They met today.', hi: 'हरियाणा के एक घर में, एक दादी जो देख नहीं सकतीं, उस पोते के पास बैठी हैं जो सुन नहीं सकता। वह इशारा करता है — दस्ताने बोलते हैं — दादी उसे सुनती हैं। दादी बोलती हैं — लॉकेट लिख देता है — वह उन्हें पढ़ लेता है। तेरह साल वे एक ही कमरे में रहे। मिले — आज हैं।' },

    /* numbers */
    'num.kicker': { en: 'The numbers that matter', hi: 'वे आँकड़े जो मायने रखते हैं' },
    'num.n1': { en: 'Indians with disabilities — more people than the United Kingdom', hi: 'विकलांग भारतीय — पूरे ब्रिटेन की आबादी से ज़्यादा' },
    'num.n2': { en: 'complete cost — 96% below imported devices', hi: 'कुल क़ीमत — विदेशी उपकरणों से 96% कम' },
    'num.n3': { en: 'Indian Sign Language signs, growing weekly', hi: 'भारतीय सांकेतिक भाषा के इशारे — हर हफ़्ते बढ़ते हुए' },
    'num.n4': { en: 'from glance or gesture to a Hindi voice', hi: 'नज़र या इशारे से हिंदी आवाज़ तक' },
    'num.s1': { en: 'sign accuracy', hi: 'इशारों की सटीकता' },
    'num.s2': { en: 'sensor sampling', hi: 'सेंसर सैंपलिंग' },
    'num.s3': { en: 'training gestures', hi: 'सीखने के नमूने' },
    'num.s4': { en: 'internet required', hi: 'इंटरनेट ज़रूरी' },

    /* architecture */
    'arch.kicker': { en: 'How it thinks', hi: 'यह सोचता कैसे है' },
    'arch.title':  { en: 'No magic. Just honest engineering.', hi: 'कोई जादू नहीं। बस ईमानदार इंजीनियरिंग।' },
    'arch.kai':    { en: 'the seeing pipeline', hi: 'देखने का रास्ता' },
    'arch.gl':     { en: 'the speaking pipeline', hi: 'बोलने का रास्ता' },
    'arch.note':   { en: 'Every model runs on hardware you can hold. Nothing leaves the room. The internet is optional, never assumed.', hi: 'हर मॉडल ऐसी मशीन पर चलता है जो हथेली में आ जाए। कुछ भी कमरे से बाहर नहीं जाता। इंटरनेट एक विकल्प है — कभी शर्त नहीं।' },

    /* signs */
    'signs.kicker':  { en: 'The vocabulary', hi: 'शब्दकोश' },
    'signs.title':   { en: '44 signs the gloves already speak', hi: '44 इशारे, जिन्हें दस्ताने बोलना सीख चुके हैं' },
    'signs.sub':     { en: 'Touch a word — see its sensor portrait, hear its voice.', hi: 'किसी शब्द को छुइए — उसकी सेंसर-तस्वीर देखिए, उसकी आवाज़ सुनिए।' },
    'signs.legend1': { en: '8 flex channels', hi: '8 फ्लेक्स चैनल' },
    'signs.legend2': { en: '6 motion channels', hi: '6 गति चैनल' },
    'signs.speak':   { en: '▶ hear it speak', hi: '▶ आवाज़ सुनिए' },

    /* journey */
    'jr.kicker': { en: 'The journey', hi: 'सफ़र' },
    'jr.title':  { en: 'From Gohana to Japan.', hi: 'गोहाना से जापान तक।' },
    'jr.note':   { en: 'Selected at School and Block level. District is next. The road ends at the Sakura Science Programme, Japan.', hi: 'स्कूल और ब्लॉक स्तर पर चयनित। अगला पड़ाव — ज़िला। यह रास्ता जापान के सकुरा साइंस प्रोग्राम पर जाकर ख़त्म होता है।' },

    /* creator */
    'cr.kicker': { en: 'Built by one person', hi: 'एक इंसान ने बनाया' },
    'cr.meta':   { en: '16 · Class 11 · Holy Family Convent School, Gohana, Haryana', hi: '16 वर्ष · कक्षा 11 · होली फ़ैमिली कॉन्वेंट स्कूल, गोहाना, हरियाणा' },
    'cr.line':   { en: 'No team. No lab. No funding. A bedroom in Gohana, a soldering iron, and a refusal to look away.', hi: 'न टीम। न लैब। न फ़ंडिंग। गोहाना का एक कमरा, एक सोल्डरिंग आयरन — और नज़र न फेरने की ज़िद।' },
    'cr.projh':  { en: 'Current projects', hi: 'मौजूदा प्रोजेक्ट' },

    /* footer */
    'ft.sub':    { en: 'Draw here with your cursor. Your light stays on this page — like this project, it does not switch off.', hi: 'यहाँ कर्सर से लिखिए। आपकी रोशनी इसी पन्ने पर रह जाएगी — इस प्रोजेक्ट की तरह, यह बुझती नहीं।' },
    'ft.count':  { en: 'lights left behind so far', hi: 'रोशनियाँ अब तक छोड़ी जा चुकी हैं' },
    'ft.credit': { en: 'दृष्टि · Project DRISHTI — designed, engineered & coded by Atul Malik, 16. Gohana, Haryana, India. Built for Manak Inspire 2026 with ₹0 and sleepless nights.', hi: 'दृष्टि · प्रोजेक्ट दृष्टि — डिज़ाइन, इंजीनियरिंग और कोड: अतुल मलिक, 16 वर्ष। गोहाना, हरियाणा, भारत। मानक इंस्पायर 2026 के लिए — ₹0 और रातों की नींद से बना।' },
    'ft.small':  { en: 'Runs fully offline · no trackers · no servers — Three.js (MIT), Tiro Devanagari Hindi, Noto Sans Devanagari & Space Grotesk (SIL OFL)', hi: 'पूरी तरह ऑफ़लाइन चलता है · न ट्रैकर, न सर्वर — Three.js (MIT), तिरो देवनागरी हिंदी, नोटो संस देवनागरी और स्पेस ग्रोटेस्क (SIL OFL)' },

    /* typed lines used by scenes */
    'type.scene':   { en: 'सामने एक व्यक्ति खड़ा है, पीछे एक दुकान है।', hi: 'सामने एक व्यक्ति खड़ा है, पीछे एक दुकान है।' },
    'type.note':    { en: 'पाँच सौ रुपये।', hi: 'पाँच सौ रुपये।' },
    'type.qr':      { en: 'Paytm — Rohit Medical Store — ₹240।', hi: 'Paytm — रोहित मेडिकल स्टोर — ₹240।' },
    'type.caption': { en: 'कल टेस्ट है — पेज चालीस पढ़ कर आना।', hi: 'कल टेस्ट है — पेज चालीस पढ़ कर आना।' },
    'type.pani':    { en: '“पानी”', hi: '“पानी”' }
  };

  /* ---------- KAI locket — exploded-view manifest ---------- */
  D.KAI_PARTS = [
    { id: 'pizero',  en: 'Raspberry Pi Zero 2WH', hi: 'संदेशवाहक', role_en: 'the messenger', dir: [-1.45,  0.6,  0.15] },
    { id: 'camera',  en: 'Pi Camera Module v2',   hi: 'आँख',       role_en: 'the eye',       dir: [ 0.0,   1.25, 0.7] },
    { id: 'mic',     en: 'INMP441 I2S mic',       hi: 'कान',       role_en: 'the ear',       dir: [ 1.25,  0.95, 0.2] },
    { id: 'screen',  en: 'ILI9341 2.8″ display',  hi: 'खिड़की',     role_en: 'the window',    dir: [ 0.0,  -0.15,-1.7] },
    { id: 'amp',     en: 'PAM8403 amplifier',     hi: 'साँस',      role_en: 'the breath',    dir: [-1.6,  -0.35, 0.3] },
    { id: 'bone',    en: 'Bone-conduction speaker',hi: 'आवाज़',     role_en: 'the voice',     dir: [ 1.35, -0.28, 0.25] },
    { id: 'tp4056',  en: 'TP4056 charger',        hi: 'रखवाला',    role_en: 'the guardian',  dir: [-1.15, -1.2,  0.2] },
    { id: 'boost',   en: 'MT3608 5V boost',       hi: 'चिंगारी',    role_en: 'the spark',     dir: [ 1.15, -1.2,  0.2] },
    { id: 'lipo',    en: '2000 mAh LiPo',         hi: 'दम',        role_en: 'the stamina',   dir: [ 0.0,  -1.62, 0.5] }
  ];

  /* ---------- KAI brain (Pi 4) stack ---------- */
  D.KAI_BRAIN = [
    { tech: 'YOLOv8 Nano',      en: 'it recognises',  hi: 'पहचानता है' },
    { tech: 'MobileNetV2 TFLite', en: 'it counts money', hi: 'नोट गिनता है' },
    { tech: 'OpenCV',           en: 'it reads QR',    hi: 'QR पढ़ता है' },
    { tech: 'Vosk (हिंदी)',      en: 'it listens',     hi: 'सुनता है' },
    { tech: 'Gemini API*',      en: 'it converses',   hi: 'बात करता है' },
    { tech: 'FastAPI',          en: 'it connects',    hi: 'जोड़ता है' }
  ];

  /* ---------- architecture pipelines ---------- */
  D.ARCH_KAI = [
    { hi: 'आँख',    en: 'it sees',    tech: 'Pi Camera v2 · 1080p' },
    { hi: 'संदेश',  en: 'it sends',   tech: 'Pi Zero 2WH → WiFi' },
    { hi: 'दिमाग़',  en: 'it thinks',  tech: 'Pi 4 · YOLOv8n · MobileNetV2 · OpenCV · Vosk · Gemini · FastAPI' },
    { hi: 'आवाज़',  en: 'it speaks',  tech: 'bone conduction · हिंदी' },
    { hi: 'खिड़की',  en: 'it writes',  tech: 'ILI9341 live captions' }
  ];
  D.ARCH_GLOVES = [
    { hi: 'उँगलियाँ', en: 'they feel',    tech: '8 × flex + 2 × MPU6050 · 50 Hz' },
    { hi: 'अनुवाद',  en: 'it digitises', tech: 'ADS1115 → ESP32' },
    { hi: 'हवा',     en: 'it travels',   tech: 'WiFi · 14 channels' },
    { hi: 'जंगल',    en: 'it decides',   tech: 'RandomForest · 1,500 samples · 82%+' },
    { hi: 'आवाज़',   en: 'it speaks',    tech: 'speaker · हिंदी · <400 ms' }
  ];

  /* ---------- ISL vocabulary (44) ---------- */
  D.SIGNS = [
    { hi: 'नमस्ते',  en: 'hello' },     { hi: 'धन्यवाद', en: 'thank you' },
    { hi: 'पानी',   en: 'water' },     { hi: 'खाना',   en: 'food' },
    { hi: 'मदद',    en: 'help' },      { hi: 'हाँ',     en: 'yes' },
    { hi: 'नहीं',    en: 'no' },        { hi: 'माँ',     en: 'mother' },
    { hi: 'पिताजी',  en: 'father' },    { hi: 'भाई',    en: 'brother' },
    { hi: 'बहन',    en: 'sister' },    { hi: 'दोस्त',   en: 'friend' },
    { hi: 'परिवार', en: 'family' },    { hi: 'घर',     en: 'home' },
    { hi: 'स्कूल',   en: 'school' },    { hi: 'किताब',  en: 'book' },
    { hi: 'पढ़ना',   en: 'to read' },   { hi: 'लिखना',  en: 'to write' },
    { hi: 'खेलना',  en: 'to play' },   { hi: 'काम',    en: 'work' },
    { hi: 'पैसा',   en: 'money' },     { hi: 'बाज़ार',  en: 'market' },
    { hi: 'दरवाज़ा', en: 'door' },      { hi: 'बैठिए',   en: 'sit' },
    { hi: 'आइए',    en: 'come' },      { hi: 'जाइए',   en: 'go' },
    { hi: 'रुकिए',   en: 'wait' },      { hi: 'सुनिए',   en: 'listen' },
    { hi: 'देखिए',   en: 'look' },      { hi: 'बोलिए',   en: 'speak' },
    { hi: 'दर्द',    en: 'pain' },      { hi: 'डॉक्टर',  en: 'doctor' },
    { hi: 'दवाई',   en: 'medicine' },  { hi: 'समय',    en: 'time' },
    { hi: 'आज',     en: 'today' },     { hi: 'कल',     en: 'tomorrow' },
    { hi: 'सुबह',   en: 'morning' },   { hi: 'रात',    en: 'night' },
    { hi: 'अच्छा',   en: 'good' },      { hi: 'बुरा',    en: 'bad' },
    { hi: 'प्यार',   en: 'love' },      { hi: 'ख़ुश',    en: 'happy' },
    { hi: 'उदास',   en: 'sad' },       { hi: 'सपना',   en: 'dream' }
  ];

  /* ---------- journey stations ---------- */
  D.JOURNEY = [
    { en: 'School',        hi: 'स्कूल',        sub_en: 'selected ✓',          sub_hi: 'चयनित ✓',           state: 'done', at: 0.03 },
    { en: 'Block',         hi: 'ब्लॉक',        sub_en: 'selected ✓',          sub_hi: 'चयनित ✓',           state: 'done', at: 0.21 },
    { en: 'District',      hi: 'ज़िला',        sub_en: 'you are here',        sub_hi: 'आप यहाँ हैं',        state: 'next', at: 0.41 },
    { en: 'State',         hi: 'राज्य',        sub_en: 'Haryana',             sub_hi: 'हरियाणा',           state: 'todo', at: 0.61 },
    { en: 'National',      hi: 'राष्ट्रीय',      sub_en: 'India',               sub_hi: 'भारत',             state: 'todo', at: 0.80 },
    { en: 'International', hi: 'अंतर्राष्ट्रीय',  sub_en: 'Sakura Science · Japan', sub_hi: 'सकुरा साइंस · जापान', state: 'todo', at: 0.975 }
  ];

  /* ---------- creator ---------- */
  D.SKILLS = [
    { en: 'Robotics', hi: 'रोबोटिक्स' },
    { en: 'Machine Learning', hi: 'मशीन लर्निंग' },
    { en: 'Embedded Systems', hi: 'एम्बेडेड सिस्टम' },
    { en: 'Hardware Design', hi: 'हार्डवेयर डिज़ाइन' },
    { en: 'Artificial Intelligence', hi: 'आर्टिफ़िशियल इंटेलिजेंस' },
    { en: 'Drones', hi: 'ड्रोन' }
  ];
  D.PROJECTS = [
    { n: '01', en: 'Project DRISHTI', hi: 'प्रोजेक्ट दृष्टि', note_en: 'you are looking at it', note_hi: 'आप इसे ही देख रहे हैं', live: true },
    { n: '02', en: 'SpatialOS', hi: 'SpatialOS', note_en: 'in development', note_hi: 'निर्माणाधीन' },
    { n: '03', en: '1:10 Scale Model Rocket', hi: '1:10 स्केल मॉडल रॉकेट', note_en: 'in development', note_hi: 'निर्माणाधीन' },
    { n: '04', en: 'Interceptor Drones', hi: 'इंटरसेप्टर ड्रोन', note_en: 'in development', note_hi: 'निर्माणाधीन' },
    { n: '05', en: 'Swarm Tackling Drone', hi: 'स्वार्म टैकलिंग ड्रोन', note_en: 'in development', note_hi: 'निर्माणाधीन' },
    { n: '06', en: '██████████', hi: '██████████', note_en: 'classified', note_hi: 'गोपनीय', secret: true },
    { n: '07', en: '████████', hi: '████████', note_en: 'classified', note_hi: 'गोपनीय', secret: true }
  ];
})();
