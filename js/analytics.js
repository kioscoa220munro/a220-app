// A220 Pro · Almanaque de caja y estadísticas diarias
let a220StatsMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
let a220StatsSelectedKey=a220LocalDayKey(new Date());

function a220LocalDayKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function a220DayFromKey(key){const [y,m,d]=String(key).split('-').map(Number);return new Date(y,m-1,d)}
function a220Money(n){return money(Number(n)||0)}
function a220DaySales(key){return (appData?.sales||[]).filter(s=>{const d=new Date(s.date);return !Number.isNaN(d.getTime())&&a220LocalDayKey(d)===key})}
function a220DayReport(key){
 const sales=a220DaySales(key),items={},outside=[];
 let revenue=0,cashSales=0,tickets=sales.length,units=0,cost=0;
 sales.forEach(s=>{
  const gross=(s.items||[]).reduce((n,i)=>n+Math.max(0,Number(i.total)||Number(i.price||0)*Number(i.qty||0)),0);
  const factor=gross>0?Math.max(0,Number(s.total)||0)/gross:1;
  revenue+=Number(s.total)||0;
  if((s.paymentMethod||'cash')==='cash')cashSales+=Number(s.total)||0;
  const dt=new Date(s.date);if(dt.getHours()<8||dt.getHours()>=20)outside.push(s);
  (s.items||[]).forEach(i=>{
   const qty=Math.max(0,Number(i.qty)||0),lineGross=Math.max(0,Number(i.total)||Number(i.price||0)*qty),lineRevenue=lineGross*factor;
   const p=(appData.products||[]).find(x=>Number(x.id)===Number(i.id));
   const unitCost=Number.isFinite(Number(i.costAtSale))?Number(i.costAtSale):Number(p?.cost)||0;
   const itemCost=unitCost*qty;units+=qty;cost+=itemCost;
   const id=String(i.id??i.name);
   if(!items[id])items[id]={name:String(i.name||p?.name||'Artículo'),qty:0,revenue:0,cost:0,profit:0,estimated:!Number.isFinite(Number(i.costAtSale))};
   items[id].qty+=qty;items[id].revenue+=lineRevenue;items[id].cost+=itemCost;items[id].profit+=lineRevenue-itemCost;
   if(!Number.isFinite(Number(i.costAtSale)))items[id].estimated=true;
  });
 });
 const closing=appData?.dayClosings?.[key]||null;
 const opening=Number(closing?.openingCash)||0,expected=opening+cashSales,counted=closing?Number(closing.countedCash)||0:null;
 return {sales,revenue,cashSales,tickets,units,cost,profit:revenue-cost,margin:revenue>0?(revenue-cost)/revenue*100:0,items:Object.values(items).sort((a,b)=>b.qty-a.qty),closing,opening,expected,counted,difference:closing?counted-expected:null,outside};
}
function a220EnsureDayStatsStyles(){
 if(document.getElementById('a220-day-stats-style'))return;
 const style=document.createElement('style');style.id='a220-day-stats-style';
 style.textContent=`
 #estadisticas{color:var(--text,#fff)}.a220-calendar-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:8px 0 16px}.a220-calendar-nav{display:flex;align-items:center;gap:8px}.a220-calendar-nav button,.a220-day-close button{border:1px solid #355078;border-radius:10px;background:#14243b;color:#fff;padding:9px 13px;font-weight:800}.a220-calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:7px}.a220-weekday{text-align:center;color:#b9c9df;font-size:12px;font-weight:800;padding:6px 0}.a220-cal-day{min-height:68px;border:1px solid #33445d;border-radius:12px;background:#182334;color:#fff;padding:8px 5px;text-align:left;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer}.a220-cal-day strong{font-size:15px}.a220-cal-day small{font-size:10px;opacity:.9}.a220-cal-day.is-closed{background:#174b8b;border-color:#397bc5}.a220-cal-day.is-today{background:#147447;border-color:#2bc27a}.a220-cal-day.is-selected{outline:2px solid #fff;outline-offset:1px}.a220-cal-day.is-future{opacity:.45;cursor:default}.a220-cal-empty{min-height:68px}.a220-calendar-legend{display:flex;gap:14px;flex-wrap:wrap;margin:12px 0;color:#c6d2e2;font-size:12px}.a220-legend-dot{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}.a220-day-summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}.a220-day-metric{background:#111c2c;border:1px solid #2a3e58;border-radius:13px;padding:12px;min-width:0}.a220-day-metric span{display:block;color:#b8c8dc;font-size:12px}.a220-day-metric strong{display:block;color:#fff;font-size:clamp(16px,2vw,22px);margin-top:5px;overflow-wrap:anywhere}.a220-day-detail{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(280px,.8fr);gap:14px}.a220-day-detail .panel{min-width:0}.a220-day-table{width:100%;border-collapse:collapse}.a220-day-table th,.a220-day-table td{padding:9px 7px;border-bottom:1px solid #34445a;text-align:left;color:#fff;font-size:13px}.a220-day-table th{color:#bdcce0}.a220-day-close{display:grid;gap:10px}.a220-day-close label{display:grid;gap:5px;color:#dce8f6;font-size:13px}.a220-day-close input{width:100%;box-sizing:border-box;background:#0c1522;color:#fff;border:1px solid #3b5270;border-radius:9px;padding:11px;font-size:16px}.a220-day-note{color:#b9c9df;font-size:12px;line-height:1.5}.a220-day-status{font-weight:800;color:#8bc4ff}.a220-day-status.closed{color:#66aaff}.a220-day-status.today{color:#4cdb91}@media(max-width:700px){.a220-calendar-grid{gap:4px}.a220-cal-day{min-height:54px;padding:5px 3px;border-radius:8px}.a220-cal-day small{font-size:9px}.a220-day-summary{grid-template-columns:repeat(2,minmax(0,1fr))}.a220-day-detail{grid-template-columns:1fr}.a220-day-table th,.a220-day-table td{font-size:11px;padding:7px 4px}}`;
 document.head.appendChild(style);
}
function a220RenderCalendar(){
 const root=document.getElementById('a220CalendarRoot');if(!root||!appData)return;
 const y=a220StatsMonth.getFullYear(),m=a220StatsMonth.getMonth(),first=new Date(y,m,1),offset=(first.getDay()+6)%7,days=new Date(y,m+1,0).getDate(),todayKey=a220LocalDayKey(new Date());
 let html=['L','M','X','J','V','S','D'].map(d=>'<div class="a220-weekday">'+d+'</div>').join('');
 for(let i=0;i<offset;i++)html+='<div class="a220-cal-empty"></div>';
 for(let day=1;day<=days;day++){
  const key=a220LocalDayKey(new Date(y,m,day)),isToday=key===todayKey,isFuture=key>todayKey,closed=!!appData.dayClosings?.[key];
  const cls=['a220-cal-day',closed?'is-closed':'',isToday?'is-today':'',isFuture?'is-future':'',key===a220StatsSelectedKey?'is-selected':''].filter(Boolean).join(' ');
  const tag=isToday?'HOY':closed?'CERRADO':isFuture?'PENDIENTE':'SIN CIERRE';
  html+='<button type="button" class="'+cls+'" data-day="'+key+'" '+(isFuture?'disabled':'')+'><strong>'+day+'</strong><small>'+tag+'</small></button>';
 }
 root.innerHTML=html;
 root.querySelectorAll('[data-day]').forEach(b=>b.addEventListener('click',()=>{a220StatsSelectedKey=b.dataset.day;a220RenderCalendar();a220RenderSelectedDay()}));
 const label=document.getElementById('a220CalendarMonth');if(label)label.textContent=a220StatsMonth.toLocaleDateString('es-AR',{month:'long',year:'numeric'});
}
function a220RenderSelectedDay(){
 const root=document.getElementById('a220SelectedDay');if(!root||!appData)return;
 const key=a220StatsSelectedKey||a220LocalDayKey(new Date()),d=a220DayFromKey(key),r=a220DayReport(key),todayKey=a220LocalDayKey(new Date()),future=key>todayKey;
 const status=r.closing?'JORNADA CERRADA':key===todayKey?'JORNADA ACTUAL':'JORNADA PENDIENTE';
 const productRows=r.items.map(i=>'<tr><td>'+escapeHTML(i.name)+(i.estimated?' <small>(costo estimado)</small>':'')+'</td><td>'+i.qty+'</td><td>'+a220Money(i.revenue)+'</td><td>'+a220Money(i.profit)+'</td></tr>').join('');
 const close=r.closing;
 root.innerHTML='<div class="panel"><div class="panel-title"><div><div class="eyebrow">DETALLE DIARIO · 08:00 A 20:00</div><h3>'+d.toLocaleDateString('es-AR',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})+'</h3></div><span class="a220-day-status '+(close?'closed':key===todayKey?'today':'')+'">'+status+'</span></div><div class="a220-day-summary"><div class="a220-day-metric"><span>Ventas del día</span><strong>'+a220Money(r.revenue)+'</strong></div><div class="a220-day-metric"><span>Tickets</span><strong>'+r.tickets+'</strong></div><div class="a220-day-metric"><span>Unidades vendidas</span><strong>'+r.units+'</strong></div><div class="a220-day-metric"><span>Ganancia estimada</span><strong>'+a220Money(r.profit)+'</strong></div><div class="a220-day-metric"><span>Costo vendido</span><strong>'+a220Money(r.cost)+'</strong></div><div class="a220-day-metric"><span>Margen</span><strong>'+r.margin.toFixed(1)+'%</strong></div><div class="a220-day-metric"><span>Ventas en efectivo</span><strong>'+a220Money(r.cashSales)+'</strong></div><div class="a220-day-metric"><span>Fuera de horario</span><strong>'+r.outside.length+'</strong></div></div><div class="a220-day-detail"><div class="panel"><h3>Productos vendidos</h3><div class="table-wrap"><table class="a220-day-table"><thead><tr><th>Producto</th><th>Unid.</th><th>Venta</th><th>Ganancia</th></tr></thead><tbody>'+(productRows||'<tr><td colspan="4">Todavía no hay ventas registradas.</td></tr>')+'</tbody></table></div><p class="a220-day-note">La ganancia descuenta el costo de compra. Si un ticket antiguo no conserva el costo histórico, se usa el costo actual del artículo y se identifica como estimado.</p>'+(r.outside.length?'<p class="a220-day-note">Atención: hay '+r.outside.length+' ticket(s) registrados fuera del horario habitual de 08:00 a 20:00. Se incluyen en el total diario.</p>':'')+'</div><div class="panel"><h3>'+(close?'Caja registrada':'Cargar caja y cerrar jornada')+'</h3>'+(future?'<p class="a220-day-note">Los días futuros no se pueden cargar.</p>':'<div class="a220-day-close"><label>Caja inicial (efectivo)<input id="a220OpeningCash" type="number" min="0" step="0.01" inputmode="decimal" value="'+(close?Number(close.openingCash)||0:0)+'"></label><label>Efectivo contado al cierre<input id="a220CountedCash" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Ingresá el efectivo contado" value="'+(close?Number(close.countedCash)||0:'')+'"></label><div class="a220-day-metric"><span>Efectivo esperado</span><strong>'+a220Money((close?Number(close.openingCash)||0:0)+r.cashSales)+'</strong></div><div class="a220-day-metric"><span>Diferencia de caja</span><strong>'+(close?a220Money((Number(close.countedCash)||0)-((Number(close.openingCash)||0)+r.cashSales)):'Se calcula al cerrar')+'</strong></div><p class="a220-day-note">El efectivo esperado suma caja inicial + ventas cobradas en efectivo. Transferencias y pagos QR no se cuentan como efectivo.</p><button class="btn btn-success" type="button" onclick="a220SaveDayClose()">Guardar cierre del día</button>'+(close?'<button class="btn btn-outline" type="button" onclick="a220ReopenDay()">Reabrir para corregir</button>':'')+'</div>')+'</div></div></div>';
}
async function a220SaveDayClose(){
 const key=a220StatsSelectedKey||a220LocalDayKey(new Date());if(key>a220LocalDayKey(new Date()))return;
 const openingEl=document.getElementById('a220OpeningCash'),countedEl=document.getElementById('a220CountedCash');
 const opening=Number(openingEl?.value),counted=Number(countedEl?.value);
 if(!Number.isFinite(opening)||opening<0||!Number.isFinite(counted)||counted<0){showToast('Ingresá caja inicial y efectivo contado válidos','error');return}
 const previous=appData.dayClosings?.[key]||null;if(!appData.dayClosings)appData.dayClosings={};
 const report=a220DayReport(key);
 appData.dayClosings[key]={openingCash:opening,countedCash:counted,expectedCash:opening+report.cashSales,closedAt:new Date().toISOString()};
 logActivity('day-close','Jornada cerrada',key+' · Ventas '+money(report.revenue)+' · Diferencia '+money(counted-opening-report.cashSales));
 const saved=await saveLocalData(false);
 if(!saved){if(previous)appData.dayClosings[key]=previous;else delete appData.dayClosings[key];return}
 a220RenderCalendar();a220RenderSelectedDay();showToast('Cierre diario guardado','success');
}
async function a220ReopenDay(){
 const key=a220StatsSelectedKey;if(!confirm('¿Reabrir esta jornada para corregir la caja?'))return;
 const previous=appData.dayClosings[key];delete appData.dayClosings[key];
 const saved=await saveLocalData(false);if(!saved){appData.dayClosings[key]=previous;return}
 a220RenderCalendar();a220RenderSelectedDay();showToast('Jornada reabierta','info');
}
function a220ChangeMonth(delta){a220StatsMonth=new Date(a220StatsMonth.getFullYear(),a220StatsMonth.getMonth()+delta,1);a220RenderCalendar()}
function a220Analytics(){
 if(!appData)return;
 a220EnsureDayStatsStyles();a220CleanStatsNavigation();
 let view=document.getElementById('estadisticas');
 if(!view){view=document.createElement('section');view.id='estadisticas';view.className='view';document.querySelector('main')?.appendChild(view)}
 view.innerHTML='<div class="a220-stats-head"><div><div class="eyebrow">A220 · CONTROL DIARIO</div><h2>Almanaque de caja</h2><p>Seguimiento jornada por jornada · horario 08:00 a 20:00</p></div></div><div class="panel"><div class="a220-calendar-head"><div class="a220-calendar-nav"><button type="button" onclick="a220ChangeMonth(-1)" aria-label="Mes anterior">‹</button><h3 id="a220CalendarMonth" style="text-transform:capitalize;margin:0"></h3><button type="button" onclick="a220ChangeMonth(1)" aria-label="Mes siguiente">›</button></div><button class="btn btn-outline" type="button" onclick="a220GoToday()">Hoy</button></div><div id="a220CalendarRoot" class="a220-calendar-grid"></div><div class="a220-calendar-legend"><span><i class="a220-legend-dot" style="background:#174b8b"></i>Jornada cerrada</span><span><i class="a220-legend-dot" style="background:#147447"></i>Día actual</span><span><i class="a220-legend-dot" style="background:#182334"></i>Pendiente</span></div></div><div id="a220SelectedDay"></div>';
 a220RenderCalendar();a220RenderSelectedDay();
}
function a220GoToday(){const d=new Date();a220StatsMonth=new Date(d.getFullYear(),d.getMonth(),1);a220StatsSelectedKey=a220LocalDayKey(d);a220RenderCalendar();a220RenderSelectedDay()}
function a220CleanStatsNavigation(){const nav=document.getElementById('a220Dock');if(!nav)return;nav.querySelectorAll('button').forEach(b=>{const key=String(b.dataset.view||'').toLowerCase(),label=(b.textContent||'').trim().toLowerCase();if(key==='stats'||key==='stat'||label==='stats'||label==='stat')b.remove()});const items=[...nav.querySelectorAll('button[data-view="estadisticas"]')];items.slice(1).forEach(b=>b.remove());document.querySelectorAll('main>#stats,main>#stat,main>#stats-view').forEach(el=>el.remove())}
function injectAnalyticsUI(){a220CleanStatsNavigation()}
function a220PurchaseItems(){const sales=a220SalesRange('30d');return (appData?.products||[]).map(p=>{const sold=sales.reduce((n,s)=>n+(s.items||[]).filter(i=>Number(i.id)===Number(p.id)).reduce((m,i)=>m+Number(i.qty||0),0),0);const target=Math.max(Number(p.minStock||0),Math.ceil((sold/30)*7));return {...p,sold,target,buy:Math.max(0,target-Number(p.stock||0))}}).filter(p=>p.buy>0)}
function a220SalesRange(range){const now=new Date(),start=new Date(now);if(range==='today')start.setHours(0,0,0,0);else if(range==='7d'){start.setDate(start.getDate()-6);start.setHours(0,0,0,0)}else if(range==='30d'){start.setDate(start.getDate()-29);start.setHours(0,0,0,0)}else if(range==='month'){start.setDate(1);start.setHours(0,0,0,0)}else if(range==='year'){start.setMonth(0,1);start.setHours(0,0,0,0)}return (appData?.sales||[]).filter(s=>{const d=new Date(s.date);return d>=start&&d<=now})}
