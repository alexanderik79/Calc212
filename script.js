const inputIds = ['deposit', 'risk', 'entryPrice', 'stopPrice', 'takePrice', 'targetRR', 'assetType'];

function calculate(changedId) {
    const d = parseFloat(document.getElementById('deposit').value) || 0;
    const r = parseFloat(document.getElementById('risk').value) || 0;
    const ep = parseFloat(document.getElementById('entryPrice').value) || 0;
    let sp = parseFloat(document.getElementById('stopPrice').value) || 0;
    let tp = parseFloat(document.getElementById('takePrice').value) || 0;
    let rr = parseFloat(document.getElementById('targetRR').value) || 0;
    const type = document.getElementById('assetType').value;

    // Регулювання SL/TP на основі RR
    if (changedId === 'takePrice') {
        const takeDist = Math.abs(tp - ep);
        const stopDist = rr !== 0 ? (takeDist / rr) : 0;
        sp = tp > ep ? (ep - stopDist) : (ep + stopDist);
        document.getElementById('stopPrice').value = sp.toFixed(5);
    } else {
        const stopDist = Math.abs(ep - sp);
        const takeDist = stopDist * rr;
        tp = sp < ep ? (ep + takeDist) : (ep - takeDist);
        document.getElementById('takePrice').value = tp.toFixed(5);
    }

    const priceDiff = Math.abs(ep - sp);
    const risk$ = d * (r / 100);

    if (priceDiff > 0) {
        let units = risk$ / priceDiff;
        let lot = 0;
        let pts = 0;

        // Налаштування під різні типи активів
        if (type === 'forex') {
            lot = units / 100000;
            pts = priceDiff * 100000;
        } else if (type === 'gold') {
            lot = units / 100;
            pts = priceDiff * 100;
        } else if (type === 'oil') {
            lot = units / 1000;
            pts = priceDiff * 100;
        } else {
            lot = units;
            pts = priceDiff;
        }

        // Оновлення UI
        document.getElementById('resUnits').innerText = Math.round(units).toLocaleString();
        document.getElementById('resLot').innerText = lot.toFixed(2);
        document.getElementById('resPts').innerText = Math.round(pts).toLocaleString();
        document.getElementById('resRiskCash').innerText = `-$${risk$.toFixed(0)}`;
        document.getElementById('resProfitCash').innerText = `+$${(risk$ * rr).toFixed(0)}`;
        document.getElementById('resRR').innerText = `1:${rr.toFixed(1)}`;
    }

    // Збереження в браузер
    inputIds.forEach(id => localStorage.setItem(id, document.getElementById(id).value));
}

// Надійне копіювання для мобільних та ПК
async function copyValue(elementId, isInput) {
    let textToCopy = "";
    if (isInput) {
        textToCopy = document.getElementById(elementId).value;
    } else {
        textToCopy = document.getElementById(elementId).innerText.replace(/[$, \-+]/g, '').replace(/,/g, '');
    }

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(textToCopy);
        } else {
            const textArea = document.createElement("textarea");
            textArea.value = textToCopy;
            textArea.style.position = "fixed";
            textArea.style.left = "-9999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            textArea.remove();
        }
        showToast("COPIED!");
    } catch (err) {
        console.error("Copy failed", err);
    }
}

function showToast(text) {
    const t = document.getElementById('toast');
    t.innerText = text;
    t.style.display = 'block';
    setTimeout(() => t.style.display = 'none', 1500);
}

window.onload = () => {
    inputIds.forEach(id => {
        const saved = localStorage.getItem(id);
        if (saved) document.getElementById(id).value = saved;
    });
    calculate();
};

inputIds.forEach(id => {
    document.getElementById(id).addEventListener('input', () => calculate(id));
});