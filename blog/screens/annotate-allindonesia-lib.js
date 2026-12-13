const { chromium } = require('playwright');
exports.open = async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport:{width:430,height:932}, deviceScaleFactor:2, isMobile:true, hasTouch:true, locale:'en-US' });
  const p = await ctx.newPage();
  await p.goto('https://allindonesia.imigrasi.go.id/', { waitUntil:'networkidle', timeout:60000 });
  await p.getByText('Languages').first().click(); await p.waitForTimeout(800);
  await p.getByText('English',{exact:true}).first().click(); await p.waitForTimeout(1500);
  await p.getByText('Foreign Visitor').first().click(); await p.waitForTimeout(3000);
  return {b,p};
};
exports.fields = p => p.evaluate(()=>[...document.querySelectorAll('input,select,textarea,button,[role=combobox]')].filter(e=>e.getBoundingClientRect().height>0).map(e=>`${e.tagName} id=${e.id} name=${e.name||''} type=${e.type||''} ph=${e.placeholder||''} cls=${(e.className||'').toString().slice(0,60)} txt=${(e.innerText||'').trim().slice(0,30)}`).join('\n'));
exports.pick = async (p, sel, q, exactText) => {
  await p.click(sel); await p.waitForTimeout(600);
  const s = p.locator('input[placeholder=Search]:visible').last();
  if (await s.count()) { await s.fill(q); await p.waitForTimeout(800); }
  const opts = await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.childElementCount===0&&e.getBoundingClientRect().height>0).map(e=>(e.innerText||'').trim()).filter(Boolean).slice(-15));
  console.log('OPTS',q,opts.join(' | '));
  await p.getByText(exactText||q,{exact:true}).last().click(); await p.waitForTimeout(600);
};
exports.typeDate = async (p, sel, digits) => { const d=p.locator(sel).first(); await d.click({force:true}); await p.waitForTimeout(300); await p.keyboard.type(digits,{delay:40}); await p.waitForTimeout(300); await p.mouse.click(5,400); await p.waitForTimeout(300); };
exports.step1 = async (p) => {
  await exports.pick(p,'[id^=spi_nationality]','KOREA','REPUBLIC OF KOREA');
  await p.fill('[id^=spi_full_name]','HONG GILDONG');
  await exports.typeDate(p,'[id^=spi_dob]','01011990');
  await exports.pick(p,'[id^=spi_country_or_place_of_birth]','KOREA','REPUBLIC OF KOREA');
  await p.locator('input[value=MALE]').first().click({force:true});
  await p.fill('[id^=spi_passport_no]','M00000000');
  await exports.typeDate(p,'[id^=spi_date_of_passport_expiry]','01012035');
  await p.locator('input[value=No], input[value=NO]').first().click({force:true});
  await p.fill('[id^=spi_mobile_no]','1000000000');
  await p.fill('[id^=spi_email]','sample@example.com');
};

exports.next = async (p) => { await p.getByText('Next',{exact:true}).last().click(); await p.waitForTimeout(2500); try { await p.waitForLoadState('networkidle',{timeout:15000}); } catch(e){} await p.waitForTimeout(1500); };
exports.dump = async (p) => { const t=await p.evaluate(()=>document.body.innerText); const i=t.indexOf('Declaration'); console.log(t.slice(i, i+3500)); };
exports.step2 = async (p, visa) => {
  await p.click('#std_arrival_date_foreigner_individual',{force:true}); await p.waitForTimeout(600);
  const opts = await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.childElementCount===0&&e.getBoundingClientRect().height>0).map(e=>(e.innerText||'').trim()).filter(t=>/DECEMBER|JANUARY/.test(t)));
  await p.getByText(opts[opts.length-1],{exact:true}).last().click(); await p.waitForTimeout(500);
  await exports.typeDate(p,'#std_departure_date_foreigner_individual','20122026');
  await p.locator(`input[value=${visa}]`).first().click({force:true}); await p.waitForTimeout(1200);
};
exports.sel = async (p, id, text) => { for (let k=0;k<3;k++) { try { return await exports.sel1(p,id,text); } catch(e) { console.log('retry',id); await p.mouse.click(5,300); await p.waitForTimeout(1500); } } throw new Error('sel fail '+id); };
exports.sel1 = async (p, id, text) => { await p.locator('#'+id).scrollIntoViewIfNeeded(); await p.locator('#'+id).locator('..').click(); await p.waitForTimeout(600); const s = p.locator('input[placeholder=Search]:visible').last(); if (await s.count()) { await s.fill(text.split(' ')[0]); await p.waitForTimeout(700);} const ok = await p.evaluate((text)=>{ const els=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().height>0&&(e.innerText||'').trim()===text); const e=els[els.length-1]; if(!e) return 'none'; e.click(); return e.tagName+' n='+els.length; }, text); if (ok==='none') { await p.screenshot({path:'ai-fail.png'}); console.log('VIS', await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.childElementCount===0&&e.getBoundingClientRect().height>0).map(e=>(e.innerText||'').trim()).filter(Boolean).slice(-8).join(' | '))); throw new Error('noopt '+text); } await p.waitForTimeout(800); };
exports.inputs = p => p.evaluate(()=>[...document.querySelectorAll('input')].filter(e=>e.getBoundingClientRect().height>0).map(i=>i.id+' val='+i.value+' ph='+i.placeholder+' ro='+i.readOnly).join('\n'));

exports.step3 = async (p) => {
 await exports.sel(p,'smta_mode_transport_foreigner','AIR');
 await exports.sel(p,'smta_purpose_travel_foreigner','HOLIDAY/SIGHTSEEING/LEISURE');
 await exports.sel(p,'smta_place_of_arrival_air_foreigner','DPS - I GUSTI NGURAH RAI AIRPORT');
 await exports.sel(p,'smta_air_transport_type_foreigner','COMMERCIAL FLIGHT');
 await exports.sel(p,'smta_flight_name_foreigner','KOREAN AIR');
 console.log('PREFIX', await p.locator('#smta_flight_no_prefix_foreigner').inputValue());
 await p.fill('#smta_flight_no_foreigner','629');
 await exports.sel(p,'smta_residence_type_foreigner','HOTEL');
};
exports.hotel = async (p) => {
 await p.locator('#smta_hotel_name_foreigner').locator('..').click(); await p.waitForTimeout(1500);
 await p.locator('input[placeholder=Search]:visible').last().fill('KUTA'); await p.waitForTimeout(2500);
 await p.evaluate(()=>{ const els=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().height>0&&(e.innerText||'').trim()==='ARYADUTA KUTA BALI, KAB. BADUNG'); els[els.length-1].click(); });
 await p.waitForTimeout(1500);
};
exports.step4 = async (p) => {
 const radios = p.locator('input[value=No]');
 await radios.nth(0).click({force:true}); await p.waitForTimeout(400);
 const sel = p.locator('input[value=Select]').first(); await sel.scrollIntoViewIfNeeded(); await sel.locator('..').click(); await p.waitForTimeout(1200);
 const s = p.locator('input[placeholder=Search]:visible'); if (await s.count()) { await s.last().fill('KOREA'); await p.waitForTimeout(1000); }
 await p.evaluate(()=>{ const els=[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().height>0&&(e.innerText||'').trim()==='REPUBLIC OF KOREA'); els[els.length-1].click(); });
 await p.waitForTimeout(600); await p.mouse.click(5,300); await p.waitForTimeout(600);
 await p.fill('[id^=fd_seat_number]','30A');
 await radios.nth(1).click({force:true}); await p.waitForTimeout(400);
 await p.fill('#asd_total_baggage_individual','1');
 await radios.nth(2).click({force:true}); await p.waitForTimeout(400);
 await radios.nth(3).click({force:true}); await p.waitForTimeout(400);
};
