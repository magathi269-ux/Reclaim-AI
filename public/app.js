const $ = (id) => document.getElementById(id),
  main = document.querySelector("main"),
  aside = document.querySelector("aside");
const codes = ["en", "ta", "hi"];
let L = Math.max(0, codes.indexOf(localStorage.lang)),
  active,
  seq = 0,
  ready = false;
const t = (...s) => s[L],
  icon = (name) => `<i data-lucide="${name}"></i>`,
  btn = (id, label, i, style = "") =>
    `<button id="${id}" class="btn ${style}">${icon(i)}${label}</button>`;
const paths = [
  "home",
  "assistant",
  "scan",
  "protect",
  "recover",
  "cases",
  "settings",
  "help",
];
const symbols = [
  "layout-dashboard",
  "sparkles",
  "scan-line",
  "shield-check",
  "heart-handshake",
  "folder-open",
  "settings",
  "circle-help",
];
const titles = () =>
  t(
    [
      "Dashboard",
      "AI Assistant",
      "Image scan",
      "Privacy shield",
      "Recovery center",
      "My cases",
      "Settings",
      "Help & safety",
    ],
    [
      "முகப்பு",
      "AI உதவியாளர்",
      "பட ஆய்வு",
      "தனியுரிமை",
      "மீட்பு மையம்",
      "வழக்குகள்",
      "அமைப்புகள்",
      "உதவி",
    ],
    [
      "डैशबोर्ड",
      "AI सहायक",
      "फ़ोटो जाँच",
      "गोपनीयता",
      "रिकवरी केंद्र",
      "मेरे मामले",
      "सेटिंग्स",
      "सहायता",
    ],
  );
const labels = () =>
  t(
    [
      "Shared without consent",
      "Impersonation",
      "Edited image",
      "Threat or intimate image",
    ],
    [
      "அனுமதியின்றிப் பகிர்வு",
      "போலிக் கணக்கு",
      "திருத்திய படம்",
      "மிரட்டல் அல்லது அந்தரங்கப் படம்",
    ],
    ["बिना अनुमति साझा", "फर्जी पहचान", "बदली तस्वीर", "धमकी या निजी तस्वीर"],
  );
const options = (list, v) =>
  list
    .map(
      (s, i) =>
        `<option value="${i}" ${i === v ? "selected" : ""}>${s}</option>`,
    )
    .join("");
const getCases = () => JSON.parse(localStorage.cases || "[]");
function stop() {
  active?.abort();
  active = null;
  window.speechSynthesis?.cancel();
}
function quickExit() {
  haltScan();
  seq++;
  stop();
  document.body.replaceChildren();
  document.title = "";
  location.replace("about:blank");
}
addEventListener("keydown", (e) => {
  if (e.key === "Escape") quickExit();
});
addEventListener("pagehide", stop);
function render() {
  haltScan();
  seq++;
  stop();
  aside.classList.remove("open");
  let page = Math.max(0, paths.indexOf(location.hash.slice(1)));
  document.documentElement.lang = codes[L];
  let nav = (i) =>
    `<a href="#${paths[i]}" class="${page === i ? "active" : ""}">${icon(symbols[i])}${titles()[i]}</a>`;
  aside.innerHTML = `<a class=brand href="#home"><img src="/logo.svg" alt=""><div>Reclaim <span>AI</span></div></a><nav>${nav(0) + nav(1)}<div class=caption>${t("Workspace", "கருவிகள்", "कार्यस्थल")}</div>${[2, 3, 4, 5].map(nav).join("")}</nav><div class=bottom>${nav(7) + nav(6)}<p class=row>${icon("lock-keyhole")}${t("Images stay on device", "படங்கள் சாதனத்தில் மட்டும்", "तस्वीरें डिवाइस पर ही")}</p></div>`;
  document.querySelector("header").innerHTML =
    `<div class=row><button class=mobile id=menu aria-label="Menu">${icon("menu")}</button><a class=mini href="#home"><img alt="Reclaim AI" width=28 src="/logo.svg"></a><strong>${titles()[page]}</strong></div><div class=row><span class=badge>${t("Local image processing", "உள்ளூர் பட ஆய்வு", "स्थानीय फ़ोटो जाँच")}</span><span class=globe>${icon("globe")}</span><select aria-label="Language" id=lang>${options(["English", "தமிழ்", "हिन्दी"], L)}</select></div>`;
  document
    .querySelector("header")
    .insertAdjacentHTML(
      "beforeend",
      `<button class="exit" id=exit>${t("Quick exit", "வெளியேறு", "बाहर निकलें")}</button>`,
    );
  $("exit").onclick = quickExit;
  $("menu").onclick = () => aside.classList.toggle("open");
  $("lang").onchange = (e) => {
    L = +e.target.value;
    localStorage.lang = codes[L];
    render();
  };
  main.innerHTML = "";
  [
    home,
    assistant,
    () => scan(false),
    () => scan(true),
    () => recover(),
    cases,
    settings,
    help,
  ][page]();
  icons();
  window.scrollTo(0, 0);
}
document.onclick = (e) => {
  if (!e.target.closest("#menu")) aside.classList.remove("open");
};
onhashchange = render;
function home() {
  let desc = t(
    [
      "Check photo metadata and compare images for signs of editing.",
      "Hide sensitive areas and remove location data before sharing.",
      "Get a tailored action plan and draft a removal request.",
    ],
    [
      "படத் தரவை ஆய்வு செய்து மாற்றங்களை ஒப்பிடுங்கள்.",
      "தனிப்பட்ட விவரங்களை மறைத்து இருப்பிடத்தை நீக்குங்கள்.",
      "செயல் திட்டமும் நீக்கக் கோரிக்கையும் பெறுங்கள்.",
    ],
    [
      "फ़ोटो की जानकारी और बदलावों की तुलना करें।",
      "निजी हिस्से छिपाएँ और लोकेशन हटाएँ।",
      "कार्रवाई की योजना और हटाने का अनुरोध बनाएँ।",
    ],
  );
  main.innerHTML = `<section class=hero><div><h1>${t("Get help with photo abuse.", "படம் தவறாகப் பயன்படுத்தப்பட்டதா?", "फ़ोटो का दुरुपयोग हुआ?")}</h1><p>${t("If someone shares, edits or threatens to share your photo, get a safety plan without uploading it.", "உங்கள் படத்தைப் பகிர்ந்து மிரட்டினால், படத்தைப் பதிவேற்றாமல் உதவி பெறலாம்.", "तस्वीर साझा करने की धमकी मिली है? बिना फ़ोटो अपलोड किए सहायता लें।")}</p><div class=row><a class="btn primary" href="#help">${icon("heart-handshake")}${t("Get help now", "உதவி பெற", "मदद लें")}</a><a class=btn href="#assistant">${icon("audio-lines")}${t("Talk to assistant", "உதவியாளரிடம் பேச", "सहायक से बात करें")}</a></div></div></section>
 <h2 class=heading>${t("Protection tools", "பாதுகாப்புக் கருவிகள்", "सुरक्षा साधन")}</h2><div class=grid>${desc.map((s, i) => `<a class=card href="#${paths[i + 2]}"><div class="row between"><span class="tile ${["", "violet", "blue"][i]}">${icon(["scan-face", "shield-check", "heart-handshake"][i])}</span><span class=muted>${icon("arrow-up-right")}</span></div><h3>${titles()[i + 2]}</h3><p>${s}</p></a>`).join("")}</div>
 <div class="row between heading"><h2>${titles()[5]}</h2><a href="#cases">${t("View all", "அனைத்தும்", "सभी देखें")}${icon("arrow-right")}</a></div><div id=list></div>`;
  $("list").innerHTML =
    `<div class="panel row between"><p>${t("Open your private checklist on a safe device.", "பாதுகாப்பான சாதனத்தில் பட்டியலைத் திறக்கவும்.", "सुरक्षित डिवाइस पर सूची खोलें।")}</p><a href="#recover" class=btn>${icon("plus")}${titles()[4]}</a></div>`;
  main.insertAdjacentHTML(
    "beforeend",
    `<p class="notice">${t("Quick exit opens a blank screen. History, saved cases, clipboard and downloads remain.", "வெளியேறினாலும் வரலாறு, சேமிப்புகள், நகல்கள், பதிவிறக்கங்கள் இருக்கும்.", "बाहर निकलने पर भी इतिहास, सहेजे मामले, क्लिपबोर्ड और डाउनलोड रहेंगे।")}</p>`,
  );
}
function list(preview) {
  let all = getCases();
  $("list").innerHTML = all.length
    ? all
        .slice(0, preview ? 2 : all.length)
        .map(
          (item, i) =>
            `<div class="panel row between"><div><h3>${labels()[item.type]}</h3><small>${new Date(item.date).toLocaleDateString(codes[L])} · ${item.done.filter(Boolean).length}/3 ${t("steps complete", "முடிந்தவை", "चरण पूरे")}</small></div><div class=row>${btn("open" + i, t("Open", "திற", "खोलें"), "folder-open")}${preview ? "" : btn("del" + i, t("Delete", "நீக்கு", "हटाएँ"), "trash-2", "danger")}</div></div>`,
        )
        .join("")
    : `<section class="panel row between"><div class=row><span class="tile blue">${icon("folder-open")}</span><div><h3>${t("No saved cases", "சேமித்த வழக்குகள் இல்லை", "कोई मामला नहीं")}</h3><p>${t("Save a recovery plan to track your next steps.", "முன்னேற்றத்தைக் கண்காணிக்கத் திட்டத்தைச் சேமிக்கவும்.", "अगले चरणों के लिए योजना सहेजें।")}</p></div></div><a href="#recover" class=btn>${icon("plus")}${t("New case", "புதிய வழக்கு", "नया मामला")}</a></section>`;
  all.forEach((item, i) => {
    if ($("open" + i))
      $("open" + i).onclick = () => {
        history.pushState(null, "", "#cases");
        render();
        recover(item.type, item);
        icons();
      };
    if ($("del" + i))
      $("del" + i).onclick = () => {
        if (confirm(t("Delete this case?", "நீக்கவா?", "हटाएँ?"))) {
          localStorage.cases = JSON.stringify(
            getCases().filter((c) => c.date !== item.date),
          );
          render();
        }
      };
  });
}
function cases() {
  main.innerHTML = "<div id=list></div>";
  list(false);
}
const safety = () =>
  t(
    "Do not pay, send more images or download copies. Tell a trusted adult. If in immediate danger, contact local emergency services.",
    "பணம் அனுப்பவோ படங்களைப் பதிவிறக்கவோ பகிரவோ வேண்டாம். நம்பகமான பெரியவரிடம் சொல்லுங்கள். உடனடி ஆபத்தில் அவசர சேவையை அழைக்கவும்.",
    "पैसे या और तस्वीरें न भेजें। प्रतियाँ डाउनलोड न करें। भरोसेमंद वयस्क को बताएँ। तुरंत खतरा हो तो स्थानीय आपात सेवा को बुलाएँ।",
  );
function support() {
  return `<div class="tip stack"><strong>${t("This is not your fault.", "இது உங்கள் தவறு இல்லை.", "इसमें आपकी गलती नहीं है।")}</strong><p>${safety()}</p><div class=row><a class="btn primary" href="tel:112">112 · ${t("India emergency", "இந்திய அவசர உதவி", "भारत आपात सहायता")}</a><a class=btn href="tel:1098">1098 · ${t("Child Helpline", "குழந்தைகள் உதவி", "बाल सहायता")}</a></div><small>${t("Calls may appear in your phone history. Use a safe device.", "அழைப்பு வரலாற்றில் எண் தெரியலாம். பாதுகாப்பான சாதனத்தைப் பயன்படுத்தவும்.", "नंबर कॉल सूची में दिख सकता है। सुरक्षित फ़ोन इस्तेमाल करें।")}</small><a href="https://takeitdown.ncmec.org/">Take It Down · ${t("Under 18 when taken", "படம் எடுத்தபோது 18 வயதிற்குக் கீழ்", "फ़ोटो लेते समय 18 से कम")} ↗</a><a href="https://stopncii.org/">StopNCII · 18+ ↗</a><a href="https://cybercrime.gov.in/">${t("Report cybercrime in India", "இந்திய இணையக் குற்றப் புகார்", "भारत साइबर अपराध रिपोर्ट")} ↗</a></div>`;
}
function help() {
  main.innerHTML = `<div class="panel stack"><div class="row between"><h2>${labels()[3]}</h2>${btn("listenHelp", t("Listen", "கேள்", "सुनें"), "volume-2")}</div><div role=status id=note></div>${support()}<p>${t("These services work with participating platforms. Report the original post separately. Search removal only affects search results.", "பங்கேற்கும் தளங்களில் மட்டுமே இச்சேவைகள் செயல்படும். அசல் பதிவைத் தனியாகப் புகாரளிக்கவும். தேடல் நீக்கம் தேடலை மட்டுமே பாதிக்கும்.", "ये सेवाएँ भागीदार प्लेटफ़ॉर्म पर काम करती हैं। मूल पोस्ट अलग रिपोर्ट करें। खोज से हटाने पर मूल पोस्ट नहीं हटती।")}</p><a href="https://support.google.com/websearch/troubleshooter/3111061">Google Search ↗</a>${btn("getPlan", titles()[4], "arrow-right", "primary")}</div>`;
  $("listenHelp").onclick = () =>
    speak(
      safety() +
        t(
          " In India call 1 1 2 for emergencies or 1 0 9 8 for child support.",
          " இந்திய அவசர உதவி எண் ஒன்று ஒன்று இரண்டு. குழந்தைகள் உதவி ஒன்று பூஜ்ஜியம் ஒன்பது எட்டு.",
          " भारत में आपातकाल के लिए एक एक दो या बाल सहायता के लिए एक शून्य नौ आठ पर कॉल करें।",
        ),
    );
  $("getPlan").onclick = () => {
    history.pushState(null, "", "#recover");
    render();
    recover(3);
    icons();
  };
}
function recover(type = 0, item = null) {
  const steps = t(
    [
      "Keep the link, account name and date somewhere private.",
      "Report through the platform’s menu under ",
      "Record the reference number privately and check for a reply.",
    ],
    [
      "இணைப்பு, பெயர், தேதியைப் பாதுகாப்பாகக் குறிக்கவும்.",
      "தளத்தில் புகார் அளிக்கவும் · ",
      "புகார் எண்ணைத் தனியாக வைத்துப் பதிலைச் சரிபார்க்கவும்.",
    ],
    [
      "लिंक, खाता और तारीख निजी तौर पर लिखें।",
      "प्लेटफ़ॉर्म पर रिपोर्ट करें · ",
      "संदर्भ संख्या निजी रखें और जवाब देखें।",
    ],
  );
  steps[1] += labels()[type];
  main.innerHTML = `<div class="panel stack"><h2>${t("Recovery plan", "மீட்புத் திட்டம்", "रिकवरी योजना")}</h2><select id=issue aria-label="Issue" ${item ? "disabled" : ""}>${options(labels(), type)}</select>${type === 3 ? support() : ""}
 <div id=steps class=stack>${steps.map((s, i) => `<label><input type=checkbox ${item?.done[i] ? "checked" : ""}> ${s}</label>`).join("")}</div>
 <small>${t("Only the category, date and checked steps are saved in this browser. Anyone using this profile can see them.", "வகை, தேதி, படிகள் மட்டும் இந்த உலாவியில் சேமிக்கப்படும். இதைப் பயன்படுத்துவோர் பார்க்கலாம்.", "श्रेणी, तारीख और चरण इस ब्राउज़र में सहेजे जाते हैं। इस प्रोफ़ाइल के अन्य लोग उन्हें देख सकते हैं।")}</small>
 <div class=row>${btn("save", t("Save progress", "சேமி", "सहेजें"), "folder-open", "primary")}<a href="#cases" id=allcases>${titles()[5]} →</a></div>
 <h3>${t("Editable report", "திருத்தக்கூடிய புகார்", "रिपोर्ट का मसौदा")}</h3><textarea spellcheck=false aria-label="Report" id=draft>${t("Please review [URL]. I am reporting", "[URL] ஐப் பரிசீலிக்கவும். புகார் வகை", "कृपया [URL] देखें। शिकायत")} — ${labels()[type]}. ${t("Please remove content that violates your policies and send me a reference number.", "விதி மீறிய பதிவை நீக்கிப் புகார் எண்ணை அனுப்பவும்.", "नियमों का उल्लंघन करने वाली सामग्री हटाकर संदर्भ संख्या भेजें।")}</textarea>
 <small>${t("Review and send it yourself through the platform. Nothing is submitted automatically.", "சரிபார்த்து நீங்களே தளத்தில் அனுப்பவும்.", "जाँच कर खुद प्लेटफ़ॉर्म पर भेजें।")}</small>
 <div class=row>${btn("copy", t("Copy draft", "நகலெடு", "कॉपी करें"), "copy")}${btn("read", t("Read steps", "படிகளை வாசி", "चरण सुनें"), "volume-2")}<span role=status id=note></span></div></div>`;
  $("issue").onchange = (e) => {
    stop();
    recover(+e.target.value);
    icons();
  };
  $("read").onclick = () =>
    speak((type === 3 ? safety() : "") + steps.join(". "));
  $("allcases").onclick = () => {
    if (location.hash === "#cases") render();
  };
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("draft").value);
      $("note").textContent = t("Copied", "நகலானது", "कॉपी हुआ");
    } catch {
      $("draft").select();
    }
  };
  $("save").onclick = () => {
    item ??= { date: Date.now(), type };
    $("issue").disabled = true;
    item.done = [...document.querySelectorAll("#steps input")].map(
      (x) => x.checked,
    );
    localStorage.cases = JSON.stringify([
      item,
      ...getCases().filter((c) => c.date !== item.date),
    ]);
    $("save").textContent = t("Saved ✓", "சேமித்தது ✓", "सहेजा ✓");
  };
}
const offline = () =>
  t("On-device guidance", "சாதன வழிகாட்டல்", "डिवाइस मार्गदर्शन");
const audioError = () =>
  t(
    "Audio unavailable. Use text instead.",
    "ஒலி கிடைக்கவில்லை. உரையைப் பயன்படுத்தவும்.",
    "आवाज़ उपलब्ध नहीं। टेक्स्ट इस्तेमाल करें।",
  );
function speak(text) {
  if (window.speechSynthesis?.speaking) {
    stop();
    return;
  }
  if (!window.speechSynthesis) {
    $("note").textContent = audioError();
    return;
  }
  const u = new SpeechSynthesisUtterance(text),
    note = $("note");
  u.lang = codes[L] + "-IN";
  u.onerror = (e) => {
    if (!["canceled", "interrupted"].includes(e.error))
      note.textContent = audioError();
  };
  speechSynthesis.speak(u);
}
// Small offline retrieval model for phrases outside high-precision routing rules.
const examples = [
  "without permission someone uploaded my pictures leaked my photos no consent | என் அனுமதி இல்லாமல் படம் வெளியிட்டார் | मेरी अनुमति के बिना तस्वीर डाली",
  "stole my identity posing as me pretending to be me using my name cloned my account | என் பெயரில் கணக்கு | मेरे नाम से अकाउंट बनाया",
  "someone changed my photo face swap photoshop altered my picture ai generated | முகம் மாற்றப்பட்டது | चेहरा बदल दिया",
  "demanding money pay or leak expose my pictures | பணம் கேட்டு பயமுறுத்துகிறார் | पैसे मांग रहा है",
  "remove location details erase address cover phone number blur private info before posting | முகவரி அழிக்க | पता हटाना है",
  "inspect images look for changes verify a picture real or fake | உண்மையான படமா | तस्वीर असली है या नहीं",
];
function nearest(text) {
  const grams = (s) => {
    const terms = new Set();
    for (const w of s.toLowerCase().split(/[^\p{L}\p{M}]+/u)) {
      if (
        w.length < 3 ||
        [
          "the",
          "for",
          "and",
          "was",
          "are",
          "how",
          "can",
          "you",
          "has",
          "someone",
        ].includes(w)
      )
        continue;
      for (let j = 0; j < w.length - 2; j++) terms.add(w.slice(j, j + 3));
    }
    return [...terms];
  };
  const q = grams(text);
  let best = 0.27,
    result;
  examples.forEach((line, i) =>
    line.split("|").forEach((sentence) => {
      const words = grams(sentence),
        common = words.filter((w) => q.includes(w)).length;
      const score = common / Math.sqrt(q.length * words.length);
      if (common >= 4 && score > best) {
        result = i;
        best = score;
      }
    }),
  );
  return result;
}
function assistant() {
  main.innerHTML = `<div class="panel stack"><span class="tile violet">${icon("sparkles")}</span><h2>${t("How can I help?", "என்ன உதவி வேண்டும்?", "मैं कैसे मदद करूँ?")}</h2>
 <p>${t("Describe the issue without names, links or private details. I can suggest a tool or prepare a recovery plan.", "பெயர், இணைப்பு, தனிப்பட்ட தகவல் இல்லாமல் சிக்கலை விவரிக்கவும். கருவி அல்லது மீட்புத் திட்டத்தைப் பரிந்துரைப்பேன்.", "नाम, लिंक या निजी जानकारी के बिना समस्या बताएँ। मैं साधन या रिकवरी योजना सुझा सकता हूँ।")}</p>
 <textarea id=story aria-label="Message" maxlength=600 spellcheck=false placeholder="${t("Someone made a fake profile using my photo…", "என் படத்தை வைத்து போலிக் கணக்கு உருவாக்கினர்…", "किसी ने मेरी फ़ोटो से नकली खाता बनाया…")}"></textarea>
 <small>${t("Voice features may use online speech providers. Review dictation before sending.", "குரல் சேவை இணையத்தைப் பயன்படுத்தலாம். அனுப்புமுன் உரையைச் சரிபார்க்கவும்.", "आवाज़ के लिए ऑनलाइन सेवा लग सकती है। भेजने से पहले जाँचें।")}</small>
 <label id=permission hidden><input type=checkbox id=consent> ${t("Send this message to OpenAI once for AI guidance", "இந்தச் செய்தியை ஒருமுறை OpenAI க்கு அனுப்பவும்", "यह संदेश एक बार OpenAI को भेजें")}</label>
 <div class=row>${btn("suggest", t("Get guidance", "வழிகாட்டல்", "सलाह लें"), "send", "primary")}${btn("mic", t("Dictate", "பேசு", "बोलें"), "mic")}${btn("stop", t("Stop", "நிறுத்து", "रोकें"), "square")}<span class=badge id=mode>${offline()}</span></div>
 <div id=note role=status></div><div id=answer></div><a href="#help" class=danger>${icon("shield-alert")}${labels()[3]} →</a></div>`;
  const story = $("story"),
    note = $("note"),
    answer = $("answer"),
    box = $("consent");
  $("permission").hidden = !ready;
  function reset() {
    seq++;
    box.checked = false;
    answer.innerHTML = "";
    note.textContent = "";
    stop();
  }
  story.oninput = reset;
  $("stop").onclick = () => {
    seq++;
    stop();
    note.textContent = "";
  };
  $("mic").onclick = () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) {
      note.textContent = audioError();
      return;
    }
    reset();
    const rec = (active = new R());
    rec.lang = codes[L] + "-IN";
    note.textContent = t("Listening…", "கேட்கிறேன்…", "सुन रहा हूँ…");
    rec.onresult = (e) => {
      if (active === rec) {
        story.value = e.results[0][0].transcript.slice(0, 600);
        note.textContent = "";
      }
    };
    rec.onerror = () => {
      if (active === rec) note.textContent = audioError();
    };
    rec.onend = () => {
      if (active === rec) {
        active = null;
        if (!story.value) note.textContent = audioError();
      }
    };
    rec.start();
  };
  $("suggest").onclick = async () => {
    const text = story.value.trim(),
      remote = box.checked;
    reset();
    if (!text) {
      story.focus();
      return;
    }
    const id = seq;
    const rules = [
      /threat|black.?mail|extort|intimate|nude|pay or|sextort|leak|மிரட்ட|அந்தரங்க|பயமுறுத்த|धमक|ब्लैकमेल|धमकी/i,
      /impersonat|fake (account|profile)|pretending|போலி|फर्जी|नकली खाता/i,
      /deepfake|morph|edited|altered|manipulat|திருத்த|எடிட்|बदली|एडिट/i,
      /share|post|publish|பகிர|பதிவிட|शेयर|पोस्ट/i,
      /gps|metadata|hide|redact|location|மறை|இருப்பிட|छिपा|लोकेशन/i,
      /scan|compare|check|ஒப்பிட|ஆய்வு|जाँच|तुलना/i,
    ];
    let route =
        [3, 1, 2, 0, 4, 5][rules.findIndex((r) => r.test(text))] ??
        nearest(text),
      source = offline();
    if (remote && route !== 3) {
      note.textContent = "OpenAI…";
      try {
        const res = await fetch("/route", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(text),
        });
        const idx = await res.json();
        if (!res.ok || !Number.isInteger(idx) || idx < 0 || idx > 5)
          throw Error();
        source = "OpenAI";
        route = idx;
      } catch {
        source =
          t("AI unavailable", "AI கிடைக்கவில்லை", "AI अनुपलब्ध") +
          " · " +
          offline();
      }
    }
    if (id !== seq) return;
    note.textContent = source;
    const target = route === 4 ? 3 : route === 5 ? 2 : 4;
    const advice =
      [
        t(
          "Report the original post for a privacy violation.",
          "அசல் பதிவைத் தனியுரிமை மீறல் எனப் புகாரளிக்கவும்.",
          "मूल पोस्ट की गोपनीयता उल्लंघन के लिए रिपोर्ट करें।",
        ),
        t(
          "Report the profile for impersonation. Warn contacts through a trusted channel.",
          "போலிக் கணக்கைப் புகாரளித்து நண்பர்களை எச்சரிக்கவும்.",
          "फर्जी खाते की रिपोर्ट करें और परिचितों को सतर्क करें।",
        ),
        t(
          "Report the edited image. A pixel comparison cannot prove who changed it.",
          "திருத்திய படத்தைப் புகாரளிக்கவும். யார் மாற்றியது என ஒப்பீடு காட்டாது.",
          "बदली तस्वीर रिपोर्ट करें। तुलना से संपादक का पता नहीं चलता।",
        ),
        safety(),
        t(
          "Cover private details and export a clean copy.",
          "தனிப்பட்ட விவரங்களை மறைத்து நகலைச் சேமிக்கவும்.",
          "निजी विवरण छिपाकर प्रति सहेजें।",
        ),
        t(
          "Inspect metadata or compare two ordinary photos.",
          "படத் தரவை ஆய்வு செய்யவும் அல்லது இரு படங்களை ஒப்பிடவும்.",
          "जानकारी देखें या दो तस्वीरों की तुलना करें।",
        ),
      ][route] ||
      t(
        "Choose the closest issue in the recovery center.",
        "மீட்பு மையத்தில் சிக்கலைத் தேர்ந்தெடுக்கவும்.",
        "रिकवरी केंद्र में समस्या चुनें।",
      );
    answer.innerHTML = `<section class="tip stack"><h3>${labels()[route] || titles()[target]}</h3><p>${advice}</p><div class=row>${btn("action", titles()[target], "arrow-right", "primary")}${btn("voice", t("Listen", "கேள்", "सुनें"), "volume-2")}</div></section>`;
    $("voice").onclick = () => speak(advice);
    $("action").onclick = () => {
      history.pushState(null, "", "#" + paths[target]);
      render();
      if (target === 4) recover(route);
      icons();
    };
    icons();
  };
}
function settings() {
  main.innerHTML = `<div class="panel stack"><h2>${titles()[1]}</h2><p>${ready ? "OpenAI · " + t("Opt in per message", "ஒவ்வொரு செய்திக்கும் அனுமதி", "हर संदेश के लिए अनुमति") : offline() + " · " + t("Local matching active. Set OPENAI_API_KEY on the server to enable AI.", "உள்ளூர் விதிகள் இயங்குகின்றன. AI க்கு சேவையகத்தில் OPENAI_API_KEY சேர்க்கவும்.", "स्थानीय नियम चालू हैं। AI के लिए सर्वर पर OPENAI_API_KEY सेट करें।")}</p><h3>${t("Install app", "செயலியை நிறுவு", "ऐप इंस्टॉल करें")}</h3><p>${t("Use Install app or Add to Home Screen in your browser menu. On iPhone use Safari’s Share menu.", "உலாவி மெனுவில் முகப்புத் திரையில் சேர் என்பதைத் தேர்ந்தெடுக்கவும். iPhone இல் Safari பகிர்வு மெனுவைப் பயன்படுத்தவும்.", "ब्राउज़र मेन्यू में होम स्क्रीन पर जोड़ें चुनें। iPhone पर Safari का शेयर मेन्यू खोलें।")}</p>${btn("erase", t("Erase saved cases", "வழக்குகளை நீக்கு", "मामले मिटाएँ"), "trash-2", "danger")}</div>`;
  $("erase").onclick = () => {
    if (
      confirm(t("Erase all saved cases?", "அனைத்தையும் நீக்கவா?", "सभी मिटाएँ?"))
    ) {
      localStorage.removeItem("cases");
      location.hash = "cases";
    }
  };
}
function scan(protect) {
  const upload = (i, name) =>
    `<label class=drop>${icon("image-plus")}${name}<input id=f${i} type=file accept="image/png,image/jpeg,image/webp"></label><div id=m${i}></div><canvas hidden id=c${i}></canvas>`;
  main.innerHTML = `<div class="panel stack"><div class="row between"><h2>${titles()[protect ? 3 : 2]}</h2>${protect ? "" : btn("demo", t("Try sample", "மாதிரி", "उदाहरण"), "image")}</div><p>${t("Ordinary photos only. For intimate image abuse, use Help without uploading.", "சாதாரண படங்கள் மட்டும். அந்தரங்கப் படங்களுக்கு பதிவேற்றாமல் உதவி பெறவும்.", "केवल सामान्य फ़ोटो। अंतरंग तस्वीरों के लिए बिना अपलोड सहायता लें।")} JPG, PNG, WebP · 12 MB</p>
 ${upload(0, t("Choose a photo", "படம் தேர்வு", "फ़ोटो चुनें"))}
 <div id=screening></div>
 ${protect ? "" : upload(1, t("Compare with another copy (optional)", "ஒப்பிட மற்றொரு படம் (விருப்பம்)", "दूसरी प्रति से तुलना (वैकल्पिक)"))}
 <div id=matcher></div><div class=stack id=result role=status></div><p>${protect ? t("PNG export removes original metadata. Check visible details. Images resize to 2400 px maximum.", "PNG இல் அசல் மெட்டாடேட்டா நீக்கப்படும். தெரியும் விவரங்களைச் சரிபார்க்கவும். அதிகபட்சம் 2400 px.", "PNG में मूल मेटाडेटा हटता है। दिखने वाले विवरण जाँचें। अधिकतम 2400 px।") : t("Metadata can be removed or forged. These checks cannot verify authenticity or detect deepfakes reliably.", "தரவை நீக்கலாம் அல்லது மாற்றலாம். உண்மைத்தன்மை அல்லது டீப்ஃபேக் என்பதை உறுதிப்படுத்த முடியாது.", "मेटाडेटा हटाया या बदला जा सकता है। ये जाँच असलियत या डीपफेक की पुष्टि नहीं करती।")}</p>${btn("reset", t("Clear files", "படங்களை நீக்கு", "फ़ाइलें हटाएँ"), "trash-2")}</div>`;
  $("reset").onclick = render;
  if (!protect)
    $("demo").onclick = () => {
      render();
      sample();
    };
  main.querySelectorAll("input").forEach(
    (el, i) =>
      (el.onchange = async () => {
        const file = el.files[0],
          c = $("c" + i),
          info = $("m" + i);
        if (!file) return;
        $("matcher").replaceChildren();
        if (i === 0) {
          haltScan();
          $("screening").replaceChildren();
        }
        c.hidden = true;
        info.textContent = "…";
        $("result").innerHTML = "";
        try {
          if (
            file.size > 12000000 ||
            !["image/png", "image/jpeg", "image/webp"].includes(file.type)
          )
            throw Error();
          const img = await createImageBitmap(file);
          if (!c.isConnected || file !== el.files[0]) {
            img.close();
            return;
          }
          const k = Math.min(
            1,
            (protect ? 2400 : 1000) / Math.max(img.width, img.height),
          );
          c.width = Math.max(1, Math.round(img.width * k));
          c.height = Math.max(1, Math.round(img.height * k));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          const size = img.width + " × " + img.height;
          img.close();
          const tags = await exifr
            .parse(file, {
              pick: [
                "GPSLatitude",
                "GPSLongitude",
                "Make",
                "Model",
                "Software",
                "DateTimeOriginal",
                "DigitalSourceType",
              ],
            })
            .catch(() => null);
          if (!c.isConnected || file !== el.files[0]) return;
          info.textContent =
            size +
            " · " +
            (tags && Object.keys(tags).length
              ? Object.keys(tags)
                  .filter((k) => !["latitude", "longitude"].includes(k))
                  .join(", ")
              : t(
                  "No supported tags read",
                  "படிக்கக்கூடிய குறிச்சொல் இல்லை",
                  "समर्थित टैग नहीं मिले",
                ));
          if (
            /trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia/i.test(
              String(tags?.DigitalSourceType),
            )
          ) {
            info.textContent +=
              " · " +
              t(
                "Metadata declares AI-generated content. This label is unverified.",
                "AI உருவாக்கம் எனக் குறிக்கப்பட்டுள்ளது. இது உறுதிப்படுத்தப்படவில்லை.",
                "मेटाडेटा में AI सामग्री का संकेत है। इसकी पुष्टि नहीं हुई है।",
              );
          }
          c.hidden = false;
          if (!protect && i === 0) photoTools();
          if (protect) editor(c);
          else if (!$("c0").hidden && !$("c1").hidden) analyse();
        } catch {
          if (file === el.files[0])
            info.textContent = t(
              "Cannot read file",
              "படிக்க முடியவில்லை",
              "फ़ाइल नहीं खुली",
            );
        }
      }),
  );
}
function editor(c) {
  $("result").innerHTML =
    `<p>${t("Drag over details to cover them permanently in the exported copy.", "மறைக்க வேண்டிய பகுதியை இழுத்துத் தேர்ந்தெடுக்கவும்.", "छिपाने के लिए हिस्से पर खींचें।")}</p><div class=row>${btn("undo", t("Undo", "பின்வாங்கு", "पूर्ववत"), "history")}${btn("export", t("Download PNG", "PNG பதிவிறக்கு", "PNG सहेजें"), "download", "primary")}</div>`;
  icons();
  const ctx = c.getContext("2d"),
    base = ctx.getImageData(0, 0, c.width, c.height),
    rects = [];
  let start;
  const xy = (e) => {
    const r = c.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * c.width) / r.width,
      ((e.clientY - r.top) * c.height) / r.height,
    ];
  };
  function draw(temp) {
    ctx.putImageData(base, 0, 0);
    ctx.fillStyle = "#121c28";
    for (const [x, y, a, b] of temp ? [...rects, temp] : rects)
      ctx.fillRect(
        Math.floor(Math.min(x, a)),
        Math.floor(Math.min(y, b)),
        Math.ceil(Math.abs(a - x)) + 2,
        Math.ceil(Math.abs(b - y)) + 2,
      );
  }
  c.style.touchAction = "none";
  c.style.cursor = "crosshair";
  c.onpointerdown = (e) => {
    if (e.isPrimary) {
      start = xy(e);
      c.setPointerCapture(e.pointerId);
    }
  };
  c.onpointermove = (e) => {
    if (start && e.isPrimary) draw([...start, ...xy(e)]);
  };
  c.onpointerup = (e) => {
    if (start && e.isPrimary) {
      rects.push([...start, ...xy(e)]);
      start = null;
      draw();
    }
  };
  c.onpointercancel = () => {
    start = null;
    draw();
  };
  $("undo").onclick = () => {
    rects.pop();
    draw();
  };
  $("export").onclick = () =>
    c.toBlob((blob) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "reclaim.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    });
}
function sample() {
  for (let i = 0; i < 2; i++) {
    const c = $("c" + i),
      x = c.getContext("2d");
    c.width = 800;
    c.height = 400;
    let g = x.createLinearGradient(0, 0, 0, 400);
    g.addColorStop(0, "#8fbbc9");
    g.addColorStop(0.65, "#ffdfa9");
    g.addColorStop(1, "#ef9579");
    x.fillStyle = g;
    x.fillRect(0, 0, 800, 400);
    if (i) {
      x.fillStyle = "#fffcd1";
      x.beginPath();
      x.arc(551, 110, 45, 0, 7);
      x.fill();
    }
    for (let j = 0; j < 5; j++) {
      x.fillStyle = ["#899c9a", "#628584", "#396869", "#214e4c", "#103835"][j];
      x.beginPath();
      x.moveTo(0, 400);
      for (let a = 0; a <= 800; a++)
        x.lineTo(
          a,
          172 +
            j * 48 +
            44 * Math.sin(a / 95 + j * 4) +
            14 * Math.sin(a / 32 + j) +
            5 * Math.cos(a / 9) +
            2 * Math.sin(a),
        );
      x.lineTo(800, 400);
      x.fill();
    }
    c.hidden = false;
  }
  analyse();
}
function analyse() {
  matchTool();
  const a = $("c0"),
    b = $("c1"),
    r = $("result");
  const w = a.width,
    h = a.height;
  if (Math.abs(w / h - b.width / b.height) > (0.02 * w) / h) {
    r.textContent = t(
      "For a pixel map, choose matching proportions or use screenshot search above.",
      "ஒரே விகிதப் படங்களைத் தேர்ந்தெடுக்கவும்.",
      "समान अनुपात की तस्वीरें चुनें।",
    );
    return;
  }
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  c.setAttribute("aria-label", "Changed pixels in coral");
  const x = c.getContext("2d");
  x.drawImage(b, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h),
    p = d.data,
    q = a.getContext("2d").getImageData(0, 0, w, h).data;
  let n = 0;
  for (let i = 0; i < p.length; i += 4) {
    const changed = [0, 1, 2, 3].some(
      (j) => Math.abs(p[i + j] - q[i + j]) > 24,
    );
    if (changed) n++;
    const v = q[i] * 0.26;
    p[i] = changed ? 255 : v;
    p[i + 1] = changed ? 110 : v + 24;
    p[i + 2] = changed ? 74 : v + 22;
    p[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  r.innerHTML =
    "<h3>" +
    ((100 * n) / w / h).toFixed(2) +
    "% " +
    t("of preview pixels flagged", "பிக்சல்கள் வேறுபடுகின்றன", "पिक्सेल अलग हैं") +
    "</h3><p>" +
    t(
      "Coral shows channel differences above 24/255. Compression or misalignment can also cause changes.",
      "பவள நிறம் 24/255 க்கு மேல் உள்ள மாற்றங்களைக் காட்டுகிறது. சுருக்கமும் காரணமாகலாம்.",
      "लाल रंग 24/255 से अधिक अंतर दिखाता है। संपीड़न या स्थिति भी कारण हो सकते हैं।",
    ) +
    "</p>";
  r.append(c);
}
render();
if (location.protocol !== "file:" && navigator.onLine)
  fetch("/status")
    .then((r) => r.json())
    .then((on) => {
      ready = on === true;
      if ($("permission")) $("permission").hidden = !ready;
      if (location.hash === "#settings") {
        settings();
        icons();
      }
    })
    .catch(() => {});
if (location.protocol !== "file:" && "serviceWorker" in navigator)
  navigator.serviceWorker.register("/sw.js");
