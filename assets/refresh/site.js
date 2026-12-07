(() => {
 const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('#main-nav');
 function closeMenu(){toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Otwórz menu');nav.classList.remove('is-open');}
 toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Zamknij menu':'Otwórz menu');nav.classList.toggle('is-open',open);});
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){closeMenu();toggle.focus();}});
 document.addEventListener('click',e=>{if(!e.target.closest('.header-inner'))closeMenu();});
 window.addEventListener('resize',()=>{if(window.innerWidth>800)closeMenu();});
 document.querySelector('#year').textContent=String(new Date().getFullYear());
 const key='dacar-cookie-choice-v1',panel=document.querySelector('#cookie-panel');let loaded=false,choice=null;
 try{choice=localStorage.getItem(key);}catch{}
 function loadOptional(){if(loaded){window.gtag?.('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});return;}loaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};window.gtag('js',new Date());window.gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});window.gtag('config','AW-11197832075');const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id=AW-11197832075';document.head.append(script);}
 if(choice==='optional')loadOptional();if(!['necessary','optional'].includes(choice))panel.hidden=false;
 panel.querySelectorAll('[data-consent]').forEach(button=>button.addEventListener('click',()=>{choice=button.dataset.consent;try{localStorage.setItem(key,choice);}catch{}panel.hidden=true;if(choice==='optional')loadOptional();else if(loaded){window.gtag?.('consent','update',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});}}));
 document.querySelector('#cookie-settings').addEventListener('click',()=>{panel.hidden=false;panel.querySelector('[data-consent]').focus();});
})();
