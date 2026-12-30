const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const art = $(".art");
const home = $("#home");
const stage = $(".stage");
const model = $(".model");
const traveller = document.createElement("div");
traveller.className = "traveller";
traveller.setAttribute("aria-hidden", "true");
document.body.append(traveller);

function smooth(value) {
  const u = Math.max(0, Math.min(1, value));
  return u * u * (3 - 2 * u);
}

function travel(jump) {
  const first = $("#treatments").getBoundingClientRect();
  const h = stage.offsetHeight;
  const w = document.documentElement.clientWidth;
  const distance = h - first.top;
  if (distance <= 0 && jump === 0 || reduce.matches) {
    if (model.parentNode !== art) art.insertBefore(model, $(".front"));
    art.style.opacity = "";
    $(".model img").style.rotate = "";
    return;
  }

  const origin = art.getBoundingClientRect();
  const narrow = w <= 760;
  const side = w * (narrow ? 0.135 : 0.255);
  const size = Math.min(w * (narrow ? 0.31 : 0.4), h * 0.57, origin.width * 0.62);
  const enter = jump * 0.83 + 0.17 * smooth(distance / (h * 0.6));
  const mix = (a, b, t) => a + (b - a) * t;
  const treatmentsWeight = 1 - smooth((h * 0.72 - $("#practice").getBoundingClientRect().top) / (h * 0.44));
  const treatmentSize = Math.min(size, w * (narrow ? 0.13 : 0.17));
  let x = w - mix(side, w * 0.075, treatmentsWeight);
  let y = h * 0.51;
  let width = mix(size, treatmentSize, treatmentsWeight);

  // Cross the page in the empty padding between sections.
  for (const [section, end] of [[$("#practice"), side], [$("#faq"), w - side]]) {
    const boundary = section.getBoundingClientRect().top;
    const t = smooth((h * 0.72 - boundary) / (h * 0.44));
    const mid = Math.sin(t * Math.PI);
    x = mix(x, end, t);
    y = mix(y, boundary, mid);
    width = mix(width, Math.min(size, narrow ? 125 : w * 0.17), mid);
  }
  const bottom = $("#book-visit").getBoundingClientRect().top;
  y = Math.min(y, bottom - width * 0.45);
  if (document.dir === "rtl") x = w - x;
  x = mix(origin.left + origin.width / 2, x, enter);
  y = mix(origin.top + Math.max(0,distance) + origin.height / 2, y, enter);
  width = mix(origin.width, width * 0.9, enter);
  if (w <= h) y += h * 0.12 * jump * (1 - smooth(distance / (h * 0.6)));
  else y -= Math.sin(jump * Math.PI) * h * 0.14 + Math.abs(Math.sin(jump * Math.PI * 3)) * h * 0.034;
  x -= (document.dir === "rtl" ? -1 : 1) * Math.sin(jump * Math.PI) * w * (w <= h ? 0.03 : 0.08);

  const teamBounds = $("#dentists").getBoundingClientRect();
  const teamCover = smooth((y - teamBounds.top + 48) / 96) *
    smooth((teamBounds.bottom - y + 48) / 96);
  const visitCover = 1 - smooth((bottom - h * 0.35) / (h * 0.22));
  const resultsBounds = $("#results").getBoundingClientRect();
  const resultsCover = smooth((y - resultsBounds.top + 64) / 128) *
    smooth((resultsBounds.bottom - y + 64) / 128);
  traveller.style.opacity = (1 - teamCover) * (1 - visitCover) * (1 - resultsCover);

  art.style.opacity = 1 - smooth(distance / (h * 0.33));
  if (model.parentNode !== traveller) traveller.append(model);
  traveller.style.width = traveller.style.height = origin.width + "px";
  traveller.style.transform = 'translate3d(' + (x - width / 2) + 'px,' +
    (y - width / 2) + 'px,0) scale(' + width / origin.width + ')';
}
const crew = [...document.querySelectorAll(".worker")];
const drops = [0.19, 0.76, 0.69, 1.12];
const directions = [-1, 1, 1, -1];
for(const [x,y] of [[43,17],[50,17],[57,17],[31,25],[66,50]]){
  for(let i=0;i<56;i++){
    const fleck=document.createElement("i");
    fleck.style.cssText = 'left:'+x+'%;top:'+y+'%;width:'+(1+Math.random()*2)+'px;aspect-ratio:1;--dx:'+(Math.random()-.5)*23+'vw;--dy:'+(Math.random()-.8)*19+'vh;animation-delay:-'+Math.random()+'s';
    $(".mist").append(fleck);
  }
}
function update(){
 const scrollDistance = Math.max(1, home.offsetHeight - stage.offsetHeight);
 const s = reduce.matches ? 0 : Math.min(2, Math.max(0, scrollY * 2 / scrollDistance));
 const panic=smooth(s/.15)*(1-smooth((s-1.2)/.25));
 const jump=smooth((s-1.42)/.58);
 const edge=44+56*smooth(jump/.36);
 model.style.clipPath=jump>=.36?"none":`polygon(0 0,100% 0,100% ${edge-6}%,74% ${edge-6}%,71% ${edge-2}%,68% ${edge}%,65% ${edge+2}%,35% ${edge+2}%,32% ${edge}%,29% ${edge-2}%,26% ${edge-6}%,0 ${edge-6}%)`;
 window.phase=panic*Math.sin(s*17)+Math.sin(jump*Math.PI)*1.8;
 crew.forEach((worker,i)=>{
   const fall=Math.min(1,Math.max(0,(s-drops[i])/.54));
   const alarm=panic*(1-fall);
   const dir=directions[i];
   const x=dir*fall*(i===1?108:150)+alarm*3*Math.sin(48*s+i);
   const y=460*fall*fall-126*fall-alarm*9*Math.abs(Math.sin(25*s+i));
   const angle=dir*(fall*147+alarm*(9+Math.sin(39*s+i)*8));
   worker.style.transform='translate('+x+'%,'+y+'%) rotate('+angle+'deg)';
   worker.style.opacity=1-smooth((fall-.72)/.28);
 });
 $(".mist").style.opacity=1-smooth((s-.7)/.55);
 $(".front").style.translate='0 '+(jump*60)+'%';
 $(".intro").style.opacity=1-jump*.05;
 $(".portrait").style.opacity=1-jump;
 travel(jump);
}
update();
let scrollFrame = 0;
addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    update();
  });
}, { passive: true });
addEventListener("resize",update);
reduce.addEventListener("change",update);
new ResizeObserver(update).observe($("main"));
const navigation = $("#primary-navigation");
const menuButton = $("#menu");
function menu(open) {
  navigation.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}
menuButton.onclick = () => menu(!navigation.classList.contains("open"));
document.addEventListener("click", (event) => {
  if (menuButton.contains(event.target)) return;
  if (!navigation.contains(event.target) || event.target.closest("a")) menu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    menu(false);
    menuButton.focus();
  }
});
const dialog = $("dialog");
const bookingForm = $("form");
const bookingReview = $("#review");
document.querySelectorAll(".book").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.reason) $("#reason").value = button.dataset.reason;
    bookingForm.hidden = false;
    bookingReview.hidden = true;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});
$("#close").onclick = () => dialog.close();
const now = new Date();
$("#date").min = new Date(now - now.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
bookingForm.onsubmit = (e) => {
  e.preventDefault();
  $("#review p").textContent = [
    $("#reason").selectedOptions[0].text,
    document.documentElement.lang === "fa"
      ? new Date($("#date").value + "T12:00").toLocaleDateString("fa-IR-u-ca-gregory", { dateStyle: "long" })
      : $("#date").value,
    $("#slot").selectedOptions[0].text,
  ].join(" · ");
  bookingForm.hidden = true;
  bookingReview.hidden = false;
  $("#review button").focus();
};
$("#review button").onclick = () => {
  bookingReview.hidden = true;
  bookingForm.hidden = false;
  $("#reason").focus();
};

const dentistProfiles = $("#dentist-profiles");
const dentistControls = $(".dentists-controls");
const [previousDentist, nextDentist] = dentistControls.querySelectorAll("button");

function updateDentistControls() {
  const lastPosition = dentistProfiles.scrollWidth - dentistProfiles.clientWidth;
  dentistControls.hidden = lastPosition <= 1;
  const position = Math.abs(dentistProfiles.scrollLeft);
  previousDentist.disabled = position <= 1;
  nextDentist.disabled = position >= lastPosition - 1;
}

dentistControls.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", () => {
    const [first, second] = dentistProfiles.children;
    dentistProfiles.scrollBy({
      left: (second.offsetLeft - first.offsetLeft) * Number(button.dataset.step),
      behavior: reduce.matches ? "instant" : "smooth",
    });
  });
});

dentistProfiles.addEventListener("scroll", updateDentistControls, { passive: true });
new ResizeObserver(updateDentistControls).observe(dentistProfiles);
updateDentistControls();

const resultOptions = document.querySelectorAll(".result-options button");
resultOptions.forEach((option) => {
  option.addEventListener("click", () => {
    resultOptions.forEach((button) => {
      const selected = button === option;
      button.setAttribute("aria-pressed", String(selected));
      document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
    });
  });
});

document.querySelectorAll(".smile-comparison input").forEach((slider) => {
  slider.addEventListener("input", () => {
    const before = slider.valueAsNumber;
    slider.parentElement.style.setProperty("--split", before + "%");
    slider.setAttribute("aria-valuetext", document.dir === "rtl"
      ? before.toLocaleString("fa") + "٪ قبل، " + (100 - before).toLocaleString("fa") + "٪ بعد"
      : before + "% before, " + (100 - before) + "% after");
  });
});

if ("IntersectionObserver" in window && !reduce.matches) {
  const sectionReveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset.reveal = "active";
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -24px 0px", threshold: 0 });

  document.querySelectorAll(".treatment-intro, .treatment-row, .dentist-profile").forEach((target) => {
    target.dataset.reveal = "pending";
    sectionReveal.observe(target);
  });
}

// English lives in the markup. Keep the original nodes so a language change
// preserves event handlers, open disclosures and selections.
const persian = {
  "Auréa Dental — Private dentistry in London": "دندان‌پزشکی اوریا | کلینیک خصوصی در لندن",
  "Auréa": "اوریا",
  "Dental": "دنتال",
  "Auréa Dental": "اوریا دنتال",
  "Main navigation": "منوی اصلی",
  "Toggle navigation": "باز و بسته کردن منو",
  "Home": "خانه",
  "Treatments": "خدمات",
  "Our practice": "کلینیک ما",
  "Dentists": "دندان‌پزشکان",
  "Results": "نتایج",
  "FAQs": "پرسش‌های رایج",
  "Book a visit": "رزرو نوبت",
  "Restore": "لبخند ",
  "Your True": "واقعی‌تان را",
  "Smile": "پس بگیرید",
  "From everyday care to smile makeovers, our London team helps you feel confident in your smile.": "از مراقبت روزانه تا اصلاح طرح لبخند، تیم ما در لندن همراهتان است تا با اعتمادبه‌نفس لبخند بزنید.",
  "Explore treatments": "مشاهده خدمات",
  "Meet": "آشنایی با",
  "our team ↗": "تیم ما ↖",
  "01 / Treatments": "۰۱ / خدمات",
  "Care for": "مراقبت از",
  "your smile.": "لبخندتان",
  "01": "۰۱", "02": "۰۲", "03": "۰۳", "04": "۰۴",
  "Check-up & cleaning": "معاینه و جرم‌گیری",
  "Gentle examinations, professional cleaning and advice to keep your teeth and gums healthy.": "با معاینه دقیق، جرم‌گیری و آموزش مراقبت در خانه، به سلامت دندان‌ها و لثه‌هایتان کمک می‌کنیم.",
  "Book check-up & cleaning": "رزرو معاینه و جرم‌گیری",
  "A patient receiving a gentle dental examination": "بیمار در حال معاینه دندان‌پزشکی",
  "Book consultation": "رزرو مشاوره",
  "↗": "↖",
  "Teeth whitening": "سفید کردن دندان‌ها",
  "Explore professional whitening with a plan tailored to your teeth and the shade you have in mind.": "روش مناسب سفید کردن دندان‌ها را با توجه به وضعیت دندان‌ها و رنگ دلخواهتان انتخاب می‌کنیم.",
  "Book teeth whitening": "رزرو سفید کردن دندان‌ها",
  "A woman framing her natural smile": "زنی که لبخند طبیعی‌اش را در قاب نشان می‌دهد",
  "Clear aligners": "ارتودنسی شفاف",
  "A discreet way to straighten your smile. We’ll assess your bite and talk through your options.": "برای مرتب کردن دندان‌ها با پلاک‌های شفاف، نحوه قرار گرفتن دندان‌ها روی هم را بررسی می‌کنیم و گزینه‌ها را توضیح می‌دهیم.",
  "Book clear aligners": "رزرو مشاوره ارتودنسی شفاف",
  "A man holding a transparent dental aligner": "مردی با پلاک شفاف ارتودنسی در دست",
  "Restorative dentistry": "دندان‌پزشکی ترمیمی",
  "Repair worn or damaged teeth with carefully planned fillings and ceramic crowns.": "دندان‌های ساییده یا آسیب‌دیده را با پر کردن یا روکش سرامیکی ترمیم می‌کنیم.",
  "Book restorative dentistry": "رزرو مشاوره ترمیم دندان",
  "A dentist demonstrating a ceramic restoration": "دندان‌پزشک در حال نمایش نمونه ترمیم سرامیکی",
  "Before": "قبل",
  "& after.": "و بعد",
  "After": "بعد",
  "Drag the handle to compare each smile before and after treatment.": "دستگیره را به چپ و راست بکشید تا لبخند را قبل و بعد از درمان مقایسه کنید.",
  "AI-generated illustrations of possible changes.": "این تصاویر را هوش مصنوعی برای نمایش نتایج احتمالی ساخته است.",
  "Treatment examples": "نمونه‌های درمان",
  "Composite bonding": "باندینگ کامپوزیت",
  "After illustration with a brighter enamel shade": "بعد از درمان، با مینای روشن‌تر",
  "Before illustration with a warmer enamel shade": "قبل از درمان، با مینای مایل به زرد",
  "Teeth whitening comparison": "مقایسه رنگ دندان‌ها قبل و بعد از سفید کردن",
  "Whitening can lighten the shade of natural enamel.": "سفید کردن می‌تواند رنگ طبیعی مینای دندان را روشن‌تر کند.",
  "After illustration with the gap closed with bonding": "بعد از بستن فاصله دندان‌ها با کامپوزیت",
  "Before illustration with a small gap between the front teeth": "قبل از درمان، با فاصله کمی بین دندان‌های جلو",
  "Composite bonding comparison": "مقایسه قبل و بعد از باندینگ کامپوزیت",
  "Composite resin can close small gaps and reshape tooth edges.": "با کامپوزیت می‌توان فاصله‌های کوچک را بست و فرم لبه دندان‌ها را اصلاح کرد.",
  "02 / Our practice": "۰۲ / کلینیک ما",
  "Time to": "برای شنیدن حرف‌هایتان",
  "listen.": "وقت می‌گذاریم",
  "Your first visit starts with a conversation. Tell us what’s brought you in, what makes you nervous and what you’d like to change. After a gentle examination, we’ll walk you through your options and fees before you decide.": "اولین دیدارمان با گفت‌وگو شروع می‌شود. از دلیل مراجعه، نگرانی‌ها و تغییراتی که دوست دارید بگویید. بعد از معاینه، روش‌های درمان و هزینه‌ها را توضیح می‌دهیم تا با خیال راحت تصمیم بگیرید.",
  "Plan your first visit": "رزرو اولین نوبت",
  "Meet your": "آشنایی با",
  "dentists.": "دندان‌پزشکان ما",
  "Get to know the people behind your care, from your first check-up to the smile you’ve been working towards.": "با دندان‌پزشکانی آشنا شوید که از اولین معاینه تا رسیدن به لبخند دلخواهتان همراه شما هستند.",
  "Swipe to explore": "برای دیدن بقیه ورق بزنید",
  "Previous dentist": "دندان‌پزشک قبلی",
  "Next dentist": "دندان‌پزشک بعدی",
  "Dr Maya Shah": "دکتر مایا شاه",
  "General & preventive dentistry": "دندان‌پزشکی عمومی و پیشگیری",
  "Dr Daniel Brooks": "دکتر دنیل بروکس",
  "Cosmetic dentistry": "دندان‌پزشکی زیبایی",
  "Dr Lena Park": "دکتر لنا پارک",
  "Clear aligner care": "درمان با پلاک شفاف",
  "Dr Oliver Bennett": "دکتر الیور بنت",
  "Illustrative profiles for the Auréa Dental concept.": "این معرفی‌ها صرفاً نمونه‌هایی برای طرح آزمایشی اوریا دنتال هستند.",
  "03 / FAQs": "۰۳ / پرسش‌های رایج",
  "you visit.": "از مراجعه",
  "Do I need a referral?": "آیا به معرفی‌نامه نیاز دارم؟",
  "No. You can request a new patient appointment directly, even if it’s been years since your last check-up.": "خیر، حتی اگر سال‌ها از آخرین معاینه‌تان گذشته باشد، می‌توانید مستقیماً برای اولین ویزیت نوبت بگیرید.",
  "What if I feel anxious?": "اگر اضطراب داشته باشم چه کنم؟",
  "Let us know ahead of time. We can take breaks and agree on a hand signal so you can pause the appointment whenever you need to.": "از قبل به ما بگویید. می‌توانیم بین مراحل کمی استراحت کنیم و با هم یک علامت دست تعیین کنیم تا هر زمان لازم بود درمان را متوقف کنیم.",
  "What should I bring?": "چه چیزهایی همراه بیاورم؟",
  "Bring a list of current medicines and any recent dental records or X-rays you have. If you wear a retainer or night guard, bring that too.": "فهرست داروهای مصرفی، سوابق اخیر دندان‌پزشکی و عکس‌های دندان را همراه بیاورید. اگر از پلاک نگهدارنده یا محافظ شبانه استفاده می‌کنید، آن را هم بیاورید.",
  "Ready for your": "برای لبخندی",
  "healthiest smile?": "سالم‌تر آماده‌اید؟",
  "Start with a consultation. We’ll listen to what you need and talk through the right care for your smile.": "با یک جلسه مشاوره شروع کنید. به خواسته‌هایتان گوش می‌دهیم و با هم روش مناسب مراقبت از دندان‌هایتان را پیدا می‌کنیم.",
  "Book an appointment": "رزرو نوبت",
  "Read the FAQs": "پرسش‌های رایج",
  "Let’s talk about": "درباره",
  "Book a consultation to talk through your goals and find the right care for you.": "برای گفت‌وگو درباره خواسته‌هایتان و انتخاب درمان مناسب، نوبت مشاوره بگیرید.",
  "Book a consultation": "رزرو مشاوره",
  "Footer navigation": "پیوندهای پایین صفحه",
  "Explore": "دسترسی سریع",
  "Get to know us": "درباره ما",
  "Meet your dentists": "آشنایی با دندان‌پزشکان",
  "Plan your visit": "برنامه‌ریزی برای مراجعه",
  "Frequently asked questions": "پرسش‌های رایج",
  "Back to top": "بازگشت به بالا",
  "Close": "بستن",
  "Plan": "برنامه‌ریزی",
  "your visit.": "برای مراجعه",
  "Demo planner. No appointment will be sent or booked.": "این فرم آزمایشی است. هیچ درخواستی ارسال و هیچ نوبتی ثبت نمی‌شود.",
  "Reason for visiting": "دلیل مراجعه",
  "New patient check-up": "اولین معاینه",
  "Hygiene visit": "جرم‌گیری و بهداشت دهان",
  "Cosmetic consultation": "مشاوره زیبایی",
  "Restorative consultation": "مشاوره ترمیم دندان",
  "Preferred date": "تاریخ دلخواه (میلادی)",
  "Preferred time": "زمان دلخواه",
  "Morning": "صبح",
  "Afternoon": "بعدازظهر",
  "Review visit": "بررسی اطلاعات نوبت",
  "Edit preferences": "ویرایش اطلاعات"
};

const languageButton = $("#language");
const translations = [];
function registerTranslation(node) {
  const original = node.nodeValue;
  const key = original.trim().replace(/\s+/g, " ");
  if (!Object.hasOwn(persian, key)) return;
  const translation = node.parentElement?.matches("#footer-title em") ? "لبخندتان بگویید" : persian[key];
  translations.push({ node, original, translated: original.replace(original.trim(), translation) });
}
const textNodes = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
while (textNodes.nextNode()) {
  if (!textNodes.currentNode.parentElement.closest("script, #language")) registerTranslation(textNodes.currentNode);
}
document.querySelectorAll("[aria-label], img[alt]").forEach(element => {
  for (const name of ["aria-label", "alt"]) {
    if (element.hasAttribute(name)) registerTranslation(element.getAttributeNode(name));
  }
});

function setLanguage(language) {
  const rtl = language === "fa";
  document.documentElement.lang = language;
  document.dir = rtl ? "rtl" : "ltr";
  for (const { node, original, translated } of translations) node.nodeValue = rtl ? translated : original;
  languageButton.lang = rtl ? "en" : "fa";
  languageButton.dir = rtl ? "ltr" : "rtl";
  languageButton.setAttribute("aria-label", rtl ? "Switch to English" : "تغییر زبان به فارسی");
  $("#language span").textContent = rtl ? "English" : "فارسی";
  document.querySelectorAll(".smile-comparison input").forEach(input => input.dispatchEvent(new Event("input")));
  updateDentistControls();
  update();
}

languageButton.onclick = () => {
  const language = document.documentElement.lang === "fa" ? "en" : "fa";
  setLanguage(language);
  try { localStorage.setItem("aurea-language", language); } catch { /* Private browsing */ }
};
let preferredLanguage;
try { preferredLanguage = localStorage.getItem("aurea-language"); } catch { /* Storage unavailable */ }
if (preferredLanguage === "fa") setLanguage("fa");
