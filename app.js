"use strict";

const languages = {en:0,az:1,ru:2};
const locale = {en:"en",az:"az",ru:"ru"};
const rememberedLanguage=readLocal("language");
let language=Object.hasOwn(languages,rememberedLanguage) ? rememberedLanguage : "en";

const $=selector=>document.querySelector(selector);
const local=value=>typeof value==="string" ? value : [value?.[languages[language]],value?.[0]]
  .find(text=>typeof text==="string"&&text.trim())??"";
const t=(key,fallback="")=>(Object.hasOwn(copy,key)&&local(copy[key]))||fallback;
const nameOf=motif=>motif[language]||motif.en||motif.az;
let announceTimer;
function announce(key) {
  clearTimeout(announceTimer);
  $("#announcement").textContent="";
  announceTimer=setTimeout(()=>{$("#announcement").textContent=t(key);},45);
}

const photographs = {
  hero:{id:"basqal-silk",width:1750,height:1313,short:670,position:"48% 50%",
    title:["Basqal workshop, patterned silk by hand","Basqal emalatxanasında əl işi naxışlı ipək","Баскал. Шёлк с узором ручной набивки"],
    alt:["Hands hold ivory silk with gold ornaments beside a hanging red scarf in the workshop.","Əllər emalatxanada asılmış qırmızı yaylığın yanında qızılı naxışlı açıq rəngli ipəyi tutur.","Руки держат светлый шёлк с золотистым узором рядом с красным платком в мастерской."]},
  portrait:{id:"workshop-portrait",width:1750,height:1313,short:670,position:"52% 50%",
    title:["Hasan Habibzada and Usta Abbasali with the patterned silk in Basqal.","Həsən Həbibzadə və Usta Abbasəli Basqalda naxışlı ipəyi göstərirlər.","Гасан Габибзаде и мастер Аббасали показывают шёлк с узором в Баскале."],
    alt:["The founder and the artisan display the patterned silk in the workshop.","Təsisçi və usta emalatxanada naxışlı ipəyi göstərirlər.","Основатель и мастер показывают шёлк с набивным узором."]},
  journey:[
    {id:"basqal-sign",width:1312,height:1750,short:670,position:"50% 37%",
      title:["The entrance to Basqal, where Hasan visited a kelaghayi workshop.","Basqalın girişi. Həsən burada kəlağayı emalatxanasına baş çəkib.","Въезд в Баскал, где Гасан посетил мастерскую кялагаи."],alt:["A stone sign reads Basqal above an Azerbaijani flag motif.","Daş nişanda Azərbaycan bayrağı təsvirinin yuxarısında Basqal yazılıb.","На каменном знаке над изображением флага Азербайджана написано Basqal."]},
    {id:"workbench",width:1750,height:1313,short:670,position:"50% 56%",
      title:["Printing blocks beside finished scarves show how the tools and cloth come together.","Hazır kəlağayıların yanındakı qəliblər naxışın hansı alətlə vurulduğunu göstərir.","Печатные формы рядом с готовыми платками показывают, чем мастер наносит узор."],alt:["Printing blocks are laid out near folded and hanging silk scarves.","Qəliblər qatlanmış və asılmış ipək yaylıqların yanında düzülüb.","Рядом со сложенными и развешенными шёлковыми платками лежат печатные формы."]},
    {id:"stamping-together",width:1750,height:1313,short:670,position:"51% 50%",
      title:["At the printing table, Hasan works alongside Usta Abbasali on the same cloth.","Naxış masasında Həsən və Usta Abbasəli eyni parça üzərində işləyirlər.","За печатным столом Гасан и мастер Аббасали работают над одним полотном."],alt:["The artisan and the founder work together over a cloth on the table.","Usta ilə təsisçi masadakı parça üzərində birlikdə işləyirlər.","Мастер и основатель работают вместе над тканью на столе."]},
    {id:"practising",width:984,height:1750,short:534,position:"50% 58%",
      title:["Hasan practises placing the next impression in a repeating border.","Həsən təkrarlanan haşiyədə növbəti naxışı qəliblə vurmağı məşq edir.","Гасан учится ставить следующий оттиск в повторяющемся узоре каймы."],alt:["The founder holds a printing block over a cloth with a repeated edge design.","Təsisçi kənarında təkrar naxış olan parçanın üstündə qəlib tutur.","Основатель держит печатную форму над тканью с повторяющимся узором по краю."]},
    {id:"printed-silk",width:1750,height:984,short:670,position:"50% 50%",
      title:["The centre and border on a single cloth, a relationship learners can explore in the Design Studio.","Eyni parçada mərkəz və haşiyənin əlaqəsi. Bunu Dizayn studiyasında da araşdırmaq olar.","Центр и кайма на одном полотне. Их сочетание можно исследовать и в студии дизайна."],alt:["A silk cloth with a large centre motif and a patterned border rests on the table.","Ortası iri naxışlı, kənarı haşiyəli ipək parça masanın üstündədir.","На столе лежит шёлковое полотно с крупным центральным мотивом и узорной каймой."]}
  ]
};

function photo(photoData,{large=false,eager=false,hero=false}={}) {
  const image=new Image();
  image.width=photoData.width;
  image.height=photoData.height;
  image.alt=local(photoData.alt);
  image.loading=eager?"eager":"lazy";
  image.decoding="async";
  if(hero) image.fetchPriority="high";
  image.style.objectPosition=photoData.position;
  const prefix="./assets/photos/"+photoData.id;
  if(!large) {
    image.sizes=hero?"(max-width: 720px) 95vw, 49vw":"(max-width: 430px) 95vw, (max-width: 720px) 48vw, 43vw";
    image.srcset=prefix+"-small.webp "+photoData.short+"w, "+prefix+".webp "+photoData.width+"w";
  }
  image.src=prefix+".webp";
  return image;
}
function caption(value) {
  const el=document.createElement("figcaption");
  el.textContent=local(value);
  return el;
}
const dialog=$("#details");
const dialogTitle=$("#dialog-title");
const dialogBody=$("#dialog-body");
let returnFocus=null;
function openDialog(title,content,from) {
  returnFocus=from;
  dialogTitle.textContent=title;
  dialogBody.replaceChildren(content);
  dialog.showModal();
}
dialog.addEventListener("close",()=>{
  if(returnFocus?.isConnected&&returnFocus.getClientRects().length) returnFocus.focus();
  returnFocus=null;
});
dialog.addEventListener("click",event=>{
  if(event.target!==dialog) return;
  const bounds=dialog.getBoundingClientRect();
  if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom) dialog.close();
});

function setupPhotos() {
  $("#hero-figure").replaceChildren(photo(photographs.hero,{eager:true,hero:true}),caption(photographs.hero.title));
  const portrait=document.createElement("figure");
  portrait.append(photo(photographs.portrait),caption(photographs.portrait.title));
  $("#partner-image").replaceChildren(portrait);
  $("#gallery").replaceChildren(...photographs.journey.map(item=>{
    const frame=document.createElement("figure");
    const button=document.createElement("button");
    button.type="button";
    button.setAttribute("aria-label",`${t("photoAlt")} · ${local(item.title)}`);
    button.append(photo(item));
    button.addEventListener("click",()=>{
      const enlarged=photo(item,{large:true,eager:true});
      enlarged.className="gallery-image";
      openDialog(local(item.title),enlarged,button);
    });
    frame.append(button,caption(item.title));
    return frame;
  }));
}
function refList(refs) {
  return `<ul class="source-list">${refs.map(({name,url,page})=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${local(name)}${page?` · ${page}`:""}</a></li>`).join("")}</ul>`;
}
function renderLessons() {
  $("#articles").innerHTML=lessons.map(lesson=>`<article class="article"><h2>${local(lesson.title)}</h2>
    ${lesson.paragraphs.map(value=>`<p>${local(value)}</p>`).join("")}
    ${lesson.action?`<a class="text-link" href="#${lesson.action[0]}">${t(lesson.action[1])}</a>`:""}
    ${refList(lesson.refs.map(id=>references[id]))}</article>`).join("");
}

const design=mountDesign($("#design-editor"),t,nameOf,announce);
const paint=mountBatik($("#batik-editor"),t,announce);
const category=$("#category");
const search=$("#search");
const catalogue=$("#catalogue");
const groupOptions=["all","buta","flora","birds","geometry"];
function plain(value) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ə/g,"e").replace(/ı/g,"i");
}
function alternateLatin(value) {
  return value.toLowerCase().replace(/ç/g,"ch").replace(/ş/g,"sh").replace(/x/g,"kh");
}
function drawCatalogue() {
  const query=plain(search.value).trim().split(/\s+/).filter(Boolean);
  const matching=ornament.filter(item=>{
    const text=plain([item.az,alternateLatin(item.az),item.en,item.ru,item.id,...copy[item.group],...item.history].join(" "));
    return (category.value==="all"||category.value===item.group)&&query.every(term=>text.includes(term));
  });
  $("#count").textContent=`${t("count")} · ${new Intl.NumberFormat(locale[language]).format(matching.length)}`;
  catalogue.innerHTML=matching.length?matching.map(item=>`<article class="motif-card"><div class="motif-art">${motifPreview(item)}</div><div class="motif-copy">
    <p class="small">${t(item.group)}</p><h3 lang="az">${item.az}</h3>${language==="az"||item.az===nameOf(item)?"":`<p class="small">${nameOf(item)}</p>`}
    <div class="motif-actions"><button type="button" data-detail="${item.id}">${t("details")}</button><button type="button" class="primary" data-use="${item.id}">${t("use")}</button></div></div></article>`).join("")
    : `<div class="empty"><p>${t("noResults")}</p><button type="button" data-clear>${t("clearFilters")}</button></div>`;
}
search.addEventListener("input",drawCatalogue);
category.addEventListener("change",drawCatalogue);
function useMotif(id) {
  if(dialog.open) {returnFocus=null;dialog.close();}
  if(!design.add(id)) announce("limit");
  location.hash="design";
}
catalogue.addEventListener("click",event=>{
  const button=event.target.closest("button");
  if(!button) return;
  if(button.hasAttribute("data-clear")) {search.value="";category.value="all";drawCatalogue();search.focus();return;}
  if(button.dataset.use) {useMotif(button.dataset.use);return;}
  const item=motifs.get(button.dataset.detail);
  if(!item) return;
  const content=document.createElement("div");
  const citation={...references.book,page:item.referencePage,url:`${references.book.url}#page=${item.referencePage.split("–")[0]}`};
  content.innerHTML=`<div class="dialog-art">${motifPreview(item)}</div><p class="small">${t("drawing")}</p>
    <p><strong>${t("history")}</strong><br>${local(item.history)}</p>
    <p><strong>${t("meaning")}</strong><br>${local(item.meaning)}</p>
    ${refList(item.national?[citation,references.national]:[citation])}<button type="button" class="primary">${t("use")}</button>`;
  content.querySelector("button").addEventListener("click",()=>useMotif(item.id));
  const title=nameOf(item)===item.az?item.az:`${item.az} · ${nameOf(item)}`;
  openDialog(title,content,button);
});

const pages=["home","design","batik","patterns","learn","about"];
const subsections=["partnership","journey","mission"];
const menu=$("#menu"),nav=$("#nav");
let titleKey="brandTagline";
function localizeTitle() {
  document.title="Naxshora — "+t(titleKey,"Design Your Heritage");
}
function closeMenu() {
  nav.classList.remove("open");
  menu.setAttribute("aria-expanded","false");
}
menu.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");
  menu.setAttribute("aria-expanded",String(open));
});
nav.addEventListener("click",event=>{if(event.target.closest("a")) closeMenu();});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&nav.classList.contains("open")) {closeMenu();menu.focus();}
});
window.matchMedia("(max-width: 720px)").addEventListener("change",closeMenu);
function route(focus=false) {
  const hash=location.hash.slice(1);
  if(hash==="main") {localizeTitle();if(focus) $("#main").focus();return;}
  const sub=subsections.includes(hash);
  const routeName=sub?"about":pages.includes(hash)?hash:"home";
  for(const page of pages) document.getElementById(page).hidden=page!==routeName;
  for(const anchor of nav.querySelectorAll("a")) {
    if(anchor.hash==="#"+routeName) anchor.setAttribute("aria-current","page");
    else anchor.removeAttribute("aria-current");
  }
  titleKey=routeName==="home"?"brandTagline":hash==="mission"?"missionVision":sub?hash:routeName;
  localizeTitle();
  if(!focus) return;
  closeMenu();
  const active=document.getElementById(sub?hash:routeName);
  active.querySelector(sub?"h2":"h1").focus({preventScroll:true});
  if(sub) active.scrollIntoView({behavior:"instant"});
  else window.scrollTo({top:0,behavior:"instant"});
}
window.addEventListener("hashchange",()=>route(true));
document.addEventListener("click",event=>{
  const anchor=event.target.closest('a[href^="#"]');
  if(anchor?.hash===location.hash) route(true);
});

function changeLanguage() {
  document.documentElement.lang=language;
  $("#language").value=language;
  const description=$('meta[name="description"]');
  description.content=t("siteDescription",description.content);
  for(const node of document.querySelectorAll("[data-i]")) node.textContent=t(node.dataset.i,node.textContent);
  for(const node of document.querySelectorAll("[data-label]")) node.setAttribute("aria-label",t(node.dataset.label,node.getAttribute("aria-label")||""));
  for(const node of document.querySelectorAll("[data-placeholder]")) node.placeholder=t(node.dataset.placeholder,node.placeholder);
  const current=category.value||"all";
  category.replaceChildren(...groupOptions.map(group=>new Option(t(group),group)));
  category.value=current;
  setupPhotos();
  renderLessons();
  drawCatalogue();
  design.localize();
  paint.localize();
  route();
}
$("#language").addEventListener("change",event=>{
  language=event.target.value;
  writeLocal("language",language);
  changeLanguage();
});
changeLanguage();
document.getElementById("design-art").innerHTML=`<svg viewBox="0 0 600 600" aria-hidden="true">${clothMarkup(sampleScarf())}</svg>`;
document.getElementById("batik-art").innerHTML=`<svg viewBox="0 0 165 165" aria-hidden="true"><rect x="8" y="8" width="149" height="149" fill="#2b5149" stroke="#dcc08e"/><path d="M17 69C49 20 83 110 149 49M17 86C49 36 83 127 149 64M17 101C49 52 83 144 149 79" fill="none" stroke="#e9ce92" stroke-width="5"/><path d="M17 114C49 66 83 158 149 92" fill="none" stroke="#c2795c" stroke-width="2"/><g color="#f0d5a1" transform="translate(112 116) scale(.46)">${motifs.get("nargulu").shape}</g><g color="#e3b678" transform="translate(78 37) scale(.39)">${motifs.get("gunes").shape}</g></svg>`;
if(subsections.includes(location.hash.slice(1))) requestAnimationFrame(()=>route(true));
