const MAX_EXPENSES = 4000;

const incomeInput = document.getElementById('incomeInput');
const calculateBtn = document.getElementById('calculateBtn');
const errorMsg = document.getElementById('errorMsg');
const reportSection = document.getElementById('reportSection');
const totalIncomeDisplay = document.getElementById('totalIncomeDisplay');
const totalAllocatedDisplay = document.getElementById('totalAllocatedDisplay');
const surplusBox = document.getElementById('surplusBox');
const surplusDisplay = document.getElementById('surplusDisplay');
const surplusNote = document.getElementById('surplusNote');
const stackedBar = document.getElementById('stackedBar');
const barLegend = document.getElementById('barLegend');
const cardsGrid = document.getElementById('cardsGrid');
const reportTableBody = document.getElementById('reportTableBody');
const copyBtn = document.getElementById('copyBtn');
const downloadPdfBtn = document.getElementById('downloadPdfBtn');
const printBtn = document.getElementById('printBtn');

let lastReportText = '';
let lastIncome = 0;

function formatMoney(amount) {
  return new Intl.NumberFormat('ar-EG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount) + ' ج.م';
}

function calculateAndRender() {
  const raw = incomeInput.value.trim();
  const income = parseFloat(raw);

  if (!raw || isNaN(income) || income <= 0) {
    errorMsg.textContent = 'من فضلك أدخل مبلغاً صحيحاً أكبر من صفر.';
    reportSection.classList.add('hidden');
    return;
  }

  errorMsg.textContent = '';

  const gold = income * 0.10;
  const emergency = income * 0.10;
  const side = income * 0.10;
  const selfInvest = income * 0.30;
  const rawExpenses = income * 0.40;
  const expenses = Math.min(rawExpenses, MAX_EXPENSES);
  const surplus = rawExpenses > MAX_EXPENSES ? rawExpenses - MAX_EXPENSES : 0;

  const items = [
    {
      title: 'ادخار في الذهب / حفظ القيمة',
      rule: '10%',
      amount: gold,
      color: '#d97706',
      note: 'شراء ذهب أو أي أصل يحفظ قيمة الفلوس من التضخم.'
    },
    {
      title: 'صندوق الطوارئ',
      rule: '10%',
      amount: emergency,
      color: '#dc2626',
      note: 'للحالات الطارئة فقط (صحة، أعطال مفاجئة، إلخ).'
    },
    {
      title: 'مبلغ على جنب',
      rule: '10%',
      amount: side,
      color: '#2563eb',
      note: 'احتياطي مرن أو أهداف قريبة المدى.'
    },
    {
      title: 'استثمار في نفسك',
      rule: '30%',
      amount: selfInvest,
      color: '#7c3aed',
      note: 'كورسات، كتب، أدوات عمل، تطوير مهارات.'
    },
    {
      title: 'المصاريف الشهرية',
      rule: rawExpenses > MAX_EXPENSES ? 'بحد أقصى 4,000 ج.م' : '40%',
      amount: expenses,
      color: '#059669',
      note: rawExpenses > MAX_EXPENSES
        ? 'تم تطبيق سقف المصاريف (4,000 ج.م) لأن 40% تتجاوز الحد الأقصى.'
        : 'مواصلات، أكل، فواتير، ومصاريف شخصية.'
    }
  ];

  if (surplus > 0) {
    items.push({
      title: 'فائض بعد سقف المصاريف',
      rule: 'الباقي من الـ 40%',
      amount: surplus,
      color: '#0891b2',
      note: 'يمكن إضافته إلى ادخار الذهب أو الاستثمار في نفسك أو الطوارئ.'
    });
  }

  const totalAllocated = items.reduce((sum, item) => sum + item.amount, 0);

  totalIncomeDisplay.textContent = formatMoney(income);
  totalAllocatedDisplay.textContent = formatMoney(totalAllocated);

  if (surplus > 0) {
    surplusBox.classList.remove('hidden');
    surplusDisplay.textContent = formatMoney(surplus);
    surplusNote.classList.remove('hidden');
    surplusNote.textContent = `بما أن 40% من دخلك (${formatMoney(rawExpenses)}) أكبر من الحد الأقصى للمصاريف (${formatMoney(MAX_EXPENSES)})، يتبقى لديك فائض قدره ${formatMoney(surplus)} يمكنك توجيهه للادخار أو الاستثمار.`;
  } else {
    surplusBox.classList.add('hidden');
    surplusNote.classList.add('hidden');
  }

  // Stacked bar & legend
  stackedBar.innerHTML = '';
  barLegend.innerHTML = '';
  items.forEach(item => {
    const pct = (item.amount / income) * 100;
    const seg = document.createElement('div');
    seg.className = 'bar-segment';
    seg.style.width = `${pct}%`;
    seg.style.backgroundColor = item.color;
    seg.title = `${item.title}: ${pct.toFixed(1)}%`;
    stackedBar.appendChild(seg);

    const leg = document.createElement('div');
    leg.className = 'legend-item';
    leg.innerHTML = `<span class="legend-dot" style="background:${item.color}"></span><span>${item.title} (${pct.toFixed(1)}%)</span>`;
    barLegend.appendChild(leg);
  });

  // Cards
  cardsGrid.innerHTML = '';
  items.forEach(item => {
    const card = document.createElement('article');
    card.className = 'budget-card';
    card.style.borderTopColor = item.color;
    card.innerHTML = `
      <div class="card-top">
        <div class="card-title">${item.title}</div>
        <span class="card-pct">${item.rule}</span>
      </div>
      <div class="card-amount" style="color:${item.color}">${formatMoney(item.amount)}</div>
      <p class="card-desc">${item.note}</p>
    `;
    cardsGrid.appendChild(card);
  });

  // Table
  reportTableBody.innerHTML = '';
  const textLines = [`تقرير تقسيم الدخل الشهري (${formatMoney(income)})`, '--------------------------------'];
  items.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${item.title}</strong></td>
      <td>${item.rule}</td>
      <td><strong>${formatMoney(item.amount)}</strong></td>
      <td>${item.note}</td>
    `;
    reportTableBody.appendChild(tr);
    textLines.push(`• ${item.title} (${item.rule}): ${formatMoney(item.amount)}`);
  });
  lastReportText = textLines.join('\n');

  reportSection.classList.remove('hidden');
}

calculateBtn.addEventListener('click', calculateAndRender);

incomeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    calculateAndRender();
  }
});

document.querySelectorAll('.chip').forEach(btn => {
  btn.addEventListener('click', () => {
    incomeInput.value = btn.dataset.amount;
    calculateAndRender();
  });
});

copyBtn.addEventListener('click', async () => {
  if (!lastReportText) return;
  try {
    await navigator.clipboard.writeText(lastReportText);
    const original = copyBtn.textContent;
    copyBtn.textContent = 'تم النسخ ✓';
    setTimeout(() => (copyBtn.textContent = original), 1800);
  } catch {
    alert('تعذر النسخ تلقائياً، يمكنك تحديد الجدول ونسخه يدوياً.');
  }
});

downloadPdfBtn.addEventListener('click', async () => {
  if (reportSection.classList.contains('hidden')) return;

  if (typeof html2pdf === 'undefined') {
    window.print();
    return;
  }

  const actionsEl = document.querySelector('.actions');
  const originalText = downloadPdfBtn.textContent;
  downloadPdfBtn.disabled = true;
  downloadPdfBtn.textContent = 'جاري تجهيز PDF...';
  if (actionsEl) actionsEl.style.visibility = 'hidden';

  const options = {
    margin: 10,
    filename: `تقرير-الميزانية-${lastIncome || 'شهري'}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  try {
    await html2pdf().set(options).from(reportSection).save();
  } catch {
    alert('حدث خطأ أثناء إنشاء ملف PDF، سيتم فتح نافذة الطباعة لحفظه كـ PDF.');
    window.print();
  } finally {
    if (actionsEl) actionsEl.style.visibility = 'visible';
    downloadPdfBtn.disabled = false;
    downloadPdfBtn.textContent = originalText;
  }
});

printBtn.addEventListener('click', () => window.print());
