// 1. Initialize map centered on Manouba [36.81, 10.07], zoom 13
const map = L.map("map").setView([36.81, 10.07], 13);

// 2. Add Esri World Street Map base layer
L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
  {
    attribution: "Tiles © Esri"
  }
).addTo(map);

// 3. Category colors
const categoryColors = {
  Education: "#2a8c76",
  Health: "#e0532c",
  Food: "#f2a61e",
  Culture: "#4c668d",
  Services: "#8a3ab9"
};

// 4. POI dataset (at least 5 POIs in Manouba)
const pois = [
  {
    name: "University of Manouba",
    category: "Education",
    lat: 36.8165,
    lng: 10.0620,
    description: "Main university campus hosting multiple faculties, institutes, and research centers.",
    address: "Campus Universitaire de la Manouba, 2010 Manouba",
    hours: "Mon–Sat: 08:00 – 18:00"
  },
  {
    name: "Hôpital Razi",
    category: "Health",
    lat: 36.8143,
    lng: 10.0758,
    description: "Major public university hospital and specialized medical center serving Manouba.",
    address: "Rue des Orangers, 2010 Manouba",
    hours: "Open 24 hours"
  },
  {
    name: "Café du Campus",
    category: "Food",
    lat: 36.8125,
    lng: 10.0665,
    description: "Local café and snack bar popular with students and residents near the campus.",
    address: "Avenue de la Liberté, 2010 Manouba",
    hours: "Daily: 07:00 – 22:00"
  },
  {
    name: "Palais de la Rose (Ksar El Ward)",
    category: "Culture",
    lat: 36.8095,
    lng: 10.0888,
    description: "Historic 18th-century palace in Manouba housing the National Military Museum.",
    address: "Avenue Habib Bourguiba, 2010 Manouba",
    hours: "Tue–Sun: 09:00 – 17:00"
  },
  {
    name: "Municipalité de la Manouba",
    category: "Services",
    lat: 36.8082,
    lng: 10.0972,
    description: "Town hall providing civil registry, urban planning, and local public services.",
    address: "Avenue Habib Bourguiba, 2010 Manouba",
    hours: "Mon–Fri: 08:30 – 16:30"
  }
];

// DOM references
const categoryFilter = document.getElementById("category-filter");
const placeholderMsg = document.getElementById("placeholder-msg");
const poiDetails = document.getElementById("poi-details");
const poiNameEl = document.getElementById("poi-name");
const poiCategoryEl = document.getElementById("poi-category");
const poiDescriptionEl = document.getElementById("poi-description");
const poiAddressEl = document.getElementById("poi-address");
const poiHoursEl = document.getElementById("poi-hours");
const zoomBtn = document.getElementById("zoom-btn");
const poiListEl = document.getElementById("poi-list");

const markersLayer = L.layerGroup().addTo(map);
let selectedPoi = null;

// Create a colored SVG pin icon for a given category
function createPinIcon(color) {
  return L.divIcon({
    className: "custom-pin",
    html: `<svg width="28" height="38" viewBox="0 0 28 38" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.3 0 0 6.3 0 14c0 10.5 14 24 14 24s14-13.5 14-24C28 6.3 21.7 0 14 0z" fill="${color}" stroke="#ffffff" stroke-width="2"/>
      <circle cx="14" cy="14" r="5" fill="#ffffff"/>
    </svg>`,
    iconSize: [28, 38],
    iconAnchor: [14, 38],
    popupAnchor: [0, -34]
  });
}

// Update the right-hand info panel and open the marker popup
function selectPoi(poi, marker) {
  selectedPoi = poi;
  placeholderMsg.classList.add("hidden");
  poiDetails.classList.remove("hidden");

  poiNameEl.textContent = poi.name;
  poiCategoryEl.textContent = poi.category;
  poiCategoryEl.style.backgroundColor = categoryColors[poi.category];
  poiDescriptionEl.textContent = poi.description;
  poiAddressEl.textContent = poi.address;
  poiHoursEl.textContent = poi.hours;

  marker.openPopup();
}

// Render markers on the map and items in the clickable list
function renderPois(selectedCategory) {
  markersLayer.clearLayers();
  poiListEl.innerHTML = "";

  const filtered =
    selectedCategory === "All"
      ? pois
      : pois.filter((poi) => poi.category === selectedCategory);

  filtered.forEach((poi) => {
    const color = categoryColors[poi.category];

    // Add marker with popup
    const marker = L.marker([poi.lat, poi.lng], {
      icon: createPinIcon(color)
    }).addTo(markersLayer);

    marker.bindPopup(`<strong>${poi.name}</strong><br>${poi.category}`);
    marker.on("click", () => selectPoi(poi, marker));

    // Add clickable item to the panel list
    const li = document.createElement("li");
    li.innerHTML = `<span class="dot" style="background-color: ${color};"></span>${poi.name}`;
    li.addEventListener("click", () => selectPoi(poi, marker));
    poiListEl.appendChild(li);
  });
}

// Category filter event
categoryFilter.addEventListener("change", (event) => {
  renderPois(event.target.value);
});

// Zoom to location button event
zoomBtn.addEventListener("click", () => {
  if (selectedPoi) {
    map.setView([selectedPoi.lat, selectedPoi.lng], 16);
  }
});

// Add category legend control to the map
const legend = L.control({ position: "bottomright" });
legend.onAdd = function () {
  const div = L.DomUtil.create("div", "legend");
  div.innerHTML = "<h4>Legend</h4>";
  Object.entries(categoryColors).forEach(([category, color]) => {
    div.innerHTML += `<div class="legend-item"><span class="dot" style="background-color: ${color};"></span>${category}</div>`;
  });
  return div;
};
legend.addTo(map);

// Initial render
renderPois("All");
