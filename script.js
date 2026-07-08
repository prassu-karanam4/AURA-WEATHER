/* ============ STATE ============ */
const state = {
  current: null, hourly: [], daily: [], aqi: null,
  lat: 17.6868, lon: 15.0, name: 'Rajahmundry', region:'Andhra Pradesh, India',
  manualTheme: null, // 'light' | 'dark' | null(auto)
  favorites: [], history: [], weatherType: 'clear-day'
};

/* ============ PERSISTENCE ============ */
function loadPersisted(){
  try{ state.favorites = JSON.parse(localStorage.getItem('aura_favorites')) || []; }catch(e){ state.favorites = []; }
  try{ state.history = JSON.parse(localStorage.getItem('aura_history')) || []; }catch(e){ state.history = []; }
  try{ state.manualTheme = localStorage.getItem('aura_manual_theme') || null; }catch(e){ state.manualTheme = null; }
}
function saveFavorites(){ try{ localStorage.setItem('aura_favorites', JSON.stringify(state.favorites)); }catch(e){} }
function saveHistory(){ try{ localStorage.setItem('aura_history', JSON.stringify(state.history)); }catch(e){} }
function saveManualTheme(){ try{ state.manualTheme ? localStorage.setItem('aura_manual_theme', state.manualTheme) : localStorage.removeItem('aura_manual_theme'); }catch(e){} }
loadPersisted();

/* ============ WMO CODE MAP ============ */
function codeInfo(code, isDay){
  const map = {
    0:{d:'Clear sky', t: isDay? 'clear-day':'clear-night'},
    1:{d:'Mostly clear', t: isDay? 'clear-day':'clear-night'},
    2:{d:'Partly cloudy', t:'cloudy'},
    3:{d:'Overcast', t:'cloudy'},
    45:{d:'Fog', t:'fog'}, 48:{d:'Icy fog', t:'fog'},
    51:{d:'Light drizzle', t:'rain'}, 53:{d:'Drizzle', t:'rain'}, 55:{d:'Dense drizzle', t:'rain'},
    56:{d:'Freezing drizzle', t:'rain'}, 57:{d:'Freezing drizzle', t:'rain'},
    61:{d:'Light rain', t:'rain'}, 63:{d:'Rain', t:'rain'}, 65:{d:'Heavy rain', t:'rain'},
    66:{d:'Freezing rain', t:'rain'}, 67:{d:'Freezing rain', t:'rain'},
    71:{d:'Light snow', t:'snow'}, 73:{d:'Snow', t:'snow'}, 75:{d:'Heavy snow', t:'snow'}, 77:{d:'Snow grains', t:'snow'},
    80:{d:'Rain showers', t:'rain'}, 81:{d:'Rain showers', t:'rain'}, 82:{d:'Violent showers', t:'storm'},
    85:{d:'Snow showers', t:'snow'}, 86:{d:'Heavy snow showers', t:'snow'},
    95:{d:'Thunderstorm', t:'storm'}, 96:{d:'Thunderstorm + hail', t:'storm'}, 99:{d:'Severe thunderstorm', t:'storm'}
  };
  return map[code] || {d:'Unsettled', t:'cloudy'};
}

/* ============ ICONS ============ */
function weatherSVG(type, size=64){
  const icons = {
    'clear-day': `<circle cx="32" cy="32" r="13" fill="#FFD166"/><g stroke="#FFD166" stroke-width="3" stroke-linecap="round"><line x1="32" y1="4" x2="32" y2="12"/><line x1="32" y1="52" x2="32" y2="60"/><line x1="4" y1="32" x2="12" y2="32"/><line x1="52" y1="32" x2="60" y2="32"/><line x1="11" y1="11" x2="17" y2="17"/><line x1="47" y1="47" x2="53" y2="53"/><line x1="11" y1="53" x2="17" y2="47"/><line x1="47" y1="17" x2="53" y2="11"/></g>`,
    'clear-night': `<path d="M40 12a20 20 0 1012 32 15 15 0 01-12-32z" fill="#F2E9C9"/><circle cx="48" cy="18" r="1.6" fill="#fff"/><circle cx="53" cy="26" r="1" fill="#fff"/><circle cx="44" cy="26" r="1" fill="#fff"/>`,
    'cloudy': `<circle cx="24" cy="30" r="11" fill="#FFD166" opacity="0.9"/><path d="M18 42a10 10 0 01-2-19.8A13 13 0 0142 24a9 9 0 01-2 18H18z" fill="#EAF1F7"/><path d="M14 42a10 10 0 01-1-19.9A13 13 0 0138 24a9 9 0 01-1.5 18H14z" fill="#fff"/>`,
    'rain': `<path d="M16 34a10 10 0 010-20 13 13 0 0125 2 9 9 0 01-2 18H16z" fill="#DCE7F0"/><g stroke="#5AAAE0" stroke-width="3" stroke-linecap="round"><line x1="20" y1="46" x2="17" y2="56"/><line x1="32" y1="46" x2="29" y2="56"/><line x1="44" y1="46" x2="41" y2="56"/></g>`,
    'storm': `<path d="M16 30a10 10 0 010-20 13 13 0 0125 2 9 9 0 01-2 18H16z" fill="#9AA7B8"/><path d="M34 40l-8 12h6l-5 10 14-16h-7l6-6z" fill="#FFD166"/>`,
    'snow': `<path d="M16 32a10 10 0 010-20 13 13 0 0125 2 9 9 0 01-2 18H16z" fill="#E9F2F8"/><g stroke="#BFE0F2" stroke-width="2.5" stroke-linecap="round"><line x1="20" y1="46" x2="20" y2="56"/><line x1="15.5" y1="51" x2="24.5" y2="51"/><line x1="32" y1="46" x2="32" y2="58"/><line x1="27" y1="52" x2="37" y2="52"/><line x1="44" y1="46" x2="44" y2="56"/><line x1="39.5" y1="51" x2="48.5" y2="51"/></g>`,
    'fog': `<g stroke="#D9DED9" stroke-width="4" stroke-linecap="round"><line x1="10" y1="26" x2="54" y2="26"/><line x1="16" y1="34" x2="48" y2="34"/><line x1="10" y1="42" x2="54" y2="42"/></g><circle cx="20" cy="18" r="7" fill="#FFD166" opacity="0.7"/>`
  };
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}">${icons[type]||icons['cloudy']}</svg>`;
}
function smallIcon(type){ return weatherSVG(type,26); }

/* ============ THEME / BACKGROUND ============ */
const themes = {
  'clear-day':  {g:['#4A90D9','#7FB8E8','#FDF0D5'], ink:false},
  'clear-night':{g:['#0B1026','#1B2846','#2b3a63'], ink:false},
  'cloudy':     {g:['#6B7785','#94A3AF','#c9d1d8'], ink:false},
  'rain':       {g:['#28394d','#3c5670','#5a7590'], ink:false},
  'storm':      {g:['#15161f','#262842','#3b3455'], ink:false},
  'snow':       {g:['#6f97b8','#a9c7dd','#e7f1f7'], ink:false},
  'fog':        {g:['#7c7f77','#9a9d93','#c3c4ba'], ink:false},
};
function shade(hex, amt){
  // amt: -1..1, negative darkens, positive lightens
  const c = hex.replace('#','');
  const num = parseInt(c.length===3? c.split('').map(x=>x+x).join(''):c, 16);
  let r=(num>>16)&255, g=(num>>8)&255, b=num&255;
  const mix = amt<0 ? 0 : 255;
  const p = Math.abs(amt);
  r = Math.round(r + (mix-r)*p);
  g = Math.round(g + (mix-g)*p);
  b = Math.round(b + (mix-b)*p);
  return '#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('');
}
function applyTheme(type){
  state.weatherType = type;
  const th = themes[type] || themes['cloudy'];
  let [c1,c2,c3] = th.g;
  if(state.manualTheme==='dark'){ c1=shade(c1,-0.55); c2=shade(c2,-0.55); c3=shade(c3,-0.6); }
  else if(state.manualTheme==='light'){ c1=shade(c1,0.35); c2=shade(c2,0.35); c3=shade(c3,0.35); }
  document.documentElement.style.setProperty('--bg-1', c1);
  document.documentElement.style.setProperty('--bg-2', c2);
  document.documentElement.style.setProperty('--bg-3', c3);
  startFX(type);
  syncThemeBtn();
}
function syncThemeBtn(){
  const btn = document.getElementById('themeBtn');
  if(!btn) return;
  btn.classList.toggle('on', !!state.manualTheme);
  btn.title = state.manualTheme ? (state.manualTheme==='dark'?'Dark (manual)':'Light (manual)') : 'Auto (follows sky)';
}
function toggleManualTheme(){
  state.manualTheme = state.manualTheme===null ? 'dark' : state.manualTheme==='dark' ? 'light' : null;
  saveManualTheme();
  applyTheme(state.weatherType);
  toast(state.manualTheme==='dark' ? 'Dark mode' : state.manualTheme==='light' ? 'Light mode' : 'Theme follows live sky ✨ (auto)');
}

/* ============ CANVAS FX ENGINE ============ */
const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
let W,H,DPR;
function resize(){
  DPR = Math.min(window.devicePixelRatio||1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W*DPR; canvas.height = H*DPR;
  ctx.setTransform(DPR,0,0,DPR,0,0);
}
window.addEventListener('resize', ()=>{resize(); initParticles(state.weatherType);});
let particles = []; let raf; let frame=0;
function initParticles(type){
  particles = [];
  if(type==='rain'){
    for(let i=0;i<70;i++) particles.push({x:Math.random()*W, y:Math.random()*H, l:Math.random()*18+10, s:Math.random()*6+9, o:Math.random()*0.5+0.3});
  } else if(type==='storm'){
    for(let i=0;i<90;i++) particles.push({x:Math.random()*W, y:Math.random()*H, l:Math.random()*22+12, s:Math.random()*8+12, o:Math.random()*0.5+0.35});
  } else if(type==='snow'){
    for(let i=0;i<55;i++) particles.push({x:Math.random()*W, y:Math.random()*H, r:Math.random()*3+1.5, s:Math.random()*1+0.4, drift:Math.random()*1-0.5, o:Math.random()*0.6+0.4});
  } else if(type==='clear-night'){
    for(let i=0;i<70;i++) particles.push({x:Math.random()*W, y:Math.random()*H*0.7, r:Math.random()*1.4+0.3, tw:Math.random()*Math.PI*2, o:Math.random()});
  } else if(type==='clear-day'){
    for(let i=0;i<3;i++) particles.push({x:Math.random()*W, y:Math.random()*H*0.35+20, r:Math.random()*40+50, s:Math.random()*0.15+0.05, type:'cloud'});
  } else if(type==='cloudy'){
    for(let i=0;i<4;i++) particles.push({x:Math.random()*W, y:Math.random()*H*0.5+10, r:Math.random()*50+60, s:Math.random()*0.2+0.08, type:'cloud'});
  } else if(type==='fog'){
    for(let i=0;i<5;i++) particles.push({y:Math.random()*H, s:Math.random()*0.3+0.1, x:Math.random()*W, w: W*1.6, h:Math.random()*40+30, o:Math.random()*0.25+0.1});
  }
}
let lightningT = 0;
function drawFrame(){
  frame++;
  ctx.clearRect(0,0,W,H);
  const type = state.weatherType;
  if(type==='rain' || type==='storm'){
    ctx.strokeStyle = 'rgba(220,235,250,0.55)';
    ctx.lineWidth = 1.4;
    particles.forEach(p=>{
      ctx.globalAlpha = p.o;
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-3,p.y+p.l); ctx.stroke();
      p.y += p.s; p.x -= 1.2;
      if(p.y>H){ p.y=-20; p.x = Math.random()*W; }
    });
    ctx.globalAlpha=1;
    if(type==='storm'){
      lightningT--;
      if(lightningT<=0 && Math.random()<0.012){ lightningT = 6; }
      if(lightningT>0){
        ctx.fillStyle = `rgba(255,255,255,${0.18*(lightningT/6)})`;
        ctx.fillRect(0,0,W,H);
      }
    }
  } else if(type==='snow'){
    ctx.fillStyle='#fff';
    particles.forEach(p=>{
      ctx.globalAlpha=p.o;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill();
      p.y+=p.s; p.x+=Math.sin(frame/40+p.y)*0.3+p.drift*0.2;
      if(p.y>H){p.y=-5; p.x=Math.random()*W;}
    });
    ctx.globalAlpha=1;
  } else if(type==='clear-night'){
    particles.forEach(p=>{
      const tw = 0.5+0.5*Math.sin(frame/30+p.tw);
      ctx.globalAlpha = p.o*tw;
      ctx.fillStyle='#fff';
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill();
    });
    ctx.globalAlpha=1;
    // moon glow
    ctx.save();
    const mg = ctx.createRadialGradient(W*0.78,H*0.12,0,W*0.78,H*0.12,90);
    mg.addColorStop(0,'rgba(242,233,201,0.35)'); mg.addColorStop(1,'rgba(242,233,201,0)');
    ctx.fillStyle=mg; ctx.beginPath(); ctx.arc(W*0.78,H*0.12,90,0,7); ctx.fill();
    ctx.restore();
    // occasional meteor
    if(Math.random()<0.004){
      let mx=Math.random()*W*0.6+W*0.2, my=0;
      ctx.strokeStyle='rgba(255,255,255,0.8)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(mx,my); ctx.lineTo(mx+40,my+40); ctx.stroke();
    }
  } else if(type==='clear-day' || type==='cloudy'){
    particles.forEach(p=>{
      ctx.save();
      ctx.globalAlpha = type==='cloudy'?0.5:0.35;
      const grad = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r);
      grad.addColorStop(0,'rgba(255,255,255,0.9)'); grad.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=grad;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,7); ctx.fill();
      ctx.restore();
      p.x += p.s; if(p.x-p.r>W) p.x=-p.r;
    });
  } else if(type==='fog'){
    particles.forEach(p=>{
      ctx.save(); ctx.globalAlpha=p.o;
      const grad = ctx.createLinearGradient(p.x-p.w/2,0,p.x+p.w/2,0);
      grad.addColorStop(0,'rgba(255,255,255,0)'); grad.addColorStop(0.5,'rgba(255,255,255,0.9)'); grad.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=grad;
      ctx.fillRect(p.x-p.w/2,p.y,p.w,p.h);
      ctx.restore();
      p.x += p.s; if(p.x>W*1.3) p.x=-W*0.3;
    });
  }
  raf = requestAnimationFrame(drawFrame);
}
function startFX(type){
  if(!W) resize();
  initParticles(type);
  if(!raf) drawFrame();
}

/* ============ NAV ============ */
function go(screen){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+screen).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active', b.dataset.s===screen));
  if(screen==='details') renderDetails();
  if(screen==='aqi') renderAQI();
  if(screen==='favorites') renderFavorites();
  if(screen==='assistant') renderAssistant();
  if(screen==='search') setTimeout(()=>document.getElementById('searchInput').focus(),300);
}
function toast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'), 2200);
}

/* ============ FETCH WEATHER ============ */
async function fetchWeather(lat, lon, name, region){
  state.lat=lat; state.lon=lon; state.name=name; state.region=region||'';
  document.getElementById('locName').textContent = name;
  try{
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}`+
      `&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,is_day,uv_index,visibility,cloud_cover,dew_point_2m`+
      `&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m,uv_index`+
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset,wind_speed_10m_max`+
      `&timezone=auto&forecast_days=10`;
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&timezone=auto`;
    const [wRes, aRes] = await Promise.all([fetch(url), fetch(aqUrl)]);
    const w = await wRes.json();
    const a = await aRes.json().catch(()=>null);
    state.current = w.current;
    state.hourly = w.hourly;
    state.daily = w.daily;
    state.aqi = a && a.current ? a.current : null;
    const info = codeInfo(w.current.weather_code, w.current.is_day);
    applyTheme(info.t);
    document.body.style.setProperty('--card-tint', info.t);
    renderHome();
  }catch(e){
    document.getElementById('homeContent').innerHTML = `<div class="loading-wrap"><div style="font-size:14px;text-align:center;">Couldn't reach the sky right now.<br>Check your connection and try again.</div><button class="icon-btn" style="width:auto;padding:0 16px;" onclick="fetchWeather(state.lat,state.lon,state.name,state.region)">Retry</button></div>`;
  }
}

/* ============ RENDER: HOME ============ */
function fmtHour(iso){
  const d = new Date(iso);
  return d.toLocaleTimeString([], {hour:'numeric'});
}
function fmtDay(iso, i){
  if(i===0) return 'Today';
  const d = new Date(iso);
  return d.toLocaleDateString([], {weekday:'short'});
}
function renderHome(){
  const c = state.current; if(!c) return;
  const info = codeInfo(c.weather_code, c.is_day);
  const daily = state.daily;
  const nowIdx = state.hourly.time.findIndex(t=> new Date(t) >= new Date(c.time || Date.now()) ) ;
  let hourlyHtml = '';
  const startIdx = Math.max(0, nowIdx);
  for(let i=startIdx;i<startIdx+16 && i<state.hourly.time.length;i++){
    const hi = codeInfo(state.hourly.weather_code[i], 1);
    hourlyHtml += `<div class="hour-card glass ${i===startIdx?'now':''}">
      <div class="t">${i===startIdx?'Now':fmtHour(state.hourly.time[i])}</div>
      ${smallIcon(hi.t)}
      <div class="v">${Math.round(state.hourly.temperature_2m[i])}°</div>
      <div class="r">${state.hourly.precipitation_probability[i]}%</div>
    </div>`;
  }
  let dailyHtml = '';
  const maxT = Math.max(...daily.temperature_2m_max);
  const minT = Math.min(...daily.temperature_2m_min);
  for(let i=0;i<daily.time.length;i++){
    const di = codeInfo(daily.weather_code[i],1);
    const hi=daily.temperature_2m_max[i], lo=daily.temperature_2m_min[i];
    const left = ((lo-minT)/(maxT-minT))*100;
    const width = ((hi-lo)/(maxT-minT))*100;
    dailyHtml += `<div class="day-row glass">
      <div class="dname">${fmtDay(daily.time[i], i)}</div>
      ${smallIcon(di.t)}
      <div class="rp">${daily.precipitation_probability_max[i]}%</div>
      <div class="bar-track"><div class="bar-fill" style="left:${left}%;width:${width}%"></div></div>
      <div class="lo">${Math.round(lo)}°</div>
      <div class="hi">${Math.round(hi)}°</div>
    </div>`;
  }
  const feelsDiff = Math.round(c.apparent_temperature - c.temperature_2m);
  const tip = smartTip();
  document.getElementById('homeContent').innerHTML = `
    <div class="hero glass glass-hi fade-in">
      <div class="hero-desc">${info.d}</div>
      <div class="hero-temp-row">
        <div class="hero-temp">${Math.round(c.temperature_2m)}°</div>
        ${weatherSVG(info.t,60)}
      </div>
      <div class="hero-sub">Feels like ${Math.round(c.apparent_temperature)}° ${feelsDiff>=2?'(warmer)':feelsDiff<=-2?'(cooler)':''}</div>
      <div class="hero-minmax"><span>H <b>${Math.round(daily.temperature_2m_max[0])}°</b></span><span>L <b>${Math.round(daily.temperature_2m_min[0])}°</b></span><span>UV <b>${Math.round(c.uv_index||0)}</b></span></div>
      <div class="hero-tip">${tip}</div>
    </div>

    <div class="sec-label">Hourly forecast</div>
    <div class="hourly-scroll">${hourlyHtml}</div>

    <div class="sec-label">Conditions</div>
    <div class="grid">
      <div class="dcard glass"><div class="lbl">💧 Humidity</div><div class="val">${c.relative_humidity_2m}%</div><div class="sub">Dew point ${Math.round(c.dew_point_2m)}°</div></div>
      <div class="dcard glass"><div class="lbl">🌬️ Wind</div><div class="val">${Math.round(c.wind_speed_10m)} km/h</div><div class="sub">${windDir(c.wind_direction_10m)}</div></div>
      <div class="dcard glass"><div class="lbl">👁️ Visibility</div><div class="val">${(c.visibility/1000).toFixed(1)} km</div><div class="sub">${c.visibility>8000?'Clear view':'Reduced'}</div></div>
      <div class="dcard glass"><div class="lbl">⏱️ Pressure</div><div class="val">${Math.round(c.surface_pressure)}</div><div class="sub">hPa</div></div>
      <div class="dcard glass"><div class="lbl">☀️ Sunrise</div><div class="val">${new Date(daily.sunrise[0]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div><div class="sub">Sunset ${new Date(daily.sunset[0]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div></div>
      <div class="dcard glass"><div class="lbl">☁️ Cloud cover</div><div class="val">${c.cloud_cover}%</div><div class="sub">${info.d}</div></div>
    </div>

    <div class="sec-label">10-day forecast</div>
    <div>${dailyHtml}</div>
    <div style="height:6px"></div>
  `;
  syncFavBtn();
}
function windDir(deg){
  const dirs=['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg/45)%8];
}
function smartTip(){
  const c=state.current, d=state.daily;
  if(!c) return '';
  const rain = d.precipitation_probability_max[0];
  const t = c.temperature_2m;
  if(rain>50) return `${rain}% chance of rain — carry an umbrella today.`;
  if(c.uv_index>=7) return `High UV (${Math.round(c.uv_index)}) — sunscreen recommended.`;
  if(t>=32) return 'Warm and bright — stay hydrated outdoors.';
  if(t<=12) return 'Crisp air — a light jacket will help.';
  return 'Comfortable conditions for outdoor plans.';
}

/* ============ DETAILS SCREEN ============ */
function gaugeSVG(pct, color){
  const r=26, c=2*Math.PI*r, off=c*(1-pct);
  return `<svg width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="${r}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="6"/>
    <circle cx="32" cy="32" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 32 32)"/>
  </svg>`;
}
function renderDetails(){
  const c = state.current; if(!c){ document.getElementById('detailsContent').innerHTML=''; return; }
  const d = state.daily;
  const items = [
    {lbl:'Humidity', val:c.relative_humidity_2m+'%', pct:c.relative_humidity_2m/100, color:'#8ecbff', sub:'Relative humidity'},
    {lbl:'UV Index', val:Math.round(c.uv_index||0), pct:Math.min((c.uv_index||0)/11,1), color:'#FFD166', sub: (c.uv_index>=8?'Very high':c.uv_index>=6?'High':c.uv_index>=3?'Moderate':'Low')},
    {lbl:'Wind', val:Math.round(c.wind_speed_10m)+' km/h', pct:Math.min(c.wind_speed_10m/60,1), color:'#8ecbff', sub:windDir(c.wind_direction_10m)+' direction'},
    {lbl:'Pressure', val:Math.round(c.surface_pressure)+' hPa', pct:Math.min((c.surface_pressure-980)/60,1), color:'#c9a7ff', sub: c.surface_pressure>1013?'Rising':'Falling'},
    {lbl:'Visibility', val:(c.visibility/1000).toFixed(1)+' km', pct:Math.min(c.visibility/10000,1), color:'#a7ffce', sub: c.visibility>8000?'Excellent':'Limited'},
    {lbl:'Dew Point', val:Math.round(c.dew_point_2m)+'°', pct:Math.min((c.dew_point_2m+10)/40,1), color:'#ff9dc4', sub: c.dew_point_2m>20?'Humid':'Comfortable'},
    {lbl:'Cloud Cover', val:c.cloud_cover+'%', pct:c.cloud_cover/100, color:'#dfe6ee', sub:'Sky coverage'},
    {lbl:'Sunrise / Sunset', val:new Date(d.sunrise[0]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}), pct:0.5, color:'#FF8C6B', sub:'Sets '+new Date(d.sunset[0]).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})},
  ];
  document.getElementById('detailsContent').innerHTML = items.map(it=>`
    <div class="gauge-card glass fade-in" style="margin-bottom:10px;">
      ${gaugeSVG(it.pct,it.color)}
      <div class="info"><div class="lbl">${it.lbl}</div><div class="val">${it.val}</div><div class="sub">${it.sub}</div></div>
    </div>
  `).join('');
}

/* ============ AQI SCREEN ============ */
function aqiColor(v){
  if(v<=50) return '#8ee6a8'; if(v<=100) return '#FFD166'; if(v<=150) return '#FF8C6B'; if(v<=200) return '#ff6b6b'; return '#b06bff';
}
function aqiLabel(v){
  if(v<=50) return 'Good'; if(v<=100) return 'Moderate'; if(v<=150) return 'Unhealthy (sensitive)'; if(v<=200) return 'Unhealthy'; return 'Hazardous';
}
function renderAQI(){
  const a = state.aqi;
  if(!a){ document.getElementById('aqiContent').innerHTML = `<div class="glass" style="padding:20px;border-radius:20px;">Air quality data unavailable for this location.</div>`; return; }
  const v = Math.round(a.us_aqi||0);
  const col = aqiColor(v);
  document.getElementById('aqiContent').innerHTML = `
    <div class="glass glass-hi fade-in" style="padding:20px;">
      <div class="aqi-ring-wrap">${gaugeBigSVG(Math.min(v/300,1), col, v)}</div>
      <div class="aqi-label"><b style="color:${col}">${aqiLabel(v)}</b><br>US AQI</div>
      <p style="font-size:13px;color:var(--paper-soft);text-align:center;margin-top:14px;line-height:1.5;">${healthTip(v)}</p>
    </div>
    <div class="sec-label">Pollutants</div>
    <div class="pollutant-grid">
      ${pol('PM2.5', a.pm2_5,'µg/m³')}
      ${pol('PM10', a.pm10,'µg/m³')}
      ${pol('CO', a.carbon_monoxide,'µg/m³')}
      ${pol('NO₂', a.nitrogen_dioxide,'µg/m³')}
      ${pol('SO₂', a.sulphur_dioxide,'µg/m³')}
      ${pol('O₃', a.ozone,'µg/m³')}
    </div>
  `;
}
function pol(n,v,u){ return `<div class="pol glass"><div class="n">${n}</div><div class="v">${v!=null?Math.round(v):'--'}</div><div class="u">${u}</div></div>`; }
function gaugeBigSVG(pct,color,val){
  const r=70, c=2*Math.PI*r, off=c*(1-pct);
  return `<svg width="180" height="180" viewBox="0 0 180 180">
    <circle cx="90" cy="90" r="${r}" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="12"/>
    <circle cx="90" cy="90" r="${r}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 90 90)"/>
    <text x="90" y="98" text-anchor="middle" font-size="42" font-weight="700" fill="#fff" font-family="Bricolage Grotesque, sans-serif">${val}</text>
  </svg>`;
}
function healthTip(v){
  if(v<=50) return "Air quality is great — perfect day for outdoor activities.";
  if(v<=100) return "Acceptable air quality. Unusually sensitive people should consider reducing prolonged outdoor exertion.";
  if(v<=150) return "Sensitive groups (asthma, heart conditions, children) should limit prolonged outdoor exertion.";
  if(v<=200) return "Everyone may experience effects. Consider wearing a mask outdoors and limiting exercise.";
  return "Health warning: avoid outdoor exertion. Keep windows closed and use an air purifier if possible.";
}

/* ============ SEARCH ============ */
let searchDebounce;
document.getElementById('searchInput').addEventListener('input', (e)=>{
  clearTimeout(searchDebounce);
  const q = e.target.value.trim();
  if(q.length<2){ document.getElementById('searchResults').innerHTML=''; return; }
  searchDebounce = setTimeout(()=>doSearch(q), 320);
});
async function doSearch(q){
  document.getElementById('searchResults').innerHTML = `<div class="shimmer" style="height:52px;border-radius:16px;margin-bottom:8px;"></div>`.repeat(3);
  try{
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=en&format=json`);
    const data = await res.json();
    if(!data.results){ document.getElementById('searchResults').innerHTML = `<div style="padding:14px;color:var(--paper-soft);font-size:13.5px;">No cities found.</div>`; return; }
    document.getElementById('searchResults').innerHTML = data.results.map(r=>{
      const region = [r.admin1, r.country].filter(Boolean).join(', ');
      const cn = r.name.replace(/"/g,''), cr = region.replace(/"/g,'');
      return `<div class="result-row glass" onclick='selectCity(${r.latitude},${r.longitude},"${cn}","${cr}")'>
        <div><div class="name">${r.name}</div><div class="region">${region}</div></div>
        <div class="add ${isFavorited(cn)?'on':''}" onclick='event.stopPropagation();quickFavorite(${r.latitude},${r.longitude},"${cn}","${cr}",this)'>${isFavorited(cn)?'✓':'＋'}</div>
      </div>`;
    }).join('');
  }catch(e){ document.getElementById('searchResults').innerHTML = `<div style="padding:14px;color:var(--paper-soft);font-size:13.5px;">Search failed. Check connection.</div>`; }
}
function selectCity(lat, lon, name, region){
  state.history = [{lat,lon,name,region}, ...state.history.filter(h=>h.name!==name)].slice(0,6);
  saveHistory();
  renderHistory();
  document.getElementById('searchInput').value='';
  document.getElementById('searchResults').innerHTML='';
  toast(`Loading ${name}…`);
  fetchWeather(lat,lon,name,region);
  go('home');
}
function renderHistory(){
  document.getElementById('searchHistory').innerHTML = state.history.length ? state.history.map(h=>`
    <div class="result-row glass" onclick='selectCity(${h.lat},${h.lon},"${h.name}","${h.region}")'>
      <div><div class="name">${h.name}</div><div class="region">${h.region}</div></div>
      <div class="add ${isFavorited(h.name)?'on':''}" onclick='event.stopPropagation();quickFavorite(${h.lat},${h.lon},"${h.name}","${h.region}",this)'>${isFavorited(h.name)?'✓':'＋'}</div>
    </div>`).join('') : `<div style="padding:8px 4px;color:var(--paper-soft);font-size:13px;">No recent searches yet.</div>`;
}

/* ============ FAVORITES ============ */
function isFavorited(name){ return state.favorites.some(f=>f.name===name); }
function syncFavBtn(){
  const btn = document.getElementById('favBtn');
  if(!btn) return;
  btn.classList.toggle('on', isFavorited(state.name));
}
function quickFavorite(lat, lon, name, region, el){
  if(isFavorited(name)){ toast(`${name} is already in favorites`); return; }
  state.favorites.push({lat, lon, name, region});
  saveFavorites();
  toast(`${name} added to favorites`);
  if(el){ el.classList.add('on'); el.textContent='✓'; }
  syncFavBtn();
  if(document.getElementById('screen-favorites').classList.contains('active')) renderFavorites();
}
function toggleFavoriteCurrent(){
  if(!state.current){ toast('Still loading weather…'); return; }
  const idx = state.favorites.findIndex(f=>f.name===state.name);
  if(idx>-1){
    state.favorites.splice(idx,1);
    toast(`${state.name} removed from favorites`);
  } else {
    state.favorites.push({lat:state.lat, lon:state.lon, name:state.name, region:state.region});
    toast(`${state.name} added to favorites`);
  }
  saveFavorites();
  syncFavBtn();
  if(document.getElementById('screen-favorites').classList.contains('active')) renderFavorites();
}
function addFavorite(){
  if(!state.current) return;
  if(state.favorites.find(f=>f.name===state.name)){ toast('Already in favorites'); return; }
  state.favorites.push({lat:state.lat, lon:state.lon, name:state.name, region:state.region});
  saveFavorites();
  toast(`${state.name} added to favorites`);
  syncFavBtn();
  renderFavorites();
}
async function renderFavorites(){
  const list = document.getElementById('favList');
  if(!state.favorites.length){
    list.innerHTML = `<div class="glass" style="padding:22px;border-radius:20px;text-align:center;color:var(--paper-soft);font-size:14px;">
      No favorite cities yet.<br><br>
      <button class="icon-btn" style="width:auto;padding:0 18px;display:inline-flex;" onclick="go('search')">＋ Add a city</button>
    </div>`;
    return;
  }
  list.innerHTML = state.favorites.map((f,i)=>`<div class="fav-card glass shimmer" data-i="${i}" style="height:78px;"></div>`).join('');
  for(let i=0;i<state.favorites.length;i++){
    const f = state.favorites[i];
    try{
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${f.lat}&longitude=${f.lon}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`);
      const w = await res.json();
      const info = codeInfo(w.current.weather_code, w.current.is_day);
      const el = list.querySelector(`[data-i="${i}"]`);
      el.classList.remove('shimmer');
      el.innerHTML = `
        <div onclick='selectCity(${f.lat},${f.lon},"${f.name}","${f.region}")' style="display:flex;align-items:center;gap:12px;flex:1;">
          ${smallIcon(info.t)}
          <div><div class="fav-name">${f.name}</div><div class="fav-time">${info.d}</div></div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="text-align:right;"><div class="fav-temp">${Math.round(w.current.temperature_2m)}°</div>
          <div class="fav-hl">H${Math.round(w.daily.temperature_2m_max[0])}° L${Math.round(w.daily.temperature_2m_min[0])}°</div></div>
          <div class="icon-btn" onclick='removeFavorite(${i});event.stopPropagation()' style="width:30px;height:30px;">✕</div>
        </div>`;
    }catch(e){}
  }
}
function removeFavorite(i){ state.favorites.splice(i,1); saveFavorites(); syncFavBtn(); renderFavorites(); toast('Removed'); }

/* ============ AI ASSISTANT ============ */
const quickQuestions = [
  "Will it rain today?", "Do I need an umbrella?", "Should I wear a jacket?",
  "Good day for cycling?", "How's the air quality?", "Best time for a run?"
];
function renderAssistant(){
  document.getElementById('quickQ').innerHTML = quickQuestions.map(q=>`<button onclick='askAI("${q}")'>${q}</button>`).join('');
  if(!document.getElementById('chatLog').dataset.init){
    document.getElementById('chatLog').innerHTML = `<div class="chat-msg ai glass">Hi, I'm Aura. Ask me anything about ${state.name}'s weather — I'm looking at live conditions right now.</div>`;
    document.getElementById('chatLog').dataset.init='1';
  }
}
function askAI(q){
  const log = document.getElementById('chatLog');
  log.insertAdjacentHTML('beforeend', `<div class="chat-msg user glass">${q}</div>`);
  const answer = answerFor(q);
  setTimeout(()=>{
    log.insertAdjacentHTML('beforeend', `<div class="chat-msg ai glass fade-in">${answer}</div>`);
    log.scrollTop = log.scrollHeight+400;
    document.getElementById('screen-assistant').scrollTo({top:9999,behavior:'smooth'});
  }, 380);
}
function answerFor(q){
  const c = state.current, d = state.daily;
  if(!c) return "I'm still loading live weather data — try again in a moment.";
  const rain = d.precipitation_probability_max[0];
  const t = c.temperature_2m, wind = c.wind_speed_10m, uv = c.uv_index||0;
  const aqi = state.aqi ? Math.round(state.aqi.us_aqi) : null;
  const ql = q.toLowerCase();
  if(ql.includes('rain')) return rain>50 ? `Yes — there's a ${rain}% chance of rain in ${state.name} today. I'd plan indoor backups.` : `Unlikely — only a ${rain}% chance of rain today. Should stay fairly dry.`;
  if(ql.includes('umbrella')) return rain>40 ? `I'd bring one — ${rain}% rain probability today.` : `Should be safe without one — rain chance is just ${rain}%.`;
  if(ql.includes('jacket')) return t<18 ? `Yes, it's ${Math.round(t)}° and feels like ${Math.round(c.apparent_temperature)}° — a light jacket will keep you comfortable.` : `Not necessary — it's a mild ${Math.round(t)}° right now.`;
  if(ql.includes('cycling') || ql.includes('run') || ql.includes('outdoor')) {
    if(rain>50) return `Not ideal — ${rain}% rain chance and wind at ${Math.round(wind)} km/h. Maybe wait a few hours.`;
    if(uv>=7) return `Doable, but UV is high (${Math.round(uv)}) — go early morning or evening and wear sunscreen.`;
    return `Great conditions — ${Math.round(t)}°, low rain risk, and wind around ${Math.round(wind)} km/h.`;
  }
  if(ql.includes('air') || ql.includes('aqi')) return aqi!=null ? `Air quality is ${aqiLabel(aqi)} (US AQI ${aqi}). ${healthTip(aqi)}` : `Air quality data isn't available for this location right now.`;
  if(ql.includes('best time')) {
    const idxs = state.hourly.precipitation_probability.map((p,i)=>({p,i})).slice(0,16).sort((a,b)=>a.p-b.p);
    const best = idxs[0];
    return `Around ${fmtHour(state.hourly.time[best.i])} looks best — lowest rain chance (${best.p}%) in the next 16 hours.`;
  }
  return `Right now it's ${Math.round(t)}° and ${codeInfo(c.weather_code,c.is_day).d.toLowerCase()} in ${state.name}, with ${rain}% chance of rain today.`;
}
document.addEventListener('keydown', e=>{});

/* ============ INIT / GEOLOCATION ============ */
function initLocation(){
  if(navigator.geolocation){
    navigator.geolocation.getCurrentPosition(async pos=>{
      const {latitude, longitude} = pos.coords;
      try{
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&language=en&format=json`);
        const data = await res.json();
        const r = data.results && data.results[0];
        const name = r ? r.name : 'My location';
        const region = r ? [r.admin1,r.country].filter(Boolean).join(', ') : '';
        fetchWeather(latitude, longitude, name, region);
      }catch(e){ fetchWeather(latitude, longitude, 'My location',''); }
    }, ()=>{
      toast('Location unavailable — showing default city');
      fetchWeather(state.lat, state.lon, state.name, state.region);
    }, {timeout:6000});
  } else {
    fetchWeather(state.lat, state.lon, state.name, state.region);
  }
}
resize();
applyTheme('clear-day');
initLocation();
renderHistory();