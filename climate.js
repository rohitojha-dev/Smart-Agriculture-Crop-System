/* =========================
   LIVE CLOCK
========================= */
setInterval(() => {
    document.getElementById("time").innerText =
        new Date().toLocaleString();
}, 1000);


/* =========================
   MAIN WEATHER FUNCTION
========================= */
async function getWeather() {

    const city = document.getElementById("city").value.trim();
    if (city === "") {
        alert("Please enter city name");
        return;
    }

    const WEATHER_KEY = "OPENWEATHER_API_KEY";   // 🔴 replace
    const GEMINI_KEY  = "GEMINI_API_KEY";        // 🔴 replace

    try {
        /* ---------- WEATHER API ---------- */
        const weatherURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${WEATHER_KEY}&units=metric`;

        const weatherRes = await fetch(weatherURL);
        const weather = await weatherRes.json();

        if (weather.cod !== 200) {
            alert("City not found");
            return;
        }

        /* ---------- UPDATE WEATHER UI ---------- */
        document.getElementById("location").innerText =
            weather.name + ", " + weather.sys.country;

        document.getElementById("temp").innerText =
            Math.round(weather.main.temp);

        document.getElementById("humidity").innerText =
            weather.main.humidity;

        document.getElementById("wind").innerText =
            Math.round(weather.wind.speed * 3.6);

        document.getElementById("condition").innerText =
            weather.weather[0].main;

        const rainProb = weather.clouds ? weather.clouds.all : 0;
        document.getElementById("rainProb").innerText =
            rainProb + "%";


        /* ---------- GEMINI PROMPT ---------- */
        const prompt = `
Weather Report:
Location: ${weather.name}
Temperature: ${weather.main.temp} °C
Humidity: ${weather.main.humidity} %
Wind Speed: ${weather.wind.speed} m/s
Weather Condition: ${weather.weather[0].main}
Rain Probability: ${rainProb} %

Give smart farming advisory:
1. Suitable crops
2. Irrigation advice
3. Weather alert if required
Keep response short and clear.
        `;

        /* ---------- GEMINI API ---------- */
        const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_KEY}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }]
                })
            }
        );

        const geminiData = await geminiRes.json();
        const aiText =
            geminiData.candidates[0].content.parts[0].text;

        /* ---------- SIMPLE PARSING ---------- */
        document.getElementById("crops").innerText =
            extractLine(aiText, "crop") || "Check advisory";

        document.getElementById("advice").innerText =
            extractLine(aiText, "irrig") || aiText;

        /* ---------- ALERT ---------- */
        if (aiText.toLowerCase().includes("rain")) {
            showAlert("Heavy rain expected, take necessary precautions");
        } else {
            hideAlert();
        }

    } catch (err) {
        console.error(err);
        alert("Error fetching climate data");
    }
}


/* =========================
   HELPER FUNCTIONS
========================= */
function extractLine(text, keyword) {
    const lines = text.split("\n");
    for (let line of lines) {
        if (line.toLowerCase().includes(keyword)) {
            return line.replace(/[-•]/g, "").trim();
        }
    }
    return "";
}

function showAlert(msg) {
    const box = document.getElementById("alertBox");
    box.style.display = "block";
    box.innerText = "WEATHER ALERT: " + msg;
}

function hideAlert() {
    document.getElementById("alertBox").style.display = "none";
}
