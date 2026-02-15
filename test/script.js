let watchId = null;
let map = null;

document.getElementById('consentCheckbox').addEventListener('change', function() {
    document.getElementById('trackBtn').disabled = !this.checked;
});

document.getElementById('trackBtn').addEventListener('click', function() {
    if (!document.getElementById('consentCheckbox').checked) {
        alert("Please check the box to agree first.");
        return;
    }
    if (navigator.geolocation) {
        watchId = navigator.geolocation.watchPosition(showPosition, showError, { enableHighAccuracy: true, timeout: 10000 });
        document.getElementById('trackBtn').style.display = 'none';
        document.getElementById('stopBtn').style.display = 'inline';
        document.getElementById('map').style.display = 'block';
    } else {
        document.getElementById('locationInfo').innerHTML = "Your browser doesn't support location tracking.";
    }
});

document.getElementById('stopBtn').addEventListener('click', function() {
    if (watchId) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
    document.getElementById('locationInfo').innerHTML = "";
    if (map) {
        map.remove();
        map = null;
    }
    document.getElementById('map').style.display = 'none';
    document.getElementById('trackBtn').style.display = 'inline';
    document.getElementById('stopBtn').style.display = 'none';
});

function showPosition(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    const accuracy = position.coords.accuracy;

    document.getElementById('locationInfo').innerHTML = 
        `Latitude: ${lat.toFixed(6)}<br>Longitude: ${lon.toFixed(6)}<br>Accuracy: ${accuracy.toFixed(2)} meters<br>Last updated: ${new Date().toLocaleTimeString()}`;

    if (!map) {
        map = L.map('map').setView([lat, lon], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
    } else {
        map.setView([lat, lon], 13);
    }

    if (map.marker) {
        map.marker.setLatLng([lat, lon]);
    } else {
        map.marker = L.marker([lat, lon]).addTo(map)
            .bindPopup(`You are here!<br>Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}`)
            .openPopup();
    }
}

function showError(error) {
    let message = "";
    switch(error.code) {
        case error.PERMISSION_DENIED:
            message = "Location access denied. Please allow it in your browser and check the box.";
            break;
        case error.POSITION_UNAVAILABLE:
            message = "Location not available. Try outside or check your device.";
            break;
        case error.TIMEOUT:
            message = "Request timed out. Try again.";
            break;
        case error.UNKNOWN_ERROR:
            message = "An error happened. Try again.";
            break;
    }
    document.getElementById('locationInfo').innerHTML = message;
    document.getElementById('map').style.display = 'none';
}