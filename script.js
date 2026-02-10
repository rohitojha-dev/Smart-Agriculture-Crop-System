function updateTime() {
    const now = new Date();
    document.getElementById("time").innerText =
        now.toDateString() + " | " + now.toLocaleTimeString();
}

setInterval(updateTime, 1000);
updateTime();
