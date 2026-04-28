const textInput = document.getElementById("textInput");
const generateBtn = document.getElementById("generateBtn");
const voiceSelect = document.getElementById("voiceSelect");
const voiceType = document.getElementById("voiceType");
const translateBtn = document.getElementById("translateBtn");

let voices = [];
let filteredVoices = [];

/* LOAD VOICES */
function loadVoices() {
    voices = speechSynthesis.getVoices();

    if (voices.length === 0) {
        setTimeout(loadVoices, 500);
        return;
    }

    populateVoices();
}

speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();

/* POPULATE VOICES */
function populateVoices() {
    voiceSelect.innerHTML = "";

    if (voiceType.value === "male") {
        filteredVoices = voices.filter(v =>
            /male|david|mark|daniel|alex/i.test(v.name)
        );
    } 
    else if (voiceType.value === "female") {
        filteredVoices = voices.filter(v =>
            /female|zira|susan|aria|hazel/i.test(v.name)
        );
    } 
    else {
        filteredVoices = voices;
    }

    filteredVoices.forEach((voice, i) => {
        const option = document.createElement("option");
        option.value = i;
        option.textContent = `${voice.name} (${voice.lang})`;
        voiceSelect.appendChild(option);
    });
}

voiceType.addEventListener("change", populateVoices);

/* GENERATE VOICE */
generateBtn.onclick = () => {
    const text = textInput.value.trim();
    if (!text) return alert("Enter text");

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = filteredVoices[voiceSelect.value];

    speechSynthesis.speak(speech);
};

/* TRANSLATE (WORKING FIX) */
translateBtn.onclick = async () => {
    const text = textInput.value.trim();
    if (!text) return alert("Enter text first");

    try {
        const res = await fetch(
            `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fr&dt=t&q=${encodeURIComponent(text)}`
        );

        const data = await res.json();
        const translated = data[0].map(item => item[0]).join("");

        textInput.value = translated;

    } catch (err) {
        console.log(err);
        alert("Translation failed");
    }
};

/* SAVE */
document.getElementById("saveBtn").onclick = () => {
    localStorage.setItem("voxify_text", textInput.value);
    alert("Saved");
};

/* DOWNLOAD */
document.getElementById("downloadBtn").onclick = () => {
    const text = textInput.value.trim();
    if (!text) return alert("Nothing to download");

    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);
    a.download = "voxify.txt";
    a.click();
};