// إعدادات المطعم: ملف واحد يتغير لكل عميل.
window.PANEL = {
  name: 'ريحة تنّور',
  api: 'https://script.google.com/macros/s/AKfycbz9Fj31dqfbRT9Uh9Q3yoY8PgCa07-hYanoZCNL-JYvdZ03JjR6bycrlHaGgModPELsDg/exec', // رابط Apps Script
  menu: '../',
  img: '../img/',      // مجلد صور الأصناف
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
  needs: {'offer-breakfast':['platter','karak'],'offer-lunch':['mandi','fattoush','lemon'],'offer-dinner':['grill','hummus','lemon']}
};
