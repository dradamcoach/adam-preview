/* Preview-only: demo account data and iPhone-app switch (?ios=1). Not part of the site. */
(function(){
  var P=new URLSearchParams(location.search), e=(P.get('as')||'').toLowerCase();
  if(P.get('ios')==='1'){window.Capacitor={getPlatform:function(){return'ios';},isNativePlatform:function(){return true;},Plugins:{}};}
  try{ if(P.get('lang')) localStorage.setItem('adam-lang',P.get('lang')); }catch(x){}
  var s={};
  if(e && P.get('coach')){
    s['providers/'+e]={email:e,name:'مدرب تجريبي',specialty:'coach',specialties:['coach'],approved:true};
    var now=Date.now(), iso=function(d){return new Date(now-d*86400000).toISOString();};
    var st=function(d){var x=new Date(now-d*86400000);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
    [['sara@demo.test','سارة محمود',0,1,'female'],['omar@demo.test','عمر خالد',2,null,'male'],['mona@demo.test','منى علي',5,6,'female'],['karim@demo.test','كريم حسن',12,15,'male'],['youssef@demo.test','يوسف سمير',null,null,'male']].forEach(function(c){
      s['clients/'+c[0]]={email:c[0],name:c[1],coachEmail:e,onboarded:true,gender:c[4],sport:'football',createdAt:'2026-11-20',lastActiveAt:c[2]==null?'':iso(c[2])};
      if(c[3]!=null) s['progress/'+c[0]]={sessions:[{id:'ss1',date:st(c[3]),vol:3000,sets:9,ex:[],dur:2400}]};
    });
  } else if(e && P.get('company')){
    var ck=P.get('company'); s['companies/'+e]={email:e,name:P.get('name')||({gym:'جيم النخبة',club:'نادي الشروق الرياضي',store:'متجر القوة'})[ck]||'شركة تجريبية',kind:ck,active:true,contact:''};
  } else if(e){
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

/* preview only: ?amdemo=1 opens the video-analysis sheet with a sample result (no real video) */
(function () {
  if (!/[?&]amdemo=1/.test(location.search)) return;
  var mk = function (n, v) { return { n: n, vUp: v, vDown: v * 0.8, tUp: 0.9, tDown: 1.2, rom: 0.42, tilt: 2.1, elbowTop: 162, elbowBottom: 78, shoulder: 1.4, barShoulder: 0.06, iStart: 0, iEnd: 1, iTop: 0, iBottom: 1 }; };
  var reps = [mk(1, 0.52), mk(2, 0.5), mk(3, 0.47), mk(4, 0.45)];
  var fake = { ok: true, reliable: true, score: 84, reps: reps, fullStretch: 4, romAvg: 0.42, vUp: 0.485, vDown: 0.39, dropPct: 13.5, frames: 180, elbowTop: 162, elbowBottom: 78, tiltAvg: 2.1, tiltSd: 0.6, barShoulderAvg: 0.06, shoulderAvg: 1.4, allFrames: [], videoDur: 14, videoUrl: '' };
  var tries = 0;
  var t = setInterval(function () {
    tries++;
    if (window.ADAM_ANALYSIS && document.querySelector('#adam-v2')) {
      clearInterval(t);
      setTimeout(function () {
        var host = window.ADAM_ANALYSIS.open({});
        var res = host.querySelector('.am-res'); host.querySelector('.am-intro').hidden = /[?&]amintro=1/.test(location.search) ? false : true;
        if (!/[?&]amintro=1/.test(location.search)) { res.hidden = false; res.innerHTML = window.ADAM_ANALYSIS.report(fake); window.ADAM_ANALYSIS.wire(res, fake); }
      }, 1500);
    }
    if (tries > 60) clearInterval(t);
  }, 500);
})();
