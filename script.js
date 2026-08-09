const S={mode:"pfp",img:null,zoom:1,x:0,y:0,drag:false,lastX:0,lastY:0,id:null};
const $=id=>document.getElementById(id);
const canvas=$("canvas"),ctx=canvas.getContext("2d"),input=$("photoInput");

document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{S.mode=b.dataset.mode;document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));$("builderFields").classList.toggle("hidden",S.mode!=="builder");$("dropTitle").textContent=S.mode==="builder"?"BUILDER ID PHOTO — TAP TO CHANGE":"PFP PHOTO — TAP TO CHANGE";render()}));

$("zoom").addEventListener("input",e=>{S.zoom=Number(e.target.value);$("zoomValue").textContent=Math.round(S.zoom*100)+"%";render()});
$("centerBtn").addEventListener("click",()=>{S.x=0;S.y=0;render();toast("Photo centred.")});
input.addEventListener("change",e=>e.target.files[0]&&loadFile(e.target.files[0]));

$("dropzone").addEventListener("dragover",e=>{e.preventDefault();$("dropzone").classList.add("drag")});
$("dropzone").addEventListener("dragleave",()=>$("dropzone").classList.remove("drag"));
$("dropzone").addEventListener("drop",e=>{e.preventDefault();$("dropzone").classList.remove("drag");if(e.dataTransfer.files[0])loadFile(e.dataTransfer.files[0])});

async function loadFile(file){
  if(!file.type.startsWith("image/")&&!/\.(heic|heif)$/i.test(file.name)){toast("Please choose an image.");return}
  try{
    let blob=file;
    if(/\.(heic|heif)$/i.test(file.name)||/image\/hei[cf]/i.test(file.type)){
      if(!window.heic2any)await loadExternal("https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js");
      blob=await window.heic2any({blob:file,toType:"image/jpeg",quality:.92});if(Array.isArray(blob))blob=blob[0];
    }
    const url=URL.createObjectURL(blob),img=new Image();
    img.onload=()=>{S.img=img;S.zoom=1;S.x=0;S.y=0;$("zoom").value=1;$("zoomValue").textContent="100%";URL.revokeObjectURL(url);render();toast("Photo loaded — ready to ship.")};
    img.onerror=()=>{URL.revokeObjectURL(url);toast("Could not read that image.")};img.src=url;
  }catch(e){console.error(e);toast("HEIC failed. Try JPG or PNG.")}
}
function loadExternal(src){return new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}

["nameInput","roleInput","shippingInput","classInput"].forEach(id=>$(id).addEventListener("input",()=>{if(id==="nameInput"&&!$("classInput").dataset.manual)$("classInput").value=makeClass($("nameInput").value);render()}));
$("classInput").addEventListener("change",()=>$("classInput").dataset.manual="1");

function makeClass(name){const list=["PROMPT SMUGGLER","SHIP CAPTAIN","BUG HUNTER","PIXEL PIRATE","CODE SURFER","API ALCHEMIST","DATA NOMAD","FULL-STACK BUCCANEER"];let h=0;for(const c of name.toLowerCase())h=(h*31+c.charCodeAt(0))>>>0;return name.trim()?list[h%list.length]:""}
function makeId(){if(S.id)return S.id;const n=($("nameInput").value||"BUILDER").trim().toUpperCase();let h=2166136261;for(const c of n){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h>>>=0;S.id="HH-GOA-"+String(100+(h%900));return S.id}
function resize(W,H){const d=Math.min(devicePixelRatio||1,2);canvas.width=W*d;canvas.height=H*d;canvas.style.aspectRatio=W+"/"+H;ctx.setTransform(d,0,0,d,0,0)}
function rr(x,y,w,h,r,fill,stroke,l=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}}
function text(t,x,y,size,color,align="center",weight=700,font="Arial"){ctx.font=`${weight} ${size}px ${font}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(t,x,y)}
function fit(img,x,y,w,h,zoom){const sc=Math.max(w/img.width,h/img.height)*zoom,dw=img.width*sc,dh=img.height*sc,dx=x+(w-dw)/2+S.x,dy=y+(h-dh)/2+S.y;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.filter="brightness(1.06) contrast(1.04) saturate(1.05)";ctx.drawImage(img,dx,dy,dw,dh);ctx.filter="none";ctx.restore()}
function label(t,x,y){text(t,x,y,17,"#28664f","left",800,"monospace")}
function wrap(t,x,y,max,line){ctx.font="700 27px Arial";ctx.fillStyle="#0a3b2c";ctx.textAlign="left";ctx.textBaseline="top";let words=String(t).split(/\s+/),cur="",n=0;for(const w of words){const q=cur?cur+" "+w:w;if(ctx.measureText(q).width>max&&cur){ctx.fillText(cur,x,y+n*line);n++;cur=w;if(n>=2)break}else cur=q}if(cur&&n<2)ctx.fillText(cur,x,y+n*line)}

function base(W,H){
  // Clean poster base: no oversized background circle.
  ctx.fillStyle="#062f24";
  ctx.fillRect(0,0,W,H);

  // Subtle rays behind the poster.
  ctx.save();
  ctx.globalAlpha=.18;
  ctx.translate(W/2,245);
  for(let i=0;i<18;i++){
    const a1=-Math.PI*.92+i*(Math.PI*1.84/18);
    const a2=a1+(Math.PI*1.84/18);
    ctx.beginPath();
    ctx.moveTo(0,0);
    ctx.lineTo(Math.cos(a1)*900,Math.sin(a1)*900);
    ctx.lineTo(Math.cos(a2)*900,Math.sin(a2)*900);
    ctx.closePath();
    ctx.fillStyle=i%2?"#2d6848":"#ffc62f";
    ctx.fill();
  }
  ctx.restore();

  // Main cream poster panel.
  rr(45,45,W-90,H-90,34,"#f8f0d9");

  // Dark green header panel.
  rr(45,45,W-90,230,34,"#083b2c");
  ctx.fillStyle="#083b2c";
  ctx.fillRect(45,170,W-90,105);

  // Gold poster border.
  ctx.beginPath();
  ctx.roundRect(60,60,W-120,H-120,27);
  ctx.strokeStyle="#ffc62f";
  ctx.lineWidth=7;
  ctx.stroke();
}
function header(W){
  text("HACKER",W/2-155,105,42,"#fff8df","right",900,"Arial");
  text("गोवा",W/2,105,48,"#ffc62f","center",900,"Arial");
  text("HOUSE",W/2+155,105,42,"#fff8df","left",900,"Arial");
  text("GOA, INDIA  ·  28–31 OCT 2026",W/2,160,16,"#ffc62f","center",800,"monospace");
}

function drawPfp(){
  const W=1080,H=1080;
  resize(W,H);
  base(W,H);
  header(W);

  // Event title sits safely below the header.
  text("HH GOA 2026",W/2,215,20,"#083b2c","center",900,"monospace");

  // Main photo circle — intentionally smaller and vertically centred.
  const cx=540;
  const cy=490;
  const r=185;

  // Decorative rings.
  ctx.beginPath();
  ctx.arc(cx,cy,r+17,0,Math.PI*2);
  ctx.fillStyle="#ffc62f";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx,cy,r+10,0,Math.PI*2);
  ctx.fillStyle="#e91b60";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx,cy,r+3,0,Math.PI*2);
  ctx.fillStyle="#083b2c";
  ctx.fill();

  // Photo.
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.clip();
  ctx.fillStyle="#000";
  ctx.fillRect(cx-r,cy-r,r*2,r*2);
  if(S.img)fit(S.img,cx-r,cy-r,r*2,r*2,S.zoom);
  ctx.restore();

  // Photo outline.
  ctx.beginPath();
  ctx.arc(cx,cy,r,0,Math.PI*2);
  ctx.strokeStyle="#083b2c";
  ctx.lineWidth=5;
  ctx.stroke();

  // Small orbit dots, kept away from all text.
  const dots=[
    [330,330,"#e91b60"],[390,290,"#ffc62f"],[690,290,"#ffc62f"],[750,330,"#e91b60"],
    [285,430,"#083b2c"],[795,430,"#083b2c"],[285,555,"#e91b60"],[795,555,"#e91b60"],
    [345,650,"#ffc62f"],[735,650,"#ffc62f"]
  ];
  dots.forEach(([x,y,c])=>{
    ctx.beginPath();
    ctx.arc(x,y,4,0,Math.PI*2);
    ctx.fillStyle=c;
    ctx.fill();
  });

  // Event information block.
  text("HACKER HOUSE GOA",W/2,730,25,"#083b2c","center",900,"monospace");
  text("28  ·  31 OCT 2026",W/2,760,16,"#28664f","center",800,"monospace");

  // Activity line.
  text("✦ BEACH VIBES    ⚡ SIDE PROJECT    ✦ SHIP IT",W/2,805,15,"#083b2c","center",800,"monospace");

  // Strong footer pill.
  rr(315,835,450,60,30,"#083b2c");
  text("BUILD  ·  SHIP  ·  REPEAT",W/2,865,19,"#fff8df","center",900,"monospace");

  // Hashtag.
  text("#FRAMEINGOA",W/2,940,21,"#e91b60","center",900,"monospace");

  // Small gold divider.
  ctx.beginPath();
  ctx.moveTo(285,975);
  ctx.lineTo(795,975);
  ctx.strokeStyle="#ffc62f";
  ctx.lineWidth=3;
  ctx.stroke();

  text("BUILD  •  SHIP  •  REPEAT",W/2,1005,13,"#28664f","center",800,"monospace");
}
function drawBuilder(){
  const W=1080,H=1350;resize(W,H);ctx.fillStyle="#f7efd7";ctx.fillRect(0,0,W,H);ctx.fillStyle="#083b2c";ctx.fillRect(0,0,W,300);
  ctx.save();ctx.globalAlpha=.1;for(let i=0;i<18;i++){ctx.beginPath();ctx.moveTo(540,280);ctx.lineTo(i*90-300,0);ctx.lineTo(i*90-220,0);ctx.closePath();ctx.fillStyle="#ffc62f";ctx.fill()}ctx.restore();
  rr(35,35,W-70,H-70,45,null,"#ffc62f",12);header(W);text("ADMIT ONE BUILDER",W/2,205,18,"#fff8df","center",800,"monospace");
  rr(78,335,924,875,38,"#fffaf0","#28664f",7);
  rr(108,365,864,470,28,"#e8dfc8");fit(S.img,125,382,830,436,S.zoom);ctx.strokeStyle="#e91b60";ctx.lineWidth=7;ctx.strokeRect(125,382,830,436);
  rr(170,755,740,120,30,"#083b2c");text(($("nameInput").value||"YOUR NAME").toUpperCase(),W/2,797,39,"#fff8df","center",800);text(($("classInput").value||"PROMPT SMUGGLER").toUpperCase(),W/2,842,18,"#ffc62f","center",800,"monospace");
  label("STACK / ROLE",140,930);text(($("roleInput").value||"YOUR STACK / ROLE").toUpperCase(),140,968,25,"#083b2c","left",700);
  label("CURRENTLY SHIPPING",140,1030);wrap(($("shippingInput").value||"WHAT YOU'RE BUILDING").toUpperCase(),140,1065,800,32);
  const id=makeId();text("BUILDER ID · "+id, W/2,1150,17,"#28664f","center",800,"monospace");
  rr(325,1180,430,55,28,"#e91b60");text("#FRAMEINGOA",W/2,1207,21,"#fff8df","center",800,"monospace");
  drawQrPlaceholder(170,1260,740,36);text("SCAN TO VIEW BUILDER DETAILS",W/2,1318,14,"#28664f","center",800,"monospace");
}
function drawQrPlaceholder(x,y,w,h){ctx.fillStyle="#083b2c";let seed=0;for(const c of makeId())seed=(seed*31+c.charCodeAt(0))>>>0;let bx=x;for(let i=0;i<85&&bx<x+w;i++){seed=(seed*1664525+1013904223)>>>0;const bw=(seed%6)+2;if(bx+bw>x+w)break;ctx.fillRect(bx,y,bw,h);bx+=bw+(seed%4)+2}}
function render(){const ready=!!S.img;document.querySelector(".empty").style.display=ready?"none":"grid";canvas.style.display=ready?"block":"none";$("downloadBtn").disabled=!ready;$("shareBtn").disabled=!ready;$("status").textContent=ready?(S.mode==="pfp"?"PFP FRAME READY":"BUILDER ID READY"):"WAITING FOR PHOTO";if(ready)S.mode==="pfp"?drawPfp():drawBuilder()}

canvas.addEventListener("pointerdown",e=>{S.drag=true;S.lastX=e.clientX;S.lastY=e.clientY;canvas.setPointerCapture?.(e.pointerId)});
canvas.addEventListener("pointermove",e=>{if(!S.drag)return;S.x+=(e.clientX-S.lastX)*1.2;S.y+=(e.clientY-S.lastY)*1.2;S.lastX=e.clientX;S.lastY=e.clientY;render()});
["pointerup","pointercancel","pointerleave"].forEach(ev=>canvas.addEventListener(ev,()=>S.drag=false));

async function makeBlob(){return new Promise(r=>canvas.toBlob(r,"image/png",1))}
$("downloadBtn").addEventListener("click",async()=>{if(!S.img)return;const b=await makeBlob(),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=S.mode==="pfp"?"hh-goa-2026-pfp.png":"hh-goa-2026-builder-id.png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);toast("PNG downloaded.")});
$("shareBtn").addEventListener("click",async()=>{
  if(!S.img)return;const b=await makeBlob(),name=S.mode==="pfp"?"hh-goa-2026-pfp.png":"hh-goa-2026-builder-id.png",f=new File([b],name,{type:"image/png"}),msg=S.mode==="pfp"?"My HH Goa 2026 frame is ready 🌴 #FrameInGoa":`${$("nameInput").value||"Builder"} is shipping from Goa 🌴 #FrameInGoa`;
  try{if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[f]}))){await navigator.share({title:"HH Goa 2026",text:msg,files:[f]});return}}catch(e){if(e.name==="AbortError")return}
  const u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1200);
  window.open("https://twitter.com/intent/tweet?text="+encodeURIComponent(msg),"_blank","noopener");toast("Image saved; X composer opened.")
});
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2300)}
render();
