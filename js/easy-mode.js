// A220 Pro - modo Fácil: calculadora rápida con venta local y sincronización opcional.
(function(){
  let easyCart=[];
  let accepting=false;
  let easySaleReady=false;
  const esc=v=>typeof escapeHTML==='function'?escapeHTML(v):String(v??'');
  function easyOfferSummary(){
    const source=easyCart.filter(i=>i.type==='product').map(i=>({id:i.id,name:i.name,qty:Number(i.qty)||0,price:Number(i.price)||0,total:(Number(i.qty)||0)*(Number(i.price)||0)}));
    return typeof a220OfferSummary==='function'?a220OfferSummary(source):{combos:[],baseTotal:source.reduce((n,i)=>n+i.total,0),finalTotal:source.reduce((n,i)=>n+i.total,0)};
  }
  const total=()=>{const s=easyOfferSummary();return Number(s.finalTotal)||0};
  const getOfferPrice=t=>Number(t?.price||0);

  function inject(){
    if(document.getElementById('a220EasyButton'))return;
    const headerRight=document.querySelector('.header-right');if(!headerRight)return;
    const mode=document.createElement('div');mode.id='a220ModeSwitch';mode.className='a220-mode-switch';mode.setAttribute('role','group');mode.setAttribute('aria-label','Modo de uso');mode.innerHTML='<button type="button" id="a220ModePro" class="is-active" aria-pressed="true">PRO</button><button type="button" id="a220ModeEasy" aria-pressed="false">FÁCIL</button>';document.getElementById('a220ModeSwitch')?.remove();headerRight.insertBefore(mode,headerRight.firstChild);const calcButton=headerRight.querySelector('.a220-calculator-trigger');if(calcButton)mode.appendChild(calcButton);mode.querySelector('#a220ModePro').onclick=close;mode.querySelector('#a220ModeEasy').onclick=open;
    const s=document.createElement('section');s.id='a220EasyView';s.className='a220-easy-view';s.setAttribute('aria-hidden','true');
    s.innerHTML=`<div class="a220-easy-head"><div class="a220-easy-brand"><span class="a220-easy-mark">A</span><span>A220 <small>MODO FÁCIL · PUNTO DE VENTA</small></span></div><div class="a220-easy-head-actions"><button type="button" class="btn btn-primary a220-calculator-trigger" onclick="openA220Calculator()" aria-haspopup="dialog">🧮 Calculadora</button><button type="button" class="btn btn-outline" id="a220EasyExit">Volver a PRO</button></div></div><section class="a220-easy-daily">
  <div class="a220-easy-calendar-head"><strong>ALMANAQUE · <span id="a220EasyMonthLabel"></span></strong><div class="a220-easy-calendar-nav"><button type="button" id="a220EasyPrevMonth" aria-label="Mes anterior">‹</button><button type="button" id="a220EasyNextMonth" aria-label="Mes siguiente">›</button></div></div>
  <div id="a220EasyCalendar" class="a220-easy-calendar" aria-label="Días del mes"></div>
  <div class="a220-easy-daily-grid">
    <section class="a220-easy-daily-card a220-easy-opening-card"><label for="a220EasyOpeningCash">INICIO DE CAJA · EFECTIVO</label><div class="a220-easy-opening-input"><span>$</span><input id="a220EasyOpeningCash" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"><button type="button" id="a220EasySaveOpening">Guardar</button></div><small id="a220EasyOpeningNote">Ingresá el efectivo disponible al abrir el local</small></section>
    <section class="a220-easy-daily-card"><span>VENTAS DEL DÍA</span><strong id="a220EasyDaySales">$0</strong><small id="a220EasyDaySalesCount">0 operaciones</small></section>
    <section class="a220-easy-daily-card a220-easy-profit-card"><span>GANANCIA DEL DÍA</span><strong id="a220EasyDayProfit">$0</strong><small>Calculada según costos registrados</small></section>
  </div>
  <section class="a220-easy-day-summary"><div class="a220-easy-day-summary-title"><strong>RESUMEN DEL DÍA</strong><span id="a220EasySelectedDate"></span></div><div class="a220-easy-summary-row"><span>Inicio de caja</span><strong id="a220EasySummaryOpening">$0</strong></div><div class="a220-easy-summary-row"><span>Ventas</span><strong id="a220EasySummarySales">$0</strong></div><div class="a220-easy-summary-row"><span>Ganancia</span><strong id="a220EasySummaryProfit">$0</strong></div><div class="a220-easy-summary-row a220-easy-summary-total"><span>Efectivo esperado*</span><strong id="a220EasySummaryCash">$0</strong></div><small>*Inicio de caja + ventas cobradas en efectivo − vueltos. Otros medios de pago no se suman al efectivo.</small></section>
</section><div class="a220-easy-workspace"><section class="a220-easy-column a220-easy-products"><h2>1 · Productos</h2><label for="a220EasySearch">Buscar o escanear artículo</label><div class="a220-easy-scan-row"><input id="a220EasySearch" class="a220-easy-input" autocomplete="off" inputmode="search" placeholder="Nombre, marca, categoría o código de barras…"><button type="button" class="btn btn-outline" id="a220EasyCamera" aria-label="Escanear con cámara" title="Escanear con cámara">📷</button></div><div id="a220EasyResults" class="a220-easy-results"></div><div id="a220EasySelected" class="a220-easy-selected"><div class="a220-easy-selected-empty">Elegí un producto para ver su imagen y cantidad</div></div><div class="a220-easy-add-row"><label for="a220EasyQty">Cantidad</label><input id="a220EasyQty" type="number" min="1" step="1" value="1" inputmode="numeric"><button type="button" class="btn btn-success" id="a220EasyAdd">Agregar al ticket</button></div></section><section class="a220-easy-column a220-easy-ticket"><h2>2 · Ticket / Cuenta</h2><div class="a220-easy-ticket-head"><span>ARTÍCULO</span><span>CANT.</span><span>IMPORTE</span></div><div class="a220-easy-cart" id="a220EasyCart"></div><div class="a220-easy-total"><span>TOTAL A PAGAR</span><strong id="a220EasyTotal">$0</strong></div><button type="button" class="btn btn-outline btn-block" id="a220EasyClear">Vaciar cuenta</button></section><section class="a220-easy-column a220-easy-payment"><h2>3 · Cobro</h2><label for="a220EasyPaid">Dinero recibido</label><input id="a220EasyPaid" class="a220-easy-input" type="number" min="0" step="1" inputmode="decimal" placeholder="$ recibido"><div class="a220-easy-change"><span>VUELTO</span><strong id="a220EasyChange">$0</strong></div><div id="a220EasyStatus" class="a220-easy-status" aria-live="polite"></div><div class="a220-easy-actions"><button type="button" class="btn btn-success btn-block" id="a220EasyFinish">Cobrar venta</button><button type="button" class="btn btn-outline btn-block" id="a220EasyPrint">🧾 Imprimir ticket</button></div><div class="a220-easy-pay-note">El ticket se imprime cuando lo solicites. La venta se guarda al cobrar.</div></section></div><div class="a220-easy-sync-modal" id="a220EasySyncModal" aria-hidden="true"><div class="a220-easy-sync-backdrop" data-easy-sync-close></div><div class="a220-easy-sync-card" role="dialog" aria-modal="true" aria-labelledby="a220EasySyncTitle"><div class="a220-easy-sync-icon">☁️</div><h3 id="a220EasySyncTitle">Venta guardada</h3><p>¿Realmente querés sincronizar esta venta?</p><div class="a220-easy-sync-detail" id="a220EasySyncDetail"></div><div class="a220-easy-sync-actions"><button type="button" class="btn btn-outline" id="a220EasySyncNo">No, dejar local</button><button type="button" class="btn btn-success" id="a220EasySyncYes">Sí, sincronizar</button></div></div></div>`;
    document.body.appendChild(s);
    document.getElementById('a220EasyExit').onclick=close;s.querySelectorAll('[data-easy-tab]').forEach(tab=>tab.addEventListener('click',()=>{s.querySelectorAll('[data-easy-tab]').forEach(x=>x.classList.toggle('active',x===tab));const target=tab.dataset.easyTab;if(target==='search')document.getElementById('a220EasySearch')?.focus();else if(target==='cart')document.getElementById('a220EasyCart')?.scrollIntoView({behavior:'smooth',block:'center'});else document.querySelector('#a220EasyView [data-step="pay"]')?.scrollIntoView({behavior:'smooth',block:'center'});}));
    document.getElementById('a220EasySearch').addEventListener('input',handleEasySearchInput);
    document.getElementById('a220EasySearch').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const raw=e.currentTarget.value.trim();if(/^[0-9]{8,14}$/.test(raw)){clearTimeout(easyBarcodeTimer);a220EasyAddByBarcode(raw)}else document.querySelector('#a220EasyResults button')?.click()}});
    document.getElementById('a220EasyPaid').addEventListener('input',calculateChange);
    
    
    document.getElementById('a220EasyAdd').onclick=addSelectedProduct;
    document.getElementById('a220EasyCamera').onclick=()=>startScanner();
    document.getElementById('a220EasyPrint').onclick=()=>{if(!easySaleReady){showToast?.('Primero cobrá la venta actual','info');return}if(typeof printLastSale==='function')printLastSale();else showToast?.('Módulo de impresión todavía no está listo','error')};
    document.getElementById('a220EasyPaid').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();acceptSale()}});
    document.getElementById('a220EasyFinish').onclick=acceptSale;
    document.getElementById('a220EasyClear').onclick=clearSale;
    document.getElementById('a220EasySyncYes').onclick=syncAcceptedSale;
    document.getElementById('a220EasySyncNo').onclick=finishSyncDecision;
    s.querySelector('[data-easy-sync-close]').onclick=finishSyncDecision;
  }
  let easyBarcodeTimer=null;
  let easySelectedDate=new Date();
  let easyCalendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
  const localDayKey=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
  const dayDate=(key)=>{const [y,m,d]=key.split('-').map(Number);return new Date(y,m-1,d,12)};
  const daySales=(key)=>(appData?.sales||[]).filter(s=>localDayKey(s.date)===key);
  const dayProfit=(sales)=>sales.reduce((sum,s)=>sum+(s.items||[]).reduce((n,i)=>{if(i.type!=='product')return n;const p=findProduct(i.id),cost=Number.isFinite(Number(i.costAtSale))?Number(i.costAtSale):Number(p?.cost||0);return n+(Number(i.price||0)-cost)*Number(i.qty||0)},0),0);
  function renderDailyPanel(){
    if(!appData)return;
    appData.dayClosings=appData.dayClosings&&typeof appData.dayClosings==='object'?appData.dayClosings:{};
    const key=localDayKey(easySelectedDate),today=localDayKey(new Date()),sales=daySales(key),storedOpening=Number(appData.dayClosings[key]?.openingCash||0),cash=appData.cash||{},cashOpened=String(cash.openedAt||'').slice(0,10)===key,opening=cashOpened?Number(cash.opening||0):storedOpening,totalSales=sales.reduce((n,s)=>n+Number(s.total||0),0),profit=dayProfit(sales),cashSales=sales.filter(s=>(s.paymentMethod||'cash')==='cash').reduce((n,s)=>n+Math.max(0,Number(s.total||0)),0),dayMoves=(cash.moves||[]).filter(m=>String(m.date||'').slice(0,10)===key&&['in','out'].includes(m.type)),cashIn=dayMoves.filter(m=>m.type==='in').reduce((n,m)=>n+Number(m.amount||0),0),cashOut=dayMoves.filter(m=>m.type==='out').reduce((n,m)=>n+Number(m.amount||0),0);
    const monthLabel=document.getElementById('a220EasyMonthLabel');
    if(monthLabel)monthLabel.textContent=easyCalendarMonth.toLocaleDateString('es-AR',{month:'long',year:'numeric'});
    const cal=document.getElementById('a220EasyCalendar');
    if(cal){
      const year=easyCalendarMonth.getFullYear(),month=easyCalendarMonth.getMonth(),first=new Date(year,month,1),offset=(first.getDay()+6)%7,days=new Date(year,month+1,0).getDate();
      const weekday=['L','M','X','J','V','S','D'];
      const dates=Array.from({length:days},(_,i)=>{const d=new Date(year,month,i+1),k=localDayKey(d),records=daySales(k),done=k<today||!!appData.dayClosings[k]?.closedAt||records.length>0,cls=[k===today?'is-today':'',done&&k!==today?'is-done':'',k===key?'is-selected':''].filter(Boolean).join(' '),weekday=d.toLocaleDateString('es-AR',{weekday:'short'}).replace('.','');return '<button type="button" class="a220-easy-day '+cls+'" data-day="'+k+'" aria-pressed="'+(k===key)+'"><small>'+weekday+'</small><span>'+String(i+1)+'</span>'+(records.length?'<i></i>':'')+'</button>'}).join('');
      cal.innerHTML=dates;
      cal.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>{easySelectedDate=dayDate(b.dataset.day);renderDailyPanel()}));
    }
    const input=document.getElementById('a220EasyOpeningCash');if(input&&document.activeElement!==input)input.value=opening||'';
    const note=document.getElementById('a220EasyOpeningNote');if(note)note.textContent=appData.dayClosings[key]?.openingSet?'Efectivo inicial guardado para este día':'Ingresá el efectivo disponible al abrir el local';
    const put=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value};
    put('a220EasyDaySales',money(totalSales));put('a220EasyDaySalesCount',sales.length+' operaciones');put('a220EasyDayProfit',money(profit));put('a220EasySelectedDate',easySelectedDate.toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));
    put('a220EasySummaryOpening',money(opening));put('a220EasySummarySales',money(totalSales));put('a220EasySummaryProfit',money(profit));put('a220EasySummaryCash',money(Math.max(0,opening+cashSales+cashIn-cashOut)));
  }
  function saveDailyOpening(){
    const key=localDayKey(easySelectedDate),input=document.getElementById('a220EasyOpeningCash'),amount=Number(input?.value);
    if(!Number.isFinite(amount)||amount<0){showToast?.('Ingresá un efectivo inicial válido','error');return}
    appData.dayClosings=appData.dayClosings&&typeof appData.dayClosings==='object'?appData.dayClosings:{};
    appData.dayClosings[key]={...(appData.dayClosings[key]||{}),openingCash:amount,openingSet:true};
    appData.cash=appData.cash&&typeof appData.cash==='object'?appData.cash:{openedAt:null,opening:0,closedAt:null,closing:0,moves:[]};
    if(!appData.cash.openedAt||String(appData.cash.openedAt).slice(0,10)===key){appData.cash.openedAt=appData.cash.openedAt||new Date().toISOString();appData.cash.opening=amount;appData.cash.closedAt=null;appData.cash.closing=0;}
    try{const saved=saveLocalData();if(saved&&typeof saved.then==='function')saved.then(()=>{renderDailyPanel();showToast?.('Inicio de caja guardado','success')}).catch(e=>{console.error('A220 opening cash:',e);showToast?.('No se pudo guardar el inicio de caja','error')});else{renderDailyPanel();showToast?.('Inicio de caja guardado','success')}}catch(e){console.error('A220 opening cash:',e);showToast?.('No se pudo guardar el inicio de caja','error')}
  }
  function setupDailyPanel(){
    document.getElementById('a220EasySaveOpening')?.addEventListener('click',saveDailyOpening);
    document.getElementById('a220EasyPrevMonth')?.addEventListener('click',()=>{easyCalendarMonth=new Date(easyCalendarMonth.getFullYear(),easyCalendarMonth.getMonth()-1,1);renderDailyPanel()});
    document.getElementById('a220EasyNextMonth')?.addEventListener('click',()=>{easyCalendarMonth=new Date(easyCalendarMonth.getFullYear(),easyCalendarMonth.getMonth()+1,1);renderDailyPanel()});
    renderDailyPanel();
  }
  function open(){easySelectedDate=new Date();easyCalendarMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);easySaleReady=false;selectedProductId=null;document.getElementById('a220EasyPaid')&&(document.getElementById('a220EasyPaid').value='');document.getElementById('a220EasySearch')&&(document.getElementById('a220EasySearch').value='');if(!appData){showToast?.('⚠️ A220 todavía no está lista','error');return}easyCart=[];accepting=false;document.getElementById('a220EasyView').classList.add('open');document.body.classList.add('a220-easy-open');document.getElementById('a220ModePro')?.classList.remove('is-active');document.getElementById('a220ModePro')?.setAttribute('aria-pressed','false');document.getElementById('a220ModeEasy')?.classList.add('is-active');document.getElementById('a220ModeEasy')?.setAttribute('aria-pressed','true');render();setupDailyPanel();setTimeout(()=>document.getElementById('a220EasySearch')?.focus(),50)}
  function close(){if(accepting)return;document.getElementById('a220EasyView')?.classList.remove('open');document.body.classList.remove('a220-easy-open');document.getElementById('a220ModeEasy')?.classList.remove('is-active');document.getElementById('a220ModeEasy')?.setAttribute('aria-pressed','false');document.getElementById('a220ModePro')?.classList.add('is-active');document.getElementById('a220ModePro')?.setAttribute('aria-pressed','true');closeSyncModal()}
  let selectedProductId=null;
  const imageOf=p=>String(p&&p.image||'').trim();
  function handleEasySearchInput(){const input=document.getElementById('a220EasySearch');if(!input)return;const raw=input.value.trim();clearTimeout(easyBarcodeTimer);if(/^[0-9]{8,14}$/.test(raw)){document.getElementById('a220EasyResults').innerHTML='';easyBarcodeTimer=setTimeout(()=>{if(document.body.classList.contains('a220-easy-open')&&input.value.trim()===raw)a220EasyAddByBarcode(raw)},260);return}search()}
  function search(){const q=document.getElementById('a220EasySearch').value.trim().toLowerCase(),list=document.getElementById('a220EasyResults');if(!q){list.innerHTML='';return}const products=(appData.products||[]).filter(p=>(p.name+' '+(p.brand||'')+' '+(p.cat||'')+' '+(p.barcode||'')).toLowerCase().includes(q)).slice(0,10);const offers=(appData.offers||[]).filter(o=>String(o.name||'').toLowerCase().includes(q)).slice(0,5);list.innerHTML=products.map(p=>'<button type="button" class="a220-easy-result" data-type="product" data-id="'+p.id+'">'+(imageOf(p)?'<img src="'+esc(imageOf(p))+'" alt="">':'<span class="a220-easy-noimg">📦</span>')+'<span class="a220-easy-result-name">'+esc(p.name)+'</span><strong>'+money(p.price)+'</strong></button>').join('')+offers.map(o=>'<button type="button" class="a220-easy-result" data-type="offer" data-id="'+o.id+'"><span class="a220-easy-noimg">🎁</span><span class="a220-easy-result-name">'+esc(o.name)+'</span><strong>Oferta</strong></button>').join('');if(!list.innerHTML)list.innerHTML='<div class="a220-easy-empty">Sin coincidencias</div>';list.querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.type==='offer'?addOffer(Number(b.dataset.id)):selectProduct(Number(b.dataset.id)))}
  function selectProduct(id){const p=findProduct(id);if(!p)return;selectedProductId=p.id;document.getElementById('a220EasySelected').innerHTML='<div class="a220-easy-selected-card">'+(imageOf(p)?'<img src="'+esc(imageOf(p))+'" alt="'+esc(p.name)+'">':'<div class="a220-easy-selected-noimg">📦</div>')+'<div><strong>'+esc(p.name)+'</strong><span>'+money(p.price)+' · Stock: '+(Number(p.stock)||0)+'</span><small>Código: '+esc(p.barcode||'—')+'</small></div></div>';document.getElementById('a220EasyQty').value='1'}
  function addSelectedProduct(){if(selectedProductId===null){showToast?.('Elegí un producto primero','error');return}const p=findProduct(selectedProductId);if(!p)return;const qty=Math.max(1,Math.floor(Number(document.getElementById('a220EasyQty').value)||1));addProduct(p.id,qty);selectedProductId=null;document.getElementById('a220EasySelected').innerHTML='<div class="a220-easy-selected-empty">Producto agregado. Elegí otro artículo.</div>';document.getElementById('a220EasySearch').value='';document.getElementById('a220EasyResults').innerHTML='';document.getElementById('a220EasyQty').value='1'}
  function a220EasyAddByBarcode(raw){const code=String(raw||'').trim().replace(/\D/g,'');const input=document.getElementById('a220EasySearch');if(input)input.value='';if(code.length<4){showToast?.('Código de barras inválido','error');input?.focus();return false}const p=(appData.products||[]).find(x=>String(x.barcode||'').replace(/\D/g,'')===code);if(!p){showToast?.('No existe un artículo con código '+code+' en A220','error');input?.focus();return false}if(Number(p.stock)<1){showToast?.('Sin stock: '+p.name,'error');input?.focus();return false}addProduct(p.id,1);selectedProductId=null;document.getElementById('a220EasyResults').innerHTML='';document.getElementById('a220EasySelected').innerHTML='<div class="a220-easy-scan-confirm">✓ Producto agregado: '+esc(p.name)+'</div>';input?.focus();return true}
  window.a220EasyAddByBarcode=a220EasyAddByBarcode;
  function addProduct(id,qty=1){const p=findProduct(id);if(!p)return;const key='p:'+p.id,existing=easyCart.find(i=>i.key===key),count=Math.max(1,Math.floor(Number(qty)||1));if(existing)existing.qty+=count;else easyCart.push({key,type:'product',id:p.id,name:p.name,qty:count,price:Number(p.price)||0,costAtSale:Number(p.cost)||0,image:imageOf(p)});render()}

  function addOffer(id){
    const o=(appData.offers||[]).find(x=>Number(x.id)===Number(id));if(!o)return;
    const tiers=(o.tiers||[]).slice().sort((a,b)=>Number(a.qty||0)-Number(b.qty||0));
    if(!tiers.length){showToast?.('⚠️ Esta oferta no tiene precio configurado','error');return}
    let tier=tiers[0];
    if(tiers.length>1){
      const labels=tiers.map((t,i)=>(i+1)+'. '+(t.label||t.name||t.presentation||(t.qty||1)+' unidades')+' — '+money(getOfferPrice(t))).join('\n');
      const choice=prompt('🎁 '+o.name+'\nElegí una presentación:\n'+labels,'1');
      if(choice===null)return;tier=tiers[Number(choice)-1];if(!tier){showToast?.('⚠️ Opción inválida','error');return}
    }
    const eligible=(o.productIds||[]).map(Number).map(findProduct).filter(p=>p&&Number(p.stock)>0);
    if(!eligible.length){showToast?.('⚠️ No hay artículos de esta oferta con stock','error');return}
    let p=eligible[0];
    if(eligible.length>1){
      const labels=eligible.map((x,i)=>(i+1)+'. '+x.name).join('\n');
      const choice=prompt('🎁 '+o.name+'\nElegí el artículo para completar la oferta:\n'+labels,'1');
      if(choice===null)return;p=eligible[Number(choice)-1];if(!p){showToast?.('⚠️ Selección inválida','error');return}
    }
    const qty=Math.max(1,Math.floor(Number(tier.qty)||1));
    if(Number(p.stock)<qty){showToast?.('⚠️ Stock insuficiente de '+p.name,'error');return}
    addProduct(p.id,qty);
    showToast?.('🎁 '+o.name+': '+qty+' unidades agregadas. El precio promocional se aplica automáticamente.','success');
  }
  function afterAdd(){const input=document.getElementById('a220EasySearch');input.value='';document.getElementById('a220EasyResults').innerHTML='';render();input.focus()}
  function setQty(key,value){const item=easyCart.find(i=>i.key===key);if(!item)return;item.qty=Math.max(1,Number(value)||1);render()}
  function remove(key){easyCart=easyCart.filter(i=>i.key!==key);render()}
  function render(){const box=document.getElementById('a220EasyCart');if(!box)return;box.innerHTML=easyCart.map(i=>'<div class="a220-easy-line">'+(i.type==='product'&&i.image?'<img class="a220-easy-line-image" src="'+esc(i.image)+'" alt="">':'<span class="a220-easy-line-image a220-easy-noimg">🎁</span>')+'<div class="a220-easy-line-name">'+esc(i.name)+'</div><div class="a220-easy-qty-control"><button type="button" class="a220-easy-stepper" data-minus="'+esc(i.key)+'">−</button><input class="a220-easy-qty" data-key="'+esc(i.key)+'" type="number" min="1" inputmode="numeric" value="'+i.qty+'"><button type="button" class="a220-easy-stepper" data-plus="'+esc(i.key)+'">+</button></div><strong>'+money(i.qty*i.price)+'</strong><button type="button" class="a220-easy-remove" data-remove="'+esc(i.key)+'">×</button></div>').join('')||'<div class="a220-easy-empty">El ticket está vacío. Agregá productos desde la columna izquierda.</div>';const offerSummary=easyOfferSummary();if(offerSummary.combos?.length){box.insertAdjacentHTML('beforeend','<div class="a220-easy-offer-summary"><strong>🎁 OFERTAS APLICADAS</strong>'+offerSummary.combos.map(c=>'<div><span>'+esc(c.name)+(c.label?' · '+esc(c.label):'')+' ('+Number(c.qty||0)+' unidades)</span><b>'+money(c.price)+'</b></div>').join('')+'<small>El descuento ya está incluido en el total.</small></div>')}box.querySelectorAll('[data-key]').forEach(el=>el.addEventListener('change',()=>setQty(el.dataset.key,el.value)));box.querySelectorAll('[data-minus]').forEach(el=>el.onclick=()=>setQty(el.dataset.minus,(easyCart.find(i=>i.key===el.dataset.minus)?.qty||1)-1));box.querySelectorAll('[data-plus]').forEach(el=>el.onclick=()=>setQty(el.dataset.plus,(easyCart.find(i=>i.key===el.dataset.plus)?.qty||1)+1));box.querySelectorAll('[data-remove]').forEach(el=>el.onclick=()=>remove(el.dataset.remove));document.getElementById('a220EasyTotal').textContent=money(total());document.getElementById('a220EasyFinish').disabled=!easyCart.length;calculateChange()}

  function calculateChange(){const paid=Number(document.getElementById('a220EasyPaid')?.value)||0,t=total(),change=paid-t,status=document.getElementById('a220EasyStatus');document.getElementById('a220EasyChange').textContent=money(Math.max(0,change));if(!easyCart.length){if(status)status.textContent='';return}if(paid===0){if(status)status.textContent='';return}if(change<0){if(status)status.textContent=`Faltan ${money(Math.abs(change))}`;return}if(status)status.textContent=`✓ Vuelto: ${money(change)}`}
  async function acceptSale(){
    if(accepting)return;
    if(!appData){showToast?.('⚠️ A220 todavía no está lista','error');return}
    if(!easyCart.length){showToast?.('⚠️ Agregá al menos un artículo','error');return}
    const paid=Number(document.getElementById('a220EasyPaid')?.value)||0,t=total();
    if(paid<t){showToast?.(`⚠️ Faltan ${money(t-paid)}`,'error');return}
    accepting=true;
    const now=new Date().toISOString(),sale={id:crypto.randomUUID(),date:now,total:t,items:structuredClone(easyCart),offers:structuredClone(easyOfferSummary().combos||[]),cliente:'Sin cliente',telefono:'',clientId:null,paid,change:Math.max(0,paid-t),paymentMethod:'cash',quick:true};
    const backup={products:appData.products.map(p=>({id:p.id,stock:p.stock})),sales:appData.sales.slice(),moves:appData.moves.slice(),activities:appData.activities.slice(),revision:appData.revision,updatedAt:appData.updatedAt};
    appData.sales=Array.isArray(appData.sales)?appData.sales:[];appData.moves=Array.isArray(appData.moves)?appData.moves:[];
    for(const item of easyCart){if(item.type!=='product')continue;const p=findProduct(item.id);if(!p||Number(p.stock)<Math.max(1,Number(item.qty)||1)){accepting=false;showToast?.(`⚠️ Stock insuficiente: ${item.name}`,'error');return}}
    for(const item of easyCart){if(item.type!=='product')continue;const p=findProduct(item.id),qty=Math.max(1,Number(item.qty)||1);p.stock-=qty;appData.moves.unshift({id:crypto.randomUUID(),date:now,product:item.name,productId:item.id,qty,total:qty*Number(item.price||0),cliente:'Sin cliente',clientId:null,saleId:sale.id})}
    appData.sales.unshift(sale);logActivity('sale','Venta rápida realizada',`${easyCart.length} línea(s) · ${money(t)}`);
    try{if(typeof saveLocalData==='function'){const saved=await saveLocalData(false);if(saved===false)throw new Error('Guardado local rechazado')}else throw new Error('Guardado local no disponible')}catch(e){console.error('A220 Fácil local save:',e);backup.products.forEach(b=>{const p=findProduct(b.id);if(p)p.stock=b.stock});appData.sales=backup.sales;appData.moves=backup.moves;appData.activities=backup.activities;appData.revision=backup.revision;appData.updatedAt=backup.updatedAt;renderAll?.();accepting=false;showToast?.('❌ La venta no se guardó; se restauró el stock','error');return}
    renderAll?.();renderDailyPanel();easySaleReady=true;document.getElementById('a220EasyStatus').textContent='✓ Venta guardada en este dispositivo';document.getElementById('a220EasySyncDetail').innerHTML=`<strong>${money(t)}</strong><span>${easyCart.length} línea(s) · efectivo ${money(paid)} · vuelto ${money(Math.max(0,paid-t))}</span>`;openSyncModal();
  }
  function openSyncModal(){const m=document.getElementById('a220EasySyncModal');if(!m)return;m.classList.add('open');m.setAttribute('aria-hidden','false');document.body.classList.add('a220-easy-modal-open');setTimeout(()=>document.getElementById('a220EasySyncYes')?.focus(),50)}
  function closeSyncModal(){const m=document.getElementById('a220EasySyncModal');if(!m)return;m.classList.remove('open');m.setAttribute('aria-hidden','true');document.body.classList.remove('a220-easy-modal-open')}
  function finishSyncDecision(){closeSyncModal();accepting=false;easyCart=[];document.getElementById('a220EasyPaid').value='';render();document.getElementById('a220EasySearch')?.focus();showToast?.('💾 Venta guardada localmente','success')}
  async function syncAcceptedSale(){
    const yes=document.getElementById('a220EasySyncYes'),no=document.getElementById('a220EasySyncNo');if(!yes||!no)return;
    yes.disabled=true;no.disabled=true;yes.textContent='Sincronizando…';
    try{const ok=typeof syncToGitHub==='function'?await syncToGitHub():false;if(ok){closeSyncModal();showToast?.('☁️ Venta sincronizada','success')}else showToast?.('⚠️ No se pudo sincronizar. La venta sigue guardada localmente','error')}catch(e){console.error('A220 Fácil sync:',e);showToast?.('⚠️ No se pudo sincronizar. La venta sigue guardada localmente','error')}
    finally{yes.disabled=false;no.disabled=false;yes.textContent='Sí, sincronizar';no.textContent='No, dejar local';accepting=false;easyCart=[];document.getElementById('a220EasyPaid').value='';render();document.getElementById('a220EasySearch')?.focus()}
  }
  function clearSale(){easyCart=[];selectedProductId=null;const s=document.getElementById('a220EasySearch'),p=document.getElementById('a220EasyPaid');if(s)s.value='';if(p)p.value='';document.getElementById('a220EasyResults').innerHTML='';document.getElementById('a220EasyStatus').textContent='';render();document.getElementById('a220EasySearch')?.focus()}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject);else inject();
})();