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
  x = mix(origin.left + origin.width / 2, x, enter);
  y = mix(origin.top + Math.max(0,distance) + origin.height / 2, y, enter);
  width = mix(origin.width, width * 0.9, enter);
  if (w <= h) y += h * 0.12 * jump * (1 - smooth(distance / (h * 0.6)));
  else y -= Math.sin(jump * Math.PI) * h * 0.14 + Math.abs(Math.sin(jump * Math.PI * 3)) * h * 0.034;
  x -= Math.sin(jump * Math.PI) * w * (w <= h ? 0.03 : 0.08);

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
    $("#reason").value,
    $("#date").value,
    $("#slot").value,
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
  previousDentist.disabled = dentistProfiles.scrollLeft <= 1;
  nextDentist.disabled = dentistProfiles.scrollLeft >= lastPosition - 1;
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
    slider.setAttribute("aria-valuetext", before + "% before, " + (100 - before) + "% after");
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
