// إعدادات المطعم: ملف واحد يتغير لكل عميل.
window.PANEL = {
  name: 'ريحة تنّور',
  api: '',               // رابط Apps Script. فارغ = نسخة تجريبية تحفظ في المتصفح فقط
  menu: '../',
  img: '../img/',      // مجلد صور الأصناف
  demoPin: '246810',     // للنسخة التجريبية فقط
  cats: [['morning','فطور التنّور'],['rice','الرز واليخنات'],['oven','من التنّور'],['grill','المشاوي'],['side','مقبلات وخبز'],['drink','المشروبات'],['sweet','الحلا'],['extra','الإضافات'],['offer','العروض']],
  english: true,         // false إذا كان المنيو بالعربي فقط,
  // الرمز: [القسم, الصورة, أسماء الأحجام]
  items: {
    platter:['morning','platter',['لشخص','لشخصين']], shakshuka:['morning','shakshuka',['وسط','كبير']], foul:['morning','foul',['وسط','كبير']], masoub:['morning','masoub',['وسط','كبير']],
    mandi:['rice','mandi',['لشخص','لشخصين']], kabsa:['rice','kabsa',['لشخص','لشخصين']], okra:['rice','okra',['وسط','كبير']],
    cheese:['oven','cheese',['وسط','كبير']], chicken:['oven','chicken',['نص','كاملة']],
    grill:['grill','grill',['لشخص','لشخصين']], tawook:['grill','tawook',['وسط','كبير']], arayes:['grill','arayes',['وسط','كبير']], wrap:['grill','wrap',['وسط','كبير']],
    hummus:['side','hummus',['وسط','كبير']], fattoush:['side','fattoush',['وسط','كبير']], tamees:['side','tamees'],
    karak:['drink','karak',['وسط','كبير']], coffee:['drink','coffee',['فنجال','دلة']], lemon:['drink','lemon',['وسط','كبير']],
    kunafa:['sweet','kunafa',['وسط','كبير']], luqaimat:['sweet','luqaimat',['وسط','كبير']], umali:['sweet','umali'],
    'extra-cheese':['extra',''], 'extra-egg':['extra',''], 'extra-honey':['extra',''], 'extra-garlic':['extra',''], 'extra-rice':['extra',''], 'extra-chili':['extra',''], 'extra-nuts':['extra',''],
    'offer-breakfast':['offer','platter'], 'offer-lunch':['offer','mandi'], 'offer-dinner':['offer','grill']
  },
  // العرض يختفي من المنيو إذا خلص واحد من أصنافه
  needs: {'offer-breakfast':['platter','karak'],'offer-lunch':['mandi','fattoush','lemon'],'offer-dinner':['grill','hummus','lemon']},
  // بيانات النسخة التجريبية
  demo: [
    {"id": "platter", "name": "صينية الفطور", "p": 39, "p2": 69, "on": true, "kcal": 920, "kcal2": 1840, "desc": "بيض وفول وجبن وزيتون وعسل بالقشطة، مع خبز حار من التنّور.", "badge": "الأكثر طلبًا", "salt": true, "caf": null, "caf2": null, "nameEn": "Breakfast platter", "descEn": "Eggs, foul, cheese, olives, honey and cream with hot tannoor bread."},
    {"id": "shakshuka", "name": "شكشوكة", "p": 18, "p2": 26, "on": true, "kcal": 360, "kcal2": 540, "desc": "بيض على صلصة طماطم متبّلة وبقدونس.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Shakshuka", "descEn": "Eggs baked in spiced tomato sauce with parsley."},
    {"id": "foul", "name": "فول بالسمن", "p": 12, "p2": 18, "on": true, "kcal": 340, "kcal2": 510, "desc": "فول مهروس بالكمون وزيت الزيتون والطماطم.", "badge": "", "salt": true, "caf": null, "caf2": null, "nameEn": "Foul with ghee", "descEn": "Mashed fava beans with cumin, olive oil and tomato."},
    {"id": "masoub", "name": "معصوب ملكي", "p": 19, "p2": 28, "on": true, "kcal": 610, "kcal2": 910, "desc": "موز وخبز بر مع قشطة وعسل وجبن ولوز.", "badge": "جديد", "salt": false, "caf": null, "caf2": null, "nameEn": "Royal masoub", "descEn": "Banana and wheat bread with cream, honey, cheese and almonds."},
    {"id": "cheese", "name": "فطيرة جبن وعسل", "p": 22, "p2": 32, "on": true, "kcal": 680, "kcal2": 1020, "desc": "عجينة تنّور بجبن سايح وعسل وحبة سوداء.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Cheese and honey flatbread", "descEn": "Tannoor dough, melted cheese, honey and nigella."},
    {"id": "mandi", "name": "مندي لحم", "p": 58, "p2": 109, "on": true, "kcal": 1180, "kcal2": 2360, "desc": "لحم غنم يذوب، ورز بالزعفران واللوز والزبيب.", "badge": "الأكثر طلبًا", "salt": true, "caf": null, "caf2": null, "nameEn": "Lamb mandi", "descEn": "Slow-cooked lamb on saffron rice, almonds and raisins."},
    {"id": "kabsa", "name": "كبسة دجاج", "p": 32, "p2": 58, "on": true, "kcal": 960, "kcal2": 1920, "desc": "نص دجاجة محمّرة على رز كبسة بالجزر والزبيب.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Chicken kabsa", "descEn": "Half a roasted chicken on spiced rice with carrot and raisins."},
    {"id": "okra", "name": "بامية باللحم", "p": 34, "p2": 48, "on": true, "kcal": 520, "kcal2": 780, "desc": "بامية ولحم غنم في صلصة طماطم مطبوخة على مهل.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Okra and lamb stew", "descEn": "Okra and lamb in slow-cooked tomato sauce."},
    {"id": "chicken", "name": "دجاج التنّور", "p": 29, "p2": 52, "on": true, "kcal": 560, "kcal2": 1120, "desc": "دجاجة مفرودة بتتبيلة البيت، مشوية على الجمر.", "badge": "حار", "salt": false, "caf": null, "caf2": null, "nameEn": "Tannoor chicken", "descEn": "Butterflied chicken in house spices, roasted over embers."},
    {"id": "grill", "name": "مشاوي مشكّلة", "p": 64, "p2": 119, "on": true, "kcal": 1050, "kcal2": 2100, "desc": "كباب وأوصال وريش على خبز تنّور وخضار مشوية.", "badge": "الأكثر طلبًا", "salt": true, "caf": null, "caf2": null, "nameEn": "Mixed grill", "descEn": "Kofta, chicken and lamb chops on tannoor bread."},
    {"id": "tawook", "name": "شيش طاووق", "p": 34, "p2": 48, "on": true, "kcal": 620, "kcal2": 930, "desc": "ثلاثة أسياخ دجاج متبّل مع ثومية ومخلل.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Shish tawook", "descEn": "Three marinated chicken skewers, garlic sauce and pickles."},
    {"id": "arayes", "name": "عرايس لحم", "p": 26, "p2": 38, "on": true, "kcal": 720, "kcal2": 1080, "desc": "خبز مقرمش محشي لحم متبّل، مع صوص زبادي.", "badge": "حار", "salt": true, "caf": null, "caf2": null, "nameEn": "Meat arayes", "descEn": "Crisp bread stuffed with spiced meat, yogurt dip."},
    {"id": "wrap", "name": "لفة كباب", "p": 21, "p2": 29, "on": true, "kcal": 590, "kcal2": 820, "desc": "كباب لحم وبصل بالسماق في خبز تنّور.", "badge": "جديد", "salt": false, "caf": null, "caf2": null, "nameEn": "Kebab wrap", "descEn": "Beef kebab with sumac onions in tannoor bread."},
    {"id": "hummus", "name": "حمص", "p": 14, "p2": 20, "on": true, "kcal": 310, "kcal2": 460, "desc": "حمص ناعم بالطحينة وزيت الزيتون.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Hummus", "descEn": "Smooth hummus with tahini and olive oil."},
    {"id": "fattoush", "name": "فتوش", "p": 16, "p2": 24, "on": true, "kcal": 210, "kcal2": 320, "desc": "خضار طازجة وخبز محمّص ورمان وسماق.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Fattoush", "descEn": "Fresh vegetables, crisp bread, pomegranate and sumac."},
    {"id": "tamees", "name": "تميس بالسمسم", "p": 4, "p2": null, "on": true, "kcal": 420, "kcal2": null, "desc": "قرص خبز يطلع من التنّور وقت طلبك.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Sesame tamees", "descEn": "A round loaf baked when you order."},
    {"id": "karak", "name": "شاي كرك", "p": 6, "p2": 10, "on": true, "kcal": 120, "kcal2": 200, "desc": "شاي ثقيل بالحليب والهيل.", "badge": "الأكثر طلبًا", "salt": false, "caf": 45, "caf2": 75, "nameEn": "Karak tea", "descEn": "Strong tea with milk and cardamom."},
    {"id": "coffee", "name": "قهوة سعودية", "p": 9, "p2": 28, "on": true, "kcal": 75, "kcal2": 220, "desc": "قهوة شقراء بالهيل، مع ثلاث تمرات.", "badge": "", "salt": false, "caf": 20, "caf2": 120, "nameEn": "Saudi coffee", "descEn": "Blonde coffee with cardamom and three dates."},
    {"id": "lemon", "name": "ليمون نعناع", "p": 13, "p2": 18, "on": true, "kcal": 140, "kcal2": 210, "desc": "ليمون معصور ونعناع وثلج مجروش.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Lemon mint", "descEn": "Fresh lemon, mint and crushed ice."},
    {"id": "kunafa", "name": "كنافة جبن", "p": 24, "p2": 42, "on": true, "kcal": 560, "kcal2": 1120, "desc": "كنافة ساخنة بجبن يمط وفستق حلبي.", "badge": "الأكثر طلبًا", "salt": false, "caf": null, "caf2": null, "nameEn": "Cheese kunafa", "descEn": "Hot kunafa with stretchy cheese and pistachio."},
    {"id": "luqaimat", "name": "لقيمات", "p": 15, "p2": 24, "on": true, "kcal": 480, "kcal2": 800, "desc": "كرات مقرمشة بدبس التمر والسمسم.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Luqaimat", "descEn": "Crisp dough balls with date syrup and sesame."},
    {"id": "umali", "name": "أم علي", "p": 19, "p2": null, "on": true, "kcal": 590, "kcal2": null, "desc": "رقائق مخبوزة بالحليب والقشطة والمكسرات.", "badge": "", "salt": false, "caf": null, "caf2": null, "nameEn": "Um Ali", "descEn": "Baked pastry with milk, cream and nuts."},
    {"id": "extra-cheese", "name": "جبن إضافي", "p": 4, "on": true, "kcal": 90, "nameEn": "Extra cheese"},
    {"id": "extra-egg", "name": "بيضة", "p": 3, "on": true, "kcal": 78, "nameEn": "Egg"},
    {"id": "extra-honey", "name": "عسل وقشطة", "p": 5, "on": true, "kcal": 140, "nameEn": "Honey and cream"},
    {"id": "extra-garlic", "name": "ثومية", "p": 2, "on": true, "kcal": 120, "nameEn": "Garlic sauce"},
    {"id": "extra-rice", "name": "رز إضافي", "p": 6, "on": true, "kcal": 320, "nameEn": "Extra rice"},
    {"id": "extra-chili", "name": "دقّوس حار", "p": 2, "on": true, "kcal": 15, "nameEn": "Hot daqoos"},
    {"id": "extra-nuts", "name": "مكسرات", "p": 4, "on": true, "kcal": 110, "nameEn": "Nuts"},
    {"id": "offer-breakfast", "name": "فطور لشخصين", "p": 69, "on": true, "nameEn": "Breakfast for two"},
    {"id": "offer-lunch", "name": "غداء التنّور", "p": 75, "on": true, "nameEn": "Tannoor lunch"},
    {"id": "offer-dinner", "name": "سهرة مشاوي", "p": 139, "on": true, "nameEn": "Grill night"}
  ]
};
