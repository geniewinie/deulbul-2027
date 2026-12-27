"use strict";
const $=id=>document.getElementById(id), all=sel=>Array.from(document.querySelectorAll(sel));
const towns=[
 {name:"어음리",full:"애월읍 어음리",q:"그때도 불구경하러 모였어요?",brief:"가축이 먹을 새풀을 기다리던 봄. 마을 사람들은 왜 들판에 불을 놓았을까요?",text:"제주에서 방애는 가축이 먹을 새풀이 돋도록 묵은 풀을 태우던 목축 풍습입니다. 어음리에서는 그날 사람들이 어느 들판에 모여 무슨 일을 나누어 맡았는지 주민에게 묻습니다.",en:"Did people gather to watch the fire back then, too? In Jeju, bangae was a pastoral practice of burning old grass to make way for new grazing. Here we ask Eoeum residents where the village gathered and how people shared the work.",sound:"타닥타닥, 불의 소리",file:"fire.mp3",caption:"마른 나뭇가지가 타닥타닥 튀는 효과음. 작은 소리와 큰 소리가 번갈아 들립니다."},
 {name:"덕천리",full:"구좌읍 덕천리",q:"새풀이 돋으면 누가 먼저 알았어요?",brief:"들판에 새풀이 올라온 날, 소와 말을 돌보던 사람들은 봄을 어떻게 알아챘을까요?",text:"방애 이야기는 불이 꺼진 뒤에도 이어집니다. 가축을 돌보던 사람들은 새풀이 자라는 들판에 어떻게 다시 소와 말을 데려갔을까요? 덕천리의 어르신과 오늘의 목축인에게 묻습니다.",en:"Who noticed the first new grass? The story continues after the fire. We ask elders and herders in Deokcheon how they knew it was time to take their animals back to the pasture.",sound:"바람과 목장의 소리",file:"field.mp3",caption:"바람이 풀을 스치는 소리와 멀리서 들리는 작은 방울 소리를 담은 효과음."}
];
const kinds=["직접 겪은 방애","전해 들은 방애","축제에서의 경험","다음 마을에 질문"],regions=["제주","제주 외 국내","해외","비공개"];
const samples=[
 {town:"어음리",kind:kinds[0],region:regions[1],period:"어린 시절",where:"가족과 걷던 들판",body:"지금은 제주를 떠나 살지만, 그날 어른들 손을 잡고 들판으로 가던 길이 기억납니다."},
 {town:"덕천리",kind:kinds[1],region:regions[0],period:"2025년",where:"할머니 댁",body:"할머니께 불 이야기를 여쭸는데, 할머니는 봄에 돋는 풀과 소 이야기부터 꺼내셨어요."},
 {town:"어음리",kind:kinds[2],region:regions[2],period:"2026년",where:"새별오름",body:"말에게 풀을 주다가 아이가 들불과 무슨 관계가 있느냐고 물었어요. 함께 답을 찾아본 날입니다."}
].map(x=>({...x,sample:true,author:"가상 이용자"}));
let memories=[],town=0,chain=false,toastTimer,dispose=()=>{},pending=false;
const player=$("audio"),modal=$("modal"),body=$("modalBody"),filters=[$("fTown"),$("fHow"),$("fWhere")];
function el(tag,cls,txt){const node=document.createElement(tag);node.className=cls||"";if(txt!==undefined)node.textContent=txt;return node}
function btn(label,fn,cls="simple"){const b=el("button",cls,label);b.type="button";b.onclick=fn;return b}
function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,4100)}
function opts(s,list){list.forEach(v=>s.add(new Option(v,v)))}
function show(title){dispose();dispose=()=>{};chain=false;player.pause();$("modalTitle").textContent=title;body.replaceChildren();if(!modal.open)modal.showModal();modal.scrollTop=0}
$("closeDialog").onclick=()=>modal.close();modal.addEventListener("close",()=>{dispose();dispose=()=>{};body.replaceChildren()});
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
$("about").onclick=()=>{show("들불을 듣다");body.append(el("h3","","제주가 들려주고, 우리가 이어 쓰는 방애 이야기"),el("p","","제주 마을의 아이가 묻고, 어르신과 목축인이 평소 쓰는 제주어로 답합니다. 지도에서 마을을 선택해 이야기를 듣고, 거주지와 관계없이 자신의 경험을 덧붙이는 구상입니다."),el("h3","","첫해의 질문"),el("p","","“그때도 불구경하러 모였어요?” 같은 질문에 두 마을이 답한 30초씩을 이어 듣고, 마을별로 약 3분의 구술과 제주어 전사문·표준어 풀이·영어 번역을 제공할 예정입니다. 다음 질문은 관람객이 남깁니다."),el("p","light","공식 홈페이지에 추가할 메뉴의 비공식 시안입니다. 어음리와 덕천리는 시범 후보지입니다. 이 화면의 질문과 참여 기록은 예시이며, 이미지는 생성 이미지, 음원은 시연용 효과음입니다. 실제 마을의 구술이나 행사장 녹음은 포함되지 않았습니다."),btn("다음 마을에 질문 남기기",()=>write(true),"pill dark wide"))};
$("watch").onclick=()=>{show("목소리에서 들불로 · 무음 영상");const v=el("video");v.controls=true;v.src="teaser.mp4";v.playsInline=true;v.muted=true;v.setAttribute("aria-label","두 마을의 음성 파형이 오름 위에서 만나 불빛이 되고 새풀이 돋는 무음 시안");body.append(v,el("p","hint","두 마을을 상징하는 파형이 오름 위에서 만나 불빛으로 번지고 새풀이 돋아납니다. 주민 녹음 전의 연출 예시입니다."));v.play().catch(()=>{});dispose=()=>v.pause()};
$("bigger").onclick=()=>{const big=document.documentElement.classList.toggle("big");$("bigger").setAttribute("aria-pressed",big);$("bigger").setAttribute("aria-label",big?"기본 글자 크기":"글자 크게 보기");$("bigger").querySelector("span").textContent=big?"−":"+"};
$("mapToggle").onclick=()=>{const list=$("townList");list.hidden=!list.hidden;$("mapToggle").setAttribute("aria-expanded",!list.hidden);$("mapToggle").querySelector("span").textContent=list.hidden?"목록으로 보기":"지도로 보기";document.querySelector(".pins").hidden=!list.hidden};
function barChart(){let bars=$("bars");bars.replaceChildren();for(let i=0;i<67;i++){let b=el("i");b.style.height=(5+34*Math.abs(Math.sin(i*1.37+town*.6)*Math.cos(i*.21+town)*(.76+.24*Math.cos(i*.45))))+"px";bars.append(b)}}
function sync(){
 const here=player.currentTime||0,d=Number.isFinite(player.duration)?player.duration:16;
 $("seek").max=d;$("seek").value=here;
 const t=here?Math.min(16,Math.floor(here)):16;$("time").textContent="0:"+String(t).padStart(2,"0");
 Array.from($("bars").children).forEach((bar,i)=>bar.classList.toggle("on",i<here/d*67));
 $("playBtn").querySelector("use").setAttribute("href",player.paused?"#play":"#pause");
 $("playBtn").setAttribute("aria-label",towns[town].sound+(player.paused?" 재생":" 일시 정지"));
 $("playing").textContent=(chain?"이어 듣기 "+(town+1)+"/2 · ":"")+towns[town].sound;
 $("startListen").querySelector("use").setAttribute("href",chain&&!player.paused?"#pause":"#play");
 $("startListen").lastChild.textContent=chain&&!player.paused?"이어 듣기 멈추기":"두 마을 이어 듣기";
}
function pick(i,auto=false){player.pause();if(!auto)chain=false;town=i;const t=towns[i];all("[data-town]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.town)===town));$("village").textContent=t.full;$("question").textContent="“"+t.q+"”";$("summary").textContent=t.brief;player.src=t.file;barChart();sync();countRelated()}
function play(){player.play().catch(e=>{if(e.name!=="AbortError"){chain=false;sync();toast("재생이 어려우면 해설·자막 보기를 이용해 주세요.")}})}
function countRelated(){$("relatedCount").textContent=memories.concat(samples).filter(x=>x.town===towns[town].name).length+"건"}
["timeupdate","play","pause","loadedmetadata"].forEach(ev=>player.addEventListener(ev,sync));
player.onended=()=>{if(chain&&town===0){pick(1,true);play()}else{if(chain)toast("두 마을의 시연이 끝났어요. 나의 기억을 보태 보세요.");chain=false;player.currentTime=0;sync()}};
$("seek").oninput=e=>{player.currentTime=+e.target.value;sync()};
$("playBtn").onclick=()=>{if(player.paused)play();else player.pause()};
$("startListen").onclick=()=>{if(chain&&!player.paused){chain=false;player.pause();sync();return}chain=true;pick(0,true);play();$("towns").scrollIntoView({block:"start"});toast("구술 채록 전 시안으로 두 효과음을 16초씩 재생해요.")};
all("[data-town]").forEach(b=>b.onclick=()=>{pick(+b.dataset.town);if(matchMedia("(max-width:870px)").matches)$("player").scrollIntoView({block:"nearest"})});
$("transcript").onclick=()=>{const t=towns[town];show(t.full+" · 해설과 자막");const tabs=el("div","tabs"),copy=el("div","read");let reading=null;
 const cancel=()=>{if(reading&&window.speechSynthesis)window.speechSynthesis.cancel();reading=null};
 dispose=cancel;
 function render(i){cancel();Array.from(tabs.children).forEach((b,n)=>b.setAttribute("aria-pressed",i===n));copy.replaceChildren();copy.lang=i===2?"en":"ko";const value=[t.text,t.caption,t.en,"주민 채록 후 제주어 원음과 화자가 직접 확인한 전사문을 이 자리에 함께 싣습니다. 현재는 질문과 해설 예시만 제공합니다."][i];copy.append(el("p","",value));if((i===0||i===2)&&"speechSynthesis" in window){const speak=btn(i===0?"기기 음성으로 해설 읽기":"Read aloud",()=>{if(reading){cancel();speak.textContent=i===0?"기기 음성으로 해설 읽기":"Read aloud";return}const u=new SpeechSynthesisUtterance(value);reading=u;u.lang=i===0?"ko-KR":"en-US";u.rate=.97;u.onend=()=>{if(u===reading){reading=null;speak.textContent=i===0?"기기 음성으로 해설 읽기":"Read aloud"}};u.onerror=()=>{if(u===reading){reading=null;speak.textContent=i===0?"기기 음성 미지원 · 글로 읽어 주세요":"Speech unavailable";speak.disabled=true}};speak.textContent=i===0?"읽기 멈추기":"Stop";window.speechSynthesis.speak(u)});copy.append(speak)}}
 ["표준어 해설","소리 자막","English","제주어 원문"].forEach((v,i)=>tabs.append(btn(v,()=>render(i))));body.append(el("h3","","“"+t.q+"”"),el("p","hint","기획 단계의 질문과 해설입니다. 실제 주민 구술은 아직 채록 전입니다."),tabs,copy,btn("이 이야기에 내 기억 보태기",()=>write(),"pill dark wide"));render(0)};
function write(question=false){
 show(question?"다음 마을에 질문 남기기":"내 기억 보태기");body.append($("writeForm").content.cloneNode(true));
 const f=$("contribution"),v=f.elements;
 v.village.value=towns[town].name;opts(v.kind,kinds);v.kind.value=kinds[question?3:2];opts(v.region,regions);v.region.value="비공개";
 const linkedQ=()=>{const t=towns.find(k=>k.name===v.village.value);$("linkedQ").hidden=!t;$("linkedQ").textContent=t?"이어지는 질문  “"+t.q+"”":""};v.village.onchange=linkedQ;linkedQ();
 v.mode.onchange=()=>{$("byLabel").hidden=v.mode.value==="익명";v.author.required=!$("byLabel").hidden};
 let file="";function release(){if(file)URL.revokeObjectURL(file);file=""}
 dispose=release;
 const aud=$("attached").querySelector("audio"),err=$("err");
 function remove(){release();v.voice.value="";aud.pause();aud.removeAttribute("src");$("attached").hidden=true}
 $("attached").querySelector("button").onclick=remove;
 v.voice.onchange=()=>{const a=v.voice.files[0];err.textContent="";if(!a)return;if(!a.type.startsWith("audio/")||a.size>10485760){remove();err.textContent="10MB 이하의 음성 파일을 골라 주세요.";return}release();file=URL.createObjectURL(a);aud.src=file;$("attached").hidden=false};
 f.onsubmit=e=>{e.preventDefault();let text=v.body.value.trim();if(!file&&!text){err.textContent="이야기나 질문을 적거나 녹음 파일을 선택해 주세요.";return}if(v.mode.value!=="익명"&&!v.author.value.trim()){err.textContent="표시할 이름을 적어 주세요.";return}
 const item={town:v.village.value,period:v.period.value.trim(),where:v.where.value.trim(),kind:v.kind.value,region:v.region.value,body:text,voice:file,author:v.mode.value==="익명"?"익명":v.author.value.trim(),open:v.open.checked};file="";memories.unshift(item);modal.close();reset();$("mine").checked=true;renderEntries();$("stories").scrollIntoView();toast("이 탭에만 저장했어요. 새로고침하면 사라져요.")};
}
function renderEntries(){
 const list=$("entries"),q=$("searchBox").value.trim().toLowerCase(),media=$("fMedia").value,rows=memories.concat($("mine").checked?[]:samples).filter(s=>(!media||(media==="글"?!!s.body:!!s.voice))&&[s.town,s.kind,s.region].every((v,i)=>!filters[i].value||filters[i].value===v)&&[s.town,s.period,s.where,s.body,s.author,s.kind].join(" ").toLowerCase().includes(q));
 list.replaceChildren();countRelated();$("entriesCount").textContent=rows.length+"건"+(rows.some(x=>x.sample)?" · 예시는 가상 기록입니다":"");
 if(!rows.length){const box=el("div","empty",$("mine").checked&&!memories.length?"아직 보탠 기억이 없어요.":"조건에 맞는 기록이 없어요.");box.append(btn("기억 보태기",()=>write(),"pill dark"));list.append(box);return}
 for(const s of rows){const card=el("article","entry"),top=el("div","top");top.append(el("span","tag",s.kind),el("span","caption",s.sample?"예시":s.open?"검토 대기 시연":"나만 보기"));card.append(top,el("h3","",[s.town,s.where,s.period].filter(Boolean).join(" · ")));if(s.body)card.append(el("p","",s.body));
 if(s.voice){const sound=el("audio");sound.controls=true;sound.src=s.voice;sound.setAttribute("aria-label","내 음성 기록");card.append(sound)}
 card.append(el("p","caption",s.author+" · "+(s.region==="비공개"?"거주지 비공개":s.region+" 거주")));
 if(s.sample)card.append(btn(s.town+" 이야기 보기",()=>{pick(towns.findIndex(t=>t.name===s.town));$("towns").scrollIntoView()}));
 else{const controls=el("div","flex");if(s.open)controls.append(btn("공개 요청 철회",()=>{s.open=false;renderEntries()}));controls.append(btn("삭제",()=>{if(s.voice)URL.revokeObjectURL(s.voice);memories=memories.filter(x=>x!==s);renderEntries()}));card.append(controls)}
 list.append(card)}
}
function reset(){$("fMedia").value="";filters.forEach(x=>x.value="");$("searchBox").value="";$("mine").checked=false;renderEntries()}
$("fMedia").onchange=renderEntries;opts($("fHow"),kinds);opts($("fWhere"),regions);filters.forEach(s=>s.onchange=renderEntries);$("searchBox").oninput=renderEntries;$("mine").onchange=renderEntries;$("clear").onclick=reset;
$("related").onclick=()=>{reset();$("fTown").value=towns[town].name;renderEntries();$("stories").scrollIntoView()};
all("[data-write]").forEach(b=>b.onclick=()=>write());document.addEventListener("play",ev=>{if(ev.target instanceof HTMLMediaElement)all("audio,video").forEach(a=>{if(a!==ev.target)a.pause()})},true);
pick(0);renderEntries();

$("aboutFoot").onclick=$("about").onclick;
