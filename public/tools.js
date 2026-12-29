let pendingInference;
function haltScan() {
  pendingInference?.();
}
async function screenPhoto(c) {
  const a = document.createElement("canvas");
  a.width = a.height = 224;
  const g = a.getContext("2d");
  g.drawImage(c, 0, 0, 224, 224);
  const rgb = g.getImageData(0, 0, 224, 224).data,
    N = 224 * 224,
    x = new Float32Array(N * 3);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < N; i++) x[j * N + i] = rgb[4 * i + j] / 127.5 - 1;
  haltScan();
  return new Promise((resolve, reject) => {
    const worker = new Worker("/infer.js");
    function end(value) {
      worker.terminate();
      pendingInference = null;
      if (typeof value === "number") resolve(value);
      else reject(Error());
    }
    pendingInference = () => end(null);
    worker.onmessage = (e) => end(e.data);
    worker.onerror = pendingInference;
    worker.postMessage(x, [x.buffer]);
  });
}
function photoTools() {
  const c = $("c0"),
    panel = $("screening");
  panel.innerHTML = `<details class=tip><summary>${t("Deepfake screening · Experimental", "டீப்ஃபேக் ஆய்வு · சோதனை", "डीपफेक जाँच · प्रयोगात्मक")}</summary>
 <div class=stack><p>${t("Use one ordinary, tightly framed face photo only. This model can be wrong about real and edited faces. Never use this score as proof or to accuse someone.", "சாதாரண முகப்படம் மட்டும். முடிவு தவறாக இருக்கலாம். இதை ஆதாரமாகப் பயன்படுத்த வேண்டாம்.", "सिर्फ़ सामान्य चेहरे की नज़दीकी तस्वीर चुनें। नतीजा गलत हो सकता है। इसे सबूत न मानें।")}</p>
 ${btn("infer", t("Run on this device", "சாதனத்தில் ஆய்வு செய்", "डिवाइस पर जाँचें"), "scan-face")}<div id=score role=status></div></div></details>`;
  icons();
  $("infer").onclick = async (e) => {
    const button = e.currentTarget,
      score = $("score");
    button.disabled = true;
    score.textContent = t("Checking…", "ஆய்வில்…", "जाँच जारी…");
    try {
      const p = await screenPhoto(c);
      const label =
        p > 0.85
          ? t("Possible manipulation", "மாற்றம் இருக்கலாம்", "संभावित बदलाव")
          : p < 0.15
            ? t(
                "Weak manipulation signal",
                "மாற்றத்திற்கான அறிகுறி குறைவு",
                "बदलाव का कमजोर संकेत",
              )
            : t("Inconclusive", "உறுதியாகத் தெரியவில்லை", "अनिर्णायक");
      score.textContent =
        label +
        " · " +
        t("Model score for “fake”", "போலி மதிப்பெண்", "मॉडल का नकली स्कोर") +
        " " +
        p.toFixed(2) +
        "/1 · " +
        t(
          "Not a probability of abuse.",
          "இது துஷ்பிரயோகத்தின் சான்றல்ல.",
          "यह दुरुपयोग का प्रमाण नहीं है।",
        );
    } catch {
      score.textContent = t(
        "Model unavailable. Run python install_model.py on the host and retry with a modern browser.",
        "மாதிரி இல்லை. கணினியில் python install_model.py இயக்கவும்.",
        "मॉडल उपलब्ध नहीं। कंप्यूटर पर python install_model.py चलाएँ।",
      );
    } finally {
      button.disabled = false;
    }
  };
}
function matchTool() {
  const p = $("matcher");
  p.innerHTML = `<div class="stack tip"><strong>${t("Find photo in a screenshot", "திரைப்பிடிப்பில் படத்தைத் தேடு", "स्क्रीनशॉट में फ़ोटो खोजें")}</strong><p>${t("Use the original first and a screenshot second. Looks for a resized copy or central crop. A match cannot identify a person.", "முதலில் அசல் படம், பிறகு திரைப்பிடிப்பு. ஒற்றுமை அடையாளத்தை உறுதிப்படுத்தாது.", "पहले मूल तस्वीर फिर स्क्रीनशॉट चुनें। मिलान पहचान का प्रमाण नहीं है।")}</p>${btn("match", t("Find similar region", "ஒப்பிடு", "मिलान करें"), "scan-line")}<div role=status id=found></div></div>`;
  icons();
  $("match").onclick = (e) => {
    const button = e.currentTarget,
      status = $("found"),
      a = $("c0"),
      b = $("c1");
    button.disabled = true;
    status.textContent = "…";
    const worker = new Worker("/match.js");
    function finish(r) {
      worker.terminate();
      button.disabled = false;
      if (!status.isConnected) return;
      if (!r) {
        status.textContent = t(
          "No reliable match. Small or heavily edited copies may be missed.",
          "உறுதியான ஒற்றுமை இல்லை. சிறிய படங்கள் தவறலாம்.",
          "भरोसेमंद मिलान नहीं मिला। छोटी प्रतियाँ छूट सकती हैं।",
        );
        return;
      }
      const d = document.createElement("canvas");
      d.width = b.width;
      d.height = b.height;
      const g = d.getContext("2d");
      g.drawImage(b, 0, 0);
      g.strokeStyle = "#ff542d";
      g.lineWidth = 4;
      g.strokeRect(r.x, r.y, r.w, r.h);
      status.textContent = t(
        "Possible visual match. Inspect the outline.",
        "ஒற்றுமை இருக்கலாம். வரையறையைப் பாருங்கள்.",
        "संभावित मिलान। चिह्नित भाग देखें।",
      );
      status.append(d);
    }
    worker.onmessage = (m) => finish(m.data);
    worker.onerror = () => {
      finish(null);
      status.textContent = t(
        "Comparison unavailable",
        "ஒப்பிட முடியவில்லை",
        "तुलना उपलब्ध नहीं",
      );
    };
    worker.postMessage(
      [a, b].map((c) =>
        c.getContext("2d").getImageData(0, 0, c.width, c.height),
      ),
    );
  };
}
