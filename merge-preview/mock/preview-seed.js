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
    if(P.get('sess')){
      var L=[['ex_barbell_bench_press','Barbell Bench Press',60],['ex_barbell_back_squat','Barbell Back Squat',80],['ex_deadlift','Deadlift',100],['ex_bent_over_row','Bent Over Barbell Row',50],['ex_dumbbell_shoulder_press','Dumbbell Shoulder Press',18],['ex_leg_curl','Leg Curl',35]];
      var out=[],now=new Date();
      function st(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
      [1,3,5,8,10,13,16,19,23,27,33,40,47,55,62,70].forEach(function(ago,i){
        var d=new Date(now.getTime()-ago*86400000), ex=[], vol=0, sets=0, top=0;
        [i%6,(i+2)%6,(i+4)%6].forEach(function(k){var w=L[k][2]+Math.max(0,10-ago/7)*2;var s4=[[w,10],[w,8],[w+5,6]];ex.push({lib:L[k][0],k:'k'+k,n:L[k][1],s:s4});s4.forEach(function(p){vol+=p[0]*p[1];top=Math.max(top,p[0]);});sets+=3;});
        out.push({id:'ss_'+ago,date:st(d),day:null,session:0,title:'',start:d.toISOString(),end:d.toISOString(),dur:3000+i*60,ex:ex,vol:Math.round(vol),top:top,sets:sets,pain:null,note:'',src:'app'});
      });
      s['progress/'+e]={sessions:out};
    }
  window.__seed=s;
})();
