const tabs = document.querySelectorAll('.tab-btn');
const contents = document.querySelectorAll('.tab-content');
tabs.forEach(btn => {
  btn.addEventListener('click', () => {
    tabs.forEach(b => b.classList.remove('active'));
    contents.forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

function addLog(msg) {
  const container = document.getElementById('logs-container');
  const empty = container.querySelector('.empty');
  if (empty) empty.remove();
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  container.prepend(entry);
}

const fileInput = document.getElementById('fileInput');
const hashResult = document.getElementById('hash-result');
const EICAR_HASH = '275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f';

if (fileInput) {
  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    document.getElementById('fileName').textContent = file.name;
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    const alertTxt = hex === EICAR_HASH ? '\n⚠️ ALERTE : Signature EICAR détectée !' : '\n✅ Aucune signature malveillante connue.';
    hashResult.hidden = false;
    hashResult.textContent = `Fichier : ${file.name}\nSHA-256 : ${hex}${alertTxt}`;
    addLog(`Analyse SHA-256 : ${file.name} (${hex.slice(0, 12)}...)`);
  });
}

document.getElementById('eicarBtn')?.addEventListener('click', () => {
  hashResult.hidden = false;
  hashResult.textContent = `Fichier : eicar.com.txt (Simulation)\nSHA-256 : ${EICAR_HASH}\n⚠️ ALERTE : Signature EICAR détectée !`;
  addLog('ALERTE CRITIQUE : Signature test EICAR déclenchée.');
});

document.getElementById('sos-btn')?.addEventListener('click', () => {
  addLog('🚨 ALERTE SOS : Procédure d’isolation réseau déclenchée par l’opérateur.');
  alert('Alerte SOS enregistrée dans le Journal SIEM.');
});

document.getElementById('entropyInput')?.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const freq = new Array(256).fill(0);
  bytes.forEach(b => freq[b]++);
  let ent = 0;
  for (let i = 0; i < 256; i++) {
    if (freq[i] > 0) {
      const p = freq[i] / bytes.length;
      ent -= p * Math.log2(p);
    }
  }
  const res = document.getElementById('entropy-result');
  res.hidden = false;
  res.textContent = `Fichier : ${file.name}\nEntropie de Shannon : ${ent.toFixed(3)} / 8.000\n${ent > 7.5 ? '⚠️ Entropie élevée (fichier chiffré ou compressé).' : '✅ Entropie normale.'}`;
  addLog(`Mesure d’entropie sur ${file.name} : ${ent.toFixed(2)}/8`);
});

document.getElementById('incident-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const company = document.getElementById('company').value.trim();
  const type = document.getElementById('issue-type').value;
  if (!company) return;
  const status = document.getElementById('form-status');
  status.hidden = false;
  status.textContent = `✅ Signalement enregistré pour ${company} (${type}).`;
  addLog(`Ticket créé : ${company} — ${type}`);
});
