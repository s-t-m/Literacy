// ===== 音效系统 =====
const sfx={ctx:null,init(){if(this.ctx)return;this.ctx=new(window.AudioContext||window.webkitAudioContext)},play(t){this.init();const c=this.ctx,n=c.currentTime,o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);switch(t){case'click':o.frequency.value=800;g.gain.value=0.1;o.start(n);g.gain.exponentialRampToValueAtTime(.001,n+.05);o.stop(n+.05);break;case'correct':o.frequency.value=523;g.gain.value=0.15;o.start(n);o.frequency.setValueAtTime(523,n);o.frequency.setValueAtTime(659,n+.1);g.gain.exponentialRampToValueAtTime(.001,n+.3);o.stop(n+.3);break;case'wrong':o.frequency.value=400;g.gain.value=0.1;o.start(n);o.frequency.linearRampToValueAtTime(300,n+.2);g.gain.exponentialRampToValueAtTime(.001,n+.3);o.stop(n+.3);break;case'star':o.frequency.value=800;g.gain.value=0.15;o.start(n);o.frequency.setValueAtTime(800,n);o.frequency.setValueAtTime(1e3,n+.05);o.frequency.setValueAtTime(1200,n+.1);g.gain.exponentialRampToValueAtTime(.001,n+.2);o.stop(n+.2);break}}};
// ===== 笔顺动画 =====
let strokeWriter=null;
function showStrokeAnim(ch){
  sfx.play('star');
  let ov=document.getElementById('stroke-anim-overlay');
  if(!ov){
    ov=document.createElement('div');
    ov.id='stroke-anim-overlay';
    ov.className='stroke-anim';
    ov.innerHTML='<div class="stroke-card">'+
      '<div class="stroke-char">'+ch+'</div>'+
      '<div class="stroke-area"><div id="stroke-target"></div></div>'+
      '<div class="stroke-hint">看清楚笔顺哦</div>'+
      '<button class="stroke-replay" onclick="replayStroke()">再看一次</button>'+
      '<button class="stroke-close" onclick="closeStrokeAnim()">关闭</button>'+
      '</div>';
    document.body.appendChild(ov);
  }else{
    ov.style.display='flex';
    document.querySelector('.stroke-char').textContent=ch;
  }
  if(typeof HanziWriter!=='undefined'){
    const t=document.getElementById('stroke-target');
    if(t){t.innerHTML='';
      strokeWriter=HanziWriter.create('stroke-target',ch,{width:200,height:200,padding:5,showOutline:true,strokeAnimationSpeed:1,delayBetweenStrokes:300});
      strokeWriter.animateCharacter();
    }
  }
}
function replayStroke(){if(strokeWriter)strokeWriter.animateCharacter()}
function closeStrokeAnim(){const ov=document.getElementById('stroke-anim-overlay');if(ov)ov.style.display='none'}

// ===== 应用状态 =====
const state = {
  learned: JSON.parse(localStorage.getItem('learned') || '{}'), // { '马': true, ... }
  currentTheme: null,
  currentCharIdx: 0,
  practiceQueue: [],
  practiceIdx: 0,
  practiceCorrect: 0,
  answered: false,
};

function saveLearned() {
  localStorage.setItem('learned', JSON.stringify(state.learned));
}

function totalLearned() {
  return Object.keys(state.learned).length;
}

function totalChars() {
  return THEMES.reduce((s, t) => s + t.chars.length, 0);
}

function themeLearned(themeIdx) {
  return THEMES[themeIdx].chars.filter(c => state.learned[c.ch]).length;
}

// ===== 视图切换 =====
const views = {};
function initView() {
  ['home', 'charlist', 'chardetail', 'practice'].forEach(id => {
    views[id] = document.getElementById(id);
  });
}

function showView(id) {
  Object.entries(views).forEach(([key, el]) => {
    if (key === id) {
      el.classList.remove('hidden', 'slide-left', 'slide-right');
    } else {
      el.classList.add('hidden', 'slide-left');
    }
  });
}

function pushView(id) {
  Object.entries(views).forEach(([key, el]) => {
    if (key === id) {
      el.classList.remove('hidden', 'slide-left');
      el.classList.add('slide-right');
      requestAnimationFrame(() => {
        el.classList.remove('slide-right');
      });
    } else if (!el.classList.contains('hidden')) {
      el.classList.add('slide-left');
    }
  });
}

function popView(targetId) {
  Object.entries(views).forEach(([key, el]) => {
    if (key === targetId) {
      el.classList.remove('hidden', 'slide-left');
    } else {
      el.classList.add('hidden', 'slide-left');
    }
  });
}

// ===== 浮动装饰 =====
function addDecos() {
  const decos = ['⭐', '🌟', '💫', '✨', '🎈', '🦋', '🌈'];
  for (let i = 0; i < 6; i++) {
    const d = document.createElement('div');
    d.className = 'deco';
    d.textContent = decos[i % decos.length];
    d.style.left = (10 + Math.random() * 80) + '%';
    d.style.top = (5 + Math.random() * 85) + '%';
    d.style.animationDelay = (Math.random() * 3) + 's';
    d.style.fontSize = (18 + Math.random() * 16) + 'px';
    document.body.appendChild(d);
  }
}

// ===== 星星爆发效果 =====
function burstStars(x, y) {
  const stars = ['⭐', '🌟', '✨', '💖', '🎉'];
  for (let i = 0; i < 5; i++) {
    const s = document.createElement('div');
    s.className = 'star-burst';
    s.textContent = stars[i];
    s.style.left = (x + (Math.random() - 0.5) * 60) + 'px';
    s.style.top = (y + (Math.random() - 0.5) * 30) + 'px';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

// ===== 语音播报 =====
function speak(text) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-CN';
  u.rate = 0.8;
  u.pitch = 1.1;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// ===== 渲染首页 =====
function renderHome() {
  const learned = totalLearned();
  const total = totalChars();
  views.home.innerHTML = `
    <div class="home-header">
      <div class="home-title">识字乐园</div>
      <div class="home-subtitle">和小伙伴一起认识汉字吧</div>
    </div>
    <div class="home-stats">
      <div class="stat-item">已学 <span class="stat-num">${learned}</span> / ${total} 字</div>
      <div class="stat-item" onclick="startAllPractice()" style="cursor:pointer;color:#4ECDC4;font-weight:600">🎯 复习一下</div>
    </div>
    <div class="theme-grid">
      ${THEMES.map((t, i) => {
        const tl = themeLearned(i);
        const pct = Math.round(tl / t.chars.length * 100);
        return `
          <div class="theme-card theme-${i}" onclick="openTheme(${i})">
            <span class="theme-icon">${t.icon}</span>
            <div class="theme-name">${t.name}</div>
            <div class="theme-count">${tl}/${t.chars.length} 字</div>
            <div class="theme-bar"><div class="theme-bar-fill" style="width:${pct}%"></div></div>
          </div>`;
      }).join('')}
    </div>`;
}

// ===== 渲染字卡列表 =====
function renderCharList() {
  const theme = THEMES[state.currentTheme];
  views.charlist.innerHTML = `
    <div class="list-header">
      <button class="back-btn" onclick="goHome()">←</button>
      <div class="list-title">${theme.icon} ${theme.name}</div>
      <div class="list-spacer"></div>
    </div>
    <div class="char-grid">
      ${theme.chars.map((c, i) => `
        <div class="char-card ${state.learned[c.ch] ? 'learned' : ''}" onclick="openCharDetail(${i})">
          <div class="big">${c.ch}</div>
          <div class="py">${c.py}</div>
        </div>`).join('')}
    </div>`;
}

// ===== 渲染字卡详情 =====
function renderCharDetail() {
  const theme = THEMES[state.currentTheme];
  const c = theme.chars[state.currentCharIdx];
  const isLearned = !!state.learned[c.ch];
  const canPrev = state.currentCharIdx > 0;
  const canNext = state.currentCharIdx < theme.chars.length - 1;

  views.chardetail.innerHTML = `
    <div class="detail-header">
      <button class="back-btn" onclick="goCharList()">←</button>
      <div class="list-title">${theme.name}</div>
      <div class="list-spacer"></div>
    </div>
    <div class="detail-body">
      <div class="pinyin-display">${c.py}</div>
      <div class="char-display" onclick="speak('${c.ch}')">${c.ch}</div>
      <div class="emoji-display">${c.emoji}</div>
      <div class="example-word">${c.word} · ${c.sentence}</div>
    </div>
    <div class="detail-nav">
      <button class="nav-btn" ${canPrev ? '' : 'disabled'} onclick="prevChar()">← 上一个</button>
      <button class="nav-btn" ${canNext ? '' : 'disabled'} onclick="nextChar()">下一个 →</button>
    </div>
    <div class="detail-actions">
      <button class="action-btn btn-pronounce" onclick="speak('${c.ch}${c.word}')"><span class="btn-icon">🔊</span>读一读</button>
      <button class="action-btn btn-stroke" onclick="showStrokeAnim('${c.ch}')"><span class="btn-icon">✍️</span>笔顺</button>
      <button class="action-btn btn-learned ${isLearned ? 'done' : ''}" onclick="toggleLearned('${c.ch}')">
        <span class="btn-icon">${isLearned ? '✅' : '⭐'}</span>${isLearned ? '已学会' : '学会了'}
      </button>
    </div>`;

  // 自动播报
  setTimeout(() => speak(c.ch), 300);
}

// ===== 标记学会/取消 =====
function toggleLearned(ch) {
  if (state.learned[ch]) {
    delete state.learned[ch];
  } else {
    state.learned[ch] = true;
    sfx.play('star');burstStars(window.innerWidth / 2, window.innerHeight / 2);
  }
  saveLearned();
  renderCharDetail();
  renderCharList(); // 同步列表状态
}

// ===== 上一个/下一个字 =====
function prevChar() {
  if (state.currentCharIdx > 0) {
    state.currentCharIdx--;
    renderCharDetail();
  }
}
function nextChar() {
  const theme = THEMES[state.currentTheme];
  if (state.currentCharIdx < theme.chars.length - 1) {
    state.currentCharIdx++;
    renderCharDetail();
  }
}

// ===== 练习模式 =====
function startAllPractice() {
  const all = [];
  THEMES.forEach(t => t.chars.forEach(c => all.push(c)));
  shuffle(all);
  state.practiceQueue = all.slice(0, 10);
  state.practiceIdx = 0;
  state.practiceCorrect = 0;
  state.answered = false;
  pushView('practice');
  renderPractice();
}

function startThemePractice() {
  const theme = THEMES[state.currentTheme];
  const chars = [...theme.chars];
  shuffle(chars);
  state.practiceQueue = chars.slice(0, Math.min(8, chars.length));
  state.practiceIdx = 0;
  state.practiceCorrect = 0;
  state.answered = false;
  pushView('practice');
  renderPractice();
}

function renderPractice() {
  if (state.practiceIdx >= state.practiceQueue.length) {
    renderPracticeDone();
    return;
  }
  const c = state.practiceQueue[state.practiceIdx];
  const pct = Math.round(state.practiceIdx / state.practiceQueue.length * 100);

  // 随机决定题型：0=看字选图, 1=看图选字
  const qType = Math.random() < 0.5 ? 0 : 1;

  // 生成干扰选项
  const allChars = THEMES.flatMap(t => t.chars);
  const others = allChars.filter(x => x.ch !== c.ch);
  shuffle(others);
  const options = [c, ...others.slice(0, 3)];
  shuffle(options);

  let promptHTML, optionsHTML;
  if (qType === 0) {
    // 看字选图
    promptHTML = `<div class="practice-char">${c.ch}</div><div class="practice-hint">选出对应的图片</div>`;
    optionsHTML = options.map(o => `
      <div class="option-card" data-ch="${o.ch}" data-correct="${o.ch === c.ch}" onclick="checkPractice(this, '${c.ch}')">
        ${o.emoji}
      </div>`).join('');
  } else {
    // 看图选字
    promptHTML = `<div class="practice-char">${c.emoji}</div><div class="practice-hint">选出对应的汉字</div>`;
    optionsHTML = options.map(o => `
      <div class="option-card char-option-card" data-ch="${o.ch}" data-correct="${o.ch === c.ch}" onclick="checkPractice(this, '${c.ch}')">
        ${o.ch}
      </div>`).join('');
  }

  state.answered = false;
  views.practice.innerHTML = `
    <div class="practice-header">
      <button class="back-btn" onclick="goHome()">←</button>
      <div class="practice-title">趣味练习</div>
      <div class="list-spacer"></div>
    </div>
    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    ${promptHTML}
    <div class="option-grid">${optionsHTML}</div>`;
}

function checkPractice(el, correctCh) {
  if (state.answered) return;
  state.answered = true;

  const picked = el.dataset.ch;
  const isCorrect = picked === correctCh;

  document.querySelectorAll('.option-card').forEach(card => {
    card.classList.add('picked');
    if (card.dataset.ch === correctCh) card.classList.add('correct');
  });

  if (isCorrect) {
    state.practiceCorrect++;
    burstStars(el.getBoundingClientRect().x + 40, el.getBoundingClientRect().y + 40);
    sfx.play('correct');speak('对了');
  } else {
    el.classList.add('wrong');
    sfx.play('wrong');speak(correctCh);
  }

  // 标记为已学
  state.learned[correctCh] = true;
  saveLearned();

  setTimeout(() => {
    state.practiceIdx++;
    renderPractice();
  }, 1200);
}

function renderPracticeDone() {
  const total = state.practiceQueue.length;
  const correct = state.practiceCorrect;
  const emoji = correct === total ? '🏆' : correct >= total * 0.7 ? '🌟' : '💪';
  const msg = correct === total ? '全部答对啦，太棒了！' : correct >= total * 0.7 ? '答对了好多，真厉害！' : '继续加油，你会越来越棒！';
  speak(msg);

  views.practice.innerHTML = `
    <div class="practice-header">
      <button class="back-btn" onclick="goHome()">←</button>
      <div class="practice-title">练习完成</div>
      <div class="list-spacer"></div>
    </div>
    <div class="practice-done">
      <div class="done-emoji">${emoji}</div>
      <div class="done-title">${correct} / ${total}</div>
      <div class="done-sub">${msg}</div>
      <button class="done-btn" onclick="goHome()">回到首页</button>
    </div>`;
}

// ===== 导航 =====
function openTheme(idx) {
    sfx.play('click');
  state.currentTheme = idx;
  pushView('charlist');
  renderCharList();
}

function openCharDetail(idx) {
    sfx.play('click');
  state.currentCharIdx = idx;
  pushView('chardetail');
  renderCharDetail();
}

function goHome() {
    sfx.play('click');
  showView('home');
  renderHome();
}

function goCharList() {
    sfx.play('click');
  showView('charlist');
  renderCharList();
}

// ===== 工具函数 =====
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', () => {
  initView();
  addDecos();
  renderHome();
  showView('home');
});
