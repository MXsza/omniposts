// Lightweight template catalog metadata — ZERO base64!
// Template HTML files are lazy-loaded from templates/<id>.html ONLY when opened.
const TEMPLATES = [
  {
    "id": "qasr_crystal",
    "addedAt": "2026-12-18",
    "category": "wedding",
    "nameAr": "قصر الكريستال والورود",
    "nameEn": "Crystal & Roses Palace",
    "cover": "assets/img/qasr_crystal/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#5C1D32",
      "bg2": "#FCF8F2",
      "accent": "#C49B55",
      "textColor": "#3B282E"
    },
    "sampleName1": "يوسف",
    "sampleName2": "مريم",
    "previewUrl": "qasr-crystal/index.html",
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Medallion Initials",
        "def": "ي · م"
      },
      {
        "id": "eyebrow",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Blessing",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "subtitle",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لمشاركتهما أجمل ليالي العمر"
      },
      {
        "id": "name1",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "يوسف",
        "req": true
      },
      {
        "id": "name2",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "اسم العروسة",
        "labelEn": "Bride Name",
        "def": "مريم",
        "req": true
      },
      {
        "id": "families",
        "groupAr": "المحتوى والعائلات",
        "groupEn": "Content & Families",
        "type": "text",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Families",
        "def": "عائلتا الأستاذ طارق المنصور والأستاذ كريم الشافعي"
      },
      {
        "id": "message",
        "groupAr": "المحتوى والعائلات",
        "groupEn": "Content & Families",
        "type": "textarea",
        "labelAr": "نص الدعوة",
        "labelEn": "Invitation Message",
        "def": "في ليلة يزينها النور والفرح والورد، يسعدنا أن تكونوا معنا شاهدين على فرحتنا."
      },
      {
        "id": "gratitudeText",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "عبارة الترحيب والامتنان",
        "labelEn": "Gratitude Note",
        "def": "بكل الحب والامتنان، نسعد بحضوركم الكريم لنحتفل معاً ببداية حياتنا الجديدة."
      },
      {
        "id": "datetime",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Date & Time",
        "def": "2026-12-26T20:00",
        "req": true
      },
      {
        "id": "venue",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "اسم القاعة / الفندق",
        "labelEn": "Venue Name",
        "def": "قاعة البلازا الكبرى — فندق الفورسيزونز",
        "req": true
      },
      {
        "id": "venueAddr",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "المدينة والعنوان",
        "labelEn": "City & Address",
        "def": "القاهرة — جاردن سيتي، كورنيش النيل"
      },
      {
        "id": "storyTitle",
        "groupAr": "حكايتنا والتفاصيل",
        "groupEn": "Story & Details",
        "type": "text",
        "labelAr": "عنوان فقرة الحكاية",
        "labelEn": "Story Title",
        "def": "حكاية فرحتنا"
      },
      {
        "id": "storyText",
        "groupAr": "حكايتنا والتفاصيل",
        "groupEn": "Story & Details",
        "type": "textarea",
        "labelAr": "نص حكاية العروسين",
        "labelEn": "Story Text",
        "def": "بدأت حكايتنا بابتسامة عابرة وصدفة جميلة جمعت قلبين على المودة والاحترام، واليوم نكتب معاً أجمل فصل في قصة العمر."
      },
      {
        "id": "mapUrl",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "url",
        "labelAr": "رابط خرائط Google",
        "labelEn": "Google Maps Link",
        "def": ""
      },
      {
        "id": "schedule",
        "groupAr": "البرنامج والتفاصيل",
        "groupEn": "Schedule & Rules",
        "type": "textarea",
        "labelAr": "برنامج السهرة",
        "labelEn": "Schedule",
        "def": "٨:٠٠ م - استقبال الضيوف\n٨:٤٥ م - زفة العروسين\n٩:٣٠ م - التهاني والصور\n١٠:١٥ م - العشاء والتورتة"
      },
      {
        "id": "rules",
        "groupAr": "البرنامج والتفاصيل",
        "groupEn": "Schedule & Rules",
        "type": "textarea",
        "labelAr": "تفاصيل الحضور",
        "labelEn": "Rules",
        "def": "الدعوة خاصة\nالالتزام بموعد الزفة\nنرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "البرنامج والتفاصيل",
        "groupEn": "Schedule & Rules",
        "type": "text",
        "labelAr": "إرشادات اللبس (Dress Code)",
        "labelEn": "Dress Code",
        "def": "إطلالة رسمية أنيقة بدرجات العاجي والشامبين والوردي الدافئ والعنابي."
      },
      {
        "id": "accent",
        "groupAr": "الألوان والخطوط والصور",
        "groupEn": "Colors, Fonts & Media",
        "type": "color",
        "labelAr": "اللون الأساسي للكرت والميدالية",
        "labelEn": "Primary Color",
        "def": "#5C1D32"
      },
      {
        "id": "goldAccent",
        "groupAr": "الألوان والخطوط والصور",
        "groupEn": "Colors, Fonts & Media",
        "type": "color",
        "labelAr": "لون الزخارف والفواصل الذهبي",
        "labelEn": "Decorative Gold Accent",
        "def": "#C49B55"
      },
      {
        "id": "textColor",
        "groupAr": "الألوان والخطوط والصور",
        "groupEn": "Colors, Fonts & Media",
        "type": "color",
        "labelAr": "لون النصوص الثانوي",
        "labelEn": "Secondary Text Color",
        "def": "#3B282E"
      },
      {
        "id": "photoFile",
        "groupAr": "الألوان والخطوط والصور",
        "groupEn": "Colors, Fonts & Media",
        "type": "image",
        "labelAr": "صورة العروسين",
        "labelEn": "Couple Photo",
        "def": "",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "storyImage",
        "groupAr": "الألوان والخطوط والصور",
        "groupEn": "Colors, Fonts & Media",
        "type": "image",
        "labelAr": "صورة فقرة الحكاية",
        "labelEn": "Story Photo",
        "hintAr": "المقاس المقترح: ⁦760×540⁩ بكسل (≈1.4:1 أفقي)",
        "hintEn": "Suggested size: ⁦760×540⁩ px (≈1.4:1 landscape)"
      },
      {
        "id": "bgFile",
        "groupAr": "الألوان والخطوط والصور",
        "groupEn": "Colors, Fonts & Media",
        "type": "image",
        "labelAr": "خلفية الدعوة",
        "labelEn": "Background Image",
        "def": "",
        "hintAr": "المقاس المقترح: ⁦756×1344⁩ بكسل (9:16 رأسي)",
        "hintEn": "Suggested size: ⁦756×1344⁩ px (9:16 portrait)"
      },
      {
        "id": "detailsStripImage",
        "groupAr": "الألوان والخطوط والصور",
        "groupEn": "Colors, Fonts & Media",
        "type": "image",
        "labelAr": "صورة القاعة / شريط التفاصيل",
        "labelEn": "Details Strip Photo",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "songUrl",
        "groupAr": "الصوت والتواصل والتوقيع",
        "groupEn": "Audio & Credit",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Audio URL",
        "def": ""
      },
      {
        "id": "songFile",
        "groupAr": "الصوت والتواصل والتوقيع",
        "groupEn": "Audio & Credit",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Audio File Upload",
        "def": ""
      },
      {
        "id": "phone",
        "groupAr": "الصوت والتواصل والتوقيع",
        "groupEn": "Audio & Credit",
        "type": "text",
        "labelAr": "رقم تواصل العميل",
        "labelEn": "Client Phone",
        "def": ""
      },
      {
        "id": "studioBrand",
        "groupAr": "الصوت والتواصل والتوقيع",
        "groupEn": "Audio & Credit",
        "type": "text",
        "labelAr": "اسم / توقيع المصمم (أسفل الدعوة)",
        "labelEn": "Designer Credit",
        "def": ""
      }
    ],
    "file": "templates/qasr_crystal.html"
  },
  {
    "id": "layla_zomorod",
    "addedAt": "2026-12-18",
    "category": "wedding",
    "nameAr": "ليلة الزمرد الملكي",
    "nameEn": "Royal Emerald Arch",
    "descAr": "قوس زمردي ملكي وذهب عتيق مع زهور بيضاء وإضاءة قصر فاخرة",
    "descEn": "Royal emerald velvet arch with antique gold and ivory roses",
    "cover": "assets/img/layla_zomorod/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#123C30",
      "bg2": "#FBF8F1",
      "accent": "#C9A45C",
      "textColor": "#22302B"
    },
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Seal Monogram",
        "def": "ع · ن"
      },
      {
        "id": "eyebrow",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Eyebrow",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "name1",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "عمر"
      },
      {
        "id": "name2",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العروسة",
        "labelEn": "Bride Name",
        "def": "نور"
      },
      {
        "id": "subtitle",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لحضور حفل زفافهما الملكي"
      },
      {
        "id": "families",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Families",
        "def": "عائلتا الأستاذ خالد السيد والأستاذ طارق حسن"
      },
      {
        "id": "message",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "نص الدعوة الرئيسي",
        "labelEn": "Invitation Text",
        "def": "في ليلة يزينها النور والبركة، نسعد بدعوتكم لمشاركتنا فرحتنا الكبرى وبداية رحلتنا معاً على المودة والرحمة."
      },
      {
        "id": "gratitudeText",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "عبارة الترحيب والامتنان",
        "labelEn": "Gratitude Note",
        "def": "بكل الحب والامتنان، حضوركم الكريم يُتمّم فرحتنا ويُضيء ليلتنا."
      },
      {
        "id": "datetime",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Event Date & Time",
        "def": "2027-02-14T20:00"
      },
      {
        "id": "venue",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "اسم القاعة / الفندق",
        "labelEn": "Venue Name",
        "def": "قاعة الأوركيد الملكية — فندق مينا هاوس"
      },
      {
        "id": "venueAddr",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "المدينة والعنوان",
        "labelEn": "City & Address",
        "def": "القاهرة — الهرم"
      },
      {
        "id": "mapUrl",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "url",
        "labelAr": "رابط خرائط Google",
        "labelEn": "Google Maps URL"
      },
      {
        "id": "storyTitle",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "عنوان فقرة الحكاية",
        "labelEn": "Story Title",
        "def": "بداية الحكاية"
      },
      {
        "id": "storyText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "نص حكاية العروسين",
        "labelEn": "Story Text",
        "def": "تلاقت خطانا في يومٍ هادئ، ومن لحظتها أيقنّا أن أجمل ما في الحياة أن نتشاركها معاً."
      },
      {
        "id": "schedule",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "برنامج السهرة",
        "labelEn": "Timeline",
        "def": "٨:٠٠ م - استقبال الضيوف والترحيب\n٨:٤٥ م - زفة العروسين ودخول القاعة\n٩:٣٠ م - التهاني والتقاط الصور التذكارية\n١٠:١٥ م - العشاء الفاخر وتقطيع التورتة\n١١:٣٠ م - الفقرة الاحتفالية والختام"
      },
      {
        "id": "rules",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "ملاحظات وتفاصيل الحضور",
        "labelEn": "Rules & Notes",
        "def": "الدعوة خاصة وتشرفنا بمشاركتكم الكريمة\nنرجو التكرم بالحضور في الموعد المحدد لبدء الزفة\nلراحة الجميع، نرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "إرشادات الإطلالة (Dress Code)",
        "labelEn": "Dress Code",
        "def": "إطلالة رسمية أنيقة بدرجات الزمردي والعاجي والذهبي الدافئ."
      },
      
      {
        "id": "accent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "اللون الأساسي للقالب والميدالية",
        "labelEn": "Primary Color",
        "def": "#123C30"
      },
      {
        "id": "goldAccent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون الزخارف والفواصل",
        "labelEn": "Accent Color",
        "def": "#C9A45C"
      },
      {
        "id": "textColor",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون النصوص الثانوي",
        "labelEn": "Body Text Color",
        "def": "#22302B"
      },
      {
        "id": "bgFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "تغيير خلفية الدعوة",
        "labelEn": "Custom Background",
        "hintAr": "المقاس المقترح: ⁦756×1344⁩ بكسل (9:16 رأسي)",
        "hintEn": "Suggested size: ⁦756×1344⁩ px (9:16 portrait)"
      },
      {
        "id": "photoFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة العروسين",
        "labelEn": "Couple Hero Photo",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "gallery1",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ١ (اختياري)",
        "labelEn": "Gallery Photo 1",
        "hintAr": "المقاس المقترح: ⁦760×540⁩ بكسل (≈1.4:1 أفقي)",
        "hintEn": "Suggested size: ⁦760×540⁩ px (≈1.4:1 landscape)"
      },
      {
        "id": "gallery2",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ٢ (اختياري)",
        "labelEn": "Gallery Photo 2",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "songUrl",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Song URL"
      },
      {
        "id": "songFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Upload Audio"
      },
      {
        "id": "phone",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "رقم تواصل العميل",
        "labelEn": "Client Phone"
      },
      {
        "id": "studioBrand",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "اسم / توقيع المصمم (أسفل الدعوة)",
        "labelEn": "Designer Credit"
      }
    ],
    "file": "templates/layla_zomorod.html"
  },
  {
    "id": "harir_kuhli",
    "addedAt": "2026-12-18",
    "category": "wedding",
    "nameAr": "حرير الكحلي والورود",
    "nameEn": "Royal Navy Silk & Roses",
    "descAr": "حرير كحلي ملكي داكن مع ورود وإضاءة ذهبية دافئة",
    "descEn": "Deep royal navy silk with soft roses and warm champagne gold",
    "cover": "assets/img/harir_kuhli/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#E6C891",
      "bg2": "#0D1B30",
      "accent": "#C9A35E",
      "textColor": "#F2ECE2"
    },
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Seal Monogram",
        "def": "ز · ر"
      },
      {
        "id": "eyebrow",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Eyebrow",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "name1",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "زياد"
      },
      {
        "id": "name2",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العروسة",
        "labelEn": "Bride Name",
        "def": "رضوى"
      },
      {
        "id": "subtitle",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لمشاركتهما أجمل ليالي العمر"
      },
      {
        "id": "families",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Families",
        "def": "عائلتا الأستاذ علاء الدين والأستاذ محمد صلاح"
      },
      {
        "id": "message",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "نص الدعوة الرئيسي",
        "labelEn": "Invitation Text",
        "def": "في ليلة تتناغم فيها أنوار الفرح وعبق الورود، يسعدنا تشريفكم لمشاركتنا بداية حياتنا الجديدة على المودة والرحمة."
      },
      {
        "id": "gratitudeText",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "عبارة الترحيب والامتنان",
        "labelEn": "Gratitude Note",
        "def": "بكل الحب والامتنان، حضوركم الكريم يُكمّل فرحتنا."
      },
      {
        "id": "datetime",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Event Date & Time",
        "def": "2027-06-18T20:30"
      },
      {
        "id": "venue",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "اسم القاعة / الفندق",
        "labelEn": "Venue Name",
        "def": "قاعة السرايا الملكية — فندق فورسيزونز"
      },
      {
        "id": "venueAddr",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "المدينة والعنوان",
        "labelEn": "City & Address",
        "def": "القاهرة — جاردن سيتي"
      },
      {
        "id": "mapUrl",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "url",
        "labelAr": "رابط خرائط Google",
        "labelEn": "Google Maps URL"
      },
      {
        "id": "storyTitle",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "عنوان فقرة الحكاية",
        "labelEn": "Story Title",
        "def": "حكايتنا"
      },
      {
        "id": "storyText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "نص حكاية العروسين",
        "labelEn": "Story Text",
        "def": "تلاقت قلوبنا على المودة والصدق، واليوم نكتب معاً أجمل فصل في قصة العمر وسط من نحب."
      },
      {
        "id": "schedule",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "برنامج السهرة",
        "labelEn": "Timeline",
        "def": "٨:٣٠ م - استقبال الضيوف والضيافة الترحيبية\n٩:١٥ م - زفة العروسين ودخول القاعة\n١٠:٠٠ م - التهاني والصور التذكارية\n١٠:٤٥ م - العشاء الفاخر وتقطيع التورتة"
      },
      {
        "id": "rules",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "تفاصيل وملاحظات الحضور",
        "labelEn": "Rules & Notes",
        "def": "الدعوة خاصة وتشرفنا بمشاركتكم الكريمة\nنرجو التكرم بالحضور في موعد بدء الزفة\nلراحة الجميع، نرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "إرشادات الإطلالة (Dress Code)",
        "labelEn": "Dress Code",
        "def": "إطلالة رسمية أنيقة بدرجات الكحلي الملكي والذهبي الدافئ والعاجي."
      },
      {
        "id": "closingMessage",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "الرسالة الختامية",
        "labelEn": "Closing Blessing",
        "def": "اللهم بارك لهما وبارك عليهما واجمع بينهما في خير"
      },
      {
        "id": "accent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون العناوين والميدالية",
        "labelEn": "Primary Color",
        "def": "#E6C891"
      },
      {
        "id": "goldAccent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون الزخارف والفواصل",
        "labelEn": "Accent Color",
        "def": "#C9A35E"
      },
      {
        "id": "textColor",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون النصوص الثانوي",
        "labelEn": "Body Text Color",
        "def": "#F2ECE2"
      },
      {
        "id": "bgFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "تغيير خلفية الدعوة",
        "labelEn": "Custom Background",
        "hintAr": "المقاس المقترح: ⁦756×1344⁩ بكسل (9:16 رأسي)",
        "hintEn": "Suggested size: ⁦756×1344⁩ px (9:16 portrait)"
      },
      {
        "id": "photoFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة العروسين الرئيسية",
        "labelEn": "Hero Photo",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "storyImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة فقرة الحكاية (اختياري)",
        "labelEn": "Story Photo",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "detailsStripImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة القاعة / شريط التفاصيل",
        "labelEn": "Details Strip Photo",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery1",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ١ (اختياري)",
        "labelEn": "Gallery Photo 1",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery2",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ٢ (اختياري)",
        "labelEn": "Gallery Photo 2",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "songUrl",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Song URL"
      },
      {
        "id": "songFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Upload Audio"
      },
      {
        "id": "phone",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "رقم تواصل العميل",
        "labelEn": "Client Phone"
      },
      {
        "id": "studioBrand",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "اسم / توقيع المصمم (أسفل الدعوة)",
        "labelEn": "Designer Credit"
      }
    ],
    "file": "templates/harir_kuhli.html"
  },
  {
    "id": "qasr_al_tawous",
    "addedAt": "2026-12-18",
    "category": "wedding",
    "nameAr": "قصر الطاووس",
    "nameEn": "Peacock Palace",
    "descAr": "فيديو حديقة قصر ملكي بأزرق الطاووس والأخضر الهادئ والذهب الدافئ",
    "descEn": "Live animated royal palace garden with peacock navy, sage green, and warm gold",
    "cover": "assets/img/qasr_al_tawous/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#1F354D",
      "bg2": "#F8F3EA",
      "accent": "#C49B56",
      "textColor": "#2B3B31"
    },
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Seal Monogram",
        "def": "ز · م"
      },
      {
        "id": "eyebrow",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Eyebrow",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "name1",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "زين"
      },
      {
        "id": "name2",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العروسة",
        "labelEn": "Bride Name",
        "def": "ميرا"
      },
      {
        "id": "subtitle",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لمشاركتهما فرحة العمر في رحاب القصر"
      },
      {
        "id": "families",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Families",
        "def": "عائلتا الأستاذ كريم المنصور والأستاذ وائل الشافعي"
      },
      {
        "id": "message",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "نص الدعوة الرئيسي",
        "labelEn": "Invitation Text",
        "def": "في أمسية يملؤها السحر والفرح والطبيعة، يسعدنا تشريفكم لمشاركتنا بداية حياتنا الجديدة على المودة والرحمة."
      },
      {
        "id": "gratitudeText",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "عبارة الترحيب والامتنان",
        "labelEn": "Gratitude Note",
        "def": "بكل الحب والامتنان، حضوركم الكريم يُكمّل فرحتنا ويزين ليلتنا."
      },
      {
        "id": "datetime",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Event Date & Time",
        "def": "2027-04-30T19:00"
      },
      {
        "id": "venue",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "اسم القاعة / الفندق",
        "labelEn": "Venue Name",
        "def": "حديقة القصر الملكي — فندق مينا هاوس"
      },
      {
        "id": "venueAddr",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "المدينة والعنوان",
        "labelEn": "City & Address",
        "def": "القاهرة — الهرم"
      },
      {
        "id": "mapUrl",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "url",
        "labelAr": "رابط خرائط Google",
        "labelEn": "Google Maps URL"
      },
      {
        "id": "storyTitle",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "عنوان فقرة الحكاية",
        "labelEn": "Story Title",
        "def": "حكايتنا"
      },
      {
        "id": "storyText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "نص حكاية العروسين",
        "labelEn": "Story Text",
        "def": "تلاقت خطانا في لحظة جميلة، ومن يومها أصبح كل ما يجمعنا مليئاً بالحب والسلام والبهجة."
      },
      {
        "id": "schedule",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "برنامج السهرة",
        "labelEn": "Timeline",
        "def": "٧:٠٠ م - استقبال الضيوف في تراس الحديقة\n٧:٤٥ م - زفة العروسين ودخول الحفل\n٨:٣٠ م - التهاني والصور التذكارية\n٩:١٥ م - العشاء الفاخر وتقطيع التورتة"
      },
      {
        "id": "rules",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "تفاصيل وملاحظات الحضور",
        "labelEn": "Rules & Notes",
        "def": "الدعوة خاصة وتشرفنا بمشاركتكم الكريمة\nنرجو التكرم بالحضور في موعد بدء الزفة\nلراحة الجميع، نرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "إرشادات الإطلالة (Dress Code)",
        "labelEn": "Dress Code",
        "def": "إطلالة أنيقة بدرجات الأزرق الملكي، الأخضر الهادئ، الذهبي، والبيج الدافئ."
      },
      {
        "id": "closingMessage",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "الرسالة الختامية",
        "labelEn": "Closing Blessing",
        "def": "اللهم بارك لهما وبارك عليهما واجمع بينهما في خير"
      },
      {
        "id": "accent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون العناوين والميدالية",
        "labelEn": "Primary Color",
        "def": "#1F354D"
      },
      {
        "id": "goldAccent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون الزخارف والفواصل",
        "labelEn": "Accent Color",
        "def": "#C49B56"
      },
      {
        "id": "textColor",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون النصوص الثانوي",
        "labelEn": "Body Text Color",
        "def": "#2B3B31"
      },
      {
        "id": "bgFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "تغيير خلفية الدعوة (يستبدل الفيديو)",
        "labelEn": "Custom Background",
        "hintAr": "المقاس المقترح: ⁦1080×1920⁩ بكسل (9:16 رأسي)",
        "hintEn": "Suggested size: ⁦1080×1920⁩ px (9:16 portrait)"
      },
      {
        "id": "photoFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة العروسين الرئيسية",
        "labelEn": "Hero Photo",
        "hintAr": "المقاس المقترح: ⁦864×1152⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦864×1152⁩ px (3:4 portrait)"
      },
      {
        "id": "storyImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة فقرة الحكاية (اختياري)",
        "labelEn": "Story Photo",
        "hintAr": "المقاس المقترح: ⁦864×1152⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦864×1152⁩ px (3:4 portrait)"
      },
      {
        "id": "detailsStripImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة القاعة / شريط التفاصيل",
        "labelEn": "Details Strip Photo",
        "hintAr": "المقاس المقترح: ⁦1344×756⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦1344×756⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery1",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ١ (اختياري)",
        "labelEn": "Gallery Photo 1",
        "hintAr": "المقاس المقترح: ⁦864×1152⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦864×1152⁩ px (3:4 portrait)"
      },
      {
        "id": "gallery2",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ٢ (اختياري)",
        "labelEn": "Gallery Photo 2",
        "hintAr": "المقاس المقترح: ⁦864×1152⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦864×1152⁩ px (3:4 portrait)"
      },
      {
        "id": "songUrl",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Song URL"
      },
      {
        "id": "songFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Upload Audio"
      },
      {
        "id": "phone",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "رقم تواصل العميل",
        "labelEn": "Client Phone"
      },
      {
        "id": "studioBrand",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "اسم / توقيع المصمم (أسفل الدعوة)",
        "labelEn": "Designer Credit"
      }
    ],
    "file": "templates/qasr_al_tawous.html"
  },
  {
    "id": "barq_al_dhahab",
    "addedAt": "2026-12-19",
    "category": "wedding",
    "nameAr": "بريق الذهب والليل",
    "nameEn": "Golden Night Glow",
    "descAr": "فيديو ليلي فاخر بالذهب والحرير، ستارة كريستال تنفتح ببطء وتمرير تلقائي هادئ",
    "descEn": "A luxurious night of gold and silk: a crystal curtain opens slowly and the page drifts on its own",
    "cover": "assets/img/barq_al_dhahab/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#0A0805",
      "bg2": "#F5C542",
      "accent": "#D49B1A",
      "textColor": "#FFFFFF"
    },
    "sampleName1": "آدم",
    "sampleName2": "سلمى",
    "previewUrl": "barq_al_dhahab/index.html",
    "file": "templates/barq_al_dhahab.html",
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Medallion Initials",
        "def": "آ · س"
      },
      {
        "id": "eyebrow",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Blessing",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "name1",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "آدم",
        "req": true
      },
      {
        "id": "name2",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "اسم العروس",
        "labelEn": "Bride Name",
        "def": "سلمى",
        "req": true
      },
      {
        "id": "subtitle",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لمشاركتهما أجمل ليالي العمر"
      },
      {
        "id": "families",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "textarea",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Both Families",
        "def": "عائلتا الأستاذ طارق عبد العزيز والأستاذ محمود راضي"
      },
      {
        "id": "message",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "textarea",
        "labelAr": "نص الدعوة",
        "labelEn": "Invitation Text",
        "def": "في أمسية يتلألأ فيها بريق الذهب ويعمها النور والسرور، يسعدنا تشريفكم لمشاركتنا فرحتنا الكبرى وبداية حياتنا الجديدة."
      },
      {
        "id": "gratitudeText",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "سطر الشكر",
        "labelEn": "Gratitude Line",
        "def": "بكل الحب والتقدير، حضوركم الكريم يُكمّل فرحتنا."
      },
      {
        "id": "datetime",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Event Date & Time",
        "def": "2027-07-02T20:30"
      },
      {
        "id": "venue",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "اسم القاعة / المكان",
        "labelEn": "Venue",
        "def": "قاعة البلازا الكبرى — فندق سانت ريجيس"
      },
      {
        "id": "venueAddr",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "العنوان / المدينة",
        "labelEn": "City",
        "def": "القاهرة — كورنيش النيل"
      },
      {
        "id": "mapUrl",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "url",
        "labelAr": "رابط الخريطة",
        "labelEn": "Map Link",
        "def": ""
      },
      {
        "id": "storyTitle",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "عنوان الحكاية",
        "labelEn": "Story Title",
        "def": "حكايتنا"
      },
      {
        "id": "storyText",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "textarea",
        "labelAr": "نص الحكاية",
        "labelEn": "Story Text",
        "def": "تلاقت قلوبنا على المودة والصدق، واليوم نكتب معاً أجمل فصل في قصة العمر وسط من نحب."
      },
      {
        "id": "schedule",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "textarea",
        "labelAr": "برنامج السهرة (كل سطر: الوقت - العنوان)",
        "labelEn": "Schedule (time - title per line)",
        "def": "٨:٣٠ م - استقبال الضيوف والضيافة الترحيبية\n٩:١٥ م - زفة العروسين ودخول القاعة\n١٠:٠٠ م - التهاني والصور التذكارية\n١٠:٤٥ م - العشاء الفاخر وتقطيع التورتة"
      },
      {
        "id": "rules",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "textarea",
        "labelAr": "تفاصيل الحضور (كل سطر بند)",
        "labelEn": "Attendance Notes (one per line)",
        "def": "الدعوة خاصة وتشرفنا بمشاركتكم الكريمة\nنرجو التكرم بالحضور في موعد بدء الزفة\nلراحة الجميع، نرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "textarea",
        "labelAr": "كود الإطلالة",
        "labelEn": "Dress Code",
        "def": "إطلالة رسمية فاخرة بدرجات الأسود والذهبي والشمبانيا والعاجي (Black Tie)."
      },
      {
        "id": "closingMessage",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "الرسالة الختامية",
        "labelEn": "Closing Message",
        "def": "اللهم بارك لهما وبارك عليهما واجمع بينهما في خير"
      },
      {
        "id": "accent",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "color",
        "labelAr": "اللون الأساسي (الذهبي)",
        "labelEn": "Primary Colour",
        "def": "#F5C542"
      },
      {
        "id": "goldAccent",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "color",
        "labelAr": "اللون الثانوي",
        "labelEn": "Accent Colour",
        "def": "#D49B1A"
      },
      {
        "id": "textColor",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "color",
        "labelAr": "لون النص",
        "labelEn": "Text Colour",
        "def": "#FFFFFF"
      },
      {
        "id": "bgFile",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "image",
        "labelAr": "صورة الخلفية",
        "labelEn": "Background Image",
        "def": "../assets/img/barq_al_dhahab/poster.webp"
      },
      {
        "id": "photoFile",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "image",
        "labelAr": "صورة العروسين",
        "labelEn": "Couple Photo",
        "def": "../assets/img/barq_al_dhahab/couple-hero.webp"
      },
      {
        "id": "storyImage",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "image",
        "labelAr": "صورة الحكاية",
        "labelEn": "Story Image",
        "def": "../assets/img/barq_al_dhahab/gallery-rings.webp"
      },
      {
        "id": "detailsStripImage",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "image",
        "labelAr": "صورة شريط التفاصيل",
        "labelEn": "Details Strip",
        "def": "../assets/img/barq_al_dhahab/details-table.webp"
      },
      {
        "id": "gallery1",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "image",
        "labelAr": "صورة الجاليري ١",
        "labelEn": "Gallery 1",
        "def": "../assets/img/barq_al_dhahab/gallery-cake.webp"
      },
      {
        "id": "gallery2",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "image",
        "labelAr": "صورة الجاليري ٢",
        "labelEn": "Gallery 2",
        "def": "../assets/img/barq_al_dhahab/gallery-rings.webp"
      },
      {
        "id": "songUrl",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Song URL",
        "def": ""
      },
      {
        "id": "songFile",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Upload Audio",
        "def": ""
      },
      {
        "id": "phone",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "رقم الهاتف / واتساب",
        "labelEn": "Phone / WhatsApp",
        "def": ""
      },
      {
        "id": "studioBrand",
        "groupAr": "بيانات أساسية",
        "groupEn": "Core Info",
        "type": "text",
        "labelAr": "توقيع المصمم",
        "labelEn": "Designer Credit",
        "def": ""
      }
    ]
  },
  {
    "id": "lulu_porcelain",
    "addedAt": "2026-12-18",
    "category": "wedding",
    "nameAr": "لؤلؤ وبورسلان",
    "nameEn": "Pearl & Porcelain Blue",
    "descAr": "حرير أزرق سماوي ضبابي وهيدرانجا بيضاء مع برواز بيضاوي أوروبي ناعم",
    "descEn": "Dusty blue silk with white hydrangeas and delicate oval frames",
    "cover": "assets/img/lulu_porcelain/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#2C4B66",
      "bg2": "#F6F9FC",
      "accent": "#A9B8C7",
      "textColor": "#263440"
    },
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Seal Monogram",
        "def": "آ · ل"
      },
      {
        "id": "eyebrow",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Eyebrow",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "name1",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "آسر"
      },
      {
        "id": "name2",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العروسة",
        "labelEn": "Bride Name",
        "def": "ليان"
      },
      {
        "id": "subtitle",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لمشاركتهما أجمل ليالي العمر"
      },
      {
        "id": "families",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Families",
        "def": "عائلتا الأستاذ شريف عبد الله والأستاذ هشام فؤاد"
      },
      {
        "id": "message",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "نص الدعوة الرئيسي",
        "labelEn": "Invitation Text",
        "def": "في صباح يضيئه النور واللؤلؤ وعبق الهيدرانجا، يسعدنا تشريفكم لمشاركتنا بداية حياتنا الجديدة على المودة والرحمة."
      },
      {
        "id": "gratitudeText",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "عبارة الترحيب والامتنان",
        "labelEn": "Gratitude Note",
        "def": "بكل الحب والامتنان، حضوركم الكريم يُكمّل فرحتنا."
      },
      {
        "id": "datetime",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Event Date & Time",
        "def": "2027-05-14T18:30"
      },
      {
        "id": "venue",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "اسم القاعة / الفندق",
        "labelEn": "Venue Name",
        "def": "قاعة البورسلان — فندق نايل ريتز كارلتون"
      },
      {
        "id": "venueAddr",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "المدينة والعنوان",
        "labelEn": "City & Address",
        "def": "القاهرة — كورنيش النيل"
      },
      {
        "id": "mapUrl",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "url",
        "labelAr": "رابط خرائط Google",
        "labelEn": "Google Maps URL"
      },
      {
        "id": "storyTitle",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "عنوان فقرة الحكاية",
        "labelEn": "Story Title",
        "def": "حكايتنا"
      },
      {
        "id": "storyText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "نص حكاية العروسين",
        "labelEn": "Story Text",
        "def": "تلاقت قلوبنا على الهدوء والمودة والصدق، واليوم نكتب معاً أجمل فصل في قصة العمر وسط من نحب."
      },
      {
        "id": "schedule",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "برنامج السهرة",
        "labelEn": "Timeline",
        "def": "٦:٣٠ م - استقبال الضيوف والضيافة الترحيبية\n٧:١٥ م - زفة العروسين ودخول القاعة\n٨:٠٠ م - التهاني والصور التذكارية\n٨:٤٥ م - العشاء الفاخر وتقطيع التورتة"
      },
      {
        "id": "rules",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "تفاصيل وملاحظات الحضور",
        "labelEn": "Rules & Notes",
        "def": "الدعوة خاصة وتشرفنا بمشاركتكم الكريمة\nنرجو التكرم بالحضور في موعد بدء الزفة\nلراحة الجميع، نرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "إرشادات الإطلالة (Dress Code)",
        "labelEn": "Dress Code",
        "def": "إطلالة رسمية راقية بدرجات الأزرق السماوي الهادئ واللؤلؤي والفضي والأبيض."
      },
      {
        "id": "closingMessage",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "الرسالة الختامية",
        "labelEn": "Closing Blessing",
        "def": "اللهم بارك لهما وبارك عليهما واجمع بينهما في خير"
      },
      {
        "id": "accent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون العناوين والميدالية",
        "labelEn": "Primary Color",
        "def": "#2C4B66"
      },
      {
        "id": "goldAccent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون الزخارف والفواصل",
        "labelEn": "Accent Color",
        "def": "#A9B8C7"
      },
      {
        "id": "textColor",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون النصوص الثانوي",
        "labelEn": "Body Text Color",
        "def": "#263440"
      },
      {
        "id": "bgFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "تغيير خلفية الدعوة",
        "labelEn": "Custom Background",
        "hintAr": "المقاس المقترح: ⁦756×1344⁩ بكسل (9:16 رأسي)",
        "hintEn": "Suggested size: ⁦756×1344⁩ px (9:16 portrait)"
      },
      {
        "id": "photoFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة العروسين الرئيسية",
        "labelEn": "Couple Hero Photo",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "storyImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة فقرة الحكاية (اختياري)",
        "labelEn": "Story Photo",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "detailsStripImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة القاعة / شريط التفاصيل",
        "labelEn": "Details Strip Photo",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery1",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ١ (اختياري)",
        "labelEn": "Gallery Photo 1",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery2",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ٢ (اختياري)",
        "labelEn": "Gallery Photo 2",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "songUrl",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Song URL"
      },
      {
        "id": "songFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Upload Audio"
      },
      {
        "id": "phone",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "رقم تواصل العميل",
        "labelEn": "Client Phone"
      },
      {
        "id": "studioBrand",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "اسم / توقيع المصمم (أسفل الدعوة)",
        "labelEn": "Designer Credit"
      }
    ],
    "file": "templates/lulu_porcelain.html"
  },
  {
    "id": "thurya_blush",
    "addedAt": "2026-12-18",
    "category": "wedding",
    "nameAr": "ثريا الورد واللؤلؤ",
    "nameEn": "Pearl Rose Chandelier",
    "descAr": "خلفية فيديو متحركة لثريات الكريستال والورود الوردية مع إطلالة عاجية ناعمة",
    "descEn": "Animated chandelier and blush roses background with soft ivory luxury",
    "cover": "assets/img/thurya_blush/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#7A4254",
      "bg2": "#FCF9FA",
      "accent": "#B68B7A",
      "textColor": "#3D2B31"
    },
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Seal Monogram",
        "def": "ك · ن"
      },
      {
        "id": "eyebrow",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Eyebrow",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "name1",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "كريم"
      },
      {
        "id": "name2",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العروسة",
        "labelEn": "Bride Name",
        "def": "نادين"
      },
      {
        "id": "subtitle",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لمشاركتهما أجمل ليالي العمر"
      },
      {
        "id": "families",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Families",
        "def": "عائلتا الأستاذ تامر عبد الرحمن والأستاذ عادل شريف"
      },
      {
        "id": "message",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "نص الدعوة الرئيسي",
        "labelEn": "Invitation Text",
        "def": "في أمسية تضيئها الثريات ويزينها عبير الورد، يسعدنا تشريفكم لمشاركتنا فرحتنا الكبرى وبداية حياتنا الجديدة."
      },
      {
        "id": "gratitudeText",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "عبارة الترحيب والامتنان",
        "labelEn": "Gratitude Note",
        "def": "بكل الحب والامتنان، حضوركم الكريم يُكمّل بهجتنا."
      },
      {
        "id": "datetime",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Event Date & Time",
        "def": "2027-06-11T20:00"
      },
      {
        "id": "venue",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "اسم القاعة / الفندق",
        "labelEn": "Venue Name",
        "def": "قاعة الباليه الكبرى — فندق الفورسيزونز"
      },
      {
        "id": "venueAddr",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "المدينة والعنوان",
        "labelEn": "City & Address",
        "def": "القاهرة — جاردن سيتي"
      },
      {
        "id": "mapUrl",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "url",
        "labelAr": "رابط خرائط Google",
        "labelEn": "Google Maps URL"
      },
      {
        "id": "storyTitle",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "عنوان فقرة الحكاية",
        "labelEn": "Story Title",
        "def": "حكايتنا"
      },
      {
        "id": "storyText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "نص حكاية العروسين",
        "labelEn": "Story Text",
        "def": "تلاقت قلوبنا على المودة والصدق، واليوم نكتب معاً أجمل فصل في قصة العمر وسط من نحب."
      },
      {
        "id": "schedule",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "برنامج السهرة",
        "labelEn": "Timeline",
        "def": "٨:٠٠ م - استقبال الضيوف والضيافة الترحيبية\n٨:٤٥ م - زفة العروسين ودخول القاعة\n٩:٣٠ م - التهاني والصور التذكارية\n١٠:١٥ م - العشاء الفاخر وتقطيع التورتة"
      },
      {
        "id": "rules",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "تفاصيل وملاحظات الحضور",
        "labelEn": "Rules & Notes",
        "def": "الدعوة خاصة وتشرفنا بمشاركتكم الكريمة\nنرجو التكرم بالحضور في موعد بدء الزفة\nلراحة الجميع، نرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "إرشادات الإطلالة (Dress Code)",
        "labelEn": "Dress Code",
        "def": "إطلالة رسمية أنيقة بدرجات الوردي الهادئ والعاجي والبرونزي الدافئ."
      },
      {
        "id": "closingMessage",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "الرسالة الختامية",
        "labelEn": "Closing Blessing",
        "def": "اللهم بارك لهما وبارك عليهما واجمع بينهما في خير"
      },
      {
        "id": "accent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون العناوين والميدالية",
        "labelEn": "Primary Color",
        "def": "#7A4254"
      },
      {
        "id": "goldAccent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون الزخارف والفواصل",
        "labelEn": "Accent Color",
        "def": "#B68B7A"
      },
      {
        "id": "textColor",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون النصوص الثانوي",
        "labelEn": "Body Text Color",
        "def": "#3D2B31"
      },
      {
        "id": "bgFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "تغيير خلفية الدعوة (يستبدل الفيديو)",
        "labelEn": "Custom Background",
        "hintAr": "المقاس المقترح: ⁦1080×1920⁩ بكسل (9:16 رأسي)",
        "hintEn": "Suggested size: ⁦1080×1920⁩ px (9:16 portrait)"
      },
      {
        "id": "photoFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة العروسين الرئيسية",
        "labelEn": "Couple Hero Photo",
        "hintAr": "المقاس المقترح: ⁦864×1152⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦864×1152⁩ px (3:4 portrait)"
      },
      {
        "id": "storyImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة فقرة الحكاية (اختياري)",
        "labelEn": "Story Photo",
        "hintAr": "المقاس المقترح: ⁦895×1120⁩ بكسل (4:5 رأسي)",
        "hintEn": "Suggested size: ⁦895×1120⁩ px (4:5 portrait)"
      },
      {
        "id": "detailsStripImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة القاعة / شريط التفاصيل",
        "labelEn": "Details Strip Photo",
        "hintAr": "المقاس المقترح: ⁦1344×756⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦1344×756⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery1",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ١ (اختياري)",
        "labelEn": "Gallery Photo 1",
        "hintAr": "المقاس المقترح: ⁦864×1152⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦864×1152⁩ px (3:4 portrait)"
      },
      {
        "id": "gallery2",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ٢ (اختياري)",
        "labelEn": "Gallery Photo 2",
        "hintAr": "المقاس المقترح: ⁦864×1152⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦864×1152⁩ px (3:4 portrait)"
      },
      {
        "id": "songUrl",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Song URL"
      },
      {
        "id": "songFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Upload Audio"
      },
      {
        "id": "phone",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "رقم تواصل العميل",
        "labelEn": "Client Phone"
      },
      {
        "id": "studioBrand",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "اسم / توقيع المصمم (أسفل الدعوة)",
        "labelEn": "Designer Credit"
      }
    ],
    "file": "templates/thurya_blush.html"
  },
  {
    "id": "harir_burgundy",
    "addedAt": "2026-12-18",
    "category": "wedding",
    "nameAr": "حرير البرجندي والورود",
    "nameEn": "Burgundy Silk & Roses",
    "descAr": "حرير برجندي فاخر وورود داكنة مع خط جلزار ورقعة وذهب شامبين",
    "descEn": "Luxury burgundy silk drapery and roses with Gulzar calligraphy and champagne gold",
    "cover": "assets/img/harir_burgundy/cover_thumb.webp",
    "envImg": "",
    "defaults": {
      "bg1": "#3B0E1A",
      "bg2": "#E2C391",
      "accent": "#C9A15F",
      "textColor": "#F5ECE6"
    },
    "fields": [
      {
        "id": "sealInitials",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "حروف ميدالية الفتح",
        "labelEn": "Seal Monogram",
        "def": "س · م"
      },
      {
        "id": "eyebrow",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "البسملة / العنوان العلوي",
        "labelEn": "Top Eyebrow",
        "def": "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ"
      },
      {
        "id": "name1",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العريس",
        "labelEn": "Groom Name",
        "def": "سيف"
      },
      {
        "id": "name2",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "اسم العروسة",
        "labelEn": "Bride Name",
        "def": "مريم"
      },
      {
        "id": "subtitle",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "العبارة أسفل الأسماء",
        "labelEn": "Subtitle",
        "def": "يتشرفان بدعوتكم لمشاركتهما أجمل ليالي العمر"
      },
      {
        "id": "families",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "text",
        "labelAr": "عائلتا العروسين",
        "labelEn": "Families",
        "def": "عائلتا الأستاذ طارق صلاح والأستاذ عادل راضي"
      },
      {
        "id": "message",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "نص الدعوة الرئيسي",
        "labelEn": "Invitation Text",
        "def": "في ليلة تتناغم فيها أنوار الفرح وعبق الورود، يسعدنا تشريفكم لمشاركتنا بداية حياتنا الجديدة على المودة والرحمة."
      },
      {
        "id": "gratitudeText",
        "groupAr": "البيانات الأساسية",
        "groupEn": "Basic Info",
        "type": "textarea",
        "labelAr": "عبارة الترحيب والامتنان",
        "labelEn": "Gratitude Note",
        "def": "بكل الحب والامتنان، حضوركم الكريم يُكمّل فرحتنا."
      },
      {
        "id": "datetime",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "datetime",
        "labelAr": "تاريخ ووقت الحفل",
        "labelEn": "Event Date & Time",
        "def": "2027-04-23T20:30"
      },
      {
        "id": "venue",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "اسم القاعة / الفندق",
        "labelEn": "Venue Name",
        "def": "قاعة الفيروز الكبرى — فندق الفورسيزونز"
      },
      {
        "id": "venueAddr",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "text",
        "labelAr": "المدينة والعنوان",
        "labelEn": "City & Address",
        "def": "القاهرة — جاردن سيتي"
      },
      {
        "id": "mapUrl",
        "groupAr": "الموعد والمكان",
        "groupEn": "Date & Venue",
        "type": "url",
        "labelAr": "رابط خرائط Google",
        "labelEn": "Google Maps URL"
      },
      {
        "id": "storyTitle",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "عنوان فقرة الحكاية",
        "labelEn": "Story Title",
        "def": "حكايتنا"
      },
      {
        "id": "storyText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "نص حكاية العروسين",
        "labelEn": "Story Text",
        "def": "تلاقت قلوبنا على المودة والصدق، واليوم نكتب معاً أجمل فصل في قصة العمر وسط من نحب."
      },
      {
        "id": "schedule",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "برنامج السهرة",
        "labelEn": "Timeline",
        "def": "٨:٣٠ م - استقبال الضيوف والضيافة الترحيبية\n٩:١٥ م - زفة العروسين ودخول القاعة\n١٠:٠٠ م - التهاني والصور التذكارية\n١٠:٤٥ م - العشاء الفاخر وتقطيع التورتة"
      },
      {
        "id": "rules",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "textarea",
        "labelAr": "تفاصيل وملاحظات الحضور",
        "labelEn": "Rules & Notes",
        "def": "الدعوة خاصة وتشرفنا بمشاركتكم الكريمة\nنرجو التكرم بالحضور في موعد بدء الزفة\nلراحة الجميع، نرجو عدم اصطحاب الأطفال"
      },
      {
        "id": "dressCodeText",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "إرشادات الإطلالة (Dress Code)",
        "labelEn": "Dress Code",
        "def": "إطلالة رسمية أنيقة بدرجات البرجندي والشامبين والأسود والعاجي."
      },
      {
        "id": "closingMessage",
        "groupAr": "الحكاية والبرنامج",
        "groupEn": "Story & Schedule",
        "type": "text",
        "labelAr": "الرسالة الختامية",
        "labelEn": "Closing Blessing",
        "def": "اللهم بارك لهما وبارك عليهما واجمع بينهما في خير"
      },
      {
        "id": "accent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون العناوين والميدالية",
        "labelEn": "Primary Color",
        "def": "#E2C391"
      },
      {
        "id": "goldAccent",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون الزخارف والفواصل",
        "labelEn": "Accent Color",
        "def": "#C9A15F"
      },
      {
        "id": "textColor",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "color",
        "labelAr": "لون النصوص الثانوي",
        "labelEn": "Body Text Color",
        "def": "#F5ECE6"
      },
      {
        "id": "bgFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "تغيير خلفية الدعوة",
        "labelEn": "Custom Background",
        "hintAr": "المقاس المقترح: ⁦756×1344⁩ بكسل (9:16 رأسي)",
        "hintEn": "Suggested size: ⁦756×1344⁩ px (9:16 portrait)"
      },
      {
        "id": "photoFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة العروسين الرئيسية",
        "labelEn": "Couple Hero Photo",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "storyImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة فقرة الحكاية (اختياري)",
        "labelEn": "Story Photo",
        "hintAr": "المقاس المقترح: ⁦760×1013⁩ بكسل (3:4 رأسي)",
        "hintEn": "Suggested size: ⁦760×1013⁩ px (3:4 portrait)"
      },
      {
        "id": "detailsStripImage",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة القاعة / شريط التفاصيل",
        "labelEn": "Details Strip Photo",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery1",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ١ (اختياري)",
        "labelEn": "Gallery Photo 1",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "gallery2",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "image",
        "labelAr": "صورة الجاليري ٢ (اختياري)",
        "labelEn": "Gallery Photo 2",
        "hintAr": "المقاس المقترح: ⁦960×540⁩ بكسل (16:9 أفقي)",
        "hintEn": "Suggested size: ⁦960×540⁩ px (16:9 landscape)"
      },
      {
        "id": "songUrl",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "url",
        "labelAr": "رابط الأغنية المباشر (MP3/M4A)",
        "labelEn": "Direct Song URL"
      },
      {
        "id": "songFile",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "audio",
        "labelAr": "أو رفع ملف صوتي",
        "labelEn": "Upload Audio"
      },
      {
        "id": "phone",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "رقم تواصل العميل",
        "labelEn": "Client Phone"
      },
      {
        "id": "studioBrand",
        "groupAr": "الألوان والصور والصوت",
        "groupEn": "Theme & Media",
        "type": "text",
        "labelAr": "اسم / توقيع المصمم (أسفل الدعوة)",
        "labelEn": "Designer Credit"
      }
    ],
    "file": "templates/harir_burgundy.html"
  }
];


// ---------------------------------------------------------------------------
// Per-template config keys: builder field id -> the key that template's own
// INVITE_CONFIG actually reads. Built from each template's real config, so a
// field can only ever write a key the template uses.
//   "theme.x"       -> cfg.theme.x
//   "galleryImages" -> collected into one array from every gallery field
//   ["a","b"]       -> the same value written to several keys
// ---------------------------------------------------------------------------
const TPL_CFG_KEYS = {
  "qasr_crystal": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "subtitle": "subtitle",
    "name1": "groomName",
    "name2": "brideName",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "mapUrl": "mapUrl",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "photoFile": "coupleHeroImage",
    "storyImage": "storyImage",
    "bgFile": "bgImage",
    "detailsStripImage": "detailsStripImage",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  },
  "layla_zomorod": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "name1": "groomName",
    "name2": "brideName",
    "subtitle": "subtitle",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "mapUrl": "mapUrl",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "bgFile": "bgImage",
    "photoFile": "coupleHeroImage",
    "gallery1": "storyImage",
    "gallery2": "detailsStripImage",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  },
  "harir_burgundy": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "name1": "groomName",
    "name2": "brideName",
    "subtitle": "subtitle",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "mapUrl": "mapUrl",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "closingMessage": "closingMessage",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "bgFile": "bgImage",
    "photoFile": "coupleHeroImage",
    "storyImage": "storyImage",
    "detailsStripImage": "detailsStripImage",
    "gallery1": "galleryImages",
    "gallery2": "galleryImages",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  },
  "lulu_porcelain": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "name1": "groomName",
    "name2": "brideName",
    "subtitle": "subtitle",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "mapUrl": "mapUrl",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "closingMessage": "closingMessage",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "bgFile": "bgImage",
    "photoFile": "coupleHeroImage",
    "storyImage": "storyImage",
    "detailsStripImage": "detailsStripImage",
    "gallery1": "galleryImages",
    "gallery2": "galleryImages",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  },
  "harir_kuhli": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "name1": "groomName",
    "name2": "brideName",
    "subtitle": "subtitle",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "mapUrl": "mapUrl",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "closingMessage": "closingMessage",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "bgFile": "bgImage",
    "photoFile": "coupleHeroImage",
    "storyImage": "storyImage",
    "detailsStripImage": "detailsStripImage",
    "gallery1": "galleryImages",
    "gallery2": "galleryImages",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  },
  "thurya_blush": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "name1": "groomName",
    "name2": "brideName",
    "subtitle": "subtitle",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "mapUrl": "mapUrl",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "closingMessage": "closingMessage",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "bgFile": "bgImage",
    "photoFile": "coupleHeroImage",
    "storyImage": "storyImage",
    "detailsStripImage": "detailsStripImage",
    "gallery1": "galleryImages",
    "gallery2": "galleryImages",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  },
  "qasr_al_tawous": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "name1": "groomName",
    "name2": "brideName",
    "subtitle": "subtitle",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "mapUrl": "mapUrl",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "closingMessage": "closingMessage",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "bgFile": "bgImage",
    "photoFile": "coupleHeroImage",
    "storyImage": "storyImage",
    "detailsStripImage": "detailsStripImage",
    "gallery1": "galleryImages",
    "gallery2": "galleryImages",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  },
  "barq_al_dhahab": {
    "sealInitials": "sealInitials",
    "eyebrow": "eyebrow",
    "name1": "groomName",
    "name2": "brideName",
    "subtitle": "subtitle",
    "families": "familiesText",
    "message": "invitationText",
    "gratitudeText": "gratitudeText",
    "datetime": "eventDateISO",
    "venue": "venueName",
    "venueAddr": "city",
    "mapUrl": "mapUrl",
    "storyTitle": "storyTitle",
    "storyText": "storyText",
    "schedule": "schedule",
    "rules": "rules",
    "dressCodeText": "dressCodeText",
    "closingMessage": "closingMessage",
    "accent": "theme.primary",
    "goldAccent": "theme.accent",
    "textColor": "theme.textBody",
    "bgFile": "bgImage",
    "photoFile": "coupleHeroImage",
    "storyImage": "storyImage",
    "detailsStripImage": "detailsStripImage",
    "gallery1": "galleryImages",
    "gallery2": "galleryImages",
    "songUrl": "musicUrl",
    "songFile": "musicUrl",
    "phone": [
      "contactPhone",
      "whatsappNumber"
    ],
    "studioBrand": "designerCredit"
  }
};

const TPL_CFG_KEYS_DEFAULT = TPL_CFG_KEYS.qasr_crystal;

function tplCfgKeys(tplId){
  return TPL_CFG_KEYS[tplId] || TPL_CFG_KEYS_DEFAULT;
}
