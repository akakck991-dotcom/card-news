const L=require('./annotate-allindonesia-lib.js');
const OUT='/home/user/card-news/blog/screens/allindonesia-guide/';
const CSS=`.ann-p{position:absolute;background:#e1141e;color:#fff;font:600 13px/1 'Noto Sans CJK KR',sans-serif;padding:6px 9px;border-radius:6px;white-space:nowrap;z-index:99999;letter-spacing:-.3px}
.ann-u{position:absolute;height:3px;background:#e1141e;z-index:99999}
.ann-box{position:absolute;border:3px solid #e1141e;border-radius:10px;z-index:99999}`;
// N: [labelText, pill, mode(inline|below|none|box), group]
async function annotate(p, N) {
  return p.evaluate(([N,CSS]) => {
    document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e=>e.remove());
    if (!document.getElementById('annl')) { const s=document.createElement('style'); s.id='annl'; s.textContent=CSS; document.head.appendChild(s); }
    // unfix header
    
    const R = e => { const r = e.getBoundingClientRect(); return { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY, w: r.width, h: r.height }; };
    let CUR=''; const add=(cls,st,txt)=>{const d=document.createElement('div'); d.className=cls; d.dataset.k=CUR; Object.assign(d.style,st); if(txt) d.textContent=txt; document.body.appendChild(d); return d;};
    const leaves=[...document.querySelectorAll('label,p,span,div,h1,h2,h3,h4,button')].filter(e=>e.getBoundingClientRect().height>0 && [...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()));
    const out={};
    const findEl=(k,mode)=>{ if (mode==='box') return [...document.querySelectorAll('button')].filter(b=>b.innerText.trim()===k&&b.getBoundingClientRect().height>0).pop(); const c=leaves.filter(e=>e.textContent.trim().startsWith(k)); return c.find(e=>e.parentElement&&e.parentElement.querySelector('input')) || c.find(e=>{ const pa=e.parentElement; return pa && pa.parentElement.querySelector('input'); }) || c[c.length-1]; };
    const zoneOf=el=>{ const all=[...document.querySelectorAll('input')].filter(x=>x.getBoundingClientRect().height>0 && (el.compareDocumentPosition(x)&Node.DOCUMENT_POSITION_FOLLOWING)); const inp=all[0]; if(!inp) return el; const W=el.parentElement.getBoundingClientRect().width; let z=inp.parentElement; while(z.parentElement && z.getBoundingClientRect().width < W*0.9 && z.parentElement.querySelectorAll('input').length<=2) z=z.parentElement; return z; };
    for (const [k,txt,mode] of N) if (mode==='below') { const el=findEl(k,mode); if (el) { const z=zoneOf(el); if(!z.dataset.mb){ z.dataset.mb='1'; z.style.marginBottom=(parseFloat(getComputedStyle(z).marginBottom)||0)+36+'px'; } } }
    for (const [k,txt,mode] of N) { CUR=k;
      const el=findEl(k,mode);
      if (!el) { out[k]=null; continue; }
      const er=R(el); out[k]=er.t; out[k+'_b']=er.b;
      if (mode==='box') {
        add('ann-box',{left:er.l-5+'px',top:er.t-5+'px',width:er.w+4+'px',height:er.h+4+'px'});
        const pl=add('ann-p',{},txt); const pw=pl.offsetWidth;
        let Lx = er.l - pw - 14; let Ty = er.t + (er.h-pl.offsetHeight)/2;
        if (Lx < 8) { Lx = Math.max(8, er.r - pw); Ty = er.t - pl.offsetHeight - 10; }
        Object.assign(pl.style,{left:Lx+'px',top:Ty+'px'}); out[k+'_b']=er.b+6; out[k+'_t']=Math.min(er.t-8,Ty); continue; }
      const rg=document.createRange(); rg.selectNodeContents(el);
      for (const r of rg.getClientRects()) if (r.width>4) add('ann-u',{left:r.left+scrollX+'px',top:r.bottom+scrollY+1+'px',width:r.width+'px'});
      const zone=zoneOf(el); const zr=R(zone); out[k+'_z']=zr.b;
      if (mode==='none') continue;
      const pill=add('ann-p',{},txt); const pw=pill.offsetWidth, ph=pill.offsetHeight; let Lx,Ty;
      const tr=rg.getClientRects(); const last=tr[tr.length-1];
      if (mode==='inline' && last.right+scrollX+12+pw < 418) { Lx=last.right+scrollX+12; Ty=last.top+scrollY+(last.height-ph)/2; }
      else { Lx=Math.min(418,zr.r)-pw; Ty=zr.b+8; }
      Object.assign(pill.style,{left:Lx+'px',top:Ty+'px'}); out[k+'_pb']=Ty+ph;
    }
    return out;
  }, [N,CSS]);
}
async function topOf(p, text, which) { return p.evaluate(([text,which])=>{ const c=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().height>0&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().startsWith(text))); const e= which==='last'?c[c.length-1]:c[0]; return e.getBoundingClientRect().top+scrollY; },[text,which]); }
async function shoot(p, file, N, pos, top) {
  const ks=N.map(x=>x[0]);
  await p.evaluate(ks=>document.querySelectorAll('[data-k]').forEach(e=>e.style.visibility=ks.includes(e.dataset.k)?'visible':'hidden'), ks);
  const bot=Math.max(...ks.map(k=>Math.max(pos[k+'_z']||0,pos[k+'_pb']||0,pos[k+'_b']||0)))+14;
  await p.evaluate(()=>document.querySelectorAll('body *').forEach(e=>{ const ps=getComputedStyle(e).position; if ((ps==='fixed'||ps==='sticky') && !e.className.toString().startsWith('ann')) { e.dataset.hid='1'; e.style.opacity='0'; } }));
  await p.screenshot({path:OUT+file, fullPage:true, clip:{x:0,y:top,width:430,height:bot-top}});
  await p.evaluate(()=>document.querySelectorAll('[data-hid]').forEach(e=>{ e.style.opacity=''; delete e.dataset.hid; }));
  console.log(file, Math.round(bot-top));
}
(async()=>{ const {b,p}=await L.open(); p.setDefaultTimeout(10000);
 // STEP1
 await L.step1(p); await p.mouse.click(5,300); await p.waitForTimeout(500);
 const S1a=[['Passport/Country/Region','여권 발급국 (대한민국)','inline'],['Full Name','여권 영문 이름 그대로','inline'],['Date of Birth','생년월일 (일/월/년)','inline'],['Country/Place of Birth','출생 국가','inline'],['Gender','성별','inline']];
 const S1b=[['Passport Number','여권 번호','inline'],['Date of Passport Expiry','여권 만료일 (일/월/년)','below'],['Have you ever used a passport','다른 국적 여권 사용 이력 (없으면 No)','below'],['Mobile Number','국가번호 +82 뒤에 휴대폰 번호','inline'],['Email','이메일 주소','inline'],['Add Traveller','동행인은 여기서 추가','box'],['Next','다 입력했으면 Next','box']];
 let pos=await annotate(p,[...S1a,...S1b]);
 await shoot(p,'02.png',S1a,pos, await topOf(p,'Lead Traveller','first')-14);
 await shoot(p,'03.png',S1b,pos, pos['Passport Number']-16);
 await p.evaluate(()=>{document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e=>e.remove()); document.querySelectorAll('[data-mb]').forEach(z=>{z.style.marginBottom=''; delete z.dataset.mb;});}); await p.evaluate(()=>scrollTo(0,0)); await L.next(p);
 // STEP2
 await L.step2(p,'No'); await p.mouse.click(5,300); await p.waitForTimeout(500);
 const S2=[['Arrival Date to Indonesia','도착일 (목록에서 선택)','below'],['Departure Date from Indonesia','출국 예정일 (일/월/년)','below'],['Do you already have a Visa','e-VOA 등 비자가 있으면 Yes','below'],['You can apply for a Visa on Arrival','','none'],['Next','다 입력했으면 Next','box']];
 pos=await annotate(p,S2);
 await shoot(p,'04.png',S2,pos, await topOf(p,'Travel Details','last')-30);
 await p.evaluate(()=>{document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e=>e.remove()); document.querySelectorAll('[data-mb]').forEach(z=>{z.style.marginBottom=''; delete z.dataset.mb;});}); await p.evaluate(()=>scrollTo(0,0)); await L.next(p);
 // STEP3
 await L.step3(p); await L.hotel(p); await p.mouse.click(5,300); await p.waitForTimeout(500);
 const S3a=[['Mode of Transport','비행기는 AIR','inline'],['Purpose of Travel','관광은 HOLIDAY/SIGHTSEEING/LEISURE','below'],['Port of Entry','도착 공항 (발리는 DPS)','below'],['Type of Air Transport','일반 항공편은 COMMERCIAL FLIGHT','below'],['Flight Name','항공사','inline'],['Flight Number','편명 숫자 (코드는 자동)','inline']];
 const S3b=[['Type of Accommodation','호텔이면 HOTEL','inline'],['Name of Hotel','호텔 이름 검색 후 선택','below'],['Nearest Immigration Office','자동으로 채워짐','below'],['Next','다 입력했으면 Next','box']];
 pos=await annotate(p,[...S3a,...S3b]);
 await shoot(p,'05.png',S3a,pos, await topOf(p,'Please select the method','first')-64);
 await shoot(p,'06.png',S3b,pos, await topOf(p,'Address in Indonesia','first')-30);
 await p.evaluate(()=>{document.querySelectorAll('.ann-p,.ann-u,.ann-box').forEach(e=>e.remove()); document.querySelectorAll('[data-mb]').forEach(z=>{z.style.marginBottom=''; delete z.dataset.mb;});}); await p.evaluate(()=>scrollTo(0,0)); await L.next(p);
 // STEP4
 await L.step4(p); await p.mouse.click(5,300); await p.waitForTimeout(500);
 const S4a=[['Do you currently have any of the following symptoms','증상이 없으면 No','below'],['Country of origin, transit','최근 21일 방문 국가 (한국 등)','below'],['Seat Number','좌석 번호 (탑승권 참고)','inline'],['Are you bringing any animals','동식물·가공품 없으면 No','below']];
 const S4b=[['Number of Baggage','함께 도착하는 짐 개수','below'],['Do you carry goods that must be declared','신고할 물품이 없으면 No','below'],['Are you bringing Mobile Phones','90일 미만 체류면 IMEI 등록 불필요','below'],['I, the Applicant hereby certify','내용 확인 후 체크','below'],['Submit','마지막에 Submit(제출)','box']];
 pos=await annotate(p,[...S4a,...S4b]);
 await shoot(p,'07.png',S4a,pos, await topOf(p,'Health Declaration','first')-30);
 await shoot(p,'08.png',S4b,pos, await topOf(p,'Customs Declaration','first')-30);
 await b.close();})().catch(e=>{console.log('ERR',e.stack.slice(0,500)); process.exit(1)});
