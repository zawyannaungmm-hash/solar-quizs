import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, set, push, onValue, update, remove, get } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAAZWK5ySk5Tq8zN3iPzmmb9aXewRl47Es",
  authDomain: "solar-quiz-project.firebaseapp.com",
  databaseURL: "https://solar-quiz-project-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "solar-quiz-project",
  storageBucket: "solar-quiz-project.firebasestorage.app",
  messagingSenderId: "160047145656",
  appId: "1:160047145656:web:5155ffa80fceb57f598a4d",
  measurementId: "G-98X9ZJRLQZ"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Solar Fire Safety Sample Questions (10 Questions)
const questions = [
    { q: "၁။ Solar စနစ်တွင် DC မှ AC သို့ ပြောင်းလဲပေးသော ပစ္စည်းမှာ အဘယ်နည်း?", options: ["Charge Controller", "Inverter", "Combiner Box", "MC4 Connector"], ans: 1 },
    { q: "၂။ Solar Panel များ မီးလောင်မှုဖြစ်ပွားပါက ဦးစွာ မည်သည့်အရာကို ဖြတ်တောက်ရမည်နည်း?", options: ["DC Isolator Switch", "ရေပိုက်ခေါင်း", "Battery ကြိုး", "Inverter မျက်နှာပြင်"], ans: 0 },
    { q: "၃။ လျှပ်စစ်မီးလောင်မှု (Class C/E) ကို ငြှိမ်းသတ်ရန် အသင့်တော်ဆုံး မီးသတ်ဆေးဘူးမှာ?", options: ["ရေမီးသတ်ဆေးဘူး (Water)", "အမြှုပ်မီးသတ်ဆေးဘူး (Foam)", "CO2 သို့မဟုတ် Dry Powder", "သဲပုံး"], ans: 2 },
    { q: "၄။ Solar ကြိုးများ ဆက်သွယ်ရာတွင် အပူလွန်ကဲပြီး မီးပွားမထွက်စေရန် မည်သည့် Connector သုံးရမည်နည်း?", options: ["ရိုးရိုး တိပ်ပတ်ခြင်း", "MC4 Connector စစ်စစ်", "ဝါယာကြိုး လိမ်ပတ်ခြင်း", "ပလတ်စတစ်ကလစ်"], ans: 1 },
    { q: "၅။ နေရောင်ခြည်ရှိနေသရွေ့ Solar Panel များတွင် မည်သည့်အရာ အမြဲရှိနေသနည်း?", options: ["AC လျှပ်စစ်", "DC ဗို့အား (Voltage)", "အပူချိန် သုည", "လျှပ်စစ်မရှိပါ"], ans: 1 },
    { q: "၆။ Lithium-ion Battery မီးလောင်မှုကို ငြှိမ်းသတ်ရာတွင် အဓိက ကြုံတွေ့ရသည့် အန္တရာယ်မှာ?", options: ["Thermal Runaway (အပူလွန်ကဲပေါက်ကွဲခြင်း)", "ရေခဲခြင်း", "အသံကျယ်ခြင်း", "အလင်းရောင်မှိန်ခြင်း"], ans: 0 },
    { q: "၇။ ခေါင်မိုးပေါ်ရှိ Solar Panel များကြားတွင် မီးသတ်သမားများ သွားလာနိုင်ရန် လမ်းကြောင်း (Access Pathway) အနည်းဆုံး ဘယ်လောက်ထားသင့်သနည်း?", options: ["၆ လက်မ", "၁ ပေ", "၃ ပေ (၃၆ လက်မ) ခန့်", "ထားရန်မလို"], ans: 2 },
    { q: "၈။ Solar စနစ်တွင် မိုးကြိုးပစ်ခြင်းနှင့် ဗို့အားဆောင့်တက်ခြင်းမှ ကာကွယ်ရန် မည်သည့်ပစ္စည်း တပ်ဆင်ရသနည်း?", options: ["SPD (Surge Protection Device)", "MCB တစ်လုံးတည်း", "Voltmeter", "Timer"], ans: 0 },
    { q: "၉။ နေ့ဘက်တွင် Solar မီးလောင်မှုဖြစ်ပွားပါက Panel များမှ လျှပ်စစ်ထွက်ရှိမှု လျော့နည်းစေရန် မည်သို့လုပ်ဆောင်နိုင်သနည်း?", options: ["ရေဖြင့်ပက်ခြင်း", "အလင်းပိတ် အထူစ (Tarpaulin) ဖြင့် အုပ်ခြင်း", "မှန်ကို ရိုက်ခွဲခြင်း", "လေမှုတ်စက်သုံးခြင်း"], ans: 1 },
    { q: "၁၀။ Battery ထားရှိသော အခန်းတွင် မည်သည့်စနစ် မဖြစ်မနေ ပါရှိရမည်နည်း?", options: ["လေဝင်လေထွက်ကောင်းမွန်မှု (Ventilation)", "အဲယားကွန်း အပူပေးစနစ်", "မှောင်မိုက်နေသော အခန်း", "ရေကန်"], ans: 0 }
];

let currentQIndex = 0;
let timerInterval = null;
let playerId = localStorage.getItem('solar_quiz_pid') || null;
let hasAnsweredCurrent = false;

const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('role') === 'player') {
    initPlayer();
}

// ==================== HOST FUNCTIONS ====================
window.initHost = function() {
    document.getElementById('role-screen').classList.add('hidden');
    document.getElementById('host-screen').classList.remove('hidden');

    const joinLink = window.location.href.split('?')[0] + '?role=player';
    document.getElementById('join-url').innerText = joinLink;
    document.getElementById('qrcode').innerHTML = "";
    new QRCode(document.getElementById("qrcode"), { text: joinLink, width: 180, height: 180 });

    onValue(ref(db, 'players'), (snapshot) => {
        const players = snapshot.val() || {};
        const keys = Object.keys(players);
        document.getElementById('joined-count').innerText = keys.length;
        document.getElementById('total-players-q').innerText = keys.length;

        const listDiv = document.getElementById('player-list');
        listDiv.innerHTML = '';
        keys.forEach(k => {
            const tag = document.createElement('div');
            tag.className = 'player-tag';
            tag.innerText = players[k].name;
            listDiv.appendChild(tag);
        });

        if (currentQIndex < questions.length) {
            let ansCount = 0;
            keys.forEach(k => {
                if (players[k].answers && players[k].answers[currentQIndex] !== undefined) {
                    ansCount++;
                }
            });
            document.getElementById('answered-count').innerText = ansCount;
        }
    });
};

window.resetSystem = async function() {
    if (confirm("ဒေတာအားလုံးကို ဖျက်ပြီး အစမှ ပြန်စမည်လား?")) {
        await remove(ref(db));
        location.reload();
    }
};

window.startQuiz = function() {
    currentQIndex = 0;
    document.getElementById('host-lobby').classList.add('hidden');
    document.getElementById('host-question-box').classList.remove('hidden');
    loadHostQuestion();
};

function loadHostQuestion() {
    const qData = questions[currentQIndex];
    document.getElementById('q-number').innerText = `${currentQIndex + 1} / ${questions.length}`;
    document.getElementById('host-q-text').innerText = qData.q;
    document.getElementById('next-q-btn').classList.add('hidden');
    document.getElementById('answered-count').innerText = "0";

    const optContainer = document.getElementById('host-options');
    optContainer.innerHTML = '';
    qData.options.forEach((opt, idx) => {
        const div = document.createElement('div');
        div.className = 'option-btn';
        div.id = `host-opt-${idx}`;
        div.innerText = `${['A', 'B', 'C', 'D'][idx]}. ${opt}`;
        optContainer.appendChild(div);
    });

    const now = Date.now();
    set(ref(db, 'gameState'), {
        status: 'question',
        qIndex: currentQIndex,
        startTime: now
    });

    let timeLeft = 10;
    document.getElementById('host-timer').innerText = timeLeft;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('host-timer').innerText = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            revealAnswer();
        }
    }, 1000);
}

function revealAnswer() {
    const correctIdx = questions[currentQIndex].ans;
    document.getElementById(`host-opt-${correctIdx}`).classList.add('correct');

    set(ref(db, 'gameState'), {
        status: 'reveal',
        qIndex: currentQIndex
    });

    const nextBtn = document.getElementById('next-q-btn');
    nextBtn.innerText = (currentQIndex === questions.length - 1) ? "🏆 ရလဒ်များ ကြည့်မည်" : "⏭️ နောက်မေးခွန်းသို့";
    nextBtn.classList.remove('hidden');
}

window.nextQuestion = function() {
    currentQIndex++;
    if (currentQIndex < questions.length) {
        loadHostQuestion();
    } else {
        showLeaderboard();
    }
};

async function showLeaderboard() {
    document.getElementById('host-question-box').classList.add('hidden');
    document.getElementById('host-leaderboard').classList.remove('hidden');
    set(ref(db, 'gameState'), { status: 'end' });

    const snapshot = await get(ref(db, 'players'));
    const players = snapshot.val() || {};

    let ranking = Object.keys(players).map(k => {
        const p = players[k];
        return {
            name: p.name,
            score: p.score || 0,
            totalTime: p.totalTime || 999
        };
    });

    ranking.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.totalTime - b.totalTime;
    });

    const tbody = document.getElementById('leaderboard-body');
    tbody.innerHTML = '';
    ranking.forEach((r, idx) => {
        const tr = document.createElement('tr');
        const medal = idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1;
        tr.innerHTML = `
            <td>${medal}</td>
            <td>${r.name}</td>
            <td>${r.score} / 10</td>
            <td>${r.score > 0 ? r.totalTime.toFixed(2) + ' s' : '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ==================== PLAYER FUNCTIONS ====================
window.initPlayer = function() {
    document.getElementById('role-screen').classList.add('hidden');
    document.getElementById('player-screen').classList.remove('hidden');
};

window.joinGame = async function() {
    const name = document.getElementById('player-name').value.trim();
    if (!name) return alert("ကျေးဇူးပြု၍ အမည်ထည့်ပါ");

    const newPlayerRef = push(ref(db, 'players'));
    playerId = newPlayerRef.key;
    localStorage.setItem('solar_quiz_pid', playerId);

    await set(newPlayerRef, {
        name: name,
        score: 0,
        totalTime: 0
    });

    document.getElementById('player-join').classList.add('hidden');
    document.getElementById('player-wait').classList.remove('hidden');
    document.getElementById('welcome-msg').innerText = `ကြိုဆိုပါတယ် ${name}!`;

    listenToGameState();
};

function listenToGameState() {
    let pTimer = null;
    onValue(ref(db, 'gameState'), (snapshot) => {
        const state = snapshot.val();
        if (!state) return;

        if (state.status === 'question') {
            hasAnsweredCurrent = false;
            document.getElementById('player-wait').classList.add('hidden');
            document.getElementById('player-quiz').classList.remove('hidden');
            document.getElementById('p-status').innerText = "";

            const qIdx = state.qIndex;
            const qData = questions[qIdx];
            document.getElementById('p-q-num').innerText = qIdx + 1;
            document.getElementById('p-q-text').innerText = qData.q;

            const optDiv = document.getElementById('p-options');
            optDiv.innerHTML = '';
            qData.options.forEach((opt, idx) => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';
                btn.innerText = `${['A', 'B', 'C', 'D'][idx]}. ${opt}`;
                btn.onclick = () => submitAnswer(qIdx, idx, state.startTime, btn);
                optDiv.appendChild(btn);
            });

            let tLeft = 10;
            document.getElementById('p-timer').innerText = tLeft;
            clearInterval(pTimer);
            pTimer = setInterval(() => {
                tLeft--;
                document.getElementById('p-timer').innerText = tLeft;
                if (tLeft <= 0) {
                    clearInterval(pTimer);
                    disablePlayerButtons();
                }
            }, 1000);

        } else if (state.status === 'reveal') {
            clearInterval(pTimer);
            disablePlayerButtons();
            const correctAns = questions[state.qIndex].options[questions[state.qIndex].ans];
            document.getElementById('p-status').innerText = `အဖြေမှန်: ${correctAns}`;

        } else if (state.status === 'end') {
            document.getElementById('player-quiz').classList.add('hidden');
            document.getElementById('player-end').classList.remove('hidden');
            get(ref(db, `players/${playerId}`)).then(snap => {
                const data = snap.val();
                if (data) {
                    document.getElementById('p-final-score').innerText = `သင်ရရှိသော အမှတ်: ${data.score} / 10 မှတ်`;
                }
            });
        }
    });
}

async function submitAnswer(qIdx, selectedIdx, startTime, btnElement) {
    if (hasAnsweredCurrent) return;
    hasAnsweredCurrent = true;

    const timeTaken = (Date.now() - startTime) / 1000;
    btnElement.classList.add('selected');
    disablePlayerButtons();
    document.getElementById('p-status').innerText = `ဖြေဆိုပြီးပါပြီ (${timeTaken.toFixed(2)} စက္ကန့်)`;

    const isCorrect = (selectedIdx === questions[qIdx].ans);
    const playerRef = ref(db, `players/${playerId}`);
    const snap = await get(playerRef);
    const pData = snap.val();

    const newScore = (pData.score || 0) + (isCorrect ? 1 : 0);
    const newTime = (pData.totalTime || 0) + (isCorrect ? timeTaken : 10);

    await update(playerRef, {
        score: newScore,
        totalTime: newTime,
        [`answers/${qIdx}`]: selectedIdx
    });
}

function disablePlayerButtons() {
    const btns = document.querySelectorAll('#p-options .option-btn');
    btns.forEach(b => b.disabled = true);
}
