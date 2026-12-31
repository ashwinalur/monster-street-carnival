/* ---------- ads: only in the iPhone/iPad app, never on the web page ----------
   Set up for young children (COPPA and App Store 2.5.18):
   - every request is tagged child-directed and under the age of consent, so Google sends no
     advertising ID, shows no personalized or remarketing ads, and calls no third-party trackers;
   - the highest ad content rating is G; the app never asks for tracking permission;
   - a banner shows only on the midway, never over a game, the drawing board or a pop-up;
   - a full-screen ad comes only between games, after 5 minutes of play, at most every 5 minutes;
   - grown-ups can report an ad from the grown-ups corner.
   Until real AdMob ad unit IDs are filled in below, Google's public test ads are used. */
const AD={
  testing:true, // set to false only with your own ad unit IDs below
  banner:'',    // AdMob iOS banner ad unit ID, like ca-app-pub-0000000000000000/0000000000
  inter:'',     // AdMob iOS interstitial ad unit ID
  report:'',    // email address for "Report an ad", also used on the privacy page
  privacy:'https://ashwinalur.github.io/monster-street-carnival/privacy.html',
  every:300,    // seconds of play between full-screen ads, and before the first one
};
const TEST_ID={banner:'ca-app-pub-3940256099942544/2934735716',inter:'ca-app-pub-3940256099942544/4411468910'};
const Ads=(()=>{
  const cap=window.Capacitor,native=!!(window.NATIVE&&cap?.isNativePlatform?.());
  let A=null,ready=false,bannerOn=false,interReady=false,lastAd=0,lastScreen='',showing=false;
  const id=k=>AD.testing||!AD[k]?TEST_ID[k]:AD[k],opt=k=>({adId:id(k),isTesting:AD.testing,npa:true});
  const pad=h=>{document.body.style.paddingBottom=h?h+'px':''};
  async function init(){
    if(!native)return;
    try{A=cap.registerPlugin?cap.registerPlugin('AdMob'):cap.Plugins?.AdMob;if(!A)return;
      await A.initialize({tagForChildDirectedTreatment:true,tagForUnderAgeOfConsent:true,maxAdContentRating:'General'});
      A.addListener('bannerAdSizeChanged',s=>pad(bannerOn?s?.height:0));
      A.addListener('interstitialAdShowed',()=>{showing=true;if(AC)AC.suspend();try{speechSynthesis.cancel()}catch(e){}});
      A.addListener('interstitialAdDismissed',()=>{showing=false;interReady=false;if(AC&&!document.hidden)AC.resume().catch(()=>{});back();load()});
      A.addListener('interstitialAdFailedToShow',()=>{showing=false;interReady=false;back();load()});
      ready=true;load();screen(lastScreen||'midway')}catch(e){ready=false}}
  function load(){if(!ready||interReady)return;A.prepareInterstitial(opt('inter')).then(()=>{interReady=true}).catch(()=>{})}
  function banner(on){if(!ready||on===bannerOn)return;bannerOn=on;
    if(on)A.showBanner({...opt('banner'),adSize:'ADAPTIVE_BANNER',position:'BOTTOM_CENTER',margin:0}).catch(()=>{bannerOn=false});
    else{A.hideBanner().catch(()=>{});pad(0)}}
  /* called on every screen change */
  function screen(sid){const was=lastScreen;lastScreen=sid;if(!ready)return;
    const home=sid==='midway';
    if(home&&G[was]&&!closing&&interReady&&!showing&&playSec>=AD.every&&playSec-lastAd>=AD.every){lastAd=playSec;showing=true;banner(false);A.showInterstitial().catch(()=>{showing=false;interReady=false;back();load()});return}
    banner(home&&!closing&&over.hidden)}
  const back=()=>{if(lastScreen==='midway'&&over.hidden)banner(!closing)};
  /* pop-ups cover the midway, so the banner steps aside while one is open */
  function cover(open){if(ready&&!showing&&lastScreen==='midway')banner(!open&&!closing)}
  function report(){if(!AD.report)return;location.href='mailto:'+AD.report+'?subject='+encodeURIComponent('Monster Street Carnival: report an ad')+'&body='+encodeURIComponent('Please describe the ad (what it showed, and when you saw it):\n\n')}
  return{native,init,screen,cover,report,get on(){return ready}}})();
