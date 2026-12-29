const mapEl = document.getElementById("map");

if (mapEl && typeof mapboxgl !== "undefined") {
    mapboxgl.accessToken = mapEl.dataset.token;
    const lng = Number(mapEl.dataset.lng);
    const lat = Number(mapEl.dataset.lat);

    const map = new mapboxgl.Map({
        container: "map",
        style: "mapbox://styles/mapbox/streets-v12",
        center: [lng, lat],
        zoom: 9,
    });

    const content = document.createElement("div");
    const heading = document.createElement("h6");
    heading.textContent = mapEl.dataset.title;
    const info = document.createElement("p");
    info.textContent = "Exact location will be provided after booking";
    content.appendChild(heading);
    content.appendChild(info);

    const popup = new mapboxgl.Popup({ offset: 25 }).setDOMContent(content);

    new mapboxgl.Marker({ color: "red" })
        .setLngLat([lng, lat])
        .setPopup(popup)
        .addTo(map);
}