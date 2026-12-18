(() => {
const root=document.querySelector('#walks');
if(!root||!window.storiesWalks)return;
const assets=new URL('../',document.currentScript.src);
const routes=window.storiesWalks;
const hu=document.documentElement.lang==='hu';
const main=root.querySelector('.atlas');
const dialog=root.querySelector('dialog');
const photos={
  "0": [
    "Budapest Szent Istvan Bazilika R01.jpg",
    "https://commons.wikimedia.org/wiki/File:Budapest_Szent_Istvan_Bazilika_R01.jpg",
    "Marc Ryckaert (MJJR)",
    "CC BY 3.0",
    "https://creativecommons.org/licenses/by/3.0"
  ],
  "5b": [
    "Dohany Street Synagogue Interior Nave.jpg",
    "https://commons.wikimedia.org/wiki/File:Dohany_Street_Synagogue_Interior_Nave.jpg",
    "Jgrec4",
    "CC BY-SA 4.0",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "14b": [
    "Budapest, Gozsdu Udvar, 2.jpg",
    "https://commons.wikimedia.org/wiki/File:Budapest,_Gozsdu_Udvar,_2.jpg",
    "Christo",
    "CC BY-SA 4.0",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "1": [
    "Gresham Palace - Stierch 01.jpg",
    "https://commons.wikimedia.org/wiki/File:Gresham_Palace_-_Stierch_01.jpg",
    "Sarah Stierch",
    "CC BY 4.0",
    "https://creativecommons.org/licenses/by/4.0"
  ],
  "12": [
    "Hungarian Parliament Building from across the Danube, 2025-01-11.jpg",
    "https://commons.wikimedia.org/wiki/File:Hungarian_Parliament_Building_from_across_the_Danube,_2025-01-11.jpg",
    "Kilyann Le Hen",
    "CC BY 4.0",
    "https://creativecommons.org/licenses/by/4.0"
  ],
  "10": [
    "Irodaház (468. számú műemlék).jpg",
    "https://commons.wikimedia.org/wiki/File:Irodah%C3%A1z_(468._sz%C3%A1m%C3%BA_m%C5%B1eml%C3%A9k).jpg",
    "Kontiki",
    "CC BY-SA 2.5 hu",
    "https://creativecommons.org/licenses/by-sa/2.5/hu/deed.en"
  ],
  "9": [
    "Karolyi-kert.jpg",
    "https://commons.wikimedia.org/wiki/File:Karolyi-kert.jpg",
    "Czimmy at Hungarian Wikipedia",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ],
  "8": [
    "Liszt Ferenc Zeneművészeti Egyetem 2013-ban felújított homlokzata.JPG",
    "https://commons.wikimedia.org/wiki/File:Liszt_Ferenc_Zenem%C5%B1v%C3%A9szeti_Egyetem_2013-ban_fel%C3%BAj%C3%ADtott_homlokzata.JPG",
    "Thaler",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ],
  "2": [
    "Little-Princess-Budapest.jpg",
    "https://commons.wikimedia.org/wiki/File:Little-Princess-Budapest.jpg",
    "misibacsi",
    "CC BY-SA 4.0",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "6": [
    "Opera blue.jpg",
    "https://commons.wikimedia.org/wiki/File:Opera_blue.jpg",
    "Snóbli Iván",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ],
  "4": [
    "Rumbach zsinagoga P8050091.jpg",
    "https://commons.wikimedia.org/wiki/File:Rumbach_zsinagoga_P8050091.jpg",
    "Original uploader was Misibacsi at hu.wikipedia",
    "CC BY-SA 3.0",
    "http://creativecommons.org/licenses/by-sa/3.0/"
  ],
  "13": [
    "Shoes Danube Promenade IMGP1297.jpg",
    "https://commons.wikimedia.org/wiki/File:Shoes_Danube_Promenade_IMGP1297.jpg",
    "Nikodem Nijaki",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ],
  "5": [
    "Synagogue-Budapest.jpg",
    "https://commons.wikimedia.org/wiki/File:Synagogue-Budapest.jpg",
    "The original uploader was OsvátA at Hungarian Wikipedia.",
    "CC BY-SA 3.0",
    "http://creativecommons.org/licenses/by-sa/3.0/"
  ],
  "11b": [
    "Szimpla Kert Open-air Theater.jpg",
    "https://commons.wikimedia.org/wiki/File:Szimpla_Kert_Open-air_Theater.jpg",
    "JoshuaCrawford",
    "CC BY-SA 4.0",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "11": [
    "Szimpla Kert Trabant.jpg",
    "https://commons.wikimedia.org/wiki/File:Szimpla_Kert_Trabant.jpg",
    "JoshuaCrawford",
    "CC BY-SA 4.0",
    "https://creativecommons.org/licenses/by-sa/4.0"
  ],
  "15": [
    "Török bankhaz 01.JPG",
    "https://commons.wikimedia.org/wiki/File:T%C3%B6r%C3%B6k_bankhaz_01.JPG",
    "Brunner Attila",
    "CC BY-SA 3.0",
    "https://creativecommons.org/licenses/by-sa/3.0"
  ]
};
const tr = (en,magyar) => hu ? magyar : en;
const t = pair => pair[Number(hu)];
const hotel = [47.49957,19.05877];
const covers = ['river','5b',6,9,'11b',12];
const pictures = [[0,1,2,null],[4,null,null,5],[6,null,null,8],[15,10,9,null],['14b',null,11,null],[null,null,12,13]];
const stops = routes.flatMap((r,i)=>r.stops.map((s,j)=>({...s,photo:pictures[i][j],route:i,index:j})));
const end = s => s.path.at(-1);
const number = i => String(i+1).padStart(2,'0');
const stats = r => (r.metres/1000).toFixed(1).replace('.',tr('.',','))+' km   ·   '+r.minutes+tr(' min',' perc');
let map, filter = 'all';
function el(tag,cls='',text){
  const node=document.createElement(tag);
  node.className=cls;
  if(text!=null) node.textContent=text;
  return node;
}
function photo(file,alt=''){
  const img=el('img','photo');
  img.loading='lazy';
  img.src=new URL('photos/walks/'+file,assets);
  img.alt=alt;
  return img;
}
function button(label,fn,cls='pill'){
  const b=el('button',cls,label);
  b.onclick=fn;
  return b;
}
function arrow(symbol='→'){return el('span','arrow',symbol)}
function icon(symbol,label,fn){
  const b=button(symbol,fn,'circle');
  b.setAttribute('aria-label',label);
  b.title=label;
  return b;
}
function link(text,url,cls=''){
  const a=el('a',cls,text);
  a.href=url;
  return a;
}
function direction(label,points,cls=''){
  const query=new URLSearchParams({api:1,travelmode:'walking',origin:points[0],destination:points.at(-1)});
  if(points.length>2) query.set('waypoints',points.slice(1,-1).join('|'));
  const a=link(label+' ↗','https://www.google.com/maps/dir/?'+query,cls);
  a.target='_blank';
  a.rel='noopener';
  return a;
}
const credits=document.querySelector('#credits');
credits.hidden=false;
credits.onclick=()=>{
  dialog.replaceChildren(icon('×',tr('Close','Bezárás'),()=>dialog.close()),el('h2','',credits.textContent));
  dialog.append(el('p','','Stories Hotel · '+tr('Danube panorama','Dunai panoráma')));
  for(const id of new Set([...covers,...pictures.flat()].filter(id=>id!=null&&id!=='river'))){
    const [title,url,author,license,licenseUrl]=photos[id];
    const p=el('p');
    p.append(link(title,url),' · '+author+' · ',link(license,licenseUrl),' · Wikimedia Commons');
    dialog.append(p);
  }
  dialog.append(el('p','',tr('Images are cropped to fit. Overview thumbnails use a warm tint.','A képeket méretre vágtuk. Az előnézeti képek meleg színezést kaptak.')));
  dialog.showModal();
};
const placesLabel=tr('All places','Összes hely');
const walksLabel=tr('Walks','Séták');
function heading(title,action){
  const row=el('div','row');
  row.append(el('h2','',title),action);
  return row;
}
function placesButton(){return button(placesLabel,()=>navigate('places',filter),'plain')}
function walkLink(i,cls){
  const a=guideLink('',cls,routes[i].id);
  const caption=el('div','caption');
  caption.append(el('strong','',t(routes[i].title)),el('small','',stats(routes[i])));
  a.append(photo('thumb-'+covers[i]+'.webp'),caption,arrow('↗'));
  return a;
}
// One small paper label for every circle on the map. It sits against its circle,
// on whichever side leaves the other circles and the zoom buttons uncovered.
function captions(area,panel){
  const label=el('div','tag');
  label.setAttribute('aria-hidden','true');
  main.append(label);
  let active;
  function clear(){
    if(!active)return;
    active.dot.classList.remove('named');
    active.row?.classList.remove('previewing');
    active=null;
    label.classList.remove('on');
  }
  map.on('movestart resize click',clear);
  function place(dot){
    const box=area.getBoundingClientRect();
    const spot=r=>({x:r.left-box.left+r.width/2,y:r.top-box.top+r.height/2,rx:r.width/2,ry:r.height/2});
    const {x,y}=spot(dot.getBoundingClientRect());
    const left=box.width>800?panel.getBoundingClientRect().right-box.left:0;
    if(x<left||x>box.width||y<0||y>box.height)return false;
    // Fit the paper to the text: a wrapped title would otherwise keep the full width.
    const text=document.createRange();
    const textWidth=node=>{text.selectNodeContents(node);return text.getBoundingClientRect().width};
    label.style.width='';
    label.style.maxWidth=Math.min(340,box.width-left-24)+'px';
    label.style.width=Math.ceil(Math.max(...Array.from(label.children,textWidth)))+39+'px';
    const w=label.offsetWidth,h=label.offsetHeight,gap=30;
    const slide=Math.max(left+12,Math.min(x-w/2,box.width-w-12));
    const sides=[
      {side:'above',l:slide,t:y-gap-h},
      {side:'below',l:slide,t:y+gap},
      {side:'right',l:x+gap,t:y-h/2},
      {side:'left',l:x-gap-w,t:y-h/2}
    ].filter(s=>s.l>=left+12&&s.l+w<=box.width-12&&s.t>=12&&s.t+h<=box.height-26);
    const taken=[...area.querySelectorAll('.pin,.leaflet-control-zoom')].filter(n=>n!==dot).map(n=>spot(n.getBoundingClientRect()));
    const covered=s=>taken.filter(o=>o.x+o.rx>s.l-2&&o.x-o.rx<s.l+w+2&&o.y+o.ry>s.t-2&&o.y-o.ry<s.t+h+2).length;
    const best=sides.sort((a,b)=>covered(a)-covered(b))[0];
    if(!best)return false;
    label.dataset.side=best.side;
    label.style.left=Math.round(best.l)+'px';
    label.style.top=Math.round(best.t)+'px';
    label.style.setProperty('--tip',Math.max(16,Math.min(w-16,x-best.l))+'px');
    return true;
  }
  function add(marker,title,detail,row){
    const dot=marker.getElement();
    function show(){
      if(active?.dot===dot)return;
      clear();
      label.replaceChildren(el('div','ink',title),el('small','',detail));
      if(!place(dot))return;
      active={dot,row};
      dot.classList.add('named');
      row?.classList.add('previewing');
      label.classList.add('on');
    }
    for(const target of row?[dot,row]:[dot]){
      target.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')show()});
      target.addEventListener('focus',()=>{if(target.matches(':focus-visible'))show()});
      for(const type of ['pointerleave','blur'])target.addEventListener(type,()=>{if(active?.dot===dot)clear()});
      target.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
    }
    return show;
  }
  return {add,clear};
}
function mapView(i,places){
  main.className='atlas';
  const area=el('div','map'),panel=el('section','panel');
  area.id='neighMap';
  area.setAttribute('role','region');
  area.setAttribute('aria-label',tr('Walking map of Pest','Pest sétatérképe'));
  main.append(area,panel);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(window.L){
    map=L.map(area,{
      zoomAnimation:!reduce,fadeAnimation:!reduce,zoomSnap:0.1,
      scrollWheelZoom:false,zoomControl:false
    }).setView(hotel,14);
    L.control.zoom({position:'topright'}).addTo(map);
    // Load only the fitted area, and only when the guide approaches the viewport.
    const tiles=new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting))return;
      tiles.disconnect();
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png?key=cb1_59dp_1_81d3668096031e551f337825', {
        subdomains: 'abcd', maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · CARTO · OSRM'
      }).addTo(map);
    },{rootMargin:'300px'});
    tiles.observe(area);
    map.on('unload',()=>tiles.disconnect());
  }else{
    main.classList.add('no-map');
    area.hidden=true;
  }
  const layer=map && L.layerGroup().addTo(map);
  let bounds;
  function fit(){
    if(!map)return;
    panel.toggleAttribute('data-lenis-prevent',area.clientWidth>800);
    const left=area.clientWidth>800?panel.offsetWidth+54:0;
    map.fitBounds(bounds,{animate:false,paddingTopLeft:[left+30,area.clientWidth<=480&&i<0&&!places?78:35],paddingBottomRight:[35,40],maxZoom:16});
  }
  map?.on('resize',fit);
  const tags=map && captions(area,panel);
  function pin(pos,label,name,fn,cls=''){
    if(!map)return;
    const marker=L.marker(pos,{icon:L.divIcon({className:'pin '+cls,html:el('span','',label),iconSize:[40,40]})}).addTo(layer);
    marker.getElement().setAttribute('aria-label',name);
    if(fn){
      marker.on('click',fn);
      marker.getElement().addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){
          e.preventDefault();
          e.stopPropagation();
          if(!e.repeat)fn();
        }
      });
    }
    return marker;
  }
  function home(){
    const marker=pin(hotel,'S','Stories Hotel',null,'hotel');
    // A tap has no hover, so it opens the label too.
    if(marker)marker.on('click',tags.add(marker,'Stories Hotel','Király utca 26'));
  }
  home();
  if(i<0&&!places){
    panel.append(heading(tr('Six walks','Hat séta'),placesButton()));
    bounds=[hotel,...stops.map(end)];
    routes.forEach((r,j)=>{
      const row=walkLink(j,'line');
      const marker=pin(end(r.stops.at(-1)),j+1,t(r.title),()=>navigate('walk',r.id));
      if(marker)tags.add(marker,t(r.title),stats(r).replace(/\s+·\s+/,' · '),row);
      panel.append(row);
    });
    fit();
    return;
  }
  const back=guideLink('← '+walksLabel,'plain');
  const top=el('div','row');
  top.append(back);
  panel.append(top);
  const list=el('div','list');
  function stop(s,index){
    const detail=el('details'),summary=el('summary');
    summary.append(el('span','index',number(index)),el('b','',t(s.name)),el('span','expand','+'));
    detail.append(summary);
    if(s.photo!=null)detail.append(photo(s.photo+'.jpg',t(s.name)));
    const from=places||!s.index?hotel:end(routes[i].stops[s.index-1]);
    detail.append(el('small','',s.address+(places?'':' · '+s.metres+' m')),el('p','',t(s.note)),direction(tr('Directions','Útvonal'),[from,end(s)],'plain'));
    if(places)detail.append(guideLink(t(routes[s.route].label)+' →','plain',routes[s.route].id));
    list.append(detail);
    const marker=pin(end(s),index+1,t(s.name),()=>{
      detail.open=true;
      summary.focus({preventScroll:true});
      summary.scrollIntoView({block:'nearest'});
      if(innerWidth<=800)summary.scrollIntoView({block:'start'});
    });
    if(marker)tags.add(marker,t(s.name),s.address,summary);
    detail.ontoggle=()=>{
      if(!detail.isConnected)return;
      if(detail.open){
        list.querySelectorAll('details').forEach(d=>{if(d!==detail)d.open=false});
        panel.scrollTop+=summary.getBoundingClientRect().top-panel.getBoundingClientRect().top-15;
      }
      marker?.getElement()?.classList.toggle('active',detail.open);
      marker?.setZIndexOffset(detail.open?1000:0);
    };
  }
  if(places){
    const select=el('select');
    select.setAttribute('aria-label',tr('Filter places','Helyszínek szűrése'));
    const filters={all:['All','Mind'],gem:['Hidden gems','Rejtett kincsek'],sight:['Sights','Látnivalók'],cafe:['Cafés','Kávézók'],garden:['Gardens','Kertek'],night:['Evening','Este']};
    for(const [key,name] of Object.entries(filters)) select.add(new Option(t(name),key));
    select.value=filter;
    panel.append(heading(placesLabel,select),list);
    select.onchange=event=>{
      filter=select.value;
      if(event){
        history.replaceState(null,'',guideURL('places',filter));
        syncLanguages();
      }
      tags?.clear();
      layer?.clearLayers();
      home();
      list.replaceChildren();
      const shown=stops.filter(s=>filter==='all'||filter===s.tag);
      bounds=[hotel,...shown.map(end)];
      shown.forEach(stop);
      fit();
    };
    select.onchange();
  }else{
    const r=routes[i];
    const copy=button(tr('Copy link','Link másolása'),async()=>{
      try{await navigator.clipboard.writeText(location.href);copy.textContent=tr('Copied','Másolva')}
      catch{window.prompt(tr('Copy link','Link másolása'),location.href)}
    },'plain');
    top.append(copy);
    panel.append(el('h2','',t(r.title)),el('small','',stats(r)+'   ·   '+t(r.best)),el('p','',t(r.intro)),list);
    bounds=[hotel,...r.stops.flatMap(s=>s.path)];
    if(map)L.polyline(bounds,{color:'#146342',weight:4,interactive:false}).addTo(layer);
    stops.filter(s=>s.route===i).forEach(stop);
    const actions=el('div','actions');
    actions.append(direction('Google Maps',[hotel,...r.stops.map(end)],'pill'),direction(tr('Back to hotel','A szállodához'),[end(r.stops.at(-1)),hotel],'plain'));
    panel.append(actions);
    fit();
  }
}
function guideURL(key,value){
  const url=new URL(location.href);
  url.searchParams.delete('walk');
  url.searchParams.delete('places');
  if(key)url.searchParams.set(key,value);
  url.hash='walks';
  return url;
}
function guideLink(text,cls,id){
  const key=id?'walk':null;
  const a=link(text,guideURL(key,id),cls);
  a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    e.stopPropagation();
    navigate(key,id);
  };
  return a;
}
function syncLanguages(){
  document.querySelectorAll('a[hreflang][href*="neighbourhood"]').forEach(a=>{
    const url=new URL(a.href);
    url.search=location.search;
    url.hash=location.hash;
    a.href=url;
  });
}
function navigate(key,value){
  history.pushState(null,'',guideURL(key,value));
  render();
  main.focus({preventScroll:true});
  if(window.__lenis)window.__lenis.scrollTo(root,{immediate:true,offset:-88});
  else root.scrollIntoView();
}
function render(){
  map?.remove();
  map=null;
  main.replaceChildren();
  const params=new URLSearchParams(location.search);
  const category=params.get('places');
  if(category)filter=stops.some(s=>s.tag===category)?category:'all';
  const i=routes.findIndex(r=>r.id===params.get('walk'));
  mapView(i,params.has('places'));
  syncLanguages();
}
window.addEventListener('popstate',render);
window.addEventListener('hashchange',syncLanguages);
render();
})();
