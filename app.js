let questions = [];
let session = [];
let index = 0;
const LS = 'takken-r7-progress-v1';
const $ = (id) => document.getElementById(id);
const els = ['mode','category','categoryWrap','start','quiz','progressText','categoryText','questionTitle','questionText','choices','result','explanation','next','prev','totalAnswered','correctRate','mistakeCount','resetStats'].reduce((a,id)=>(a[id]=$(id),a),{});
function loadStats(){ return JSON.parse(localStorage.getItem(LS) || '{"answered":0,"correct":0,"mistakes":{}}'); }
function saveStats(s){ localStorage.setItem(LS, JSON.stringify(s)); renderStats(); }
function renderStats(){ const s=loadStats(); els.totalAnswered.textContent=s.answered||0; els.correctRate.textContent=s.answered?Math.round((s.correct/s.answered)*100)+'%':'0%'; els.mistakeCount.textContent=Object.keys(s.mistakes||{}).length; }
function shuffle(arr){ return [...arr].sort(()=>Math.random()-0.5); }
function setupCategories(){ const cats=[...new Set(questions.map(q=>q.category))]; els.category.innerHTML=cats.map(c=>`<option value="${c}">${c}</option>`).join(''); }
function selectSession(){ const mode=els.mode.value; let pool=questions.filter(q=>q.answer!==null && q.choices.length===4); if(mode==='category') pool=pool.filter(q=>q.category===els.category.value); if(mode==='mistakes'){ const m=loadStats().mistakes||{}; pool=pool.filter(q=>m[q.id]); } if(mode==='random50') pool=shuffle(pool).slice(0,50); if(mode==='all'||mode==='category'||mode==='mistakes') pool=[...pool].sort((a,b)=>a.id-b.id); return pool; }
function start(){ session=selectSession(); index=0; if(!session.length){ alert('対象の問題がありません。'); return; } els.quiz.classList.remove('hidden'); renderQuestion(); window.scrollTo({top:0,behavior:'smooth'}); }
function renderQuestion(){ const q=session[index]; els.progressText.textContent=`${index+1} / ${session.length}`; els.categoryText.textContent=`${q.category}${q.topic?'｜'+q.topic:''}${q.difficulty?'｜難易度'+q.difficulty:''}`; els.questionTitle.textContent=`問${q.id}`; els.questionText.textContent=q.question; els.result.className='hidden'; els.explanation.className='hidden'; els.explanation.textContent=''; els.choices.innerHTML=q.choices.map((c,i)=>`<button class="choice" data-choice="${i+1}">${['①','②','③','④'][i]} ${c}</button>`).join(''); document.querySelectorAll('.choice').forEach(b=>b.addEventListener('click', answer)); els.prev.disabled=index===0; els.next.textContent=index===session.length-1?'終了':'次へ'; }
function answer(e){ const selected=Number(e.currentTarget.dataset.choice); const q=session[index]; const correct=Number(q.answer); const ok=selected===correct; document.querySelectorAll('.choice').forEach(b=>{ const val=Number(b.dataset.choice); b.disabled=true; if(val===correct) b.classList.add('correct'); if(val===selected && !ok) b.classList.add('wrong'); }); els.result.className= ok ? 'ok' : 'ng'; els.result.textContent= ok ? `正解！ 答え：${correct}` : `不正解。答え：${correct}`; els.explanation.classList.remove('hidden'); els.explanation.textContent=q.explanation || '解説なし'; const s=loadStats(); s.answered=(s.answered||0)+1; if(ok){ s.correct=(s.correct||0)+1; if(s.mistakes) delete s.mistakes[q.id]; } else { s.mistakes=s.mistakes||{}; s.mistakes[q.id]=true; } saveStats(s); }
els.next.addEventListener('click',()=>{ if(index<session.length-1){ index++; renderQuestion(); window.scrollTo({top:0,behavior:'smooth'}); } else { alert('終了です。記録は保存されました。'); }});
els.prev.addEventListener('click',()=>{ if(index>0){ index--; renderQuestion(); }});
els.start.addEventListener('click',start);
els.mode.addEventListener('change',()=>{ els.categoryWrap.style.display=els.mode.value==='category'?'block':'none'; });
els.resetStats.addEventListener('click',()=>{ if(confirm('正答率と間違えた問題の記録を消しますか？')){ localStorage.removeItem(LS); renderStats(); }});
fetch('questions.json').then(r=>r.json()).then(data=>{ questions=data; setupCategories(); renderStats(); els.mode.dispatchEvent(new Event('change')); }).catch(()=>alert('questions.jsonを読み込めませんでした。Safariで直接開く場合は、Webサーバー上に置いてください。'));
if('serviceWorker' in navigator){ navigator.serviceWorker.register('./sw.js').catch(()=>{}); }
