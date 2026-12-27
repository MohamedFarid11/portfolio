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


  // Chatbot assistant
  var botFab=document.getElementById('botFab'),botPanel=document.getElementById('botPanel'),
      botMsgs=document.getElementById('botMsgs'),botQuick=document.getElementById('botQuick'),
      botForm=document.getElementById('botForm'),botInput=document.getElementById('botInput'),botStarted=false;
  var WA='https://wa.me/201023226761';
  var QA=[
    [/مشروع|مشاريع|اعمال|أعمال|شغل|project|work/i,'مشاريع محمد الأساسية 3:\n\n1) طبق زيادة — منصة بتربط المطاعم والفنادق والمخابز بالجمعيات الأهلية عشان الأكل الفائض يوصل للي محتاجه.\nhttps://tabakzeyada.vercel.app\n\n2) سكينة — رفيق يومي لذكر الله: أذكار وورد يومي.\nhttps://sakinamuslim.github.io/\n\n3) Edu with AI — رفيق دراسي بالذكاء الاصطناعي بيشرح المحاضرات وبيعمل أسئلة وفلاش كاردز.\nhttps://eduwithai.vercel.app'],
    [/طبق|tabak/i,'طبق زيادة منصة مجتمعية من كفر الشيخ بتربط المطاعم والفنادق والمخابز بالجمعيات الأهلية الموثقة والمتطوعين، عشان الطعام الآمن الفائض يوصل لمن يحتاجه بدل ما يهدر، مع فحص سلامة لكل إعلان وكود تسليم بيأكد الوصول.\nhttps://tabakzeyada.vercel.app'],
    [/سكينة|sakina|اذكار|أذكار/i,'سكينة رفيقك اليومي لذكر الله: أذكار وورد يومي في واجهة هادية وبسيطة.\nhttps://sakinamuslim.github.io/'],
    [/edu|تعليم|دراس/i,'Edu with AI رفيق دراسي لطلاب الجامعة والدراسات العليا: مساعد ذكاء اصطناعي بيشرح بأنماط متعددة، بيحلل ملفات PDF وWord وصور وصوت، وبيعمل بنوك أسئلة وفلاش كاردز وخطة مذاكرة.\nhttps://eduwithai.vercel.app'],
    [/مهار|skill|تقني|react|جافا|javascript/i,'مهارات محمد: HTML5 وCSS وJavaScript وReact وNext.js وTailwind CSS، وتصميم واجهات بـ Figma، وإدارة الكود بـ Git وGitHub.'],
    [/خدم|service|تعمل ايه|بتعمل/i,'محمد بيقدم: تطوير واجهات أمامية، تصميم UI/UX، ومواقع متجاوبة بتشتغل على الموبايل والكمبيوتر. لو عندك فكرة مشروع كلمه واتساب: '+WA],
    [/تواصل|اتصال|رقم|واتس|whatsapp|ايميل|إيميل|email|contact/i,'تقدر تتواصل مع محمد:\nواتساب: '+WA+'\nالإيميل: mohamedfworks@gmail.com\nGitHub: https://github.com/MohamedFarid11'],
    [/سعر|تكلف|بكام|price|cost/i,'السعر بيختلف حسب حجم المشروع ومتطلباته. ابعت تفاصيل مشروعك لمحمد على واتساب وهيرد عليك بعرض مناسب: '+WA],
    [/سيرة|cv|resume/i,'تقدر تحمل السيرة الذاتية من زرار «حمّل السيرة الذاتية» في الموقع، أو اطلبها من محمد على واتساب: '+WA],
    [/خبرة|شهاد|experience|certificate/i,'محمد اتدرب تطوير واجهات أمامية في CodeAlpha، وخد تدريب أساسيات برمجة من ITI، وتدريب ذكاء اصطناعي من Huawei ومعاه شهادة HCIA-Security، وتدريب عمل حر من ITIDA، ووصل لنهائي هاكاثون AI for All وحقق المركز الثالث على مستوى أفريقيا.'],
    [/مين|من هو|who|عن محمد|نبذة/i,'مهندس محمد فريد الحمراوي، مطور واجهات أمامية من سيدي سالم، كفر الشيخ، مصر. بيبني مواقع وتطبيقات ويب عصرية وسريعة ومتجاوبة، وشغوف بالذكاء الاصطناعي.'],
    [/مكان|عنوان|منين|location|where/i,'محمد من سيدي سالم، كفر الشيخ، مصر، وبيشتغل عن بعد مع عملاء من أي مكان.'],
    [/متاح|شغل حر|freelance|وظيفة|hire/i,'أيوه، محمد متاح لفرص ومشاريع مناسبة. كلمه واتساب على طول: '+WA],
    [/سلام|اهلا|أهلا|هاي|hello|hi\b/i,'أهلًا بيك 👋 أنا مساعد محمد. اسألني عن مشاريعه أو مهاراته أو إزاي تتواصل معاه.'],
    [/شكرا|thanks/i,'العفو! لو احتجت أي حاجة تانية أنا موجود، أو كلم محمد مباشرة على واتساب: '+WA]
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
      for(var i=0;i<QA.length;i++){if(QA[i][0].test(q)){botSay(QA[i][1]);return;}}
      botSay('سؤال حلو! دي حاجة محمد نفسه يقدر يجاوبك عليها أدق. كلمه واتساب على طول: '+WA+'\nأو اسألني عن مشاريعه ومهاراته وخدماته.');
    },750);
  }
  function botAsk(q){botSay(q,true);botAnswer(q);}
  if(botFab){
    botFab.addEventListener('click',function(){
      botPanel.hidden=!botPanel.hidden;
      if(!botPanel.hidden&&!botStarted){
        botStarted=true;
        botSay('أهلًا بيك في موقع مهندس محمد فريد الحمراوي 👋\nأنا مساعده الذكي، اسألني عن مشاريعه أو مهاراته أو إزاي تتواصل معاه.');
        ['ايه مشاريع محمد؟','ايه مهاراته؟','إزاي أتواصل معاه؟'].forEach(function(q){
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
