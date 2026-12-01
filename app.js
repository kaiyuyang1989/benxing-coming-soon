const copy={
  en:{title:'Essence Therapy · A new website is taking shape',description:'The new website for Michel Claeys / MiShan is in preparation.',eyebrow:'MICHEL CLAEYS · MISHAN 米杉',status:'Website in preparation',hero:'A new space<br>is taking shape.',body:'We are preparing a clear, considered home for Michel Claeys’ work in Essence Therapy, dream work and emotional education.',soon:'Coming soon.',headerAccess:'Staff preview',accessLabel:'FOR THE TEAM',accessButton:'Enter staff preview',accessNote:'A password is required to view the website in progress.'},
  zh:{title:'本性治疗 · 官网正在筹备中',description:'米杉老师的本性治疗、梦工作与情商教育网站正在筹备。',eyebrow:'米杉 · MICHEL CLAEYS',status:'官网筹备中',hero:'一处新的相遇，<br>正在发生。',body:'米杉老师关于本性治疗、梦工作与情商教育的资料，正在整理为一处清晰、可深入阅读的网站。',soon:'敬请期待。',headerAccess:'内测入口',accessLabel:'工作人员',accessButton:'进入内测网站',accessNote:'内测网站需要输入访问口令。'},
  fr:{title:'Essence Therapy · Un nouvel espace se prépare',description:'Le nouveau site de Michel Claeys / MiShan est en préparation.',eyebrow:'MICHEL CLAEYS · MISHAN 米杉',status:'Site en préparation',hero:'Un nouvel espace<br>se prépare.',body:'Nous préparons un site clair et approfondi autour du travail de Michel Claeys : la Thérapie du Moi essentiel, les rêves et l’éducation émotionnelle.',soon:'À bientôt.',headerAccess:'Accès équipe',accessLabel:'POUR L’ÉQUIPE',accessButton:'Accéder au site en prévisualisation',accessNote:'Un mot de passe est nécessaire pour accéder au site en cours de préparation.'}
};
function setLanguage(lang){
  const c=copy[lang]||copy.en;
  document.documentElement.lang=lang==='zh'?'zh-CN':lang;
  document.title=c.title;
  document.querySelector('meta[name="description"]').content=c.description;
  document.querySelector('[data-copy="eyebrow"]').textContent=c.eyebrow;
  document.querySelector('[data-copy="status"]').textContent=c.status;
  document.querySelector('[data-copy="title"]').innerHTML=c.hero;
  document.querySelector('[data-copy="description"]').textContent=c.body;
  for(const key of ['soon','headerAccess','accessLabel','accessButton','accessNote'])document.querySelector(`[data-copy="${key}"]`).textContent=c[key];
  for(const button of document.querySelectorAll('[data-language]'))button.setAttribute('aria-pressed',String(button.dataset.language===lang));
  const url=new URL(window.location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
}
for(const button of document.querySelectorAll('[data-language]'))button.addEventListener('click',()=>setLanguage(button.dataset.language));
const requested=new URLSearchParams(window.location.search).get('lang');if(copy[requested])setLanguage(requested);
