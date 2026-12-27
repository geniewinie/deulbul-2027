"use strict";
const $=id=>document.getElementById(id), all=sel=>Array.from(document.querySelectorAll(sel));
const towns=[
 {name:"어음리",full:"애월읍 어음리",sound:"타닥타닥, 불의 소리",file:"fire.mp3",caption:"마른 나뭇가지가 타닥타닥 튀는 효과음. 작은 소리와 큰 소리가 번갈아 들립니다."},
 {name:"덕천리",full:"구좌읍 덕천리",sound:"바람과 목장의 소리",file:"field.mp3",caption:"바람이 풀을 스치는 소리와 멀리서 들리는 작은 방울 소리를 담은 효과음."}
];
const annualQuestion="당신이 경험한 방애 문화를 들려주세요.";
const prompts=[
 {who:"어린이",q:"그때도 불구경하러 모였어요?",brief:"묵은 풀을 태운 자리에 새풀이 돋으면 소와 말이 먹을 풀이 생겼어요.",text:"제주에서 방애는 가축이 먹을 새풀이 돋도록 묵은 풀을 태우던 목축 풍습이에요. 축제에서 불꽃을 보며 품은 궁금증을 마을 어른들께 여쭤봅니다.",en:"Did people gather to watch the fire back then, too? In Jeju, bangae was a way of burning old grass so fresh grass could grow for grazing animals."},
 {who:"청년",q:"가족과 이웃에게 들은 방애 이야기 중 어떤 말이 기억에 남나요?",brief:"직접 보지 못한 날도 가족과 이웃의 말로 기억할 수 있어요.",text:"부모님이나 이웃이 들판 이야기를 꺼냈던 순간을 떠올려 보세요. 언제 어디에서 어떤 말을 들었는지, 그 말을 듣고 마을이 어떻게 달리 보였는지 묻습니다.",en:"What words stayed with you from the stories your family and neighbors told about bangae? Think about when and where you heard them and how they changed your view of the village."},
 {who:"중장년",q:"지금은 소와 말이 먹을 풀을 어떻게 돌보시나요?",brief:"봄이면 새풀을 기다리던 목장에서 오늘날 풀을 돌보는 이야기를 들어봅니다.",text:"방애가 목축과 어떻게 이어져 있는지 오늘의 목축인에게 묻습니다. 소와 말이 먹을 풀을 돌보는 일은 예전과 어떻게 달라졌을까요?",en:"How do you tend the grass for cattle and horses today? We ask people who care for pastures how their work has changed since the days of bangae."},
 {who:"어르신",q:"방애를 하던 날, 마을 사람들은 어떤 일을 나누어 맡았나요?",brief:"이웃과 함께 들에 나서던 날, 한 사람 한 사람이 맡았던 일을 떠올려 봅니다.",text:"어느 들판에 누구와 함께 갔는지, 그날 누가 어떤 일을 했는지 어르신께 묻습니다. 함께 들판을 돌보던 경험을 마을의 말로 기록하려 합니다.",en:"How did villagers share the work on the day of bangae? We ask elders where they went, who went with them and what each person did."}
];
towns[0].first=0;towns[1].first=2;
const kinds=["직접 겪은 방애","전해 들은 방애","축제에서의 경험"],regions=["제주","제주 외 국내","해외","비공개"],ages=["어린이","청년","중장년","어르신","비공개"],genders=["여성","남성","기타","비공개"];
const samples=[
 {town:"어음리",kind:kinds[0],region:regions[1],period:"1980년대",where:"마을 들판",body:"지금은 서울에 살지만, 어음리에서 어른들 손을 잡고 들판으로 가던 길이 기억납니다. 봄이 오면 그 길에 새풀이 올라왔어요.",age:"어르신",gender:"여성"},
 {town:"덕천리",kind:kinds[1],region:regions[0],period:"2025년",where:"부모님 댁",body:"아버지께 방애가 뭐냐고 여쭸더니, 불 이야기보다 봄에 돋는 풀과 소 이야기를 먼저 꺼내셨어요.",age:"청년",gender:"남성"},
 {town:"어음리",kind:kinds[2],region:regions[2],period:"2026년",where:"새별오름",body:"제주마에게 먹이를 주다가 아이가 들불과 무슨 관계냐고 물었어요. 마을 이야기를 듣고 나서야 말이 먹는 풀과 방애가 이어진다는 걸 알았죠.",age:"중장년",gender:"여성"}
].map(s=>({...s,sample:true,author:"가상 참여자"}));
let memories=[],town=0,chain=false,toastTimer,dispose=()=>{},currentGen=0;
const player=$("audio"),modal=$("modal"),body=$("modalBody"),filters=[$("fTown"),$("fHow"),$("fWhere"),$("fAge"),$("fGender")];
function el(tag,cls,txt){const node=document.createElement(tag);node.className=cls||"";if(txt!==undefined)node.textContent=txt;return node}
function btn(label,fn,cls="simple"){const b=el("button",cls,label);b.type="button";b.onclick=fn;return b}
function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,4100)}
function opts(s,list){list.forEach(v=>s.add(new Option(v,v)))}
function show(title){dispose();dispose=()=>{};chain=false;player.pause();stopReading();all("audio,video").forEach(a=>a.pause());sync();$("modalTitle").textContent=title;body.replaceChildren();if(!modal.open)modal.showModal();modal.scrollTop=0;$("closeDialog").focus({preventScroll:true})}
$("closeDialog").onclick=()=>modal.close();modal.addEventListener("close",()=>{dispose();dispose=()=>{};body.replaceChildren()});
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
function chooseGen(i){
 currentGen=i;
 const prompt=prompts[i];
 Array.from($("generations").children).forEach((b,n)=>b.setAttribute("aria-pressed",String(i===n)));
 $("question").textContent="“"+prompt.q+"”";$("summary").textContent=prompt.brief;
}
prompts.forEach((p,i)=>$("generations").append(btn(p.who,()=>chooseGen(i))));
$("about").onclick=()=>{
 show("들불을 듣다, 기록이 되다");
 body.append(el("h3","","제주 목소리로 잇는 방애문화, 모두가 기록하는 들불축제"),
 el("p","","제주 방애는 소와 말이 먹을 새풀이 돋도록 묵은 풀을 태우던 목축 풍습입니다. 마을마다 어린이부터 어르신까지 평소 쓰는 제주어로 자신의 경험과 전해 들은 기억을 들려줍니다."),
 el("h3","","2027년 공통 질문 예시"),el("p","light","“"+annualQuestion+"”"),
 el("h3","","마을 구술과 참여자 기록"),
 el("p","","축제 초기 개최지였던 애월읍 어음리와 구좌읍 덕천리 등에 참여를 제안해 첫해 2~3개 마을로 시작합니다. 주민이 확인한 제주어 원음과 전사문, 표준어 풀이와 영어 번역을 제공하고 누구나 자신의 이야기를 보탤 수 있습니다."),
 el("h3","","축제가 끝나도 이어지는 기록"),
 el("p","","축제 홈페이지와 모바일 안내, 현장 QR코드에서 연중 이용하는 구상입니다. 평지 안내소에서도 헤드폰과 큰 글자 자막으로 만날 수 있습니다. 매년 관람객의 질문을 모아 이듬해 축제에서 마을 주민의 제주어 답변과 함께 공개합니다."),
 el("p","light","공식 홈페이지에 제안하는 비공식 시안입니다. 참여 마을은 협의 전입니다. 풍경은 생성 이미지, 소리는 시연용 효과음이며 참여자 기록은 가상의 예시입니다. 실제 구술은 채록 후 화자 확인과 제주어 감수를 거쳐 공개합니다."),
 btn("다음 해 질문 남기기",()=>write(true),"pill dark wide"));
};
$("watch").onclick=()=>{show("목소리에서 들불로 · 무음 영상");const v=el("video");v.controls=true;v.src="teaser.mp4?v=2027b";v.playsInline=true;v.muted=true;v.setAttribute("aria-label","두 마을의 음성 파형이 오름 위에서 만나 불빛이 되고 새풀이 돋는 무음 시안");body.append(v,el("p","hint","두 마을을 상징하는 파형이 오름 위에서 만나 불빛으로 번지고 새풀이 돋아납니다. 주민 녹음 전의 연출 예시입니다."));v.play().catch(()=>{});dispose=()=>v.pause()};
$("bigger").onclick=()=>{const big=document.documentElement.classList.toggle("big");$("bigger").setAttribute("aria-pressed",big);$("bigger").setAttribute("aria-label",big?"기본 글자 크기":"글자 크게 보기");$("bigger").querySelector("span").textContent=big?"−":"+"};
$("mapToggle").onclick=()=>{const list=$("townList");list.hidden=!list.hidden;$("mapToggle").setAttribute("aria-expanded",!list.hidden);$("mapToggle").querySelector("span").textContent=list.hidden?"목록으로 보기":"지도로 보기";document.querySelector(".pins").hidden=!list.hidden};
function barChart(){let bars=$("bars");bars.replaceChildren();for(let i=0;i<67;i++){let b=el("i");b.style.height=(5+34*Math.abs(Math.sin(i*1.37+town*.6)*Math.cos(i*.21+town)*(.76+.24*Math.cos(i*.45))))+"px";bars.append(b)}}
function sync(){
 const here=player.currentTime||0,d=Number.isFinite(player.duration)?player.duration:16;
 $("seek").max=d;$("seek").value=here;
 const t=here?Math.max(0,Math.ceil(d-here)):16;$("time").textContent="0:"+String(t).padStart(2,"0");
 Array.from($("bars").children).forEach((bar,i)=>bar.classList.toggle("on",i<here/d*67));
 $("playBtn").querySelector("use").setAttribute("href",player.paused?"#play":"#pause");
 $("playBtn").setAttribute("aria-label",towns[town].sound+(player.paused?" 재생":" 일시 정지"));
 $("playing").textContent=(chain?"이어 듣기 "+(town+1)+"/2 · ":"")+towns[town].sound;
 $("startListen").querySelector("use").setAttribute("href",chain&&!player.paused?"#pause":"#play");
 $("startListen").lastChild.textContent=chain&&!player.paused?"이어 듣기 멈추기":"두 마을 이어 듣기";
}
function pick(i,auto=false){player.pause();if(!auto)chain=false;town=i;const t=towns[i];all("[data-town]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.town)===town));$("village").textContent=t.full;chooseGen(t.first);player.src=t.file;barChart();sync();countRelated()}
function play(){stopReading();player.play().catch(e=>{if(e.name!=="AbortError"){chain=false;sync();toast("재생이 어려우면 해설·자막 보기를 이용해 주세요.")}})}
function countRelated(){$("relatedCount").textContent=memories.concat(samples).filter(x=>x.town===towns[town].name).length+"건"}
["timeupdate","play","pause","loadedmetadata"].forEach(ev=>player.addEventListener(ev,sync));
player.onended=()=>{if(chain&&town===0){pick(1,true);play()}else{if(chain)toast("두 마을의 시연이 끝났어요. 나의 기억을 보태 보세요.");chain=false;player.currentTime=0;sync()}};
$("seek").oninput=e=>{player.currentTime=+e.target.value;sync()};
$("playBtn").onclick=()=>{if(player.paused)play();else player.pause()};
$("startListen").onclick=()=>{if(chain&&!player.paused){chain=false;player.pause();sync();return}chain=true;pick(0,true);play();$("towns").scrollIntoView({block:"start"});toast("구술 채록 전 시안으로 두 효과음을 16초씩 재생해요.")};
all("[data-town]").forEach(b=>b.onclick=()=>{pick(+b.dataset.town);if(matchMedia("(max-width:870px)").matches)$("player").scrollIntoView({block:"nearest"})});
$("transcript").onclick=()=>{const t={...towns[town],...prompts[currentGen]};show(t.full+" · 해설과 자막");const tabs=el("div","tabs"),copy=el("div","read");let reading=null;
 const cancel=()=>{if(reading&&window.speechSynthesis)window.speechSynthesis.cancel();reading=null};
 dispose=cancel;
 function render(i){cancel();Array.from(tabs.children).forEach((b,n)=>b.setAttribute("aria-pressed",i===n));copy.replaceChildren();copy.lang=i===2?"en":"ko";const value=[t.text,t.caption,t.en,"주민 채록 후 제주어 원음과 화자가 직접 확인한 전사문을 이 자리에 함께 싣습니다. 현재는 질문과 해설 예시만 제공합니다."][i];copy.append(el("p","",value));if((i===0||i===2)&&"speechSynthesis" in window){const speak=btn(i===0?"기기 음성으로 해설 읽기":"Read aloud",()=>{if(reading){cancel();speak.textContent=i===0?"기기 음성으로 해설 읽기":"Read aloud";return}const u=new SpeechSynthesisUtterance(value);reading=u;u.lang=i===0?"ko-KR":"en-US";u.rate=.97;u.onend=()=>{if(u===reading){reading=null;speak.textContent=i===0?"기기 음성으로 해설 읽기":"Read aloud"}};u.onerror=()=>{if(u===reading){reading=null;speak.textContent=i===0?"기기 음성 미지원 · 글로 읽어 주세요":"Speech unavailable";speak.disabled=true}};speak.textContent=i===0?"읽기 멈추기":"Stop";window.speechSynthesis.speak(u)});copy.append(speak)}}
 ["표준어 풀이","소리 자막","영어 번역","제주어 전사문"].forEach((v,i)=>tabs.append(btn(v,()=>render(i))));body.append(el("h3","","“"+t.q+"”"),el("p","hint","세대별 질문과 해설 예시입니다. 실제 주민 구술은 채록 후 제공할 예정입니다."),tabs,copy,btn("내 기억 보태기",()=>write(),"pill dark wide"));render(0)};
let speaking=null;
function stopReading(){
 if(!speaking)return;
 const current=speaking;speaking=null;window.speechSynthesis.cancel();current.textContent="기기 음성으로 듣기";
}
function readButton(text){
 const read=btn("기기 음성으로 듣기",()=>{
   const was=speaking===read;stopReading();if(was)return;
   all("audio,video").forEach(a=>a.pause());
   const u=new SpeechSynthesisUtterance(text);u.lang="ko-KR";u.rate=.95;
   read.textContent="읽기 멈추기";speaking=read;
   u.onend=()=>{if(speaking===read){speaking=null;read.textContent="기기 음성으로 듣기"}};
   u.onerror=()=>{if(speaking===read){speaking=null;read.textContent="기기 음성 미지원";read.disabled=true}};
   speechSynthesis.speak(u);
 });
 return read;
}
function write(question=false,old=null){
 show(old?"내 기록 수정":question?"다음 해 질문 남기기":"내 기억 보태기");
 body.append($("writeForm").content.cloneNode(true));
 const form=$("contribution"),v=form.elements,err=$("err");
 const attachment=$("attached"),aud=attachment.querySelector("audio");
 let voice=old?.voice||"",direct=!!old?.direct;
 function fail(t){err.textContent=t;err.tabIndex=-1;err.focus()}
 function preview(){attachment.hidden=!voice;if(voice){aud.src=voice;$("voiceDetails").open=true}else{aud.pause();aud.removeAttribute("src")}}
 function release(){if(voice&&voice!==old?.voice)URL.revokeObjectURL(voice);voice="";direct=false}
 function attach(blob,isDirect){release();voice=URL.createObjectURL(blob);direct=isDirect;v.voice.value="";err.textContent="";preview()}
 const recorder=setupRecorder({start:$("recStart"),stop:$("recStop"),status:$("recStatus"),onFile:b=>attach(b,true),canRecord:()=>v.recordOK.checked&&modal.open});
 dispose=()=>{recorder.destroy();release()};
 opts(v.kind,kinds);opts(v.region,regions);opts(v.age,ages);opts(v.gender,genders);
 v.village.value=old?.town||towns[town].name;
 for(const key of ["kind","body","where","period","follow","author"])v[key].value=old?.[key]||"";
 for(const key of ["age","gender","region"])v[key].value=old?.[key]||"비공개";
 for(const key of ["minor","guardian","retain","publish","recordOK"])v[key].checked=!!old?.[key];
 v.mode.value=old?.mode||"익명";if(v.mode.value==="익명")v.author.value="";
 v.visibility.selectedIndex=old?.open?1:0;
 const update=()=>{
   $("byLabel").hidden=v.mode.value==="익명";
   v.author.required=!$("byLabel").hidden;
   $("shareBox").hidden=v.visibility.selectedIndex===0;
   if($("shareBox").hidden)v.publish.checked=false;
   if(v.age.value==="어린이")v.minor.checked=true;
   v.minor.disabled=v.age.value==="어린이";
   $("guardianBox").hidden=!v.minor.checked;
   if(!v.minor.checked)v.guardian.checked=false;
   $("linkedQ").textContent=(v.village.value==="기타·미상"?"":v.village.value+" · ")+"“"+annualQuestion+"”";
 };
 [v.village,v.mode,v.visibility,v.age,v.minor].forEach(c=>c.onchange=update);
 update();preview();
 function remove(){recorder.cancel();release();v.voice.value="";preview();$("recStatus").textContent="첨부한 음성을 지웠어요."}
 v.recordOK.onchange=()=>{if(!v.recordOK.checked){recorder.cancel();if(direct)remove()}};
 attachment.querySelector("button").onclick=remove;
 v.voice.onchange=()=>{
   const a=v.voice.files[0];if(!a)return;
   if(!a.type.startsWith("audio/")||a.size>10485760||!a.size){v.voice.value="";return fail("10MB 이하의 음성 파일을 골라 주세요.")}
   recorder.cancel();attach(a,false);$("recStatus").textContent="음성 파일을 첨부했어요.";
 };
 if(question){v.follow.focus();v.follow.scrollIntoView({block:"center"})}
 form.onsubmit=ev=>{
   ev.preventDefault();
   const text=v.body.value.trim(),follow=v.follow.value.trim(),open=v.visibility.selectedIndex===1;
   if(recorder.busy())return fail("녹음을 먼저 마쳐 주세요.");
   if(!voice&&!text&&!follow)return fail("이야기, 음성, 후속 질문 중 하나를 남겨 주세요.");
   if((text||voice)&&!v.kind.value){fail("경험 경로를 골라 주세요.");v.kind.focus();return}
   if(v.mode.value!=="익명"&&!v.author.value.trim())return fail("표시할 이름을 적어 주세요.");
   if(v.minor.checked&&!v.guardian.checked)return fail("미성년자는 보호자 동의 확인이 필요해요.");
   if(open&&(!v.publish.checked||!v.retain.checked))return fail("공개 요청은 보존과 공개에 모두 동의해야 해요. 동의하지 않으면 ‘나만 보기’를 선택해 주세요.");
   const post={town:v.village.value,period:v.period.value.trim(),kind:v.kind.value,where:v.where.value.trim(),region:v.region.value,age:v.age.value,gender:v.gender.value,body:text,follow,voice,direct,mode:v.mode.value,author:v.mode.value==="익명"?"익명":v.author.value.trim(),open};
   for(const k of ["minor","guardian","recordOK","publish","retain"])post[k]=v[k].checked;
   if(old){if(old.voice&&old.voice!==voice)URL.revokeObjectURL(old.voice);Object.assign(old,post)}
   else memories.unshift(post);
   voice="";modal.close();reset();$("mine").checked=true;renderEntries();$("stories").scrollIntoView();
   toast("이 탭에만 표시돼요. 새로고침하면 사라져요.");
 };
}
function renderEntries(){
 stopReading();
 const list=$("entries"),q=$("searchBox").value.trim().toLowerCase(),media=$("fMedia").value;
 const rows=memories.concat($("mine").checked?[]:samples).filter(s=>{
   const format=!media||(media==="글"?s.body:media==="음성"?s.voice:s.follow);
   const matches=[s.town,s.kind,s.region,s.age,s.gender].every((v,i)=>!filters[i].value||filters[i].value===v);
   return format&&matches&&[s.town,s.period,s.where,s.body,s.follow,s.author,s.kind].join(" ").toLowerCase().includes(q);
 });
 list.replaceChildren();countRelated();
 $("entriesCount").textContent=rows.length+"건"+(rows.some(x=>x.sample)?" · 예시는 가상 기록입니다":"");
 if(!rows.length){
   const blank=$("mine").checked&&!memories.length;
   const box=el("div","empty",blank?"아직 보탠 기억이 없어요.":media==="음성"&&!memories.some(x=>x.voice)?"주민 구술은 채록 전이에요. 음성을 보태면 이 탭에서 들어볼 수 있어요.":"조건에 맞는 기록이 없어요.");
   box.append(btn("필터 초기화",reset),btn("내 기억 보태기",()=>write(),"pill dark"));list.append(box);return;
 }
 for(const s of rows){
   const card=el("article","entry"),top=el("div","top");
   top.append(el("span","tag",s.kind||"후속 질문"),el("span","caption",s.sample?"예시":s.open?"검토 대기 시연":"나만 보기"));
   card.append(top,el("h3","",[s.town,s.where,s.period].filter(Boolean).join(" · ")));
   if(s.body)card.append(el("p","",s.body));
   if(s.follow)card.append(el("p","follow","다음 해 질문 · "+s.follow));
   if(s.voice){const sound=el("audio");sound.controls=true;sound.src=s.voice;sound.setAttribute("aria-label","내 음성 기록");card.append(sound)}
   const fields=[s.author,s.age,s.gender,s.region==="비공개"?"":s.region+" 거주"].filter(v=>v&&v!=="비공개");
   card.append(el("p","caption",fields.join(" · ")));
   const controls=el("div","cardActions");
   if(s.sample){
     if(window.speechSynthesis&&window.SpeechSynthesisUtterance)controls.append(readButton(s.body));
     controls.append(btn(s.town+" 이야기 보기",()=>{stopReading();pick(towns.findIndex(t=>t.name===s.town));$("towns").scrollIntoView()}));
   }else{
     controls.append(btn("수정",()=>write(false,s)));
     if(s.open)controls.append(btn("공개 요청 철회",()=>{s.open=false;s.publish=false;renderEntries();toast("공개 요청을 철회했어요.")}));
     controls.append(btn("삭제",()=>{if(s.voice)URL.revokeObjectURL(s.voice);memories=memories.filter(x=>x!==s);renderEntries()}));
   }
   card.append(controls);list.append(card);
 }
}
function reset(){
 $("fMedia").value="";filters.forEach(x=>x.value="");$("searchBox").value="";$("mine").checked=false;renderEntries()
}
opts($("fHow"),kinds);opts($("fWhere"),regions);opts($("fAge"),ages);opts($("fGender"),genders);
filters.concat($("fMedia"),$("mine")).forEach(s=>s.onchange=renderEntries);
$("searchBox").oninput=renderEntries;$("clear").onclick=reset;
$("related").onclick=()=>{reset();$("fTown").value=towns[town].name;renderEntries();$("stories").scrollIntoView()};
$("ask").onclick=()=>write(true);
all("[data-write]").forEach(b=>b.onclick=()=>write());
document.addEventListener("play",ev=>{if(ev.target instanceof HTMLMediaElement){stopReading();all("audio,video").forEach(a=>{if(a!==ev.target)a.pause()})}},true);
$("aboutFoot").onclick=$("about").onclick;
pick(0);renderEntries();

function setupRecorder({start, stop, status, onFile, canRecord}) {
  const supported = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  const hint = supported ? "최대 60초 · 이 기기에서만 녹음해요." : "직접 녹음을 지원하지 않아요. 음성 파일을 첨부하거나 글로 남겨 주세요.";
  let active = null, closed = false;
  start.type = stop.type = "button";
  status.setAttribute("role", "status");
  function idle(text) {
    start.disabled = closed || !supported;
    stop.disabled = true;
    status.textContent = text;
  }
  function release(stream) {
    stream?.getTracks().forEach(track => track.stop());
  }
  function finish(job, text) {
    if (active !== job) return;
    active = null;
    clearInterval(job.clock);
    clearTimeout(job.limit);
    clearTimeout(job.wait);
    const rec = job.rec;
    if (rec) {
      rec.ondataavailable = rec.onerror = rec.onstop = null;
      try { if (rec.state !== "inactive") rec.stop(); } catch {}
    }
    release(job.stream);
    idle(text);
  }
  function cancel() {
    if (active) finish(active, "녹음을 취소했어요. 다시 시작할 수 있어요.");
  }
  const failed = "녹음하지 못했어요. 다시 시도하거나 음성 파일을 첨부해 주세요.";
  function end() {
    const job = active;
    if (!job?.rec || job.ending) return;
    if (!canRecord()) return cancel();
    job.ending = true;
    stop.disabled = true;
    clearInterval(job.clock);
    clearTimeout(job.limit);
    status.textContent = "녹음을 마무리하고 있어요.";
    job.wait = setTimeout(() => finish(job, failed), 5000);
    try {
      job.rec.stop();
      release(job.stream);
    } catch { finish(job, failed); }
  }
  async function begin(event) {
    if (!event.isTrusted || closed || active || !supported) return;
    if (!canRecord()) {
      status.textContent = "먼저 녹음에 동의해 주세요.";
      return;
    }
    const job = active = {chunks: [], size: 0};
    start.disabled = true;
    status.textContent = "브라우저에서 마이크 사용을 허용해 주세요.";
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      // A permission prompt can outlive a closed dialog or a cancelled attempt.
      if (active !== job) return release(stream);
      job.stream = stream;
      if (!canRecord()) return cancel();
      const format = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"]
        .find(type => MediaRecorder.isTypeSupported?.(type));
      try { job.rec = new MediaRecorder(stream, format ? {mimeType:format} : {}); }
      catch { job.rec = new MediaRecorder(stream); }
      const rec = job.rec;
      rec.onerror = () => finish(job, failed);
      rec.ondataavailable = ({data}) => {
        if (active !== job || !data?.size) return;
        job.size += data.size;
        if (job.size >= 10 * 1024 * 1024) return finish(job, "녹음 용량을 초과했어요. 더 짧게 녹음해 주세요.");
        job.chunks.push(data);
      };
      rec.onstop = () => {
        if (active !== job) return;
        if (!canRecord()) return cancel();
        if (!job.ending || !job.size) return finish(job, failed);
        const blob = new Blob(job.chunks, {type:job.chunks[0].type || rec.mimeType});
        finish(job, "녹음을 마쳤어요. 재생해서 확인해 보세요.");
        onFile(blob);
      };
      rec.start(1000);
      const began = performance.now();
      stop.disabled = false;
      status.textContent = "녹음 중 · 60초 후 자동 종료 ";
      const timer = document.createElement("span");
      timer.setAttribute("role", "timer");
      timer.setAttribute("aria-live", "off");
      timer.textContent = "0:00";
      status.append(timer);
      job.clock = setInterval(() => {
        if (active !== job || job.ending) return;
        if (!canRecord()) return cancel();
        const elapsed = Math.floor((performance.now() - began) / 1000);
        if (elapsed >= 60) return end();
        timer.textContent = "0:" + String(elapsed).padStart(2, "0");
      }, 1000);
      job.limit = setTimeout(() => { if (active === job) end(); }, 60000);
    } catch (e) {
      finish(job, e.name === "NotAllowedError" ? "마이크 권한을 허용하거나 음성 파일을 첨부해 주세요." : failed);
    }
  }
  function destroy() {
    closed = true;
    cancel();
    start.removeEventListener("click", begin);
    stop.removeEventListener("click", end);
    window.removeEventListener("pagehide", cancel);
    idle("");
  }
  idle(hint);
  start.addEventListener("click", begin);
  stop.addEventListener("click", end);
  window.addEventListener("pagehide", cancel);
  return {destroy, cancel, busy: () => !!active};
}
