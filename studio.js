"use strict";

const palette = ["#6c233b","#bd925c","#f4deb4","#324f46","#27496d","#9d4537","#29242a","#fff7e4"];
// Keep the established namespace so existing drafts and preferences still load.
const memoryPrefix = "silk" + "studio:v1:";
const svgNS = "http://www.w3.org/2000/svg";
const range = (value,min,max) => Math.max(min,Math.min(max,value));
const real = (value,fallback,min,max) => typeof value === "number" && Number.isFinite(value) ? range(value,min,max) : fallback;
const hex = (value,fallback) => /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;

function readLocal(key) {
  try {return JSON.parse(localStorage.getItem(memoryPrefix+key));} catch {return null;}
}
function writeLocal(key,value) {
  try {localStorage.setItem(memoryPrefix+key,JSON.stringify(value));return true;} catch {return false;}
}
function downloadBlob(blob,name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function canvasBlob(canvas) {
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob ? resolve(blob) : reject(new Error("PNG encode failed")),"image/png"));
}
function inputField(key,id,type,attrs="") {
  return `<label class="field"><span class="range-title"><span data-i="${key}"></span>${type==="range" ? `<output for="${id}" aria-hidden="true"></output>` : ""}</span><input id="${id}" type="${type}" ${attrs}></label>`;
}
function slider(key,id,min,max) {
  return inputField(key,id,"range",`min="${min}" max="${max}" step="1"`);
}
function selectField(key,id,options,full=false) {
  const markup = options.map(option=> typeof option === "string" ? `<option value="${option}" data-i="${option}"></option>` : `<option value="${option.id}">${option.az}</option>`).join("");
  return `<label class="field${full?" full":""}"><span data-i="${key}"></span><select id="${id}">${markup}</select></label>`;
}
function control(key,extra="") {
  return `<button type="button" data-act="${key}" data-i="${key}" ${extra}></button>`;
}
function editorToolbar(vector=false) {
  return `<div class="toolbar">${control("undo")}${control("redo")}${control("new")}${control("save")}${control("load")}${vector ? control("exportSVG") : ""}${control("exportPNG",'class="primary"')}</div>`;
}
function origin(event,target,size) {
  const rect = target.getBoundingClientRect();
  return {x:range((event.clientX-rect.left)*size/rect.width,0,size),y:range((event.clientY-rect.top)*size/rect.height,0,size)};
}

class Timeline {
  constructor(state) { this.past=[]; this.now=state; this.future=[]; }
  commit(next,previous=this.now) {
    this.past.push(previous);
    if(this.past.length>55) this.past.shift();
    this.now=next;
    this.future.length=0;
  }
  undo() {
    if (!this.past.length) return;
    this.future.push(this.now);
    this.now=this.past.pop();
  }
  redo() {
    if (!this.future.length) return;
    this.past.push(this.now);
    this.now=this.future.pop();
  }
}
function connectEditor(root, kind, timeline, announce, redraw, sanitize, empty, exporter, translate, flush=()=>{}) {
  const note = root.querySelector(".editor-status");
  const button = name=>root.querySelector(`[data-act="${name}"]`);
  const setStatus = key=>{note.dataset.status=key;note.textContent=translate(key);};
  function autosave() {
    if(!writeLocal(kind+":draft",timeline.now)) setStatus("saveError");
  }
  function syncButtons() {
    button("undo").disabled=!timeline.past.length;
    button("redo").disabled=!timeline.future.length;
    button("load").disabled=!readLocal(kind+":saved");
  }
  function update() {
    redraw();
    syncButtons();
  }
  function step(action) {
    flush();
    timeline[action]();
    autosave();
    update();
  }
  for(const action of ["undo","redo"]) button(action).addEventListener("click",()=>step(action));
  button("save").addEventListener("click",()=>{
    flush();
    setStatus(writeLocal(kind+":saved",timeline.now) ? "saved" : "saveError");
    syncButtons();
  });
  button("load").addEventListener("click",()=>{
    const data=readLocal(kind+":saved");
    if(!data) {setStatus("noSave");return;}
    if(!window.confirm(translate("confirmLoad"))) return;
    flush();
    timeline.commit(sanitize(data));
    setStatus("loaded");
    autosave();
    update();
  });
  button("new").addEventListener("click",()=>{
    if(!window.confirm(translate("confirmNew"))) return;
    flush();
    timeline.commit(empty());
    setStatus("ready");
    autosave();
    update();
  });
  for(const action of ["exportPNG","exportSVG"]) button(action)?.addEventListener("click",async()=>{
    try {flush();await exporter(action,timeline.now);setStatus("exported");} catch {setStatus("exportError");}
  });
  root.addEventListener("keydown",event=>{
    if(!(event.ctrlKey||event.metaKey) || event.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) return;
    const key=event.key.toLowerCase();
    if(key==="z"||key==="y") {
      event.preventDefault();
      step(key==="y"||event.shiftKey?"redo":"undo");
    }
  });
  return {setStatus,autosave,update,syncButtons,translateStatus:()=>setStatus(note.dataset.status||"ready"),announce};
}

const scarfSize = 600;
const borderKinds = ["none","line","beads","vines"];
const mirrors = ["none","mirrorX","mirrorY","mirrorBoth"];
const repeats = ["single","row","grid","radial"];

function motifLayer(id, position={x:300,y:300}) {
  return {id, ...position, size:120, rotation:0, colour:"#eac587", symmetry:"none", repeat:"single", copies:4, spacing:97};
}
function blankScarf() {
  return {fabric:"#5d263b",borderColour:"#d7af6e",border:"beads",borderWidth:27,layers:[]};
}
function sampleScarf() {
  const base=blankScarf();
  base.layers=[
    {...motifLayer("gobek"),size:212,colour:"#ebbf78"},
    {...motifLayer("buta",{x:150,y:150}),size:94,symmetry:"mirrorBoth",rotation:-20},
    {...motifLayer("heyva-gulu",{x:300,y:145}),size:56,repeat:"radial",copies:4,spacing:155,colour:"#f6dca4"}
  ];
  return base;
}
function sanitizeScarf(data) {
  if(!data || !Array.isArray(data.layers)) return sampleScarf();
  return {
    fabric:hex(data.fabric,"#5d263b"),borderColour:hex(data.borderColour,"#d7af6e"),
    border:borderKinds.includes(data.border)?data.border:"beads",borderWidth:real(data.borderWidth,27,10,82),
    layers:data.layers.slice(0,80).filter(layer=>layer && motifs.has(layer.id)).map(layer=>({
      id:layer.id,x:real(layer.x,300,0,600),y:real(layer.y,300,0,600),
      size:real(layer.size,120,16,405),rotation:real(layer.rotation,0,-180,180),colour:hex(layer.colour,"#eac587"),
      symmetry:mirrors.includes(layer.symmetry)?layer.symmetry:"none",repeat:repeats.includes(layer.repeat)?layer.repeat:"single",
      copies:Math.round(real(layer.copies,4,2,8)),spacing:real(layer.spacing,97,20,250)
    }))
  };
}
function insetRect(inset, attributes) {
  const width=scarfSize-2*inset;
  return `<rect x="${inset}" y="${inset}" width="${width}" height="${width}" ${attributes}/>`;
}
function drawBorder(scarf) {
  if(scarf.border==="none") return "";
  const width=scarf.borderWidth;
  const inset=14;
  const edge=inset+width;
  const rails=insetRect(inset,'stroke-width="2.8"')+insetRect(inset+5,'stroke-width=".9"')+insetRect(edge,'stroke-width="2"');
  let trims="";
  if(scarf.border==="beads"||scarf.border==="vines") {
    const step=scarf.border==="vines"?17:12;
    const centre=inset+width*.58;
    for(let dist=centre+step;dist<600-centre-step*.5;dist+=step) {
      const points=[[dist,centre,0],[600-centre,dist,90],[600-dist,600-centre,180],[centre,600-dist,270]];
      for(const [x,y,angle] of points) {
        trims+=scarf.border==="beads" ? `<circle cx="${x}" cy="${y}" r="1.55" fill="currentColor" stroke="none"/>` :
          `<path d="M-8 0Q-1 -9 8 0Q1 9 -8 0Z" transform="translate(${x} ${y}) rotate(${angle})" stroke-width="1.1"/>`;
      }
    }
  }
  return `<g fill="none" stroke="currentColor" color="${scarf.borderColour}">${rails}${trims}</g>`;
}
function arrangements(layer) {
  const {x,y,spacing,copies,repeat}=layer;
  if(repeat==="row") return Array.from({length:copies},(_,i)=>[x+i*spacing,y,0]);
  if(repeat==="grid") {
    const columns=Math.ceil(Math.sqrt(copies));
    return Array.from({length:copies},(_,i)=>[x+i%columns*spacing,y+Math.floor(i/columns)*spacing,0]);
  }
  if(repeat==="radial") {
    const radius=Math.min(spacing,270);
    const cx=x,cy=y+radius;
    return Array.from({length:copies},(_,i)=>{
      const angle=i*360/copies;
      const radians=angle*Math.PI/180;
      return [cx+Math.sin(radians)*radius,cy-Math.cos(radians)*radius,angle];
    });
  }
  return [[x,y,0]];
}
function clothMarkup(scarf, selected=-1, interactive=false) {
  let drawing=`<rect width="600" height="600" fill="${scarf.fabric}"/>`+drawBorder(scarf);
  scarf.layers.forEach((layer,index)=>{
    const sides=[[1,1]];
    if(layer.symmetry==="mirrorX"||layer.symmetry==="mirrorBoth") sides.push([-1,1]);
    if(layer.symmetry==="mirrorY"||layer.symmetry==="mirrorBoth") sides.push([1,-1]);
    if(layer.symmetry==="mirrorBoth") sides.push([-1,-1]);
    const positions=arrangements(layer);
    const rendered=new Set();
    for(const [sx,sy] of sides) {
      positions.forEach(([x,y,angle],positionIndex)=>{
        const dx=sx===-1?600-x:x,dy=sy===-1?600-y:y;
        const identity=`${dx.toFixed(3)}/${dy.toFixed(3)}/${sx}/${sy}/${angle}`;
        if(rendered.has(identity)) return;
        rendered.add(identity);
        const handle=interactive&&sx===1&&sy===1&&positionIndex===0;
        const selection=handle&&index===selected ? '<rect x="-46" y="-46" width="92" height="92" fill="none" stroke="#fffaf4" stroke-width="1.6" stroke-dasharray="4 4"/><rect x="-48" y="-48" width="96" height="96" fill="none" stroke="#292024" stroke-width="1" stroke-dasharray="4 4"/>' : "";
        const hit=handle?'<rect x="-48" y="-48" width="96" height="96" fill="transparent" stroke="none"/>':"";
        drawing+=`<g ${handle ? `data-id="${index}"` : 'pointer-events="none"'} color="${layer.colour}" transform="translate(${dx} ${dy}) scale(${sx} ${sy}) rotate(${layer.rotation+angle}) scale(${layer.size/94})">${hit}${motifs.get(layer.id).shape}${selection}</g>`;
      });
    }
  });
  return drawing;
}
function scarfSVG(state) {
  return `<svg xmlns="${svgNS}" width="1800" height="1800" viewBox="0 0 600 600">${clothMarkup(state)}</svg>`;
}
async function exportScarf(action,scarf) {
  const vector=new Blob([scarfSVG(scarf)],{type:"image/svg+xml;charset=utf-8"});
  if(action==="exportSVG") {downloadBlob(vector,"naxshora-kelaghayi.svg");return;}
  const url=URL.createObjectURL(vector);
  try {
    const image=new Image();
    await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url;});
    const bitmap=document.createElement("canvas");
    bitmap.width=1800;
    bitmap.height=1800;
    bitmap.getContext("2d").drawImage(image,0,0);
    downloadBlob(await canvasBlob(bitmap),"naxshora-kelaghayi.png");
  } finally {URL.revokeObjectURL(url);}
}
function mountDesign(target, translate, nameOf, announce) {
  const timeline=new Timeline(sanitizeScarf(readLocal("design:draft")));
  let selected=-1,drag=null,changing=null;
  target.innerHTML=`<div class="editor">
    ${editorToolbar(true)}
    <div class="editor-grid">
      <div class="work-area"><div class="stage" id="scarf-stage"><svg id="scarf" viewBox="0 0 600 600" role="img" tabindex="0" data-label="designSurface" aria-describedby="design-hint"></svg></div><p class="small" id="design-hint" data-i="designHint"></p></div>
      <aside class="sidebar">
        <h2 data-i="motif"></h2>
        ${selectField("motif","motif-source",ornament)}
        <div class="edit-actions">${control("add",'class="primary"')}</div>
        <hr><h2 data-i="composition"></h2>
        <div class="control-grid">
          ${inputField("fabric","fabric","color")}${inputField("borderColour","borderColour","color")}
          ${selectField("border","border",borderKinds)}${slider("borderWidth","borderWidth",10,82)}
        </div>
        <hr><h2 data-i="selected"></h2>
        ${selectField("layers","layers",[])}
        <p id="pick-hint" class="small" data-i="pick"></p>
        <div id="layer-controls" hidden>
          <div class="control-grid">
            ${inputField("colour","colour","color")}${slider("size","size",16,405)}
            ${slider("x","x",0,600)}${slider("y","y",0,600)}${slider("rotation","rotation",-180,180)}
            ${selectField("symmetry","symmetry",mirrors)}${selectField("repeat","repeat",repeats)}
            ${slider("copies","copies",2,8)}${slider("spacing","spacing",20,250)}
          </div>
          <div class="edit-actions">${control("duplicate")}${control("remove")}</div>
        </div>
      </aside>
    </div><div class="editor-status small" role="status"></div></div>`;
  const get=id=>target.querySelector("#"+id);
  const button=id=>target.querySelector(`[data-act="${id}"]`);
  const svg=get("scarf");
  const layerFields=["colour","size","x","y","rotation","symmetry","repeat","copies","spacing"];
  const scarfFields=["fabric","borderColour","border","borderWidth"];
  function setInput(key,value) {
    const field=get(key);
    if(field.value!==String(value)) field.value=value;
    const output=field.parentElement.querySelector("output");
    if(output) output.textContent=value+(key==="rotation"?"°":"");
    if(field.type==="range") field.setAttribute("aria-valuetext",output.textContent);
  }
  function renderLayers() {
    if(selected>=timeline.now.layers.length) selected=-1;
    const current=timeline.now.layers[selected];
    const options=[new Option(translate("none"),"-1")];
    timeline.now.layers.forEach((layer,index)=>options.push(new Option(`${index+1}. ${nameOf(motifs.get(layer.id))}`,String(index))));
    get("layers").replaceChildren(...options);
    get("layers").value=String(selected);
    get("pick-hint").hidden=Boolean(current);
    get("layer-controls").hidden=!current;
    button("duplicate").disabled=timeline.now.layers.length>=80;
    if(!current) return;
    layerFields.forEach(key=>setInput(key,current[key]));
    const single=current.repeat==="single";
    get("copies").disabled=single;
    get("spacing").disabled=single;
  }
  function renderCanvas() {svg.innerHTML=clothMarkup(timeline.now,selected,true);}
  function redraw() {
    scarfFields.forEach(key=>setInput(key,timeline.now[key]));
    get("borderWidth").disabled=timeline.now.border==="none";
    get("borderColour").disabled=timeline.now.border==="none";
    renderLayers();
    renderCanvas();
  }
  function finishChange() {
    if(!changing) return;
    if(JSON.stringify(changing.before)!==JSON.stringify(timeline.now)) timeline.commit(timeline.now,changing.before);
    changing=null;
    ui.autosave();
    ui.syncButtons();
  }
  function terminateDrag(commit) {
    if(!drag) return;
    const {before,id,index}=drag;
    drag=null;
    get("scarf-stage").classList.remove("dragging");
    if(svg.hasPointerCapture(id)) svg.releasePointerCapture(id);
    if(commit) {
      const a=before.layers[index], b=timeline.now.layers[index];
      if(a&&b&&(a.x!==b.x||a.y!==b.y)) timeline.commit(timeline.now,before);
      ui.autosave();
    } else timeline.now=before;
    ui.update();
  }
  const ui=connectEditor(target,"design",timeline,announce,redraw,sanitizeScarf,blankScarf,exportScarf,translate,()=>{
    finishChange();
    terminateDrag(true);
  });
  function replaceLayer(index,nextLayer) {
    const layers=timeline.now.layers.slice();
    layers[index]=nextLayer;
    return {...timeline.now,layers};
  }
  function updateInput(key,layer) {
    const field=get(key);
    const change=()=>{
      if(!changing) changing={before:timeline.now};
      const value=field.type==="range"?Number(field.value):field.value;
      if(layer) {
        const current=timeline.now.layers[selected];
        if(!current) return;
        timeline.now=replaceLayer(selected,{...current,[key]:value});
      } else timeline.now={...timeline.now,[key]:value};
      setInput(key,value);
      renderCanvas();
    };
    field.addEventListener("input",change);
    field.addEventListener("change",()=>{change();finishChange();ui.update();});
    field.addEventListener("blur",finishChange);
  }
  scarfFields.forEach(key=>updateInput(key,false));
  layerFields.forEach(key=>updateInput(key,true));
  function selectLayer(index) {
    finishChange();
    terminateDrag(true);
    selected=index;
    ui.update();
  }
  get("layers").addEventListener("change",event=>selectLayer(Number(event.target.value)));
  function addLayer(id, duplicate=false) {
    finishChange();
    terminateDrag(true);
    const {layers}=timeline.now;
    if(layers.length>=80) {ui.setStatus("limit");return false;}
    const previous=duplicate?layers[selected]:null;
    const offset=layers.length?Math.min(layers.length,8)*11:0;
    const next=previous?{...previous,x:(previous.x+17)%600,y:(previous.y+17)%600}:motifLayer(id,{x:300+offset,y:300-offset});
    timeline.commit({...timeline.now,layers:[...layers,next]});
    selected=layers.length;
    ui.autosave();
    ui.update();
    ui.setStatus("added");
    return true;
  }
  button("add").addEventListener("click",()=>addLayer(get("motif-source").value));
  button("duplicate").addEventListener("click",()=>{if(selected>=0) addLayer("",true);});
  function removeLayer() {
    if(selected<0) return;
    finishChange();
    terminateDrag(true);
    timeline.commit({...timeline.now,layers:timeline.now.layers.filter((_,index)=>index!==selected)});
    selected=-1;
    ui.autosave();
    ui.update();
    get("layers").focus();
  }
  button("remove").addEventListener("click",removeLayer);
  svg.addEventListener("pointerdown",event=>{
    if(event.button!==0||drag) return;
    const hit=event.target.closest("[data-id]");
    svg.focus({preventScroll:true});
    selectLayer(hit ? Number(hit.dataset.id) : -1);
    if(!hit) return;
    const layer=timeline.now.layers[selected];
    const pointer=origin(event,svg,scarfSize);
    drag={id:event.pointerId,index:selected,before:timeline.now,offsetX:layer.x-pointer.x,offsetY:layer.y-pointer.y};
    svg.setPointerCapture(event.pointerId);
    get("scarf-stage").classList.add("dragging");
  });
  svg.addEventListener("pointermove",event=>{
    if(!drag||drag.id!==event.pointerId) return;
    const position=origin(event,svg,scarfSize);
    const current=timeline.now.layers[drag.index];
    const x=range(Math.round(position.x+drag.offsetX),0,600);
    const y=range(Math.round(position.y+drag.offsetY),0,600);
    timeline.now=replaceLayer(drag.index,{...current,x,y});
    setInput("x",x);
    setInput("y",y);
    renderCanvas();
  });
  svg.addEventListener("pointerup",event=>{if(drag?.id===event.pointerId) terminateDrag(true);});
  svg.addEventListener("pointercancel",event=>{if(drag?.id===event.pointerId) terminateDrag(false);});
  svg.addEventListener("lostpointercapture",event=>{if(drag?.id===event.pointerId) terminateDrag(true);});
  svg.addEventListener("keydown",event=>{
    if(event.ctrlKey||event.metaKey||selected<0) return;
    if(event.key==="Delete"||event.key==="Backspace") {event.preventDefault();removeLayer();return;}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!delta) return;
    event.preventDefault();
    finishChange();
    const current=timeline.now.layers[selected], step=event.shiftKey?12:3;
    const x=range(current.x+delta[0]*step,0,600),y=range(current.y+delta[1]*step,0,600);
    if(x===current.x&&y===current.y) return;
    timeline.commit(replaceLayer(selected,{...current,x,y}));
    ui.autosave();
    ui.update();
  });
  ui.update();
  return {
    add:addLayer,
    localize(){
      Array.from(get("motif-source").options).forEach(option=>{option.textContent=nameOf(motifs.get(option.value));});
      renderLayers();
      ui.translateStatus();
    }
  };
}

const batikSize=900;
const toolsBatik=["brush","soft","wax","eraser"];
const modesBatik=[...toolsBatik,"dip","lift"];
const maxBatikPoints=48000;

function sanitizeBatik(input) {
  if(!Array.isArray(input)) return [];
  let count=0;
  const result=[];
  for(const action of input.slice(0,420)) {
    if(!action||!modesBatik.includes(action.mode)) continue;
    const colour=hex(action.colour,palette[0]);
    const width=real(action.width,32,3,125);
    if(action.mode==="dip"||action.mode==="lift") {result.push({mode:action.mode,colour,width});continue;}
    if(!Array.isArray(action.points)) continue;
    const points=action.points.slice(0,Math.min(5000,maxBatikPoints-count)).filter(point=>Array.isArray(point)&&Number.isFinite(point[0])&&Number.isFinite(point[1])).map(([x,y])=>[range(x,0,900),range(y,0,900)]);
    if(!points.length) continue;
    count+=points.length;
    result.push({mode:action.mode,colour,width,points});
  }
  return result;
}
function offscreen() {
  const canvas=document.createElement("canvas");
  canvas.width=batikSize;
  canvas.height=batikSize;
  return canvas.getContext("2d");
}
function clear(ctx) {ctx.clearRect(0,0,batikSize,batikSize);}
function copyLayer(ctx,from) {clear(ctx);ctx.drawImage(from.canvas,0,0);}
function strokePath(ctx,points,width,colour) {
  if(!points.length) return;
  ctx.strokeStyle=colour;
  ctx.fillStyle=colour;
  ctx.lineWidth=width;
  ctx.lineJoin="round";
  ctx.lineCap="round";
  ctx.beginPath();
  if(points.length===1) {
    ctx.arc(points[0][0],points[0][1],width/2,0,Math.PI*2);
    ctx.fill();
    return;
  }
  ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++) ctx.lineTo(points[i][0],points[i][1]);
  ctx.stroke();
}
function batikArtwork(canvas) {
  const view=canvas.getContext("2d"), dye=offscreen(), mask=offscreen(), temp=offscreen(), previewMask=offscreen(), surface=offscreen(), tint=offscreen();
  const cloth="#f6e7ca";
  if(!view||!dye||!mask||!temp||!previewMask||!surface||!tint) return null;
  function touchMask(target, action) {
    if(action.mode==="lift") {clear(target);return;}
    target.save();
    if(action.mode==="eraser") target.globalCompositeOperation="destination-out";
    strokePath(target,action.points,action.width,"#000000");
    target.restore();
  }
  function dyePatch(target, resist, action) {
    clear(temp);
    if(action.mode==="dip") {
      temp.fillStyle=action.colour;
      temp.fillRect(0,0,batikSize,batikSize);
    } else if(action.mode==="soft") {
      for(const [scale,opacity] of [[1,.15],[.68,.25],[.35,.57]]) {
        temp.globalAlpha=opacity;
        strokePath(temp,action.points,action.width*scale,action.colour);
      }
      temp.globalAlpha=1;
    } else strokePath(temp,action.points,action.width,action.colour);
    temp.globalCompositeOperation="destination-out";
    temp.drawImage(resist.canvas,0,0);
    temp.globalCompositeOperation="source-over";
    target.drawImage(temp.canvas,0,0);
  }
  function base() {
    clear(mask);
    dye.fillStyle=cloth;
    dye.fillRect(0,0,batikSize,batikSize);
  }
  function apply(action) {
    if(["wax","eraser","lift"].includes(action.mode)) touchMask(mask,action);
    else dyePatch(dye,mask,action);
  }
  function render(action=null) {
    copyLayer(view,dye);
    let overlay=mask;
    if(action) {
      if(action.mode==="wax"||action.mode==="eraser") {
        copyLayer(previewMask,mask);
        touchMask(previewMask,action);
        overlay=previewMask;
      } else dyePatch(view,mask,action);
    }
    tint.fillStyle="#f4c566";
    tint.fillRect(0,0,batikSize,batikSize);
    tint.globalCompositeOperation="destination-in";
    tint.drawImage(overlay.canvas,0,0);
    tint.globalCompositeOperation="source-over";
    view.globalAlpha=.44;
    view.drawImage(tint.canvas,0,0);
    view.globalAlpha=1;
  }
  return {
    apply,render,
    rebuild(actions){base();actions.forEach(apply);},
    async export(){
      copyLayer(surface,dye);
      return canvasBlob(surface.canvas);
    }
  };
}
function mountBatik(target,translate,announce) {
  const timeline=new Timeline(sanitizeBatik(readLocal("batik:draft")));
  const preferences=readLocal("batik:preferences")||{};
  let mode=toolsBatik.includes(preferences.mode)?preferences.mode:"brush";
  let colour=hex(preferences.colour,palette[0]);
  let width=real(preferences.width,32,3,125);
  let cursor={x:450,y:450}, action=null, pointer=null, frame=0, keyboard=false;
  let cached=null;
  target.innerHTML=`<div class="editor">${editorToolbar()}
    <div class="editor-grid"><div class="work-area">
      <div class="stage" id="batik-stage"><canvas id="paint" width="900" height="900" tabindex="0" role="img" aria-describedby="batik-hint" data-label="batikSurface"></canvas><span id="cursor-mark" class="cursor-mark" aria-hidden="true" hidden></span></div>
      <p id="batik-hint" class="small" data-i="batikHint"></p></div>
      <aside class="sidebar"><h2 data-i="tools"></h2>
        <div class="tool-choice">${toolsBatik.map(key=>control(key,'aria-pressed="false"')).join("")}</div>
        <hr>
        <div class="control-grid">${inputField("colour","batik-colour","color")}${slider("size","batik-width",3,125)}</div>
        <div class="swatches" role="group" data-label="palette">${palette.map(item=>`<button type="button" class="swatch" data-colour="${item}" style="--swatch:${item}" aria-label="${item}" title="${item}"></button>`).join("")}</div>
        <hr><div class="edit-actions">${control("dip",'class="primary"')}${control("lift")}</div>
        <p class="small" data-i="waxHelp"></p>
      </aside>
    </div><div class="editor-status small" role="status"></div></div>`;
  const field=id=>target.querySelector("#"+id);
  const canvas=field("paint"), cursorMark=field("cursor-mark"), chosen=field("batik-colour"), size=field("batik-width");
  const artwork=batikArtwork(canvas);
  const buttons=[...target.querySelectorAll("[data-act]")];
  function showOptions() {
    chosen.value=colour;
    size.value=width;
    size.parentElement.querySelector("output").textContent=width;
    size.setAttribute("aria-valuetext",String(width));
    for(const button of target.querySelectorAll("[data-colour]")) button.setAttribute("aria-pressed",String(button.dataset.colour===colour));
    for(const button of buttons.filter(b=>toolsBatik.includes(b.dataset.act))) button.setAttribute("aria-pressed",String(button.dataset.act===mode));
  }
  function paint() {
    if(cached!==timeline.now) {
      artwork.rebuild(timeline.now);
      cached=timeline.now;
    }
    artwork.render(action);
  }
  function queuePaint() {
    if(frame) return;
    frame=requestAnimationFrame(()=>{frame=0;paint();});
  }
  function rebuild() {
    showOptions();
    if(artwork) paint();
    else for(const button of buttons) button.disabled=true;
  }
  const ui=connectEditor(target,"batik",timeline,announce,rebuild,sanitizeBatik,()=>[],async()=>{
    if(!artwork) throw new Error("Canvas unavailable");
    downloadBlob(await artwork.export(),"naxshora-batik.png");
  },translate,()=>finishStroke(true));
  function optionsChanged() {
    writeLocal("batik:preferences",{mode,colour,width});
    showOptions();
  }
  function commit(next) {
    const points=timeline.now.reduce((total,current)=>total+(current.points?.length||0),0)+(next.points?.length||0);
    if(timeline.now.length>=420||points>maxBatikPoints) {
      ui.setStatus("batikLimit");
      paint();
      return;
    }
    const previous=timeline.now;
    timeline.commit([...previous,next]);
    if(cached===previous) {artwork.apply(next);cached=timeline.now;}
    ui.autosave();
    ui.update();
  }
  function startStroke(point) {
    action={mode,colour,width,points:[[point.x,point.y]]};
    queuePaint();
  }
  function moveStroke(point) {
    if(!action) return;
    const points=action.points, [x,y]=points[points.length-1];
    if(points.length<5000&&Math.hypot(x-point.x,y-point.y)>=Math.min(width/4,4)) points.push([point.x,point.y]);
    queuePaint();
  }
  function finishStroke(keep) {
    if(!action) return;
    const next=action;
    action=null;
    if(pointer!==null) {
      const id=pointer;
      pointer=null;
      if(canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    if(keep) commit(next);
    else if(artwork) paint();
  }
  function updateCursor() {
    cursorMark.hidden=!keyboard;
    cursorMark.style.left=cursor.x/batikSize*100+"%";
    cursorMark.style.top=cursor.y/batikSize*100+"%";
  }
  if(artwork) {
    canvas.addEventListener("pointerdown",event=>{
      if(event.button!==0||pointer!==null) return;
      finishStroke(true);
      keyboard=false;
      cursorMark.hidden=true;
      canvas.focus({preventScroll:true});
      pointer=event.pointerId;
      canvas.setPointerCapture(pointer);
      startStroke(origin(event,canvas,batikSize));
    });
    canvas.addEventListener("pointermove",event=>{
      if(pointer===event.pointerId) moveStroke(origin(event,canvas,batikSize));
    });
    canvas.addEventListener("pointerup",event=>{
      if(pointer===event.pointerId) {moveStroke(origin(event,canvas,batikSize));finishStroke(true);}
    });
    canvas.addEventListener("pointercancel",event=>{if(pointer===event.pointerId) finishStroke(false);});
    canvas.addEventListener("lostpointercapture",event=>{if(pointer===event.pointerId) finishStroke(true);});
    canvas.addEventListener("keydown",event=>{
      if(event.ctrlKey||event.metaKey||event.altKey||pointer!==null) return;
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if(event.code==="Space"||event.key===" ") {
        event.preventDefault();
        if(event.repeat) return;
        keyboard=true;
        updateCursor();
        if(action) finishStroke(true);
        else startStroke(cursor);
        return;
      }
      if(event.key==="Escape"&&action) {finishStroke(false);return;}
      const delta=directions[event.key];
      if(!delta) return;
      event.preventDefault();
      keyboard=true;
      const step=event.shiftKey?28:7;
      cursor={x:range(cursor.x+delta[0]*step,0,900),y:range(cursor.y+delta[1]*step,0,900)};
      updateCursor();
      moveStroke(cursor);
    });
    canvas.addEventListener("blur",()=>{if(pointer===null) finishStroke(true);});
    chosen.addEventListener("input",()=>{colour=chosen.value;optionsChanged();});
    size.addEventListener("input",()=>{width=Number(size.value);optionsChanged();});
    target.addEventListener("click",event=>{
      const name=event.target.dataset.act;
      const chosenColour=event.target.dataset.colour;
      if(chosenColour) {colour=chosenColour;optionsChanged();return;}
      if(toolsBatik.includes(name)) {finishStroke(true);mode=name;optionsChanged();return;}
      if(name==="dip"||name==="lift") {finishStroke(true);commit({mode:name,colour,width});}
    });
  }
  ui.update();
  return {localize:()=>artwork?ui.translateStatus():ui.setStatus("unavailable")};
}
