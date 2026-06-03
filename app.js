// ===================== STATE =====================
const S = {
  productos: [
    {id:1,nombre:'Inca Kola 500ml',cat:'Bebidas',precio:2.50,costo:1.50,stock:24},
    {id:2,nombre:'Arroz extra x 1kg',cat:'Abarrotes',precio:3.80,costo:2.80,stock:50},
    {id:3,nombre:'Aceite Primor 1L',cat:'Abarrotes',precio:9.50,costo:7.00,stock:12},
    {id:4,nombre:'Sublime',cat:'Snacks',precio:1.50,costo:0.90,stock:30},
    {id:5,nombre:'Leche Gloria 1L',cat:'Lácteos',precio:5.00,costo:3.80,stock:3},
    {id:6,nombre:'Jabón Palmolive',cat:'Higiene',precio:2.80,costo:1.80,stock:18},
    {id:7,nombre:'Fideos Molitalia',cat:'Abarrotes',precio:2.50,costo:1.70,stock:2},
    {id:8,nombre:'Papitas Lays',cat:'Snacks',precio:2.00,costo:1.20,stock:20},
    {id:9,nombre:'Agua San Luis 600ml',cat:'Bebidas',precio:1.50,costo:0.80,stock:40},
    {id:10,nombre:'Atún Florida',cat:'Abarrotes',precio:4.50,costo:3.20,stock:4},
    {id:11,nombre:'Mayonesa Alacena',cat:'Abarrotes',precio:3.50,costo:2.50,stock:8},
    {id:12,nombre:'Lejía Clorox 1L',cat:'Limpieza',precio:4.00,costo:2.80,stock:5},
  ],
  ventas: [],
  clientes: [
    {id:1,nombre:'Rosa Quispe',tel:'987 654 321',dir:'Jr. Las Flores 123',ref:'Casa verde',historial:[
      {fecha:'2025-05-20',tipo:'fiado',desc:'Arroz extra x 1kg x2, Aceite Primor 1L x1',monto:17.10},
      {fecha:'2025-05-23',tipo:'abono',desc:'Abono en efectivo',monto:10.00},
      {fecha:'2025-05-27',tipo:'fiado',desc:'Leche Gloria 1L x2, Sublime x3',monto:14.50},
      {fecha:'2025-05-30',tipo:'abono',desc:'Abono en efectivo',monto:5.00},
      {fecha:'2025-06-01',tipo:'fiado',desc:'Papitas Lays x2, Agua San Luis x3',monto:8.50},
    ]},
    {id:2,nombre:'Juan Mamani',tel:'976 543 210',dir:'Av. Principal 45',ref:'',historial:[
      {fecha:'2025-05-15',tipo:'fiado',desc:'Fideos Molitalia x3, Aceite Primor 1L x1',monto:17.00},
      {fecha:'2025-05-18',tipo:'abono',desc:'Abono parcial',monto:8.00},
      {fecha:'2025-05-25',tipo:'fiado',desc:'Arroz extra x 1kg x3, Jabón Palmolive x1',monto:14.20},
    ]},
    {id:3,nombre:'María Condori',tel:'965 432 109',dir:'Calle Los Pinos 78',ref:'Al lado de la bodeguita azul',historial:[
      {fecha:'2025-05-28',tipo:'fiado',desc:'Atún Florida x2, Arroz extra x 1kg x1',monto:12.80},
    ]},
  ],
  ticket: [],
  fiadoMode: false,
  clienteSelId: null,
  editProdId: null,
  reporteActual: 'dia',
  nextProdId: 13,
  nextClienteId: 4,
};

// ===================== HELPERS =====================
function fechaHoy(){return new Date().toISOString().split('T')[0];}
function fmtFecha(d){return new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'2-digit',month:'short',year:'numeric'});}
function fmtMon(n){return 'S/ '+parseFloat(n).toFixed(2);}
function deudaCliente(c){return c.historial.reduce((s,h)=>h.tipo==='fiado'?s+h.monto:s-h.monto,0);}
function initials(n){return n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();}

// Gen ventas demo
function initVentas(){
  const today=new Date();
  const metodosPago = ['Efectivo', 'Yape'];
  for(let d=6;d>=0;d--){
    const fd=new Date(today); fd.setDate(fd.getDate()-d);
    const fds=fd.toISOString().split('T')[0];
    const n=Math.floor(Math.random()*6)+4;
    for(let i=0;i<n;i++){
      const p=S.productos[Math.floor(Math.random()*S.productos.length)];
      const cant=Math.floor(Math.random()*4)+1;
      const metodoAleatorio = metodosPago[Math.floor(Math.random()*metodosPago.length)];
      S.ventas.push({
        fecha:fds,
        producto:p.nombre,
        cantidad:cant,
        total:parseFloat((p.precio*cant).toFixed(2)),
        fiado:false,
        metodo: metodoAleatorio // Agregado método de pago para ventas demo
      });
    }
  }
}

// ===================== AUTH =====================
function doLogin(){
  const u=document.getElementById('loginUser').value.trim();
  const p=document.getElementById('loginPass').value;
  if(u==='admin'&&p==='1234'){
    document.getElementById('loginScreen').style.display='none';
    document.getElementById('mainApp').classList.add('visible');
    document.getElementById('pageDate').textContent=new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    renderAll();
  } else {
    document.getElementById('loginErr').classList.remove('hidden');
  }
}
function doLogout(){
  document.getElementById('mainApp').classList.remove('visible');
  document.getElementById('loginScreen').style.display='flex';
}

// ===================== NAV =====================
function showPage(id,el){
  document.querySelectorAll('[id^="page-"]').forEach(p=>p.classList.add('hidden'));
  document.getElementById('page-'+id).classList.remove('hidden');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  if(el) el.classList.add('active');
  const t={dashboard:'Dashboard',ventas:'Nueva venta',inventario:'Inventario',stock:'Control de stock',reportes:'Reportes de ventas',fiados:'Fiados'};
  document.getElementById('pageTitle').textContent=t[id]||id;
  if(id==='ventas') renderVentaForm();
  if(id==='reportes') renderReporte(S.reporteActual);
  if(id==='fiados'){document.getElementById('fiadosList').classList.remove('hidden');document.getElementById('fiadoDetalle').classList.add('hidden');renderFiados();}
}

function renderAll(){
  renderDashboard();
  renderInventario();
  renderStock();
  renderReporte('dia');
  renderFiados();
}

// ===================== DASHBOARD =====================
function renderDashboard(){
  const hoy=fechaHoy();
  const vh=S.ventas.filter(v=>v.fecha===hoy);
  const th=vh.reduce((s,v)=>s+v.total,0);
  document.getElementById('metVentasHoy').textContent=fmtMon(th);
  document.getElementById('metProductos').textContent=S.productos.length;
  const tf=S.clientes.reduce((s,c)=>s+Math.max(0,deudaCliente(c)),0);
  document.getElementById('metFiados').textContent=fmtMon(tf);
  document.getElementById('metCritico').textContent=S.productos.filter(p=>p.stock<=5).length;

  // Chart
  const dias7=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d.toISOString().split('T')[0];});
  const vals=dias7.map(d=>S.ventas.filter(v=>v.fecha===d).reduce((s,v)=>s+v.total,0));
  const maxV=Math.max(...vals,1);
  const dn=['Do','Lu','Ma','Mi','Ju','Vi','Sa'];
  const chart=document.getElementById('dashChart');
  chart.innerHTML='';
  dias7.forEach((d,i)=>{
    const dd=new Date(d+'T12:00:00');
    const h=Math.max(Math.round((vals[i]/maxV)*110),2);
    const col=document.createElement('div');col.className='bar-col';
    col.innerHTML=`<div class="bar-val">${vals[i]>0?'S/'+Math.round(vals[i]):''}</div>
      <div class="bar" style="height:${h}px;background:${d===hoy?'#5B4FE8':'#CCCAE8'};"></div>
      <div class="bar-label">${dn[dd.getDay()]}</div>`;
    chart.appendChild(col);
  });

  // Últimas ventas
  const tb=document.getElementById('dashVentas');
  tb.innerHTML='';
  S.ventas.slice(-8).reverse().forEach(v=>{
    tb.innerHTML+=`<tr><td>${v.producto}</td><td>${v.cantidad}</td><td>${fmtMon(v.total)}</td></tr>`;
  });
  if(!S.ventas.length) tb.innerHTML='<tr><td colspan="3" style="color:#9E9C96;text-align:center;padding:20px;">Sin ventas registradas</td></tr>';
}

// ===================== VENTAS Y CATÁLOGO =====================
function renderVentaForm(){
  renderCatalogoVentas();
  const cs=document.getElementById('vCliente');
  cs.innerHTML='<option value="">— Seleccionar cliente —</option>';
  S.clientes.forEach(c=>cs.innerHTML+=`<option value="${c.id}">${c.nombre} — Deuda: ${fmtMon(Math.max(0,deudaCliente(c)))}</option>`);
  renderTicket();
}

function renderCatalogoVentas() {
  const container = document.getElementById('vCatalogo');
  if(!container) return; // Asegura que no falle si no se está en la página correcta
  container.innerHTML = '';
  
  const categorias = [...new Set(S.productos.map(p => p.cat))];

  categorias.forEach(cat => {
    const prods = S.productos.filter(p => p.cat === cat);
    if (prods.length === 0) return;

    let html = `<div class="cat-header">${cat}</div><div class="catalogo-grid">`;
    
    prods.forEach(p => {
      const sinStock = p.stock <= 0;
      const stockColor = p.stock <= 5 ? 'color: var(--red); font-weight: 600;' : '';
      const imgSrc = p.img || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.nombre)}&background=F0EEE9&color=5B4FE8&size=150&font-size=0.33`;

      html += `
      <div class="cat-item ${sinStock ? 'disabled' : ''}" onclick="agregarDesdeCatalogo(${p.id})">
        <div class="cat-img" style="background-image: url('${imgSrc}')"></div>
        <div class="cat-info">
          <div class="cat-nom" title="${p.nombre}">${p.nombre}</div>
          <div class="cat-precio">${fmtMon(p.precio)}</div>
          <div class="cat-stock" style="${stockColor}">${p.stock} ud.</div>
        </div>
      </div>`;
    });
    
    html += `</div>`;
    container.innerHTML += html;
  });
}

function agregarDesdeCatalogo(pid) {
  const p = S.productos.find(x => x.id === pid);
  if(!p) return;
  
  const ex = S.ticket.find(t => t.id === pid);
  const cantActualEnTicket = ex ? ex.cant : 0;
  
  if (p.stock <= cantActualEnTicket) {
    alert(`Stock insuficiente. Máximo disponible: ${p.stock} ud.`);
    return;
  }

  if (ex) {
    ex.cant += 1;
    ex.total = parseFloat((ex.cant * p.precio).toFixed(2));
  } else {
    S.ticket.push({
      id: pid, 
      nombre: p.nombre, 
      cant: 1, 
      precio: p.precio, 
      total: p.precio
    });
  }
  renderTicket();
}

function toggleFiadoVenta(){
  S.fiadoMode=!S.fiadoMode;
  document.getElementById('fiadoPanel').classList.toggle('hidden',!S.fiadoMode);
  document.getElementById('btnFiar').style.background=S.fiadoMode?'#FCEAE9':'';
  document.getElementById('btnFiar').style.borderColor=S.fiadoMode?'#B5302A':'';
  document.getElementById('btnFiar').style.color=S.fiadoMode?'#B5302A':'';
}

function renderTicket(){
  const tb=document.getElementById('ticketRows');
  tb.innerHTML='';
  const empty=S.ticket.length===0;
  document.getElementById('ticketEmpty').classList.toggle('hidden',!empty);
  document.getElementById('ticketTable').classList.toggle('hidden',empty);
  document.getElementById('ticketTotal').classList.toggle('hidden',empty);
  let total=0;
  S.ticket.forEach((t,i)=>{
    tb.innerHTML+=`<tr>
      <td>${t.nombre}</td>
      <td>${t.cant}</td>
      <td>${fmtMon(t.precio)}</td>
      <td style="font-weight:600;">${fmtMon(t.total)}</td>
      <td><button class="btn btn-xs btn-danger" onclick="quitarLinea(${i})"><i class="ti ti-x"></i></button></td>
    </tr>`;
    total+=t.total;
  });
  document.getElementById('ticketTotal').textContent='Total: '+fmtMon(total);
}

function quitarLinea(i){S.ticket.splice(i,1);renderTicket();}
function limpiarTicket(){S.ticket=[];S.fiadoMode=false;document.getElementById('fiadoPanel').classList.add('hidden');document.getElementById('btnFiar').removeAttribute('style');renderTicket();}

function confirmarVenta(){
  if(!S.ticket.length){alert('El ticket está vacío');return;}
  const hoy=fechaHoy();
  const total=S.ticket.reduce((s,t)=>s+t.total,0);
  
  // Obtenemos el método de pago del select
  const metodoSeleccionado = document.getElementById('metodoPago') ? document.getElementById('metodoPago').value : 'Efectivo';

  if(S.fiadoMode){
    const cid=parseInt(document.getElementById('vCliente').value);
    if(!cid){alert('Selecciona un cliente para fiar');return;}
    const c=S.clientes.find(x=>x.id===cid);
    const desc=S.ticket.map(t=>`${t.nombre} x${t.cant}`).join(', ');
    c.historial.push({fecha:hoy,tipo:'fiado',desc,monto:parseFloat(total.toFixed(2))});
  }
  
  S.ticket.forEach(t=>{
    const p=S.productos.find(x=>x.id===t.id);
    if(p) p.stock-=t.cant;
    S.ventas.push({
      fecha:hoy,
      producto:t.nombre,
      cantidad:t.cant,
      total:t.total,
      fiado:S.fiadoMode,
      metodo: S.fiadoMode ? 'Fiado' : metodoSeleccionado // Se registra Yape o Efectivo
    });
  });
  
  const tipo=S.fiadoMode?'a fiado': `con ${metodoSeleccionado}`;
  limpiarTicket();
  renderInventario();renderStock();renderDashboard();renderFiados();
  if(document.getElementById('vCatalogo')) renderCatalogoVentas(); // Para actualizar stock en tiempo real en la vista
  document.getElementById('confirmMsg').textContent='Venta registrada correctamente';
  document.getElementById('confirmSub').textContent=`${fmtMon(total)} — ${tipo}`;
  document.getElementById('modalConfirm').classList.remove('hidden');
}

// ===================== INVENTARIO =====================
function renderInventario(){
  const tb=document.getElementById('inventarioTable');
  tb.innerHTML='';
  document.getElementById('invCount').textContent=`${S.productos.length} productos registrados`;
  S.productos.forEach(p=>{
    const margen=p.costo>0?Math.round((p.precio-p.costo)/p.precio*100):0;
    const low=p.stock<=5;const med=p.stock<=15&&p.stock>5;
    const bc=low?'badge-red':med?'badge-amber':'badge-green';
    tb.innerHTML+=`<tr>
      <td style="font-weight:500;">${p.nombre}</td>
      <td><span class="badge badge-accent">${p.cat}</span></td>
      <td style="font-weight:600;">${fmtMon(p.precio)}</td>
      <td>${fmtMon(p.costo)}</td>
      <td style="color:${margen>=30?'#1A7F5A':margen>=15?'#9A5B12':'#B5302A'};font-weight:600;">${margen}%</td>
      <td><span class="badge ${bc}">${p.stock} ud.</span></td>
      <td>
        <div class="flex-row">
          <button class="btn btn-xs" onclick="editProducto(${p.id})"><i class="ti ti-edit"></i></button>
          <button class="btn btn-xs btn-danger" onclick="eliminarProducto(${p.id})"><i class="ti ti-trash"></i></button>
        </div>
      </td>
    </tr>`;
  });
}

// ===================== STOCK =====================
function renderStock(){
  const cont=document.getElementById('stockCards');
  cont.innerHTML='';
  const sorted=[...S.productos].sort((a,b)=>a.stock-b.stock);
  sorted.forEach(p=>{
    const max=Math.max(...S.productos.map(x=>x.stock),1);
    const pct=Math.min(Math.round(p.stock/max*100),100);
    const low=p.stock<=5;const med=p.stock<=15&&p.stock>5;
    const color=low?'#B5302A':med?'#9A5B12':'#1A7F5A';
    const bc=low?'badge-red':med?'badge-amber':'badge-green';
    cont.innerHTML+=`<div class="card">
      <div class="flex-between" style="margin-bottom:6px;">
        <div style="font-weight:600;font-size:13px;">${p.nombre}</div>
        <span class="badge ${bc}">${p.stock}</span>
      </div>
      <div style="font-size:11px;color:#6B6860;margin-bottom:8px;">${p.cat} · ${fmtMon(p.precio)}</div>
      <div class="stock-bar"><div class="stock-fill" style="width:${pct}%;background:${color};"></div></div>
      <div style="margin-top:12px;display:flex;gap:6px;align-items:center;">
        <input type="number" id="stk_${p.id}" min="1" value="10" style="width:65px;padding:5px 8px;font-size:12px;"/>
        <button class="btn btn-sm" style="flex:1;justify-content:center;" onclick="reponerStock(${p.id})">
          <i class="ti ti-plus"></i> Reponer
        </button>
      </div>
    </div>`;
  });
}

function reponerStock(id){
  const p=S.productos.find(x=>x.id===id);
  const v=parseInt(document.getElementById('stk_'+id).value)||0;
  if(v<=0){alert('Ingresa una cantidad válida');return;}
  p.stock+=v;
  renderStock();renderInventario();renderDashboard();
  if(document.getElementById('vCatalogo')) renderCatalogoVentas();
}

// ===================== REPORTES =====================
function showReporte(tipo,el){
  S.reporteActual=tipo;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  if(el) el.classList.add('active');
  renderReporte(tipo);
}

function renderReporte(tipo){
  const hoy=new Date(); const hoyStr=fechaHoy();
  let ventas=[]; let labels=[]; let vals=[];

  if(tipo==='dia'){
    ventas=S.ventas.filter(v=>v.fecha===hoyStr);
    const horas=[0,3,6,9,12,15,18,21];
    labels=horas.map(h=>(h<10?'0':'')+h+'h');
    vals=horas.map(()=>Math.random()>0.4?ventas.reduce((s,v)=>s+v.total/8,0)*(0.3+Math.random()*1.4):0);
    document.getElementById('rChartTitle').textContent='Ventas por hora';
  } else if(tipo==='semana'){
    const dias7=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d.toISOString().split('T')[0];});
    ventas=S.ventas.filter(v=>dias7.includes(v.fecha));
    const dn=['Do','Lu','Ma','Mi','Ju','Vi','Sa'];
    labels=dias7.map(d=>{const dd=new Date(d+'T12:00:00');return dn[dd.getDay()];});
    vals=dias7.map(d=>S.ventas.filter(v=>v.fecha===d).reduce((s,v)=>s+v.total,0));
    document.getElementById('rChartTitle').textContent='Ventas por día';
  } else {
    const mes=hoy.getMonth();const anio=hoy.getFullYear();
    ventas=S.ventas.filter(v=>{const d=new Date(v.fecha+'T12:00:00');return d.getMonth()===mes&&d.getFullYear()===anio;});
    labels=['Sem 1','Sem 2','Sem 3','Sem 4'];
    vals=[1,2,3,4].map(s=>ventas.filter(v=>{const d=new Date(v.fecha+'T12:00:00');return Math.ceil(d.getDate()/7)===s;}).reduce((s2,v)=>s2+v.total,0));
    document.getElementById('rChartTitle').textContent='Ventas por semana';
  }

  const total=ventas.reduce((s,v)=>s+v.total,0);
  document.getElementById('rTotal').textContent=fmtMon(total);
  document.getElementById('rTrans').textContent=ventas.length;
  document.getElementById('rProm').textContent=ventas.length?fmtMon(total/ventas.length):'S/ 0.00';

  // Chart
  const chart=document.getElementById('reporteChart');
  chart.innerHTML='';
  const maxV=Math.max(...vals,1);
  vals.forEach((v,i)=>{
    const h=Math.max(Math.round((v/maxV)*110),2);
    const col=document.createElement('div');col.className='bar-col';
    col.innerHTML=`<div class="bar-val">${v>0?'S/'+Math.round(v):''}</div>
      <div class="bar" style="height:${h}px;background:#5B4FE8;"></div>
      <div class="bar-label">${labels[i]}</div>`;
    chart.appendChild(col);
  });

  // Top productos
  const prods={};
  ventas.forEach(v=>{if(!prods[v.producto])prods[v.producto]={cant:0,total:0};prods[v.producto].cant+=v.cantidad;prods[v.producto].total+=v.total;});
  const sorted=Object.entries(prods).sort((a,b)=>b[1].total-a[1].total).slice(0,6);
  const tb=document.getElementById('rTopProductos');
  tb.innerHTML='';
  if(!sorted.length) tb.innerHTML='<tr><td colspan="3" style="color:#9E9C96;text-align:center;padding:16px;">Sin datos</td></tr>';
  sorted.forEach(([nom,d])=>tb.innerHTML+=`<tr><td>${nom}</td><td>${d.cant}</td><td style="font-weight:600;">${fmtMon(d.total)}</td></tr>`);

  // Detalle con badges de método de pago
  const det=document.getElementById('rDetalle');
  det.innerHTML='';
  const vSorted=[...ventas].sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,20);
  if(!vSorted.length) det.innerHTML='<tr><td colspan="5" style="color:#9E9C96;text-align:center;padding:16px;">Sin ventas en este período</td></tr>';
  vSorted.forEach(v=>{
    let badgePago = '';
    if(v.fiado) {
        badgePago = '<span class="badge badge-red">Fiado</span>';
    } else if(v.metodo === 'Yape') {
        badgePago = '<span class="badge" style="background-color:#e0e7ff; color:#3730a3;">📱 Yape</span>';
    } else {
        badgePago = '<span class="badge" style="background-color:#d1fae5; color:#065f46;">💵 Efectivo</span>';
    }

    det.innerHTML+=`<tr>
      <td style="font-family:'DM Mono',monospace;font-size:12px;">${fmtFecha(v.fecha)}</td>
      <td>${v.producto}</td>
      <td>${v.cantidad}</td>
      <td style="font-weight:600;">${fmtMon(v.total)}</td>
      <td>${badgePago}</td>
    </tr>`;
  });
}

// ===================== FIADOS =====================
function renderFiados(){
  const cont=document.getElementById('fiadosCards');
  cont.innerHTML='';
  const totalDeuda=S.clientes.reduce((s,c)=>s+Math.max(0,deudaCliente(c)),0);
  document.getElementById('fiadosResumen').textContent=`${S.clientes.length} clientes · Deuda total: ${fmtMon(totalDeuda)}`;
  if(!S.clientes.length){
    cont.innerHTML='<div class="empty-state"><i class="ti ti-users"></i>No hay clientes registrados</div>';
    return;
  }
  const sorted=[...S.clientes].sort((a,b)=>deudaCliente(b)-deudaCliente(a));
  sorted.forEach(c=>{
    const deuda=deudaCliente(c);
    const alDia=deuda<=0;
    cont.innerHTML+=`<div class="fiado-card" onclick="verDetalle(${c.id})">
      <div style="display:flex;align-items:center;gap:14px;">
        <div class="avatar">${initials(c.nombre)}</div>
        <div style="flex:1;">
          <div style="font-weight:600;font-size:14px;">${c.nombre}</div>
          <div style="font-size:12px;color:#6B6860;margin-top:2px;">${c.tel||'Sin teléfono'} · ${c.historial.length} movimientos</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:20px;font-weight:700;color:${alDia?'#1A7F5A':'#B5302A'};">${fmtMon(Math.abs(deuda))}</div>
          <div style="font-size:11px;color:${alDia?'#1A7F5A':'#B5302A'};font-weight:600;">${alDia?'✓ Al día':'pendiente'}</div>
        </div>
      </div>
    </div>`;
  });
}

function verDetalle(id){
  S.clienteSelId=id;
  const c=S.clientes.find(x=>x.id===id);
  document.getElementById('dAvatar').textContent=initials(c.nombre);
  document.getElementById('dNombre').textContent=c.nombre;
  document.getElementById('dContacto').textContent=[c.tel,c.dir,c.ref].filter(Boolean).join(' · ');
  const deuda=Math.max(0,deudaCliente(c));
  document.getElementById('dDeuda').textContent=fmtMon(deuda);
  const hist=document.getElementById('dHistorial');
  hist.innerHTML='';
  if(!c.historial.length){hist.innerHTML='<div style="color:#9E9C96;font-size:13px;">Sin movimientos</div>';return;}
  [...c.historial].reverse().forEach(h=>{
    const esF=h.tipo==='fiado';
    hist.innerHTML+=`<div class="tl-item">
      <div class="tl-date">${fmtFecha(h.fecha)}</div>
      <div class="tl-type" style="color:${esF?'#B5302A':'#1A7F5A'};">${esF?'📦 Fiado':'💵 Abono'}</div>
      <div class="tl-desc">${h.desc}</div>
      <div class="tl-amount" style="color:${esF?'#B5302A':'#1A7F5A'};">${esF?'+':'–'} ${fmtMon(h.monto)}</div>
    </div>`;
  });
  document.getElementById('fiadosList').classList.add('hidden');
  document.getElementById('fiadoDetalle').classList.remove('hidden');
}

function cerrarDetalle(){
  document.getElementById('fiadoDetalle').classList.add('hidden');
  document.getElementById('fiadosList').classList.remove('hidden');
  renderFiados();
}

function registrarAbono(){
  const monto=parseFloat(document.getElementById('abonoMonto').value)||0;
  if(monto<=0){alert('Ingresa un monto válido');return;}
  const nota=document.getElementById('abonoNota').value.trim()||'Abono en efectivo';
  const c=S.clientes.find(x=>x.id===S.clienteSelId);
  c.historial.push({fecha:fechaHoy(),tipo:'abono',desc:nota,monto:parseFloat(monto.toFixed(2))});
  document.getElementById('abonoMonto').value='';
  document.getElementById('abonoNota').value='';
  verDetalle(S.clienteSelId);
  renderDashboard();
}

// ===================== MODALES PRODUCTO =====================
function openModalProducto(){
  S.editProdId=null;
  document.getElementById('modalProdTitle').textContent='Nuevo producto';
  ['pNombre','pPrecio','pCosto','pStock','pImg'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('pCategoria').value='Bebidas';
  document.getElementById('modalProducto').classList.remove('hidden');
}

function editProducto(id){
  const p=S.productos.find(x=>x.id===id);
  S.editProdId=id;
  document.getElementById('modalProdTitle').textContent='Editar producto';
  document.getElementById('pNombre').value=p.nombre;
  document.getElementById('pCategoria').value=p.cat;
  document.getElementById('pPrecio').value=p.precio;
  document.getElementById('pCosto').value=p.costo;
  document.getElementById('pStock').value=p.stock;
  document.getElementById('pImg').value = p.img || ''; 
  document.getElementById('modalProducto').classList.remove('hidden');
}

function guardarProducto(){
  const nom=document.getElementById('pNombre').value.trim();
  const cat=document.getElementById('pCategoria').value;
  const precio=parseFloat(document.getElementById('pPrecio').value)||0;
  const costo=parseFloat(document.getElementById('pCosto').value)||0;
  const stock=parseInt(document.getElementById('pStock').value)||0;
  const img=document.getElementById('pImg').value.trim();

  if(!nom){alert('El nombre es obligatorio');return;}
  if(precio<=0){alert('El precio debe ser mayor a 0');return;}
  
  if(S.editProdId){
    const p=S.productos.find(x=>x.id===S.editProdId);
    Object.assign(p,{nombre:nom,cat,precio,costo,stock,img});
  } else {
    S.productos.push({id:S.nextProdId++,nombre:nom,cat,precio,costo,stock,img});
  }
  closeModal('modalProducto');
  renderInventario();renderStock();renderDashboard();
  if(document.getElementById('vCatalogo')) renderVentaForm();
}

function eliminarProducto(id){
  if(!confirm('¿Eliminar este producto del inventario?')) return;
  S.productos=S.productos.filter(p=>p.id!==id);
  renderInventario();renderStock();renderDashboard();
  if(document.getElementById('vCatalogo')) renderVentaForm();
}

// ===================== MODALES CLIENTE =====================
function openModalCliente(){
  ['cNombre','cTel','cDir','cRef'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('modalCliente').classList.remove('hidden');
}

function guardarCliente(){
  const nom=document.getElementById('cNombre').value.trim();
  if(!nom){alert('El nombre es obligatorio');return;}
  S.clientes.push({
    id:S.nextClienteId++,
    nombre:nom,
    tel:document.getElementById('cTel').value.trim(),
    dir:document.getElementById('cDir').value.trim(),
    ref:document.getElementById('cRef').value.trim(),
    historial:[]
  });
  closeModal('modalCliente');
  renderFiados();
  if(document.getElementById('vCliente')) renderVentaForm();
}
function closeModal(id){document.getElementById(id).classList.add('hidden');}

// Click fuera cierra modales
document.addEventListener('click',function(e){
  ['modalProducto','modalCliente','modalConfirm'].forEach(id=>{
    const el=document.getElementById(id);
    if(el&&!el.classList.contains('hidden')&&e.target===el) el.classList.add('hidden');
  });
});

// ===================== BUSCADOR Y CATÁLOGO =====================
function filtrarCatalogo() {
  renderCatalogoVentas();
}

function renderCatalogoVentas() {
  const container = document.getElementById('vCatalogo');
  if(!container) return; // Asegura que no falle si no se está en la página correcta
  container.innerHTML = '';
  
  // 1. Obtener el texto del buscador y limpiar espacios
  const query = (document.getElementById('buscadorProductos')?.value || '').toLowerCase().trim();

  // 2. Filtrar los productos según el nombre o la categoría
  const productosFiltrados = S.productos.filter(p => 
    p.nombre.toLowerCase().includes(query) || 
    p.cat.toLowerCase().includes(query)
  );

  // 3. Mostrar mensaje si no hay resultados
  if (productosFiltrados.length === 0) {
    container.innerHTML = '<div style="padding: 24px; text-align: center; color: var(--text3); width: 100%;">No se encontraron productos para "' + query + '"</div>';
    return;
  }

  // 4. Agrupar y renderizar los productos filtrados
  const categorias = [...new Set(productosFiltrados.map(p => p.cat))];

  categorias.forEach(cat => {
    const prods = productosFiltrados.filter(p => p.cat === cat);
    if (prods.length === 0) return;

    let html = `<div class="cat-header">${cat}</div><div class="catalogo-grid">`;
    
    prods.forEach(p => {
      const sinStock = p.stock <= 0;
      const stockColor = p.stock <= 5 ? 'color: var(--red); font-weight: 600;' : '';
      
      const imgSrc = p.img || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.nombre)}&background=F0EEE9&color=5B4FE8&size=150&font-size=0.33`;

      html += `
      <div class="cat-item ${sinStock ? 'disabled' : ''}" onclick="agregarDesdeCatalogo(${p.id})">
        <div class="cat-img" style="background-image: url('${imgSrc}')"></div>
        <div class="cat-info">
          <div class="cat-nom" title="${p.nombre}">${p.nombre}</div>
          <div class="cat-precio">${fmtMon(p.precio)}</div>
          <div class="cat-stock" style="${stockColor}">${p.stock} ud.</div>
        </div>
      </div>`;
    });
    
    html += `</div>`;
    container.innerHTML += html;
  });
}

// Función para buscar imágenes en internet (Open Food Facts API)
async function autoBuscarImagen() {
  const nombre = document.getElementById('pNombre').value.trim();
  const inputImg = document.getElementById('pImg');
  
  if (!nombre) {
    alert('Primero escribe el nombre del producto (ej. "Inca Kola") para buscar su imagen.');
    return;
  }

  // Desactivar input y dar feedback de que está buscando
  inputImg.value = 'Buscando en internet...';
  inputImg.disabled = true;

  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(nombre)}&search_simple=1&action=process&json=1`;
    const response = await fetch(url);
    const data = await response.json();
    
    const prodConImagen = data.products.find(p => p.image_front_url || p.image_url);
    
    if (prodConImagen) {
      inputImg.value = prodConImagen.image_front_url || prodConImagen.image_url;
    } else {
      inputImg.value = '';
      alert(`No se encontró una imagen pública para "${nombre}". Intenta con un nombre más genérico o pega una URL manualmente.`);
    }
  } catch (error) {
    console.error("Error al buscar imagen:", error);
    inputImg.value = '';
    alert('Hubo un error de conexión al buscar la imagen.');
  } finally {
    inputImg.disabled = false;
  }
}

// ===================== INIT =====================
initVentas();