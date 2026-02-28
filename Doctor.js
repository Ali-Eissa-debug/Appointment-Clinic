document.addEventListener('DOMContentLoaded', ()=> {

    const tableBody = document.querySelector('#doctorTable tbody');
    const toast = document.getElementById('toast');
    const paySound = document.getElementById('paySound');
    const searchInput = document.getElementById('searchInput');

    let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
    const channel = new BroadcastChannel('appointments_channel');

    function showToast(message, type='success') {
        toast.textContent = message;
        toast.className = type;
        toast.style.display = "block";
        setTimeout(() => { toast.style.display = "none"; }, 2500);
    }

    function renderTable() {
        tableBody.innerHTML = "";

        appointments.sort((a, b) => {
    const dateA = new Date(`${a.fullDate} ${a.time}`);
    const dateB = new Date(`${b.fullDate} ${b.time}`);
    return dateA - dateB;
});

        appointments.forEach((app,index)=>{
            const isPaid = app.paid;
            const payBtnText = isPaid ? "🟢 مدفوع" : "🔵 لم يُدفع";
            const payBtnClass = isPaid ? "payBtn paid" : "payBtn";

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${app.name}</td>
                <td>${app.day}</td>
                <td>${app.fullDate}</td>
                <td>${app.time}</td>
                <td><button class="${payBtnClass}" data-index="${index}">${payBtnText}</button></td>
                <td><button class="cancelBtn" data-index="${index}">إلغاء</button></td>
            `;
            tableBody.appendChild(row);
        });

        // تفعيل الدفع
        document.querySelectorAll('.payBtn').forEach(btn=>{
            btn.addEventListener('click',(e)=>{
                const i = e.target.getAttribute('data-index');
                appointments[i].paid = !appointments[i].paid;
                localStorage.setItem('appointments', JSON.stringify(appointments));
                renderTable();
                if(appointments[i].paid){
                    showToast(`تم الدفع لمريض ${appointments[i].name}`, "success");
                    paySound.play();
                } else {
                    showToast(`تم إلغاء الدفع لمريض ${appointments[i].name}`, "error");
                }
            });
        });

        // تفعيل الإلغاء
        document.querySelectorAll('.cancelBtn').forEach(btn=>{
            btn.addEventListener('click',(e)=>{
                const i = e.target.getAttribute('data-index');
                if(confirm(`هل أنت متأكد من إلغاء ميعاد ${appointments[i].name} يوم ${appointments[i].day} ${appointments[i].fullDate} الساعة ${appointments[i].time}?`)){
                    appointments.splice(i,1);
                    localStorage.setItem('appointments', JSON.stringify(appointments));
                    renderTable();
                }
            });
        });
    }

    // فلترة البحث
    searchInput.addEventListener('input', ()=>{
        const query = searchInput.value.toLowerCase();
        const rows = tableBody.querySelectorAll('tr');
        rows.forEach(row => {
            const name = row.cells[0].textContent.toLowerCase();
            row.style.display = name.includes(query) ? '' : 'none';
        });
    });

    // استقبال الحجز الجديد من صفحة المريض
    channel.onmessage = (e)=>{
        if(e.data==='new_appointment'){
            appointments = JSON.parse(localStorage.getItem('appointments')) || [];
            renderTable();
        }
    }

    // أول عرض
    renderTable();
});