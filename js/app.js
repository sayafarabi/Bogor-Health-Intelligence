// Bogor Health Intelligence - frontend controller
// Data asli dari hasil QGIS akan dimuat melalui file GeoJSON di folder /data.

const pageTitles = {
  dashboard: "Dashboard", peta: "Peta Interaktif", distribusi: "Distribusi Fasilitas",
  kepadatan: "Kepadatan Penduduk", jangkauan: "Jangkauan Layanan",
  aksesibilitas: "Aksesibilitas", prioritas: "Wilayah Prioritas", metodologi: "Metodologi"
};

function showPage(page) {
  if (!pageTitles[page]) page = "dashboard";
  document.querySelectorAll(".page").forEach(el => el.classList.remove("active"));
  document.getElementById(`page-${page}`)?.classList.add("active");
  document.querySelectorAll(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.page === page));
  document.getElementById("pageTitle").textContent = pageTitles[page];
  document.getElementById("breadcrumbCurrent").textContent = pageTitles[page].toUpperCase();
  document.getElementById("sidebar").classList.remove("open");
  if (page === "peta") setTimeout(() => mainMap?.invalidateSize(), 80);
  if (page === "dashboard") setTimeout(() => dashboardMap?.invalidateSize(), 80);
  window.scrollTo({top: 0, behavior: "smooth"});
}

document.addEventListener("click", event => {
  const link = event.target.closest("[data-page]");
  if (link) {
    event.preventDefault();
    const page = link.dataset.page;
    history.replaceState(null, "", `#${page}`);
    showPage(page);
  }
});
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("open");
});
window.addEventListener("hashchange", () => showPage(location.hash.slice(1) || "dashboard"));

// Peta dasar. Layer analisis akan ditambahkan ketika file GeoJSON hasil QGIS tersedia.
const BOGOR_CENTER = [-6.595, 106.800];
const BASEMAP = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

function createMap(elementId, zoom) {
  const map = L.map(elementId, { scrollWheelZoom: true }).setView(BOGOR_CENTER, zoom);
  L.tileLayer(BASEMAP, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);
  return map;
}
let dashboardMap = null;
let mainMap = null;
if (document.getElementById("dashboardMap")) {
  dashboardMap = createMap("dashboardMap", 11);
  L.circle(BOGOR_CENTER, {radius: 3500, color: "#4b8a66", weight: 1, fillColor: "#80ae8d", fillOpacity: .08}).addTo(dashboardMap);
}
if (document.getElementById("mainMap")) mainMap = createMap("mainMap", 12);

const mapLayers = {
  kecamatan: L.layerGroup(),
  faskes: L.layerGroup(),
  buffer: L.layerGroup(),
  priority: L.layerGroup()
};
const geojsonFiles = {
  kecamatan: "data/kecamatan.geojson",
  faskes: "data/faskes.geojson",
  buffer: "data/buffer_faskes.geojson",
  priority: "data/geoint_prioritas.geojson"
};
const loadedLayers = {};

async function loadGeoJSON(key) {
  if (loadedLayers[key]) return loadedLayers[key];
  try {
    const response = await fetch(geojsonFiles[key]);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const layer = L.geoJSON(data, {
      style: feature => ({
        color: key === "priority" ? "#bd8062" : "#6e987b",
        weight: key === "kecamatan" ? 2 : 1,
        fillColor: key === "priority" ? priorityColor(feature) : "#8eb79a",
        fillOpacity: key === "buffer" ? .13 : .2
      }),
      pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
        radius: 6, color: "#fff", weight: 1.5, fillColor: "#397d59", fillOpacity: 1
      }),
      onEachFeature: (feature, layer) => {
        const props = feature.properties || {};
        const rows = Object.entries(props).slice(0, 12)
          .map(([key, value]) => `<div><b>${escapeHTML(key)}:</b> ${escapeHTML(String(value ?? "-"))}</div>`).join("");
        if (rows) layer.bindPopup(`<div class="feature-popup">${rows}</div>`);
      }
    });
    loadedLayers[key] = layer;
    return layer;
  } catch (error) {
    console.info(`Layer ${key} belum tersedia:`, error.message);
    return null;
  }
}
function priorityColor(feature) {
  const props = feature.properties || {};
  const value = String(props.kelas || props.KELAS || props.prioritas || "").toLowerCase();
  if (value.includes("tinggi")) return "#c96c65";
  if (value.includes("sedang")) return "#d9a24e";
  return "#6e987b";
}
function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[char]));
}

const layerInputs = {
  layerKecamatan: "kecamatan", layerFaskes: "faskes",
  layerBuffer: "buffer", layerPriority: "priority"
};
Object.entries(layerInputs).forEach(([inputId, key]) => {
  document.getElementById(inputId)?.addEventListener("change", async event => {
    if (event.target.checked) {
      const layer = await loadGeoJSON(key);
      if (layer) layer.addTo(mainMap);
    } else if (loadedLayers[key]) {
      mainMap.removeLayer(loadedLayers[key]);
    }
  });
});

// Filter jenis fasilitas berdasarkan properti kategori/jenis pada GeoJSON.
document.getElementById("facilityFilter")?.addEventListener("change", async event => {
  const layer = await loadGeoJSON("faskes");
  if (!layer) return;
  const selected = event.target.value;
  layer.clearLayers();
  const response = await fetch(geojsonFiles.faskes);
  if (!response.ok) return;
  const data = await response.json();
  const filtered = selected === "all" ? data : {
    ...data,
    features: (data.features || []).filter(feature => {
      const p = feature.properties || {};
      return String(p.jenis || p.JENIS || p.kategori || p.KATEGORI || "").toLowerCase() === selected.toLowerCase();
    })
  };
  L.geoJSON(filtered, {
    pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
      radius: 6, color: "#fff", weight: 1.5, fillColor: "#397d59", fillOpacity: 1
    })
  }).addTo(layer);
});
