let students = [];

// جلب البيانات
fetch('data/students.json')
  .then(r => r.json())
  .then(d => {
    students = d;
    initGrades();
  });

// التبديل بين طرق البحث
function switchMode(m) {
  document.getElementById('mode-id').style.display = m === 'id' ? 'block' : 'none';
  document.getElementById('mode-list').style.display = m === 'list' ? 'block' : 'none';
  document.getElementById('btn-id').classList.toggle('active', m === 'id');
  document.getElementById('btn-list').classList.toggle('active', m === 'list');
}

// توحيد الأرقام العربية والفارسية إلى أرقام قياسية قبل البحث
function normalizeDigits(value) {
  return String(value ?? '')
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06F0))
    .replace(/\D/g, '');
}

// البحث برقم الهوية
function searchById() {
  const id = normalizeDigits(document.getElementById('nationalId').value);
  // تحويل الأرقام لنصوص للمقارنة الآمنة
  const s = students.find(x => normalizeDigits(x.national_id) === id);
  document.getElementById('resultId').innerHTML = s ? render(s) : '<div class="result">لم يتم العثور على بيانات</div>';
}

// تعبئة قائمة الصفوف (مرتبة أبجدياً ورقمياً)
function initGrades() {
  const grades = [...new Set(students.map(s => s.grade))];
  
  // دالة الترتيب المحسنة
  grades.sort((a, b) => {
    return String(a).localeCompare(String(b), 'ar', { numeric: true });
  });

  const sel = document.getElementById('grade');
  sel.innerHTML = '<option value="">اختر الصف</option>';
  grades.forEach(x => sel.innerHTML += `<option value="${x}">${x}</option>`);
}

// تعبئة قائمة الفصول (مرتبة)
function loadClasses() {
  const grade = document.getElementById('grade').value;
  
  // فلترة الفصول الخاصة بالصف المختار فقط
  const classes = [...new Set(students
    .filter(s => String(s.grade) === grade)
    .map(s => s.class)
  )];

  // الترتيب
  classes.sort((a, b) => {
    return String(a).localeCompare(String(b), 'ar', { numeric: true });
  });

  const sel = document.getElementById('class');
  sel.innerHTML = '<option value="">اختر الفصل</option>';
  classes.forEach(x => sel.innerHTML += `<option value="${x}">${x}</option>`);
  
  // تصفير قائمة الطلاب
  document.getElementById('student').innerHTML = '<option value="">اختر الطالب</option>';
  document.getElementById('resultList').innerHTML = '';
}

// تعبئة قائمة الطلاب (مرتبة أبجدياً)
function loadStudents() {
  const grade = document.getElementById('grade').value;
  const cls = document.getElementById('class').value;
  
  const list = students.filter(s => String(s.grade) === grade && String(s.class) === cls);

  // ترتيب الطلاب أبجدياً حسب الاسم
  list.sort((a, b) => {
    return String(a.name).localeCompare(String(b.name), 'ar');
  });

  const sel = document.getElementById('student');
  sel.innerHTML = '<option value="">اختر الطالب</option>';
  list.forEach(s => sel.innerHTML += `<option value="${s.national_id}">${s.name}</option>`);
}

// عرض نتيجة الطالب المختار من القائمة
function showStudent() {
  const id = document.getElementById('student').value;
  if (!id) {
    document.getElementById('resultList').innerHTML = '';
    return;
  }
  const s = students.find(x => String(x.national_id) === id);
  document.getElementById('resultList').innerHTML = s ? render(s) : '';
}

// دالة عرض كارت الطالب
function render(s) {
  let gradeParam = "first";
  if (s.grade.includes("الثاني")) {
    gradeParam = "second";
  } else if (s.grade.includes("الثالث")) {
    gradeParam = "third";
  }

  return `
    <div class="result student-card">
      <div class="student-card-header">
        <div><span class="card-eyebrow">بطاقة الطالب</span><div class="student-name">${s.name}</div></div>
        <div class="verified-badge" aria-label="بيانات مؤكدة">✓</div>
      </div>
      <div class="student-info-grid">
        <div class="info-item info-wide"><span class="info-label">الصف والفصل</span><span class="info-value">${s.grade} <b>/ ${s.class}</b></span></div>
        <div class="info-item"><span class="info-label">رقم اللجنة</span><span class="info-value accent-value">${s.committee}</span></div>
        ${s.committee_location ? `<div class="info-item"><span class="info-label">مقر اللجنة</span><span class="info-value">${s.committee_location}</span></div>` : ''}
        <div class="seat-highlight"><span class="info-label">رقم الجلوس</span><span class="seat-number">${s.seat}</span><span class="seat-full">الرقم الكامل: ${s.seat_full}</span></div>
      </div>
      <div class="student-actions">
        <button class="view-my-schedule-btn" onclick="viewGradeSchedule('${s.grade}')"><span>📅</span> جدول اختبارات الصف <span class="button-arrow">←</span></button>
        <a class="view-map-btn" href="committee-map.html?committee=${encodeURIComponent(s.committee)}"><span>🗺️</span> موقع اللجنة <span class="button-arrow">←</span></a>
      </div>
    </div>
  `;
}

// دالة أمان إضافية للتوجيه المباشر في حال الكاش في المتصفح
function viewGradeSchedule(gradeKey) {
  let gradeParam = "first";
  if (gradeKey.includes("الثاني")) {
    gradeParam = "second";
  } else if (gradeKey.includes("الثالث")) {
    gradeParam = "third";
  }
  window.location.href = "schedule.html?grade=" + gradeParam;
}
