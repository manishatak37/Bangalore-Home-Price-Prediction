(() => {
  "use strict";

  /* ------------------------------------------------------------
     LOCATIONS is a flat array of strings loaded from the Flask
     API (http://127.0.0.1:5000/get_location_names). Pricing
     multipliers are looked up separately — any location not in
     LOCATION_MULTIPLIERS defaults to neutral (1.0), since the
     API returns 200+ localities but we only hand-tune a few.
  ------------------------------------------------------------ */
  let LOCATIONS = [];


  
  const DEFAULT_MULT = 1.0;

  const BASE_RATE_PER_SQFT = 5400; // ₹, demo baseline

  /* ------------------------------------------------------------
     STATE
  ------------------------------------------------------------ */
  const state = { area: 1000, bhk: 2, bath: 2, location: "" };

  /* ------------------------------------------------------------
     DOM refs
  ------------------------------------------------------------ */
  const areaInput = document.getElementById("area");
  const areaRange = document.getElementById("area-range");
  const bhkRow = document.getElementById("bhk-row");
  const bathRow = document.getElementById("bath-row");
  const locationSel = document.getElementById("location");
  const form = document.getElementById("estimator-form");
  const resultValue = document.getElementById("result-value");
  const areaCallout = document.getElementById("area-callout");
  const roomsGroup = document.getElementById("rooms");
  const fixturesGroup = document.getElementById("fixtures");

  locationSel.selectedIndex = 0; 
  state.location = "";

  /* ------------------------------------------------------------
     Fetch locations from Flask backend, then populate dropdown
  ------------------------------------------------------------ */
  function loadLocations() {
    console.log("Fectchine locations..")
    const url = "http://127.0.0.1:5000/api/get_location_names";

    fetch(url)
      .then(res => {

        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(data => {

        if (!data || !Array.isArray(data.locations)) {
          console.warn("Unexpected response shape:", data);
          return;
        }

        LOCATIONS = data.locations; // array of plain strings, e.g. "koramangala"

        // clear existing options except the disabled placeholder
        locationSel.querySelectorAll("option:not([disabled])").forEach(o => o.remove());

        LOCATIONS
          .slice()
          .sort((a, b) => a.localeCompare(b))
          .forEach(name => {
            const opt = document.createElement("option");
            opt.value = name;                 // keep raw lowercase value (matches API / multiplier keys)
            opt.textContent = toTitleCase(name); // display nicely
            locationSel.appendChild(opt);
          });
      })
      .catch(err => {
        console.error("Failed to load locations:", err);
      });
  }

  locationSel.addEventListener("change", function () {
    // 1. Get the specific value that was just selected

    state.location = locationSel.value;
    
    if (!locationSel.value) return; // Ignore if they selected a blank placeholder

    // 2. STORE IT permanently in the browser's memory (LocalStorage)
    // localStorage.setItem("userChoice", state.location);

    // console.log("Saved to storage:", localStorage.getItem("userChoice"));
  });



  function toTitleCase(str) {
    return str.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1));
  }



  /* ------------------------------------------------------------
     Pill group helper (BHK / Bath)
  ------------------------------------------------------------ */
  function wirePillRow(row, onChange) {
    row.querySelectorAll(".pill").forEach(btn => {
      btn.addEventListener("click", () => {
        row.querySelectorAll(".pill").forEach(b => b.setAttribute("aria-checked", "false"));
        btn.setAttribute("aria-checked", "true");
        onChange(Number(btn.dataset.value));
      });
    });
  }

  wirePillRow(bhkRow, (val) => { state.bhk = val; drawFloorPlan(); });
  wirePillRow(bathRow, (val) => { state.bath = val; drawFloorPlan(); });

  /* ------------------------------------------------------------
     Area input <-> range sync
  ------------------------------------------------------------ */
  function setArea(val) {
    console.log("set area executed")
    const clamped = Math.max(200, Math.min(10000, Number(val) || 0));
    state.area = clamped;
    areaInput.value = clamped;
    areaRange.value = Math.min(6000, clamped);
    areaCallout.textContent = `${clamped.toLocaleString("en-IN")} SQ FT`;
  }
  areaInput.addEventListener("input", (e) => setArea(e.target.value));
  areaRange.addEventListener("input", (e) => setArea(e.target.value));



  /* ------------------------------------------------------------
     FLOOR PLAN DRAWING
     A fixed set of room slots is revealed/hidden based on BHK,
     each with a hand-drafted stroke-draw animation. Bath fixtures
     are small drafted glyphs along the service wall.
  ------------------------------------------------------------ */
  const ROOM_SLOTS = [
    { x: 40, y: 250, w: 230, h: 110, label: "LIVING / DINING", always: true },
    { x: 40, y: 44, w: 140, h: 96, label: "BEDROOM 1" },
    { x: 190, y: 44, w: 140, h: 96, label: "BEDROOM 2" },
    { x: 340, y: 44, w: 140, h: 96, label: "BEDROOM 3" },
    { x: 284, y: 250, w: 96, h: 110, label: "BEDROOM 4" },
    { x: 390, y: 250, w: 90, h: 110, label: "BEDROOM 5" },
  ];
  const BATH_SLOTS = [
    { cx: 300, cy: 165 }, { cx: 330, cy: 165 },
    { cx: 360, cy: 165 }, { cx: 390, cy: 165 },
    { cx: 420, cy: 165 },
  ];

  function drawFloorPlan() {
    roomsGroup.innerHTML = "";
    fixturesGroup.innerHTML = "";

    const bedroomsToShow = state.bhk; // BEDROOM 1..N
    let shown = 0;

    ROOM_SLOTS.forEach((slot) => {
      const isBedroom = !slot.always;
      const bedroomIndex = isBedroom ? shown + 1 : 0;
      if (isBedroom) shown++;
      const visible = slot.always || bedroomIndex <= bedroomsToShow;
      if (!visible) return;

      const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      rect.setAttribute("x", slot.x);
      rect.setAttribute("y", slot.y);
      rect.setAttribute("width", slot.w);
      rect.setAttribute("height", slot.h);
      rect.setAttribute("rx", 2);
      rect.setAttribute("class", "room-rect");
      roomsGroup.appendChild(rect);

      const perimeter = 2 * (slot.w + slot.h) + 40;
      rect.style.strokeDasharray = perimeter;
      rect.style.strokeDashoffset = perimeter;

      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", slot.x + 8);
      label.setAttribute("y", slot.y + 16);
      label.setAttribute("class", "svg-label room-tag");
      label.textContent = slot.always ? slot.label : `BEDROOM ${bedroomIndex}`;
      roomsGroup.appendChild(label);

      requestAnimationFrame(() => {
        rect.classList.add("drawn");
        label.classList.add("drawn");
      });
    });

    for (let i = 0; i < state.bath; i++) {
      const slot = BATH_SLOTS[i];
      if (!slot) break;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "bath-fixture");
      g.innerHTML = `
        <rect x="${slot.cx - 9}" y="${slot.cy - 9}" width="18" height="18" rx="9"></rect>
        <line x1="${slot.cx - 5}" y1="${slot.cy}" x2="${slot.cx + 5}" y2="${slot.cy}"></line>
        <line x1="${slot.cx}" y1="${slot.cy - 5}" x2="${slot.cx}" y2="${slot.cy + 5}"></line>
      `;
      fixturesGroup.appendChild(g);
      requestAnimationFrame(() => g.classList.add("drawn"));
    }
  }


  /* ------------------------------------------------------------
     ESTIMATE
  ------------------------------------------------------------ */
  function estimatePrice() {
    const locMult = LOCATION_MULTIPLIERS[state.location] ?? DEFAULT_MULT;
    const bhkAdj = 1 + (state.bhk - 2) * 0.03;
    const bathAdj = 1 + (state.bath - state.bhk) * 0.015;
    const raw = state.area * BASE_RATE_PER_SQFT * locMult * bhkAdj * bathAdj;
    return raw;
  }

  function formatLakhCrore(rupees) {
    if (rupees >= 1e7) return `₹ ${(rupees / 1e7).toFixed(2)} Cr`;
    return `₹ ${(rupees / 1e5).toFixed(1)} L`;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    console.log("SUBMIT CLICKED");

    if (!state.location) {
      console.log("No location selected");
      locationSel.focus();
      return;
    }

    const url = new URL("http://127.0.0.1:5000/api/predict_home_price");

    const formData = new FormData();
    console.log(state.area)
    formData.append("total_sqft", state.area);
    formData.append("bhk", state.bhk);
    formData.append("bath", state.bath);
    formData.append("location", state.location);

    console.log("Request URL:", url.toString());

    try {
      const response = await fetch(url, {
        method: "POST",
        body : formData // Explicitly a GET request with NO body
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const data = await response.json();
      console.log("Prediction result:", data);



      // 3. Update your UI layout display element here with your prediction data
      // e.g., document.getElementById("uiEstimatedPrice").innerHTML = `<h2>${data.estimated_price} Lakh</h2>`;


      resultValue.textContent = data.estimated_price;
      resultValue.classList.add("show");

    } catch (error) {
      console.error("Fetch operation failed:", error);
      resultValue.textContent = "Unable to estimate";
    }
  });



  /* ------------------------------------------------------------
     INIT
  ------------------------------------------------------------ */
  loadLocations();
  setArea(state.area);
  drawFloorPlan();

})();