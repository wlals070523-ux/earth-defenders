/* =====================================================================
   저학년 · 고학년 선택과 고학년 심화 (추가 파일)
   - 원래 화면·그림·음악·저학년 게임은 그대로 두고, 고학년일 때만 심화 게임으로 바꿔요.
   ===================================================================== */
DEF.level='low';
function isHigh(){return S.level==='high';}
function levelName(lv){return (lv||S.level)==='high'?'🌳 고학년':'🌱 저학년';}

/* ---------- 학년 고르기 창 ---------- */
function openLevelPick(after){
  closeAllOv();
  const ov=openOv(`<h3 style="text-align:center">어느 학년으로 모험할까요?</h3>
   <div class="lvpick">
     <button class="low ${isHigh()?'':'on'}" id="lvLow"><span class="ic">🌱</span><span class="t">저학년</span><span class="s">1~3학년 · 차근차근 쉽게</span></button>
     <button class="high ${isHigh()?'on':''}" id="lvHigh"><span class="ic">🌳</span><span class="t">고학년</span><span class="s">4~6학년 · 미션이 많고 더 깊게</span></button>
   </div>
   <div class="dim" style="text-align:center;font-size:28px;margin-top:10px">설정에서 언제든 바꿀 수 있어요. 지금까지 한 모험은 그대로예요.</div>`);
  const pick=lv=>{sfx('good');S.level=lv;save();ov.close();
    toast(lv==='high'?'🌳 고학년 모드! 미션이 더 많고, 환경 지식이 더 깊어져요.':'🌱 저학년 모드! 차근차근 쉽게 해요.',2600);
    if(after)after();};
  $('#lvLow',ov).onclick=()=>pick('low');
  $('#lvHigh',ov).onclick=()=>pick('high');
}

/* ---------- 처음 화면: 학년 표시 + 모험 시작 전에 학년 고르기 ---------- */
(function(){
  const base=SCREENS.start;
  SCREENS.start=function(){
    const e=base();
    const logo=$('.logo',e);logo.style.position='absolute';
    const chip=el('button','lvchip'+(isHigh()?' high':''),levelName());chip.setAttribute('aria-label','학년 바꾸기');
    chip.onclick=()=>{sfx('click');openLevelPick(()=>go('start'));};
    logo.appendChild(chip);
    $('#gStart',e).onclick=()=>{startMusic();sfx('click');openLevelPick(()=>go(S.hero?'map':'pick'));};
    return e;
  };
  const baseMap=SCREENS.map;
  SCREENS.map=function(){
    const e=baseMap();
    const b=el('button','btn small '+(isHigh()?'grape':'ghost'),levelName());
    b.onclick=()=>{sfx('click');openLevelPick(()=>go('map'));};
    const d=$('.dock',e);if(d)d.appendChild(b);
    return e;
  };
})();

/* ---------- 설정 창 (원래 설정 + 학년) ---------- */
openSettings=function(){
  closeAllOv();
  const wrap=el('div');
  const ov=openOv(wrap);
  function seg(label,ic,opts,cur,cb){
    const r=el('div','row');
    r.innerHTML=`<div class="lab">${ic} ${label}</div>`;
    const s=el('div','seg');
    opts.forEach(o=>{
      const b=el('button',cur===o[1]?'on':'',o[0]);
      b.onclick=()=>{cb(o[1]);sfx('click');render();};
      s.appendChild(b);
    });
    r.appendChild(s);return r;
  }
  function render(){
    wrap.innerHTML='<h3>⚙️ 설정</h3>';
    wrap.appendChild(seg('학년','🎒',[['저학년','low'],['고학년','high']],S.level||'low',v=>{S.level=v;save();toast(v==='high'?'🌳 고학년 모드로 바꿨어요':'🌱 저학년 모드로 바꿨어요',1800);if(CUR.name==='start'||CUR.name==='map')setTimeout(()=>{ov.close();go(CUR.name);openSettings();},10);}));
    wrap.appendChild(seg('배경음악','🎵',[['켜기',true],['끄기',false]],S.set.music,v=>setMusic(v)));
    wrap.appendChild(seg('효과음','🔔',[['켜기',true],['끄기',false]],S.set.sfx,v=>{S.set.sfx=v;save();}));
    wrap.appendChild(seg('효과음 크기','🔊',[['낮게',0],['보통',1],['크게',2]],S.set.vol,v=>{S.set.vol=v;save();applySettings();}));
    wrap.appendChild(seg('글자 크기','🔠',[['보통',false],['크게',true]],S.set.big,v=>{S.set.big=v;save();applySettings();}));
    const a=el('div','acts');
    a.innerHTML=`<button class="btn small berry" id="sReset">🔁 처음부터 다시 하기</button><button class="btn small grape" id="sTeach">👩‍🏫 교사 도우미 모드</button><button class="btn" id="sClose">닫기</button>`;
    wrap.appendChild(a);
    $('#sClose',wrap).onclick=()=>{sfx('click');ov.close();};
    $('#sReset',wrap).onclick=()=>{sfx('click');ov.close();
      confirmBox('정말 처음부터 다시 할까요?<br>용사, 하트 조각, 비법 카드, 실천 약속이 모두 지워져요.','다시 시작할래요','그만둘래요',()=>{const lv=S.level;resetAll();S.level=lv;save();go('start');toast('처음부터 다시 시작해요!');});};
    $('#sTeach',wrap).onclick=()=>{sfx('click');ov.close();openTeacher();};
  }
  render();
};

/* ---------- 고학년: 클리어 화면에 「더 알아보기」 ---------- */
const FACT_HIGH={
 1:'🔌 플러그를 꽂아만 둬도 조금씩 새는 전기를 <b>대기전력</b>이라고 해요. 안 쓸 땐 플러그를 뽑거나 멀티탭 스위치를 꺼요.',
 2:'♻️ 분리배출 4원칙: <b>비우고, 헹구고, 분리하고, 섞지 않기!</b> 우유팩 같은 종이팩은 일반 종이와 따로 모아요. 가까운 곳에서 온 음식은 <b>푸드 마일리지</b>가 적어요.',
 3:'🌳 나무는 자라면서 공기 속 <b>이산화탄소</b>를 빨아들이고 <b>산소</b>를 내보내요. 숲에 버린 쓰레기는 동물들의 집을 망가뜨려요.',
 4:'🐟 플라스틱이 아주 잘게 부서진 조각을 <b>미세플라스틱</b>이라고 해요. 바다 생물이 먹이로 알고 삼키기도 해요.',
 5:'🥕 채소 껍질 같은 음식 찌꺼기는 <b>퇴비</b>가 되어 흙을 다시 기름지게 해요. 곰팡이가 핀 음식은 음식물 쓰레기로 보내요.',
 6:'🚌 같은 거리를 가도 걷기·자전거는 매연이 없고, 여럿이 함께 타면 <b>한 사람 몫의 매연</b>이 줄어요.',
 7:'❄️ 지구가 점점 더워지는 것을 <b>지구 온난화</b>라고 해요. 에너지를 아끼면 온난화를 늦출 수 있어요.'
};
(function(){
  const base=finishWorld;
  finishWorld=function(ctx){
    base(ctx);
    if(!isHigh())return;
    const boxes=$$('.result .box',ctx.root);const box=boxes[boxes.length-1];if(!box)return;
    const btn=$('#rBack',box);const f=el('div','factbox','📘 <b>더 알아보기</b> · '+FACT_HIGH[ctx.w.id]);
    box.insertBefore(f,btn);
    const hp=$('.heartpiece',box);if(hp)hp.style.fontSize='110px';
  };
})();

/* ---------- 고학년: 대마왕의 성 실천 카드에 이유 한 줄 ---------- */
(function(){
  const WHY={'텀블러를 써요':'한 번 쓰고 버리는 컵이 줄어요','먹을 만큼 덜어요':'음식물 쓰레기가 줄어요','장바구니를 써요':'비닐은 썩는 데 아주 오래 걸려요',
    '설거지할 때 물을 아껴요':'깨끗한 물을 만드는 데도 에너지가 들어요','사용하지 않는 전등을 꺼요':'전기를 아끼면 온실가스가 줄어요','보지 않는 화면은 꺼요':'플러그까지 뽑으면 대기전력도 아껴요',
    '냉장고 문을 꼭 닫아요':'문이 열리면 냉장고가 더 세게 일해요','책은 친구들과 돌려 봐요':'종이를 만들려면 나무가 필요해요','페트병을 분리배출해요':'헹구고 라벨을 떼면 새 물건으로 다시 태어나요',
    '종이 앞뒤를 모두 써요':'종이를 아끼면 숲을 지킬 수 있어요','쓰레기를 줄여요':'쓰레기를 태우거나 묻으면 땅과 공기가 아파요'};
  CASTLE.forEach(r=>r.items.forEach(it=>{if(it.w)it.tip0=it.tip;}));
  const base=SCREENS.castle;
  SCREENS.castle=function(){
    CASTLE.forEach(r=>r.items.forEach(it=>{if(it.w)it.tip=isHigh()&&WHY[it.tip0]?`${it.tip0} (${WHY[it.tip0]})`:it.tip0;}));
    return base();
  };
})();

/* =====================================================================
   고학년 심화 월드 7곳 (저학년은 원래 게임 그대로)
   ===================================================================== */
const WORLD_LOW=Object.assign({},WORLD_FN);
const WORLD_HIGH={};
for(let i=1;i<=7;i++){WORLD_FN[i]=function(ctx){return (isHigh()?WORLD_HIGH[i]:WORLD_LOW[i])(ctx);};}
const HQ={
 1:['전기를 아끼면 지구에 어떤 도움이 될까요?',['전기를 만들 때 나오는 온실가스가 줄어 지구가 덜 뜨거워져요','전기를 아끼면 전등이 더 밝아져요','전기는 아무리 써도 줄지 않아서 상관없어요','집이 조용해져요']],
 2:['분리배출할 때 지켜야 할 순서로 알맞은 것은?',['비우고 → 헹구고 → 분리하고 → 섞지 않기','모두 한 봉지에 담아 꽁꽁 묶기','씻지 않고 빨리 버리기','색깔이 같은 것끼리 모으기']],
 3:['숲이 지구에 주는 가장 큰 선물은 무엇일까요?',['이산화탄소를 빨아들이고 산소를 만들며 동물의 집이 되어 줘요','숲은 그늘만 만들어 줘요','숲은 쓰레기를 먹어 없애 줘요','숲이 있으면 비가 오지 않아요']],
 4:['바다에 버린 플라스틱은 어떻게 될까요?',['잘게 부서진 미세플라스틱이 되어 바다 생물 몸속에 쌓여요','바닷물에 금방 녹아 없어져요','물고기 먹이가 되어 물고기가 튼튼해져요','깨끗한 모래로 바뀌어요']],
 5:['음식물 쓰레기를 줄이면 왜 지구에 좋을까요?',['음식을 기르고 옮기고 버리는 데 드는 에너지와 온실가스가 줄어서','냉장고가 넓어져서','설거지를 안 해도 돼서','음식이 더 맛있어져서']],
 6:['버스나 지하철을 타면 하늘이 맑아지는 까닭은?',['한 대에 여러 사람이 타서 한 사람이 내는 매연과 온실가스가 줄어서','버스가 하늘을 닦아 줘서','지하철이 연기를 먹어서','차가 많을수록 바람이 불어서']],
 7:['북극의 얼음이 녹는 까닭과 우리가 할 수 있는 일은?',['지구가 더워져서 녹아요. 에너지를 아끼면 온실가스가 줄어 얼음을 지킬 수 있어요','북극곰이 얼음을 먹어서 녹아요','얼음은 원래 녹지 않아요','바닷물이 짜서 녹아요']]
};
function hq(ctx,n){return ctx.reason(HQ[n][0],HQ[n][1],0);}
function hintSay(ctx,msg){ctx.say('🌳 '+msg);}

/* ----- 1) 반짝 우리 집 (고학년: 낭비 9곳, 대기전력까지) ----- */
WORLD_HIGH[1]=async function(ctx){
  const sc=ctx.scene;
  const rooms=[
    {cls:'r1',n:'거실',items:[{em:'🛋️',x:30,y:150,s:130},{em:'🪴',x:210,y:200,s:90},{em:'📺',x:330,y:110,s:110,waste:1,cap:'아무도 안 보는 TV'},{em:'💡',x:450,y:30,s:90,waste:1,cap:'켜진 전등'},
      {em:'🌬️',x:170,y:30,s:90,waste:1,cap:'창문 열고 켠 에어컨',tip:'창문을 열고 에어컨을 켜면 시원한 바람이 다 빠져나가요.'}]},
    {cls:'r2',n:'부엌',items:[{em:'🍳',x:40,y:170,s:100},{em:'🍎',x:200,y:215,s:80},{em:'🧊',x:390,y:50,s:140,waste:1,cap:'열려 있는 냉장고'},
      {em:'🍚',x:190,y:50,s:90,waste:1,cap:'하루 종일 보온 중인 밥솥',tip:'오래 보온하면 전기를 계속 써요.'}]},
    {cls:'r3',n:'욕실',items:[{em:'🛁',x:290,y:120,s:150},{em:'🧼',x:480,y:225,s:70},{em:'🚰',x:50,y:50,s:120,waste:1,cap:'계속 흐르는 물',drops:1},
      {em:'🪥',x:210,y:30,s:80,waste:1,cap:'물 틀어 놓고 양치',tip:'양치할 땐 컵에 물을 받아 써요.'}]},
    {cls:'r4',n:'내 방',items:[{em:'🛏️',x:60,y:140,s:150},{em:'🧸',x:300,y:210,s:90},{em:'💡',x:430,y:40,s:100,waste:1,cap:'빈 방의 전등'},
      {em:'🔌',x:250,y:40,s:80,waste:1,cap:'충전 끝난 충전기',tip:'충전이 끝나도 꽂아 두면 대기전력이 새요.'}]}
  ];
  const house=el('div','house');sc.appendChild(house);
  let fixed=0;const total=rooms.reduce((a,r)=>a+r.items.filter(i=>i.waste).length,0);ctx.prog(0,total);
  hintSay(ctx,`고학년 미션! 낭비되는 곳이 ${total}군데 숨어 있어요. 대기전력도 찾아보세요.`);
  rooms.forEach(r=>{
    const room=el('div','room '+r.cls,`<div class="rn">${r.n}</div>`);house.appendChild(room);
    r.items.forEach(it=>{
      const b=el('button','tap '+(it.waste?'glow':''),`<span class="emoji" style="font-size:${it.s}px">${it.em}</span>`);
      place(b,it.x,it.y);b.setAttribute('aria-label',it.waste?it.cap:'집 안 물건');room.appendChild(b);
      let drops=null;
      if(it.drops){drops=el('div');drops.innerHTML='<span class="drops" style="left:'+(it.x+30)+'px;top:'+(it.y+110)+'px">💧</span><span class="drops" style="left:'+(it.x+70)+'px;top:'+(it.y+110)+'px;animation-delay:.4s">💧</span>';room.appendChild(drops);}
      b.onclick=async()=>{
        if(it.waste){
          if(b._ok)return;b._ok=1;fixed++;sfx('good');b.classList.remove('glow');
          b.style.filter='grayscale(1) brightness(.75)';b.style.opacity='.75';
          if(drops)drops.remove();
          const cap=el('div','cap','✅ '+it.cap+' 끄기 완료!');cap.style.left=Math.max(10,it.x-30)+'px';cap.style.top=(it.y+it.s+6)+'px';room.appendChild(cap);
          fx('✨',it.x+20,it.y,room);ctx.prog(fixed,total);
          if(it.tip)ctx.say(it.tip);
          if(fixed===total){
            await ctx.sleep(700);house.classList.add('happy');sfx('collect');
            ctx.say('집이 반짝반짝 웃고 있어요!');await ctx.sleep(1500);
            await hq(ctx,1);ctx.done();
          }
        }else{
          sfx('soft');b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');toast('여긴 괜찮아요! 낭비되는 곳을 더 찾아봐요.',1800);
        }
      };
    });
  });
};

/* ----- 2) 두근 시장 (고학년: 고르기 6문제 + 분리배출 통 6개) ----- */
WORLD_HIGH[2]=async function(ctx){
  const sc=ctx.scene;
  const rounds=[
    {q:'장을 보러 갈 때 무엇을 가져갈까요?',a:{em:'🧺',t:'장바구니'},b:{em:'🛍️',t:'비닐봉지를 새로 받기'},tip:'장바구니를 쓰면 비닐봉지를 아낄 수 있어요.'},
    {q:'사과를 사요. 어떤 사과가 지구에게 좋을까요?',a:{em:'🍎',t:'포장 없이 파는 사과'},b:{em:'🎁',t:'겹겹이 포장한 사과'},tip:'포장이 적을수록 쓰레기가 줄어요.'},
    {q:'달걀을 사요. 어떤 포장이 좋을까요?',a:{em:'🥚',t:'종이 달걀판'},b:{em:'🥡',t:'플라스틱 용기와 비닐'},tip:'종이는 다시 쓸 수 있어서 더 좋아요.'},
    {q:'채소를 사요. 어떤 채소를 고를까요?',a:{em:'🥬',t:'포장 없는 채소'},b:{em:'🧅',t:'하나씩 비닐로 싼 채소'},tip:'비닐 포장이 없으면 쓰레기가 줄어요.'},
    {q:'딸기를 사요. 어디에서 온 딸기가 지구에게 좋을까요?',a:{em:'🍓',t:'우리 동네 농장 딸기'},b:{em:'✈️',t:'비행기 타고 멀리서 온 딸기'},tip:'가까운 곳에서 온 음식은 옮길 때 연료를 덜 써요. 이것을 푸드 마일리지가 적다고 해요.'},
    {q:'세제를 사요. 어떻게 사면 좋을까요?',a:{em:'🔁',t:'원래 통에 리필하기'},b:{em:'🧴',t:'새 플라스틱 통째로 사기'},tip:'리필하면 플라스틱 통을 새로 만들지 않아도 돼요.'}
  ];
  const items0=[
    {em:'📰',t:'신문지',k:'paper'},{em:'📦',t:'과일 상자',k:'paper'},{em:'🥛',t:'우유팩',k:'pack',tip:'종이팩은 헹구고 펼쳐 말려서 따로 모아요.'},
    {em:'🧴',t:'샴푸 통',k:'plastic',tip:'내용물을 비우고 헹궈요.'},{em:'🥤',t:'페트병',k:'plastic',tip:'라벨을 떼고 납작하게 눌러요.'},
    {em:'🍬',t:'과자 봉지',k:'vinyl',tip:'과자 봉지는 비닐류예요. 부스러기는 털어 내요.'},{em:'🥫',t:'참치 캔',k:'can',tip:'기름을 헹궈 내요.'},
    {em:'🍾',t:'유리 음료병',k:'can',tip:'뚜껑은 따로 분리해요.'},{em:'🧻',t:'쓴 휴지',k:'trash',tip:'쓴 휴지는 재활용이 안 돼요.'}
  ];
  const total=rounds.length+items0.length;ctx.prog(0,total);
  const basket=el('div','basket','<div>🧺</div><div id="bk" style="font-size:60px;line-height:1.1;min-height:70px"></div>');
  place(basket,1240,120);basket.style.width='340px';sc.appendChild(basket);
  const bk=$('#bk',basket);
  let done=0;
  for(const r of rounds){
    ctx.say(r.q);
    await new Promise(res=>{
      const cards=[];
      const pair=shuffle([{...r.a,good:1},{...r.b,good:0}]);
      pair.forEach((p,k)=>{
        const c=el('button','card3',`<div class="big">${p.em}</div>${p.t}`);place(c,250+k*420,70);sc.appendChild(c);cards.push(c);
        c.onclick=()=>{
          if(p.good){
            sfx('good');c.classList.add('good');cards.forEach(x=>x.disabled=true);
            ctx.fx(p.em,330+k*420,160);bk.textContent+=p.em;done++;ctx.prog(done,total);
            ctx.say(r.tip);
            setTimeout(()=>{if(!ctx.alive())return;cards.forEach(x=>x.remove());res();},2200);
          }else{
            sfx('soft');c.classList.remove('nope');void c.offsetWidth;c.classList.add('nope');ctx.say('앗, 다시 살펴볼까? 지구 수비대라면 어떤 것을 고를까?');
          }
        };
      });
    });
  }
  basket.remove();
  hintSay(ctx,'고학년 분리배출! 종이·종이팩·플라스틱·비닐·캔과 유리·일반 쓰레기, 6개 통에 나눠요.');
  const binsDef=[{k:'paper',t:'종이',em:'📦',c:'#c28a4a'},{k:'pack',t:'종이팩',em:'🥛',c:'#d99a5b'},{k:'plastic',t:'플라스틱',em:'🧴',c:'#2f80ed'},
    {k:'vinyl',t:'비닐',em:'🛍️',c:'#e0679a'},{k:'can',t:'캔 · 유리',em:'🥫',c:'#7a8aa3'},{k:'trash',t:'일반 쓰레기',em:'🗑️',c:'#4f6a55'}];
  const bins=binsDef.map((b,i)=>{
    const d=el('div','bin',`<div><div class="bi">${b.em}</div>${b.t}</div>`);d.style.background=b.c;d.style.width='245px';d.style.height='200px';d.style.fontSize='30px';
    d.dataset.k=b.k;place(d,40+i*268,500);sc.appendChild(d);return d;
  });
  const items=shuffle(items0);
  let left=items.length;
  items.forEach((it,i)=>{
    const row=i<5?0:1,col=row?i-5:i,inRow=row?items.length-5:5;
    const d=el('div','',`<div style="width:160px;height:200px;border-radius:30px;background:#fff;box-shadow:0 8px 0 rgba(0,0,0,.2);text-align:center;padding-top:14px;font-family:var(--f-display);font-size:26px"><div style="font-size:90px;line-height:1.2">${it.em}</div>${it.t}</div>`);
    place(d,836-80+(col-(inRow-1)/2)*250,20+row*235);sc.appendChild(d);
    makeDrag(d,()=>bins,(bin,elm)=>{
      if(bin.dataset.k===it.k){
        sfx('good');elm.remove();left--;done++;ctx.prog(done,total);ctx.fx('✨',+bin.style.left.replace('px','')+100,460);
        ctx.say(`딩동댕! ${it.t} 정리 완료! ${it.tip||''}`);
        bin.classList.add('nope');setTimeout(()=>bin.classList.remove('nope'),400);
        if(left===0){(async()=>{await ctx.sleep(900);ctx.say('모두 알맞게 버렸어요!');await ctx.sleep(1200);await hq(ctx,2);ctx.done();})();}
        return true;
      }
      return false;
    },(bin,elm)=>{sfx('soft');ctx.say(`앗, 다시 살펴볼까? ${it.t}은(는) 어느 통에 넣을까요?`);});
  });
};

/* ----- 3) 푸른 숲 (고학년: 숲 쓰레기 줍기 단계 추가) ----- */
WORLD_HIGH[3]=async function(ctx){
  const sc=ctx.scene;const total=13;let n=0;ctx.prog(0,total);
  sc.appendChild(place(el('div','','☁️'),700,-10)).style.fontSize='200px';
  const soils=[260,760,1210].map(x=>{
    const d=el('div');d.style.cssText='position:absolute;width:240px;height:100px;border-radius:50%;background:#8a5a35;box-shadow:inset 0 -10px 0 #6b4226,0 6px 0 rgba(0,0,0,.2);border:0';
    place(d,x,500);sc.appendChild(d);return d;
  });
  const sprouts=[];
  ctx.say('씨앗을 흙으로 끌어 놓아 주세요!');
  await new Promise(res=>{
    let c=0;
    [0,1,2].forEach(i=>{
      const s=el('div','',`<div style="font-size:100px;line-height:1">🌰</div>`);place(s,100+i*130,260);sc.appendChild(s);
      makeDrag(s,()=>soils.filter(d=>!d.dataset.p),(soil,elm)=>{
        soil.dataset.p='1';sfx('good');elm.remove();
        const sp=el('div','',`<div style="font-size:120px;line-height:1">🌱</div>`);sp.style.transition='all .8s';
        place(sp,+soil.style.left.replace('px','')+60,400);sc.appendChild(sp);sprouts.push(sp);
        n++;ctx.prog(n,total);c++;if(c===3)res();return true;
      });
    });
  });
  ctx.say('새싹이 나왔어요! 구름에서 빗방울을 끌어와 물을 주세요.');
  await new Promise(res=>{
    let c=0;
    [0,1,2].forEach(i=>{
      const d=el('div','',`<div style="font-size:90px;line-height:1">💧</div>`);place(d,640+i*130,180);sc.appendChild(d);
      makeDrag(d,()=>sprouts.filter(s=>!s._g),(sp,elm)=>{
        sp._g=1;sfx('collect');elm.remove();sp.innerHTML='<div style="font-size:240px;line-height:1">🌳</div>';
        sp.style.top='250px';sp.style.left=(parseFloat(sp.style.left)-60)+'px';
        n++;ctx.prog(n,total);c++;if(c===3)res();return true;
      });
    });
  });
  ctx.say('나무가 쑥쑥 자랐어요! 나무는 이산화탄소를 빨아들이고 산소를 만들어요. 이제 둥지 재료를 나무 위 둥지 자리로 끌어 놓아 주세요.');
  const nest=el('div','nestT','둥지 자리');place(nest,1250,170);sc.appendChild(nest);
  await new Promise(res=>{
    let c=0;
    ['🌿','🪵','🍂'].forEach((m,i)=>{
      const d=el('div','',`<div style="font-size:100px;line-height:1">${m}</div>`);place(d,90+i*130,420);sc.appendChild(d);
      makeDrag(d,()=>[nest],(t,elm)=>{
        sfx('collect');elm.remove();c++;n++;ctx.prog(n,total);nest.textContent=['🌿','🌿🪵','🌿🪵🍂'][c-1];
        if(c===3)res();return true;
      });
    });
  });
  nest.innerHTML='🪺';nest.style.border='0';nest.style.fontSize='120px';sfx('good');
  hintSay(ctx,'고학년 미션! 숲에 버려진 쓰레기 4개를 찾아 눌러서 주워요. 꽃과 버섯은 그대로 두어요.');
  await new Promise(res=>{
    let c=0;
    [['🌼',420,600],['🍄',1080,610],['🌷',1460,580]].forEach(f=>{
      const b=el('button','tap',`<span class="emoji" style="font-size:80px">${f[0]}</span>`);place(b,f[1],f[2]);sc.appendChild(b);
      b.onclick=()=>{sfx('soft');b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');ctx.say('꽃과 버섯은 숲의 친구예요. 쓰레기만 주워요!');};
    });
    [['🥤',150,590],['🍬',620,620],['🛍️',900,590],['🥫',1300,620]].forEach(t=>{
      const b=el('button','tap glow',`<span class="emoji" style="font-size:80px">${t[0]}</span>`);place(b,t[1],t[2]);sc.appendChild(b);
      b.onclick=()=>{if(b._d)return;b._d=1;sfx('collect');ctx.fx('✨',t[1]+20,t[2]-30);b.remove();n++;ctx.prog(n,total);c++;if(c===4)res();};
    });
  });
  sfx('fanfare');
  [['🦉',1180,120],['🐿️',900,520],['🦌',520,520],['🐦',1400,260]].forEach((a,k)=>setTimeout(()=>{if(!ctx.alive())return;const f=el('div','',`<div style="font-size:110px;line-height:1">${a[0]}</div>`);f.style.animation='pop .6s';place(f,a[1],a[2]);sc.appendChild(f);sfx('pop');},k*350));
  await ctx.sleep(2200);ctx.say('부엉이 가족이 새 집에 돌아왔어요!');await ctx.sleep(1500);
  await hq(ctx,3);ctx.done();
};

/* ----- 4) 맑은 바다 (고학년: 쓰레기 10개, 미세플라스틱, 빠른 물고기) ----- */
WORLD_HIGH[4]=async function(ctx){
  const sc=ctx.scene;
  const trash=[['🥤','페트병'],['🛍️','비닐'],['🥫','캔'],['🧴','플라스틱 병'],['🥤','페트병'],['🛍️','비닐'],['🥡','스티로폼 용기'],['🧃','빨대 꽂힌 팩'],['✴️','미세플라스틱',1],['✴️','미세플라스틱',1]];
  const fish=['🐟','🐠','🐢','🐡','🐙','🦀','🐬'];
  const total=trash.length;let got=0;ctx.prog(0,total);
  hintSay(ctx,'고학년 미션! 쓰레기가 더 많고 물고기가 빨라요. 작은 미세플라스틱 조각도 건져요.');
  const bucket=el('div','',`<div style="font-size:150px;line-height:1">🪣</div><div id="bc" style="position:absolute;left:0;right:0;top:50px;text-align:center;font-family:var(--f-display);font-size:48px;color:#fff;text-shadow:0 3px 0 #1d4f91">0</div>`);
  place(bucket,1450,520);bucket.style.width='160px';sc.appendChild(bucket);
  const all=shuffle([...trash.map(t=>({em:t[0],t:t[1],trash:1,small:t[2]})),...fish.map(f=>({em:f,t:'물고기 친구',trash:0}))]);
  const items=all.map((o,i)=>{
    const b=el('button','tap',`<span class="emoji" style="font-size:${o.small?60:100}px">${o.em}</span>`);
    const it={el:b,x:Math.random()*1400,y:20+i*(450/all.length)+Math.random()*10,vx:(Math.random()<.5?-1:1)*(28+Math.random()*34)*(o.trash?1.3:1.9),ph:Math.random()*6,busy:false,o};
    b.style.left=it.x+'px';b.style.top=it.y+'px';b.setAttribute('aria-label',o.t);sc.appendChild(b);
    b.onclick=()=>{
      if(it.busy)return;it.busy=true;
      if(o.trash){
        sfx('pop');
        const hook=el('div','hook','<div class="hl"></div><div class="hm">🪝</div>');hook.style.left=(it.x+45)+'px';sc.appendChild(hook);
        requestAnimationFrame(()=>{hook.style.height=(it.y+60)+'px';});
        if(o.small)ctx.say('미세플라스틱 발견! 아주 작게 부서진 플라스틱도 바다 생물에게 해로워요.');
        setTimeout(()=>{
          if(!ctx.alive())return;
          b.style.transition='left .7s,top .7s,transform .7s';b.style.left='1490px';b.style.top='520px';b.style.transform='scale(.45)';hook.style.height='0px';
          setTimeout(()=>{
            if(!ctx.alive())return;hook.remove();b.remove();got++;sfx('collect');$('#bc',bucket).textContent=got;ctx.prog(got,total);
            ctx.root.style.filter=`saturate(${.7+.3*got/total})`;
            if(got===total)finish();
          },750);
        },420);
      }else{
        sfx('soft');b.style.transition='transform .6s';b.style.transform='translateY(-60px) rotate(18deg)';
        ctx.say('앗, 물고기 친구를 놀라게 했어. 이번에는 쓰레기만 살살 찾아보자!');
        setTimeout(()=>{b.style.transform='';it.busy=false;},700);
      }
    };
    return it;
  });
  ctx.root.style.filter='saturate(.7)';
  let last=performance.now();
  function loop(now){
    if(!ctx.alive())return;
    const dt=Math.min(.05,(now-last)/1000);last=now;
    items.forEach(it=>{
      if(it.busy||!it.el.isConnected)return;
      it.x+=it.vx*dt;if(it.x>1500)it.x=-130;if(it.x<-140)it.x=1490;
      it.el.style.left=it.x+'px';it.el.style.top=(it.y+Math.sin(now/600+it.ph)*10)+'px';
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  async function finish(){
    ctx.root.style.filter='';ctx.root.style.background='linear-gradient(180deg,#c8f1ff,#68d0ff 25%,#2f8bf0)';
    sfx('fanfare');ctx.say('바다가 맑아졌어요! 물고기 친구들이 신나게 헤엄쳐요.');
    items.forEach((it,k)=>{if(it.el.isConnected){it.busy=true;it.el.style.transition='transform .6s';setTimeout(()=>{it.el.style.transform='translateY(-70px) rotate(-14deg)';},k*120);}});
    for(let k=0;k<6;k++)ctx.fx('✨',200+k*230,200+(k%2)*160);
    await ctx.sleep(2600);await hq(ctx,4);ctx.done();
  }
};

/* ----- 5) 쑥쑥 텃밭 (고학년: 채소 8개, 남은 음식 9장) ----- */
WORLD_HIGH[5]=async function(ctx){
  const sc=ctx.scene;
  const vegs=['🥕','🍅','🥬','🍆','🌽','🥔','🥒','🥕'];
  const cards0=[{em:'🍞',t:'아직 먹을 수 있는 빵',k:'share'},{em:'🍚',t:'깨끗한 남은 밥',k:'share'},{em:'🥗',t:'손대지 않은 반찬',k:'share'},
    {em:'🥕',t:'당근 껍질',k:'compost'},{em:'🍎',t:'사과 씨와 심',k:'compost'},{em:'🍌',t:'바나나 껍질',k:'compost'},{em:'🥬',t:'시든 상추 잎',k:'compost'},
    {em:'🥛',t:'상해 버린 우유',k:'waste'},{em:'🧀',t:'곰팡이 핀 치즈',k:'waste'}];
  const total=vegs.length+cards0.length;let n=0;ctx.prog(0,total);
  hintSay(ctx,'고학년 미션! 다 자란 채소 8개를 눌러서 거둬요.');
  const crate=el('div','',`<div style="font-size:190px;line-height:1">🧺</div><div id="cr" style="font-size:50px;min-height:60px;text-align:center;width:260px"></div>`);
  place(crate,1330,300);sc.appendChild(crate);
  await new Promise(res=>{
    let c=0;
    vegs.forEach((v,i)=>{
      const b=el('button','tap glow',`<span class="emoji" style="font-size:110px">🌱</span>`);place(b,120+(i%4)*280+(i>=4?120:0),200+Math.floor(i/4)*230);sc.appendChild(b);
      b.setAttribute('aria-label','채소 거두기');
      b.onclick=()=>{
        if(b._d)return;b._d=1;b.classList.remove('glow');sfx('good');
        b.innerHTML=`<span class="emoji" style="font-size:140px">${v}</span>`;
        setTimeout(()=>{if(!ctx.alive())return;b.style.transition='left .6s,top .6s,transform .6s';b.style.left='1400px';b.style.top='310px';b.style.transform='scale(.4)';},350);
        setTimeout(()=>{if(!ctx.alive())return;b.remove();$('#cr',crate).textContent+=v;sfx('collect');n++;ctx.prog(n,total);c++;if(c===vegs.length)res();},1000);
      };
    });
  });
  crate.remove();
  ctx.say('남은 음식 카드가 나타났어요! 알맞은 곳으로 끌어 놓아 주세요. 헷갈리는 음식도 있어요!');
  const bd=[{k:'share',t:'나누기 · 먹을 만큼 덜기',em:'🤝',c:'#ff9f43',x:130},{k:'compost',t:'퇴비통',em:'🌱',c:'#6b8e23',x:600},{k:'waste',t:'음식물 쓰레기통',em:'🗑️',c:'#6c757d',x:1070}];
  const bins=bd.map(b=>{const d=el('div','bin',`<div><div class="bi">${b.em}</div>${b.t}</div>`);d.style.background=b.c;d.style.width='440px';d.style.height='210px';d.dataset.k=b.k;place(d,b.x,505);sc.appendChild(d);return d;});
  const cards=shuffle(cards0);
  let left=cards.length;
  cards.forEach((c,i)=>{
    const row=i<5?0:1,col=row?i-5:i,inRow=row?cards.length-5:5;
    const d=el('div','',`<div style="width:180px;height:210px;border-radius:30px;background:#fff;box-shadow:0 8px 0 rgba(0,0,0,.2);text-align:center;padding:12px 8px 0;font-family:var(--f-display);font-size:24px;line-height:1.2"><div style="font-size:88px;line-height:1.15">${c.em}</div>${c.t}</div>`);
    place(d,836-90+(col-(inRow-1)/2)*270,10+row*240);sc.appendChild(d);
    makeDrag(d,()=>bins,(bin,elm)=>{
      if(bin.dataset.k===c.k){
        sfx('good');elm.remove();left--;n++;ctx.prog(n,total);
        if(left===0)(async()=>{
          await ctx.sleep(500);
          ctx.say('퇴비를 주었더니 텃밭에 새 채소가 쑥쑥 자라요!');sfx('fanfare');
          ['🥬','🥕','🍅','🥬','🥕'].forEach((v,k)=>setTimeout(()=>{if(!ctx.alive())return;const f=el('div','',`<div style="font-size:120px;line-height:1">${v}</div>`);f.style.animation='pop .6s';place(f,160+k*290,120+(k%2)*60);sc.appendChild(f);sfx('pop');},k*300));
          await ctx.sleep(2600);await hq(ctx,5);ctx.done();
        })();
        return true;
      }
      return false;
    },()=>{sfx('soft');ctx.say(`앗, 다시 살펴볼까? ${c.t}은(는) 어디로 보내면 좋을까요?`);});
  });
};

/* ----- 6) 별빛 하늘길 (고학년: 상황마다 가장 알맞은 이동 방법) ----- */
WORLD_HIGH[6]=async function(ctx){
  const sc=ctx.scene;const total=5;let n=0;ctx.prog(0,total);
  const pts=[[130,300],[330,90],[570,240],[820,70],[1040,260]];
  const cs=el('div','constel');sc.appendChild(cs);
  cs.innerHTML=`<svg viewBox="0 0 1150 400" style="position:absolute;inset:0;width:100%;height:100%">${pts.slice(1).map((p,i)=>`<line id="ln${i}" x1="${pts[i][0]+45}" y1="${pts[i][1]+45}" x2="${p[0]+45}" y2="${p[1]+45}" stroke="#ffe066" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 12" opacity="0"/>`).join('')}</svg>`;
  const stars=pts.map(p=>{const s=el('div','',`⭐`);s.style.cssText=`position:absolute;left:${p[0]}px;top:${p[1]}px;font-size:90px;line-height:1;filter:grayscale(1) brightness(.5);transition:filter .5s,transform .5s`;cs.appendChild(s);return s;});
  const smoke=el('div','');smoke.style.cssText='position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(180deg,rgba(120,116,130,.85),rgba(120,116,130,.45) 70%,rgba(120,116,130,0));opacity:.9;transition:opacity .8s;pointer-events:none;z-index:2';
  sc.appendChild(smoke);
  const moon=el('div','','🌙');moon.style.cssText='position:absolute;right:50px;top:30px;font-size:120px;line-height:1';sc.appendChild(moon);
  const tc=el('div','tcards');tc.style.gridTemplateColumns='repeat(3,1fr)';tc.style.left='230px';tc.style.right='230px';sc.appendChild(tc);
  const SIT=[
    ['🏫 학교까지 걸어서 10분 거리예요. 어떻게 갈까요?',[{em:'🚶',t:'걸어가요',g:1},{em:'🚗',t:'엄마 차를 혼자 타요',m:'걸어갈 수 있는 거리는 걸으면 매연이 하나도 없어요.'},{em:'🚕',t:'택시를 타요',m:'가까운 거리는 걷는 게 가장 좋아요.'}]],
    ['📚 도서관까지 2km, 자전거 길이 있어요. 어떻게 갈까요?',[{em:'🚲',t:'자전거를 타요',g:1},{em:'🚗',t:'혼자 자동차를 타요',m:'자전거 길이 있으면 자전거가 매연 없이 빨라요.'},{em:'🛵',t:'오토바이를 타요',m:'오토바이도 연기를 내요. 자전거는 어떨까?'}]],
    ['🏛️ 반 친구들과 10km 떨어진 박물관에 가요. 어떻게 갈까요?',[{em:'🚌',t:'다 함께 버스를 타요',g:1},{em:'🚙',t:'각자 자동차를 타요',m:'자동차 여러 대보다 버스 한 대가 매연이 훨씬 적어요.'},{em:'🚕',t:'혼자 택시를 타요',m:'여럿이 함께 타면 한 사람 몫의 매연이 줄어요.'}]],
    ['☔ 비 오는 날, 1km 떨어진 학원에 가요. 어떻게 갈까요?',[{em:'☂️',t:'우산 쓰고 걸어가요',g:1},{em:'🚌',t:'마을버스를 타요',g:1},{em:'🚗',t:'혼자 자동차를 타요',m:'비가 와도 걷거나 버스를 탈 수 있어요.'}]],
    ['👨‍👩‍👧‍👦 가족 4명이 30km 떨어진 할머니 댁에 가요. 어떻게 갈까요?',[{em:'🚆',t:'기차를 타요',g:1},{em:'🚙',t:'가족이 한 차에 함께 타요',g:1},{em:'🚗🚗',t:'차 두 대로 나눠 타요',m:'한 차에 함께 타면 자동차 연기가 절반으로 줄어요.'}]]
  ];
  hintSay(ctx,'고학년 미션! 상황마다 거리와 날씨를 보고 가장 알맞은 이동 방법을 골라요.');
  await ctx.sleep(1800);
  for(const s of SIT){
    ctx.say(s[0]);tc.innerHTML='';
    await new Promise(res=>{
      shuffle(s[1]).forEach(c=>{
        const b=el('button','card3',`<div class="big">${c.em}</div>${c.t}`);tc.appendChild(b);
        b.onclick=()=>{
          if(tc._lock)return;
          if(c.g){
            tc._lock=1;sfx('collect');b.classList.add('good');
            stars[n].style.filter='drop-shadow(0 0 20px #ffe066)';stars[n].style.transform='scale(1.2)';
            if(n>0)$('#ln'+(n-1),cs).setAttribute('opacity','1');
            n++;ctx.prog(n,total);smoke.style.opacity=String(.9-n*.18);ctx.fx('✨',pts[n-1][0]+300,pts[n-1][1]+40);
            ctx.say(`⭐ ${c.t}! 좋은 선택이에요.`);
            setTimeout(()=>{if(!ctx.alive())return;tc._lock=0;res();},1400);
          }else{
            sfx('soft');b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');ctx.say(c.m);
          }
        };
      });
    });
  }
  tc.remove();
  sfx('fanfare');ctx.say('별자리가 완성됐어요! 하늘이 맑아졌어요.');
  const nm=el('div','','✨ 지구 수비대자리 ✨');nm.style.cssText='position:absolute;left:260px;width:1150px;top:380px;text-align:center;font-family:var(--f-display);font-size:60px;color:#ffe066;text-shadow:0 4px 0 #3b1f8a;z-index:3';sc.appendChild(nm);
  smoke.style.opacity='0';await ctx.sleep(2000);
  await hq(ctx,6);ctx.done();
};

/* ----- 7) 하양 북극 (고학년: 끌 것 7개, 그대로 둘 것 3개) ----- */
WORLD_HIGH[7]=async function(ctx){
  const sc=ctx.scene;
  const list=shuffle([
    {em:'💡',t:'아무도 없는 방의 전등',w:1},{em:'📺',t:'아무도 안 보는 TV',w:1},{em:'🔌',t:'충전이 끝난 충전기',w:1},
    {em:'🌀',t:'빈 방의 선풍기',w:1},{em:'🎮',t:'놀지 않고 켜 둔 게임기',w:1},
    {em:'🔋',t:'안 쓰는 멀티탭 (대기전력)',w:1},{em:'🌬️',t:'아무도 없는데 켜 둔 에어컨',w:1},
    {em:'💻',t:'지금 공부하는 컴퓨터',w:0},{em:'🧊',t:'꼭 필요한 냉장고',w:0},{em:'🐠',t:'물고기 어항 산소 장치',w:0}
  ]);
  const total=list.filter(a=>a.w).length;let n=0;ctx.prog(0,total);
  hintSay(ctx,'고학년 미션! 쓰지 않는 전기제품 7개를 꺼요. 꼭 필요한 것은 그대로 두어요.');
  const aur=el('div','aurora');sc.appendChild(aur);
  const isl1=el('div','island');place(isl1,-40,540,360,160);sc.appendChild(isl1);
  const isl2=el('div','island');place(isl2,1350,540,360,160);sc.appendChild(isl2);
  const sw=144;
  for(let k=0;k<total;k++){const s=el('div','slot');place(s,340+k*sw,570,sw-6);sc.appendChild(s);}
  const bear=el('div','',`<div style="font-size:130px;line-height:1;display:inline-block">🐻‍❄️</div><div style="font-size:80px;line-height:1;display:inline-block">🐻‍❄️</div>`);
  place(bear,40,470);bear.style.transition='left 5s linear';bear.style.zIndex='6';sc.appendChild(bear);
  const home=el('div','',`<div style="font-size:150px;line-height:1">🏔️</div>`);place(home,1440,430);sc.appendChild(home);
  list.forEach((a,i)=>{
    const b=el('button','appl on',`<span class="big" style="font-size:72px">${a.em}</span>${a.t}`);
    b.style.width='210px';b.style.height='190px';b.style.fontSize='24px';
    place(b,90+(i%5)*310,(i<5?0:205));sc.appendChild(b);
    b.onclick=async()=>{
      if(b._d)return;
      if(a.w){
        b._d=1;b.classList.remove('on');b.classList.add('off');sfx('good');
        const ice=el('div','ice','❄️');place(ice,340+n*sw,570,sw-6);sc.appendChild(ice);
        n++;ctx.prog(n,total);ctx.fx('✨',360+(n-1)*sw,520);
        if(a.t.indexOf('대기전력')>=0)ctx.say('멀티탭 스위치를 끄면 플러그에서 새는 대기전력까지 아낄 수 있어요!');
        if(n===total){
          await ctx.sleep(600);ctx.say('얼음 길이 완성됐어요! 북극곰 가족이 집으로 돌아가요.');
          bear.style.left='1380px';sfx('collect');await ctx.sleep(5200);
          ctx.root.style.background='linear-gradient(180deg,#0e2a5a,#2a7a74 35%,#8fe3d0 55%,#9ed6ff)';aur.style.opacity='1';sfx('fanfare');
          ctx.say('북극곰 가족이 무사히 건넜어요! 오로라가 나타났어요.');await ctx.sleep(2600);
          await hq(ctx,7);ctx.done();
        }
      }else{
        sfx('soft');b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');
        ctx.say('이건 지금 꼭 필요하니까 그대로 두자! 쓰지 않는 것만 꺼 보자.');
      }
    };
  });
};
