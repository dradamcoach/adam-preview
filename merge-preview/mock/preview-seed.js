/* Preview-only: demo account data and iPhone-app switch (?ios=1). Not part of the site. */
(function(){
  var P=new URLSearchParams(location.search), e=(P.get('as')||'').toLowerCase();
  if(P.get('ios')==='1'){window.Capacitor={getPlatform:function(){return'ios';},isNativePlatform:function(){return true;},Plugins:{}};}
  try{ if(P.get('lang')) localStorage.setItem('adam-lang',P.get('lang')); }catch(x){}
  var s={};
  if(e){
    s['clients/'+e]={email:e,name:P.get('name')||'أحمد العناني',onboarded:true,gender:(P.get('g')==='f'?'female':'male'),sport:'football',goal:'muscle',lang:P.get('lang')||'ar',trialStartedAt:null,createdAt:'2026-12-01'};
    if(P.get('full')){
      s['workouts/'+e]={week:[{name:'صدر وكتف',sections:{main:[{name:'Bench Press',en:'Bench Press',sets:4,reps:'10'},{name:'Shoulder Press',en:'Shoulder Press',sets:3,reps:'12'}]}},{},{},{},{},{},{}]};
    }
  }
  window.__seed=s;
})();
