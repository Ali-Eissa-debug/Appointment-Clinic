const bookBtn = document.getElementById('bookBtn');
const toast = document.getElementById('toast');

const channel = new BroadcastChannel('appointments_channel');

function showToast(message, type='success') {
    toast.textContent = message;
    toast.className = type;
    toast.style.display = "block";
    setTimeout(()=>{ toast.style.display = "none"; }, 2500);
}

// دالة لحساب التاريخ التالي حسب اليوم المختار
function getNextDateForDay(dayName){
    const days = ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
    const today = new Date();
    let dayIndex = days.indexOf(dayName);
    let result = new Date(today.getFullYear(), today.getMonth(), today.getDate());

    while(result.getDay() !== ((dayIndex+1)%7)) {
        result.setDate(result.getDate() + 1);
    }
    return result.toISOString().split('T')[0];
}

bookBtn.addEventListener('click', ()=>{
    const name = document.getElementById('patientName').value.trim();
    const day = document.getElementById('daySelect').value;
    const time = document.getElementById('timeInput').value;

    if(!name || !time){
        showToast('الرجاء إدخال الاسم والوقت', 'error');
        return;
    }

    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const fullDate = getNextDateForDay(day);

    const exists = appointments.find(a => a.fullDate===fullDate && a.time===time);
    if(exists){
        showToast('الموعد محجوز بالفعل', 'error');
        return;
    }

    appointments.push({name, day, fullDate, time, paid:false});
    localStorage.setItem('appointments', JSON.stringify(appointments));

    channel.postMessage('new_appointment');

    showToast('تم حجز الموعد بنجاح');

    document.getElementById('patientName').value = '';
});