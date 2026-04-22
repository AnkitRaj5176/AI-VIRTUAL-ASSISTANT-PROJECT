// ===============================
// ELEMENT SELECTION
// ===============================
let btn = document.querySelector("#btn");
let content = document.querySelector("#content");
let voice = document.querySelector("#voice");

// ===============================
// STATE VARIABLES
// ===============================
let isListening = false;
let isSpeaking = false;

// Track opened windows (ONLY those opened by JS)
let openedWindows = {
  youtube: null,
  google: null,
  weather: null,
  songs: null
};

// ===============================
// TEXT TO SPEECH
// ===============================
function speak(text) {
  if (isSpeaking) return;

  isSpeaking = true;
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1;
  utter.pitch = 1;
  utter.volume = 1;
  utter.lang = "en-GB";

  utter.onend = () => {
    isSpeaking = false;
    if (isListening) recognition.start();
  };

  window.speechSynthesis.speak(utter);
}

// ===============================
// SPEECH RECOGNITION SETUP
// ===============================
let SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition = new SpeechRecognition();
recognition.lang = "en-US";
recognition.interimResults = false;
recognition.continuous = false;

// ===============================
// BUTTON CLICK → START / STOP
// ===============================
btn.addEventListener("click", () => {
  if (!isListening) {
    recognition.start();
    isListening = true;
    voice.style.display = "block";
    content.innerText = "Listening...";
    btn.innerText = "🛑 Stop Listening";
    speak("Hello sir, you can start speaking now.");
  } else {
    recognition.stop();
    isListening = false;
    voice.style.display = "none";
    btn.innerText = "🎤 Start Listening";
    speak("Voice recognition stopped. Goodbye Ankit sir!");
  }
});

// ===============================
// SPEECH RESULT
// ===============================
recognition.onresult = (event) => {
  let transcript = event.results[0][0].transcript.toLowerCase();
  content.innerText = transcript;
  takeCommand(transcript);
};

// ===============================
// AUTO RESTART SAFELY
// ===============================
recognition.onend = () => {
  if (isListening && !isSpeaking) recognition.start();
};

// ===============================
// MAIN COMMAND HANDLER
// ===============================
function takeCommand(message) {

  // -------- GREETINGS --------
  if (message.includes("hello") || message.includes("hey")) {
    speak("Hello Sir, what can I help you with?");
  }

  else if (message.includes("who are you")) {
    speak("I am your virtual assistant, created by Ankit Sir.");
  }

  else if (message.includes("how are you")) {
    speak("I am fine sir, thank you for asking.");
  }

  // -------- OPEN COMMANDS --------
  else if (message.includes("open youtube")) {
    openWindow("youtube", "https://www.youtube.com", "YouTube");
  }

  else if (message.includes("open google")) {
    openWindow("google", "https://www.google.com", "Google");
  }

  else if (message.includes("show weather")) {
    openWindow(
      "weather",
      "https://www.google.com/search?q=weather",
      "Weather"
    );
  }

  else if (message.includes("play songs") || message.includes("songs play")) {
    openWindow(
      "songs",
      "https://www.youtube.com/watch?v=-FGYMkL_u-g&list=RD-FGYMkL_u-g",
      "Songs"
    );
  }

  // -------- CLOSE COMMANDS --------
  else if (message.includes("close youtube")) {
    closeWindow("youtube", "YouTube");
  }

  else if (message.includes("close google")) {
    closeWindow("google", "Google");
  }

  else if (message.includes("close weather")) {
    closeWindow("weather", "Weather");
  }

  else if (message.includes("stop songs") || message.includes("close songs")) {
    closeWindow("songs", "Songs");
  }

  // -------- TIME & DATE --------
  else if (message.includes("time")) {
    speak(`The current time is ${new Date().toLocaleTimeString()}`);
  }

  else if (message.includes("date")) {
    speak(`Today's date is ${new Date().toLocaleDateString()}`);
  }

  // -------- STOP LISTENING --------
  else if (message.includes("stop listening")) {
    recognition.stop();
    isListening = false;
    voice.style.display = "none";
    btn.innerText = "🎤 Start Listening";
    speak("Okay Sir, I stopped listening. Goodbye!");
  }

  // -------- FALLBACK SEARCH --------
  else {
    speak(`Searching for ${message} on Google.`);
    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(message)}`,
      "_blank"
    );
  }
}

// ===============================
// OPEN WINDOW FUNCTION (SAFE)
// ===============================
function openWindow(key, url, name) {

  // If already open
  if (openedWindows[key] && !openedWindows[key].closed) {
    speak(`${name} is already open.`);
    openedWindows[key].focus();
    return;
  }

  // Open new window
  openedWindows[key] = window.open(url, "_blank");

  if (!openedWindows[key]) {
    speak(`Popup blocked. Please allow popups for ${name}.`);
    return;
  }

  speak(`${name} opened successfully.`);
}

// ===============================
// CLOSE WINDOW FUNCTION (BEST POSSIBLE)
// ===============================
function closeWindow(key, name) {

  if (openedWindows[key] && !openedWindows[key].closed) {
    try {
      openedWindows[key].close();

      // Check if browser allowed it
      if (openedWindows[key].closed) {
        openedWindows[key] = null;
        speak(`${name} closed successfully.`);
      } else {
        speak(`Browser restriction. Please close ${name} manually.`);
      }

    } catch (error) {
      speak(`Unable to close ${name}. Please close it manually.`);
    }
  } else {
    speak(`${name} is not open.`);
  }
}
