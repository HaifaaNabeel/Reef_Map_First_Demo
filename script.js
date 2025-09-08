// تحديد مركز الخريطة على محافظة تعز في اليمن
const map = L.map('map').setView([13.568, 44.020], 11);

// إضافة طبقة الخريطة من OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// متغير لتخزين جميع البيانات وجميع العلامات
let allData = [];
let allMarkers = L.layerGroup().addTo(map);

// دالة لجلب البيانات من ملف JSON
async function fetchData() {
    try {
        const response = await fetch('data.json');
        allData = await response.json();
        // عند جلب البيانات بنجاح، اعرضها
        displayMarkers(allData);
    } catch (error) {
        console.error('Error fetching data:', error);
    }
}

// دالة لعرض العلامات على الخريطة
function displayMarkers(data) {
    // إزالة جميع العلامات الحالية من الخريطة
    allMarkers.clearLayers();
    
    data.forEach(item => {
        const marker = L.marker([item.lat, item.lng]);
        
        // بناء محتوى النافذة المنبثقة
        const popupContent = `
            <div dir="rtl">
                <h6>${item.type} - ${item.district}</h6>
                <p><strong>مستوى الخطورة:</strong> <span style="font-weight: bold; color: ${getRiskColor(item.risk)};">${item.risk}</span></p>
                <p><strong>الوصف:</strong> ${item.description}</p>
            </div>
        `;
        
        marker.bindPopup(popupContent);
        marker.addTo(allMarkers);
    });
}

// دالة لتحديد لون الخطورة
function getRiskColor(risk) {
    switch (risk) {
        case 'عالي':
            return 'red';
        case 'متوسط':
            return 'orange';
        case 'منخفض':
            return 'green';
        default:
            return 'black';
    }
}

// دالة لتصفية البيانات بناءً على اختيارات المستخدم
function filterData() {
    const typeFilter = document.getElementById('type-filter').value;
    const riskFilter = document.getElementById('risk-filter').value;

    const filteredData = allData.filter(item => {
        const typeMatch = (typeFilter === 'all' || item.type === typeFilter);
        const riskMatch = (riskFilter === 'all' || item.risk === riskFilter);
        return typeMatch && riskMatch;
    });

    displayMarkers(filteredData);
}

// إضافة مستمعي الأحداث لعناصر التصفية
document.getElementById('type-filter').addEventListener('change', filterData);
document.getElementById('risk-filter').addEventListener('change', filterData);

// جلب البيانات عند تحميل الصفحة لأول مرة
fetchData();