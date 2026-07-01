const API_BASE = "http://localhost:5000/api";

const BACKEND = "http://localhost:5000/api";

// ✅ Fix Weather
async function getWeather(){
  const vid = document.getElementById("villageId").value||"1";
  const res = await fetch(`${BACKEND}/weather/${vid}`); // ✅ correct path
  const w = await res.json();
  document.getElementById("weatherBox").innerHTML = `
    <i class="fa fa-temperature-high"></i> <b>${w.temperature}°C</b><br/>
    <i class="fa fa-droplet"></i> Humidity: ${w.humidity||0}%<br/>
    ☁ ${w.description||"No data"}
  `;
}

// ✅ Fix event listener names
document.getElementById("getWeatherBtn").addEventListener("click", getWeather);
document.getElementById("getHistoryBtn").addEventListener("click", async ()=>{
  const vid=document.getElementById("villageId").value||"1";
  const res=await fetch(`${BACKEND}/weatherHistory/${vid}`); // ✅ correct
  const list=await res.json();
  document.getElementById("weatherHistory").innerHTML=list.map(h=>`
    <div class="card">
      <i class="fa fa-calendar"></i> ${h.fetched_at}<br/>
      <i class="fa fa-temperature-three-quarters"></i> ${h.temperature}°C | 💧 ${h.humidity||0}%<br/>
      ☁ ${h.description}
    </div>
  `).join("");
});

async function loadCrops() {
  const res = await fetch(`${API_BASE}/crops`);
  const crops = await res.json();
  const container = document.getElementById("cropsContainer");
  container.innerHTML = "";

  crops.forEach(crop => {
    container.innerHTML += `
      <div class="card cropCard">
        <img src="${API_BASE.replace('/api','')}/crop_images/${crop.image_filename}" />
        <h3>${crop.name}</h3>
        <p><b>Scientific:</b> ${crop.scientific_name}</p>
        <p><b>Season:</b> ${crop.season}</p>
        <p><b>Soil:</b> ${crop.recommended_soil_type}</p>
        <p><b>Yield/ha:</b> ${crop.avg_yield_per_ha} kg</p>
        <p><b>Cost/ha:</b> ₹${crop.avg_input_cost_per_ha}</p>
      </div>`;
  });
}

async function getWeather() {
  const id = document.getElementById("villageId").value;
  const res = await fetch(`${API_BASE}/weather/${id}`);
  const data = await res.json();
  document.getElementById("weatherResult").innerHTML = `
    <h3>${data.temperature}°C</h3>
    <p><b>Humidity:</b> ${data.humidity}%</p>
    <p><b>Weather:</b> ${data.description}</p>
    <p><small>Fetched at: ${data.fetched_at}</small></p>`;
}

async function getWeatherHistory() {
  const id = document.getElementById("villageId").value;
  const res = await fetch(`${API_BASE}/weatherHistory/${id}`);
  const history = await res.json();
  const container = document.getElementById("weatherHistory");
  container.innerHTML = "";

  history.forEach(h => {
    container.innerHTML += `
      <div>
       🌦 ${h.temperature}°C | 💧 ${h.humidity}% | ${h.description}  
       <br/><small>${h.fetched_at}</small>
      </div>`;
  });
}

async function getMarket() {
  const res = await fetch(`${API_BASE}/cropMarket`);
  const crops = await res.json();
  const container = document.getElementById("marketContainer");
  container.innerHTML = "";

  if (crops.length === 0) {
    container.innerHTML = "<p>No market data found</p>";
    return;
  }

  crops.forEach(c => {
    container.innerHTML += `
      <div>
        <b>${c.crop_name}</b> : ${c.status.toUpperCase()}  
        <br/>Demand: ${c.demand_qty} kg | Produced: ${c.produced_qty} kg  
        <br/><small>Updated: ${c.updated_at}</small>
      </div>`;
  });
}

async function getAlerts() {
  const res = await fetch(`${API_BASE}/alert`);
  const alerts = await res.json();
  const container = document.getElementById("alertsContainer");
  container.innerHTML = "";

  if (alerts.length === 0) {
    container.innerHTML = "<p>No alerts yet ✅</p>";
    return;
  }

  alerts.forEach(a => {
    container.innerHTML += `
      <div>
       🚨 <b>${a.crop_name}</b> : ${a.message}  
       <br/><small>${a.triggered_at}</small>
      </div>`;
  });
}

// Initial Load
loadCrops();
