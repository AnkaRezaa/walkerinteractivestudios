const form = document.querySelector('#builder');
const summary = document.querySelector('.summary');
const idea = document.querySelector('#idea');
const preview = document.querySelector('#preview');
const notice = document.querySelector('#notice');
const prompts = {
    web: ['Siapa pengunjungnya dan apa yang ingin mereka lakukan?', 'Contoh: Pengunjung kedai bisa melihat menu dan memesan meja.'],
    tech: ['Tugas apa yang ingin kamu otomatisasi?', 'Contoh: Tim toko perlu merekap pesanan dari formulir setiap sore.'],
    game: ['Apa yang akan dilakukan pemain?', 'Contoh: Pemain menghindari rintangan dengan satu sentuhan di ponsel.'],
    other: ['Siapa yang ingin kamu bantu dan apa kendalanya?', 'Ceritakan masalah yang sedang kamu hadapi.']
};
function animatePanel(panel) {
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo(panel,{y:22,opacity:0},{y:0,opacity:1,duration:.5,overwrite:true});
    }
}
function updateQuestion() {
    const [question, example] = prompts[form.elements.kind.value];
    document.querySelector('#question').textContent = '02 / ' + question;
    idea.placeholder = example;
    animatePanel(document.querySelector('#question'));
}
const chosen = new URLSearchParams(location.search).get('type');
for (const radio of form.elements.kind) {
    if (radio.value === chosen) radio.checked = true;
    radio.onchange = updateQuestion;
}
updateQuestion();
idea.oninput = () => idea.setCustomValidity('');
form.onsubmit = event => {
    event.preventDefault();
    if (!idea.value.trim()) {
        idea.setCustomValidity('Tuliskan idemu terlebih dahulu.');
        idea.reportValidity();
        return;
    }
    const type = form.querySelector('input:checked').parentElement.textContent;
    const time = document.querySelector('#time').value;
    preview.textContent = 'Halo Walker Interactive,\n\nPilihan proyek: ' + type +
        '\nRencana mulai: ' + time + '\n\n' + idea.value.trim() + '\n\nBisa kita diskusikan langkah pertamanya?';
    document.querySelector('#send').href = 'mailto:hello@walkerinteractive.com?subject=' +
        encodeURIComponent('Brief proyek — ' + type) + '&body=' + encodeURIComponent(preview.textContent);
    notice.textContent = '';
    form.hidden = true;
    summary.hidden = false;
    animatePanel(summary);
    document.querySelector('#send').focus();
};
document.querySelector('#edit').onclick = () => {
    form.hidden = false;
    summary.hidden = true;
    animatePanel(form);
    idea.focus();
};
document.querySelector('#copy').onclick = async () => {
    try {
        await navigator.clipboard.writeText(preview.textContent);
        notice.textContent = 'Brief tersalin.';
    } catch {
        const range = document.createRange();
        range.selectNodeContents(preview);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        notice.textContent = 'Teks sudah dipilih. Gunakan perintah Salin di perangkatmu.';
    }
};
