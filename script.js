const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const message = document.getElementById("message");
const historyBox = document.getElementById("history");

let searchHistory =
    JSON.parse(localStorage.getItem("weatherHistory")) || [];

displayHistory();

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city !== "") {
        getWeather(city);
    }
});

async function getWeather(city) {

    message.textContent = "جاري البحث...";
    weatherResult.hidden = true;

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("تعذر الاتصال بالخادم");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("لم يتم العثور على المدينة");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("تعذر جلب بيانات الطقس");
        }

        const weatherData = await weatherResponse.json();

        const weather = weatherData.current;

        document.getElementById("cityName").textContent =
            location.name;

        document.getElementById("temperature").textContent =
            weather.temperature_2m + " °C";

        document.getElementById("humidity").textContent =
            weather.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            weather.wind_speed_10m + " كم/س";

        const condition = getCondition(weather.weather_code);

        document.getElementById("description").textContent =
            condition.text;

        document.getElementById("weatherIcon").textContent =
            condition.icon;

        weatherResult.hidden = false;
        message.textContent = "";

        saveHistory(city);

    } catch (error) {

        message.textContent =
            error.message === "Failed to fetch"
            ? "تحقق من اتصال الإنترنت"
            : error.message;

    }
}

function getCondition(code) {

    if (code === 0) {
        return { text: "سماء صافية", icon: "☀️" };
    }

    if (code >= 1 && code <= 2) {
        return { text: "غائم جزئياً", icon: "⛅" };
    }

    if (code === 3) {
        return { text: "غائم", icon: "☁️" };
    }

    if (code === 45 || code === 48) {
        return { text: "ضباب", icon: "🌫️" };
    }

    if ((code >= 71 && code <= 77) ||
        code === 85 || code === 86) {
        return { text: "تساقط الثلوج", icon: "❄️" };
    }

    if (code >= 95) {
        return { text: "عواصف رعدية", icon: "⛈️" };
    }

    if (code >= 51 && code <= 82) {
        return { text: "أمطار", icon: "🌧️" };
    }

    return { text: "حالة الطقس غير محددة", icon: "🌤️" };
}

function saveHistory(city) {

    searchHistory = searchHistory.filter(function(item) {
        return item.toLowerCase() !== city.toLowerCase();
    });

    searchHistory.unshift(city);

    searchHistory = searchHistory.slice(0, 5);

    localStorage.setItem(
        "weatherHistory",
        JSON.stringify(searchHistory)
    );

    displayHistory();
}

function displayHistory() {

    historyBox.innerHTML = "";

    searchHistory.forEach(function(city) {

        const button = document.createElement("button");

        button.textContent = city;
        button.className = "history-btn";

        button.addEventListener("click", function() {

            cityInput.value = city;
            getWeather(city);

        });

        historyBox.appendChild(button);

    });
}