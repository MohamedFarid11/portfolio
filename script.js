(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Preloader (CSS animation is the no-JS fallback)
  var preloader = document.getElementById('preloader');
  if (preloader) {
    window.setTimeout(function () {
      preloader.classList.add('done');
      window.setTimeout(function () { preloader.remove(); }, 600);
    }, 1250);
  }

  // Mobile nav
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Smooth anchor navigation (works even if default jump is blocked)
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href');
      if (id.length > 1) {
        var target = document.querySelector(id);
        if (target) {
          event.preventDefault();
          if (menu) menu.classList.remove('open');
          if (toggle) toggle.setAttribute('aria-expanded', 'false');
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Scroll reveal
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  // Active nav link
  var navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
  var sections = [];
  navLinks.forEach(function (link) {
    var target = document.querySelector(link.getAttribute('href'));
    if (target) sections.push({ link: link, target: target });
  });
  if ('IntersectionObserver' in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          sections.forEach(function (item) {
            item.link.classList.toggle('active', item.target === entry.target);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (item) { navObserver.observe(item.target); });
  }

  // Back to top
  var toTop = document.querySelector('.to-top');
  if (toTop) {
    var onScroll = function () {
      toTop.classList.toggle('show', window.scrollY > 700);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // CV download (blob, works on iOS Safari)
  document.querySelectorAll('[data-cv-download]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      fetch('cv-data.txt').then(function (r) { return r.text(); }).then(function (b64) {
        var bin = atob(b64.trim());
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        var url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        var a = document.createElement('a');
        a.href = url; a.download = 'Mohamed-Farid-CV.pdf';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      });
    });
  });



  // Build-in animation: cursors assemble every section like a live team
  (function(){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var colors=['#e85d26','#0f766e','#d97706','#2563eb','#db2777','#7c3aed','#0891b2','#65a30d'];
    var names=['MF','Dev','UI','Code','Design','AI','Web','Pro'];
    var cursors=[];
    for(var c=0;c<8;c++){
      var cur=document.createElement('div');cur.className='build-cursor';
      cur.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="'+colors[c]+'" stroke="#fff" stroke-width="1.6"/></svg><span style="background:'+colors[c]+'">'+names[c]+'</span>';
      cur.style.left=(5+c*12)+'vw';cur.style.top=(70+(c%3)*8)+'vh';
      document.body.appendChild(cur);cursors.push(cur);
    }
    var ci=0;
    function assemble(els){
      els.forEach(function(el,i){
        var r=el.getBoundingClientRect();
        var cur=cursors[ci++%cursors.length];
        cur.style.opacity='1';
        cur.style.left=(r.left+r.width/2-10)+'px';
        cur.style.top=(window.scrollY+r.top+Math.min(r.height/2,120)-10)+'px';
        setTimeout(function(){el.classList.add('built');},500+i*240);
      });
    }
    var hero=document.querySelector('.hero');
    if(hero){
      var ht=hero.querySelectorAll('.badge,.hero-name,.hero-portrait,.signature,.hero-role,.hero-lead,.hero-actions,.socials');
      ht.forEach(function(el){el.classList.add('build-item');});
      setTimeout(function(){assemble([].slice.call(ht));},1450);
    }
    var sections=document.querySelectorAll('section:not(.hero)');
    sections.forEach(function(sec){
      var items=sec.querySelectorAll('.section-head,.project,.row-static,.rows li,.about-portrait,.about-body,.fact,.contact-row,.service,.skill');
      if(!items.length)items=sec.children;
      [].slice.call(items).slice(0,10).forEach(function(el){el.classList.add('build-item');});
    });
    if('IntersectionObserver' in window){
      var obs=new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(en.isIntersecting){
            var items=en.target.querySelectorAll('.build-item:not(.built)');
            assemble([].slice.call(items).slice(0,10));
            obs.unobserve(en.target);
          }
        });
      },{threshold:.12});
      sections.forEach(function(s){obs.observe(s);});
    }else{
      document.querySelectorAll('.build-item').forEach(function(el){el.classList.add('built');});
    }
    setTimeout(function(){cursors.forEach(function(cur){cur.style.opacity='0';});},26000);
  })();

  // Chatbot assistant
  var botFab=document.getElementById('botFab'),botPanel=document.getElementById('botPanel'),
      botMsgs=document.getElementById('botMsgs'),botQuick=document.getElementById('botQuick'),
      botForm=document.getElementById('botForm'),botInput=document.getElementById('botInput'),botStarted=false;
  var WA='https://wa.me/201023226761';
  var JOKES=[
    'مرة مبرمج راح يشتري خضار، مراته قالتله هات كيلو بطاطس ولو لقيت بيض هات ستة. رجع بستة كيلو بطاطس 😂 محمد بقى بيكتب الكود صح من أول مرة، متقلقش.',
    'ليه المبرمجين بيحبوا الضلمة؟ عشان النور بيجيب bugs 🐛 بس محمد بيصطادهم قبل ما يوصلوا للعميل.',
    'أنا روبوت صغير بس قلبي كبير... خصوصًا لما حد يسألني عن إنجازات محمد 😄',
    'محمد بيقول إن الكود النضيف زي القهوة المظبوطة: من غير سكر زيادة ولا تعقيد ☕'
  ];
  var QA=[

    [/اشتغل معا|اشتغل معك|نشغل|تعاون|شراكة|اوظف|أوظف|توظيف/i,'اللي يخليك تشتغل مع محمد ببساطة: شغل نضيف، تسليم في معاده، وتواصل سريع من غير لف ودوران 👌\n\n🏆 مركز ثالث على أفريقيا في الذكاء الاصطناعي\n🚀 مشاريع حقيقية شغالة لايف تقدر تجربها بنفسك\n🎨 تصميم شيك + كود سريع ومتجاوب\n\nابدأ بخطوة صغيرة: كلمه واتساب وقوله فكرتك، وهتحكم بنفسك: '+WA],
    [/سرعة|سريع|تسليم|مدة|وقت|امتى يخلص|إمتى/i,'محمد بيشتغل بخطة واضحة وبيسلم في المعاد المتفق عليه، وبيوريك تقدم الشغل أول بأول عشان تبقى مطمن. المدة بتتحدد حسب حجم المشروع، كلمه واتساب وخد معاد دقيق: '+WA],
    [/دعم|صيانة|تعديل|بعد التسليم/i,'متقلقش، محمد مش بيختفي بعد التسليم 😄 فيه دعم وتعديلات بعد الإطلاق حسب الاتفاق، وبيفضل معاك لحد ما موقعك يستقر ويشتغل تمام.'],
    [/دفع|فلوس|مقدم|تقسيط|payment/i,'الدفع بيكون على مراحل حسب تقدم الشغل، عشان تبقى مطمن في كل خطوة. التفاصيل بتتفقوا عليها على واتساب: '+WA],
    [/انجليزي|إنجليزي|english|لغة/i,'محمد إنجليزيته متقدمة C1، فالتواصل مع عملاء أو فرق أجنبية مش مشكلة خالص 🌍'],
    [/سنين|خبرة قد ايه|كام سنة/i,'محمد عنده خبرة عملية من تدريبه في CodeAlpha ومشاريع حقيقية شغالة لايف، وشهادات من Huawei وITI وIBM، وفوق ده مركز ثالث على أفريقيا في هاكاثون ذكاء اصطناعي. الخبرة بتتقاس بالإنجاز، وإنجازه بيتكلم عنه 🏆'],
    [/ضمان|ثقة|مضمون/i,'ثقتك في محلها: مشاريع محمد شغالة لايف قدامك، وشهاداته وإنجازه القاري موثقين في الموقع والسيرة الذاتية. جرب بنفسك: طبق زيادة وسكينة وEdu with AI.'],
    [/فريق|لوحدك|شركة/i,'محمد بيشتغل بنفسه على مشروعك من أول الفكرة لحد النشر، فالتواصل مباشر وسريع من غير وسطاء. ولو المشروع كبير بيقدر ينسق مع متخصصين حسب الحاجة.'],
    [/متجر|ecommerce|بيع اونلاين|منتجات/i,'أيوه، محمد يقدر يبنيلك متجر إلكتروني شيك وسريع يعرض منتجاتك ويشد عملاءك. قوله تفاصيل متجرك على واتساب: '+WA],
    [/لاندنج|landing|صفحة هبوط|اعلان/i,'صفحة الهبوط هي لعبة محمد 🎯 تصميم يشد العين ويحول الزائر لعميل. كلمه واتساب وابدأ: '+WA],
    [/بورتفوليو|portfolio|موقع شخصي/i,'عاوز بورتفوليو زي ده؟ ده شغل محمد نفسه 😎 يقدر يعملك واحد بهويتك انت. كلمه واتساب: '+WA],
    [/رأي|عملاء|تقييم|review/i,'أحسن تقييم هو الشغل اللي شايفه بعينك: 3 مشاريع لايف، وإنجاز قاري في الذكاء الاصطناعي، وشهادات دولية. ولو عاوز تسأل محمد بنفسك: '+WA],
    [/بداية|ابدأ|أبدأ|خطوات|ازاي نشتغل|إزاي نشتغل/i,'الخطوات بسيطة:\n1) كلمنا واتساب وقول فكرتك\n2) نتفق على الشكل والمدة والسعر\n3) محمد يبني ويوريك التقدم أول بأول\n4) الإطلاق والدعم بعد التسليم\n\nابدأ من هنا: '+WA],
    [/نبني|ابني|أبني|موقع ليا|موقع لي|اعمل.*موقع|أعمل.*موقع|عاوز موقع|عايز موقع/i,'أحلى قرار 🚀 محمد يقدر يبنيلك موقع شيك وسريع ومتجاوب مع كل الشاشات، بتصميم يليق بشغلك ويشد عملاءك.\n\nقوله فكرتك على واتساب وهيبدأ معاك خطوة بخطوة: '+WA],
    [/نكتة|ضحك|هزر|joke|funny/i,'JOKE'],
    [/انجاز|إنجاز|جايزة|جائزة|هاكاثون|hackathon|مركز|افريقيا|أفريقيا|قارة/i,'دي بقى الحتة اللي بحب أحكيها 😎\n\n🏆 محمد وصل لنهائي هاكاثون AI for All وحقق المركز الثالث على مستوى قارة أفريقيا كلها في الذكاء الاصطناعي!\n\nوكمان:\n• شهادة HCIA-Security من أكاديمية Huawei ICT\n• تدريب ذكاء اصطناعي من Huawei\n• تدريب أساسيات برمجة من ITI\n• تدريب تطوير واجهات في CodeAlpha\n• تدريب عمل حر من ITIDA\n• شهادة IBM SkillsBuild في بناء الشات بوت\n\nيعني مش بس بيكتب كود، ده بينافس على مستوى قارة وبيكسب 💪'],
    [/ليه اختار|ليه محمد|مميز|افضل|أفضل|why/i,'سؤال في محله 👌 محمد مش مطور عادي:\n\n🏆 مركز ثالث على أفريقيا في هاكاثون ذكاء اصطناعي\n🚀 مشاريع حقيقية شغالة لايف: طبق زيادة وسكينة وEdu with AI\n🎨 بيجمع بين الكود النضيف والتصميم الشيك UI/UX\n⚡ مواقع سريعة ومتجاوبة على كل الشاشات\n\nجرب بنفسك وكلمه واتساب: '+WA],
    [/مشروع|مشاريع|اعمال|أعمال|شغل|project|work/i,'مشاريع محمد الأساسية 3، وكلها شغالة لايف 🚀\n\n1) طبق زيادة — منصة بتربط المطاعم والفنادق والمخابز بالجمعيات الأهلية عشان الأكل الفائض يوصل للي محتاجه.\nhttps://tabakzeyada.vercel.app\n\n2) سكينة — رفيق يومي لذكر الله.\nhttps://sakinamuslim.github.io/\n\n3) Edu with AI — رفيق دراسي بالذكاء الاصطناعي.\nhttps://eduwithai.vercel.app\n\nمشاريع بتحل مشاكل حقيقية، مش مجرد تمارين 😉'],
    [/طبق|tabak/i,'طبق زيادة مشروع إنساني قبل ما يكون تقني ❤️ منصة بتربط المطاعم والفنادق والمخابز بالجمعيات الأهلية الموثقة والمتطوعين، عشان الطعام الآمن الفائض يوصل لمن يحتاجه بدل ما يهدر، مع فحص سلامة وكود تسليم بيأكد الوصول.\nhttps://tabakzeyada.vercel.app'],
    [/سكينة|sakina|اذكار|أذكار/i,'سكينة رفيقك اليومي لذكر الله: أذكار وورد يومي في واجهة هادية تريح القلب 🌿\nhttps://sakinamuslim.github.io/'],
    [/edu|تعليم|دراس/i,'Edu with AI رفيق دراسي ذكي: بيشرح المحاضرات بأنماط متعددة، بيحلل ملفات PDF وWord وصور وصوت، وبيعمل بنوك أسئلة وفلاش كاردز وخطة مذاكرة. محمد بنى ذكاء اصطناعي بيساعد الطلاب، وهو نفسه مركز ثالث على أفريقيا في الذكاء الاصطناعي 😎\nhttps://eduwithai.vercel.app'],
    [/مهار|skill|تقني|react|جافا|javascript/i,'ترسانة محمد 💻 HTML5 وCSS وJavaScript وReact وNext.js وTailwind CSS، تصميم واجهات بـ Figma، وإدارة كود بـ Git وGitHub. يعني من الفكرة لحد النشر، كله تحت إيده.'],
    [/خدم|service|تعمل ايه|بتعمل/i,'محمد بيقدم تطوير واجهات أمامية، تصميم UI/UX، ومواقع متجاوبة سريعة. عندك فكرة؟ متخليهاش فكرة، كلمه واتساب: '+WA],
    [/تواصل|اتصال|رقم|واتس|whatsapp|ايميل|إيميل|email|contact/i,'محمد قريب منك على طول 📲\nواتساب: '+WA+'\nالإيميل: mohamedfworks@gmail.com\nGitHub: https://github.com/MohamedFarid11'],
    [/سعر|تكلف|بكام|price|cost/i,'السعر على حسب المشروع، بس أقولك سر: محمد بيقدم قيمة أعلى من سعره 😉 ابعت تفاصيل مشروعك واتساب وهيرد بعرض مناسب: '+WA],
    [/سيرة|cv|resume/i,'السيرة الذاتية جاهزة من زرار «حمّل السيرة الذاتية» في الموقع. مليانة إنجازات على فكرة، مش ورقة فاضية 😄'],
    [/خبرة|شهاد|experience|certificate/i,'خبرة محمد: تدريب واجهات أمامية في CodeAlpha، أساسيات برمجة من ITI، ذكاء اصطناعي وشهادة HCIA-Security من Huawei، عمل حر من ITIDA، وشهادة IBM SkillsBuild. وفوق كل ده مركز ثالث على أفريقيا في هاكاثون AI for All 🏆'],
    [/مين|من هو|who|عن محمد|نبذة/i,'مهندس محمد فريد الحمراوي، مطور واجهات أمامية من سيدي سالم، كفر الشيخ. بيبني مواقع عصرية سريعة، ومركز ثالث على قارة أفريقيا في الذكاء الاصطناعي. يعني بتتعامل مع بطل قاري مش أي حد 😎🏆'],
    [/مكان|عنوان|منين|location|where/i,'محمد من سيدي سالم، كفر الشيخ، مصر، وبيشتغل عن بعد مع عملاء من أي مكان في العالم 🌍'],
    [/متاح|شغل حر|freelance|وظيفة|hire/i,'أيوه متاح، بس الأماكن بتخلص بسرعة 😉 احجز مكانك وكلمه واتساب: '+WA],
    [/سلام|اهلا|أهلا|هلا|هاي|hello|hi\b|صباح|مساء/i,'أهلًا وسهلًا بيك 👋 نورت موقع البشمهندس محمد. أقدر أساعدك إزاي؟ تحب نبني أول موقع ليك ولا تعرف مشاريعه وإنجازاته؟'],
    [/ازيك|عامل ايه|اخبارك/i,'أنا تمام وزي الفل، شغال مساعد عند بطل أفريقيا في الذكاء الاصطناعي، فالحياة حلوة 😄 انت عامل ايه؟'],
    [/حلو|جميل|رائع|ممتاز|برافو|عاش/i,'تسلم يا ذوق ❤️ ده من ذوقك. محمد بيحب الشغل يطلع شيك كده دايمًا. تحب تعرف إنجازاته؟'],
    [/شكرا|thanks/i,'العفو يا صديقي ❤️ لو احتجت حاجة تانية أنا هنا، أو كلم محمد مباشرة: '+WA],
    [/باي|سلام عليكم|مع السلامة|bye/i,'مع السلامة 👋 متنساش: لو عندك مشروع، محمد هو الراجل المناسب. واتسابه: '+WA]
  ];
  function botSay(text,me){
    var d=document.createElement('div');d.className='bot-msg '+(me?'me':'bot');
    d.innerHTML=text.replace(/(https?:\/\/[^\s]+)/g,'<a href="$1" rel="noopener">$1</a>');
    botMsgs.appendChild(d);botMsgs.scrollTop=botMsgs.scrollHeight;return d;
  }
  function botAnswer(q){
    var typing=botSay('<span class="bot-typing"><i></i><i></i><i></i></span>');
    setTimeout(function(){
      typing.remove();
      for(var i=0;i<QA.length;i++){if(QA[i][0].test(q)){botSay(QA[i][1]==='JOKE'?JOKES[Math.floor(Math.random()*JOKES.length)]:QA[i][1]);return;}}
      botSay('سؤال حلو 👌 أنا أقدر أجاوبك عن مشاريع محمد وإنجازاته ومهاراته وخدماته وأسعاره وطريقة الشغل معاه.\nجرب تسألني: ايه إنجازاته؟ أو ليه أشتغل معاه؟\nولو سؤالك خاص بمشروعك، محمد نفسه يرد عليك على واتساب: '+WA);
    },750);
  }
  function botAsk(q){botSay(q,true);botAnswer(q);}
  if(botFab){
    botFab.addEventListener('click',function(){
      botPanel.hidden=!botPanel.hidden;
      if(!botPanel.hidden&&!botStarted){
        botStarted=true;
        botSay('أهلًا بيك 👋 أنا مساعدك الشخصي هنا في موقع مهندس محمد فريد الحمراوي.\nأقدر أساعدك إزاي؟ تحب نبني أول موقع ليك، ولا تعرف أكتر عن مشاريع محمد وإنجازاته؟');
        ['نبني أول موقع ليا 🚀','ايه إنجازات محمد؟','ايه مشاريعه؟','إزاي أتواصل معاه؟'].forEach(function(q){
          var b=document.createElement('button');b.type='button';b.textContent=q;
          b.addEventListener('click',function(){botAsk(q);});
          botQuick.appendChild(b);
        });
      }
      if(!botPanel.hidden)botInput.focus();
    });
    document.getElementById('botClose').addEventListener('click',function(){botPanel.hidden=true;});
    botForm.addEventListener('submit',function(e){
      e.preventDefault();var q=botInput.value.trim();if(!q)return;
      botInput.value='';botAsk(q);
    });
  }

  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
