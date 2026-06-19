/* ============================================================
   COSMOS Space Dashboard - Main JavaScript
   ============================================================
   Section 1: Sidebar navigation between sections
   Section 2: Today in Space (NASA APOD API)
   Section 3: Upcoming Launches (SpaceDevs Launch Library API)
   Section 4: Planets (Solar System OpenData API)
   ============================================================ */


/* ============================================================
   SECTION 1: Sidebar Navigation
   ============================================================
   Each nav link has a data-section attribute that matches the
   data-section attribute of one of the app sections. Clicking a
   link hides every section except the one it points to.
   ============================================================ */

var navLinks = document.querySelectorAll(".nav-link");
var appSections = document.querySelectorAll(".app-section");
var sidebarToggle = document.getElementById("sidebar-toggle");
var sidebar = document.getElementById("sidebar");

function showSection(sectionName) {
  for (var i = 0; i < appSections.length; i++) {
    if (appSections[i].getAttribute("data-section") === sectionName) {
      appSections[i].classList.remove("hidden");
    } else {
      appSections[i].classList.add("hidden");
    }
  }

  for (var j = 0; j < navLinks.length; j++) {
    var link = navLinks[j];
    if (link.getAttribute("data-section") === sectionName) {
      link.classList.add("bg-blue-500/10", "text-blue-400");
      link.classList.remove("text-slate-300");
    } else {
      link.classList.remove("bg-blue-500/10", "text-blue-400");
      link.classList.add("text-slate-300");
    }
  }
}

for (var k = 0; k < navLinks.length; k++) {
  navLinks[k].addEventListener("click", function (e) {
    e.preventDefault();
    var section = this.getAttribute("data-section");
    showSection(section);
    sidebar.classList.remove("sidebar-open");
  });
}

if (sidebarToggle) {
  sidebarToggle.addEventListener("click", function () {
    sidebar.classList.toggle("sidebar-open");
  });
}


/* ============================================================
   SECTION 2: Today in Space (NASA APOD API)
   ============================================================ */

var NASA_API_KEY = "DEMO_KEY";
var APOD_API_URL = "https://api.nasa.gov/planetary/apod";

var apodDateInput = document.getElementById("apod-date-input");
var loadDateBtn = document.getElementById("load-date-btn");
var todayApodBtn = document.getElementById("today-apod-btn");

var apodImageContainer = document.getElementById("apod-image-container");
var apodLoading = document.getElementById("apod-loading");
var apodImage = document.getElementById("apod-image");

var apodDateLabel = document.getElementById("apod-date");
var apodTitle = document.getElementById("apod-title");
var apodDateDetail = document.getElementById("apod-date-detail");
var apodExplanation = document.getElementById("apod-explanation");
var apodCopyright = document.getElementById("apod-copyright");
var apodDateInfo = document.getElementById("apod-date-info");
var apodMediaType = document.getElementById("apod-media-type");

function fetchApodData(date) {
  showApodLoading();

  var url = APOD_API_URL + "?api_key=" + NASA_API_KEY + "&date=" + date;

  fetch(url)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (data.code) {
        showApodError(data.msg || "Could not load this image.");
        return;
      }
      displayApodData(data);
    })
    .catch(function (error) {
      showApodError("Something went wrong while contacting the server.");
      console.log("APOD fetch error:", error);
    });
}

function showApodLoading() {
  apodLoading.classList.remove("hidden");
  apodImage.classList.add("hidden");
}

function showApodError(message) {
  apodLoading.classList.add("hidden");
  apodImage.classList.remove("hidden");
  apodExplanation.textContent = message;
}

function displayApodData(data) {
  apodLoading.classList.add("hidden");
  apodImage.classList.remove("hidden");

  if (data.media_type === "image") {
    apodImage.src = data.url;
  } else if (data.media_type === "video") {
    if (data.thumbnail_url) {
      apodImage.src = data.thumbnail_url;
    }
  }
  apodImage.alt = data.title;

  apodTitle.textContent = data.title;
  apodDateLabel.textContent = "Astronomy Picture of the Day - " + formatDisplayDate(data.date);
  apodDateDetail.innerHTML = '<i class="far fa-calendar mr-2"></i>' + data.date;
  apodExplanation.textContent = data.explanation;

  if (data.copyright) {
    apodCopyright.innerHTML = "&copy; " + data.copyright;
  } else {
    apodCopyright.innerHTML = "&copy; NASA";
  }

  apodDateInfo.textContent = data.date;
  apodMediaType.textContent = data.media_type === "video" ? "Video" : "Image";
}

function formatDisplayDate(dateString) {
  var months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  var parts = dateString.split("-");
  var year = parts[0];
  var month = months[parseInt(parts[1]) - 1];
  var day = parseInt(parts[2]);
  return month + " " + day + ", " + year;
}

function getTodayDateString() {
  var today = new Date();
  var year = today.getFullYear();
  var month = String(today.getMonth() + 1).padStart(2, "0");
  var day = String(today.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

loadDateBtn.addEventListener("click", function () {
  var selectedDate = apodDateInput.value;
  if (selectedDate) {
    fetchApodData(selectedDate);
  }
});

todayApodBtn.addEventListener("click", function () {
  var todayString = getTodayDateString();
  apodDateInput.value = todayString;
  fetchApodData(todayString);
});

var todayDateForApod = getTodayDateString();
apodDateInput.value = todayDateForApod;
apodDateInput.max = todayDateForApod;
fetchApodData(todayDateForApod);


/* ============================================================
   SECTION 3: Upcoming Launches (SpaceDevs Launch Library API)
   ============================================================ */

var LAUNCHES_API_URL = "https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";

var featuredLaunchContainer = document.getElementById("featured-launch");
var launchesGrid = document.getElementById("launches-grid");

function fetchLaunchesData() {
  fetch(LAUNCHES_API_URL)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      var launches = data.results;
      if (launches && launches.length > 0) {
        displayFeaturedLaunch(launches[0]);
        displayLaunchesGrid(launches.slice(1));
        updateLaunchesCount(data.count || launches.length);
      }
    })
    .catch(function (error) {
      console.log("Launches fetch error:", error);
      launchesGrid.innerHTML = '<p class="text-slate-400 col-span-full text-center">Could not load upcoming launches.</p>';
    });
}

function updateLaunchesCount(count) {
  var desktopLabel = document.getElementById("launches-count");
  var mobileLabel = document.getElementById("launches-count-mobile");
  if (desktopLabel) desktopLabel.textContent = count + " Launches";
  if (mobileLabel) mobileLabel.textContent = count;
}

function getDaysUntilLaunch(launchDateString) {
  var launchDate = new Date(launchDateString);
  var today = new Date();
  var diffMs = launchDate - today;
  var diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays : 0;
}

function formatLaunchDate(dateString) {
  var date = new Date(dateString);
  var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[date.getMonth()] + " " + date.getDate() + ", " + date.getFullYear();
}

function formatLaunchTime(dateString) {
  var date = new Date(dateString);
  var hours = String(date.getUTCHours()).padStart(2, "0");
  var minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return hours + ":" + minutes + " UTC";
}

function displayFeaturedLaunch(launch) {
  var daysLeft = getDaysUntilLaunch(launch.net);
  var statusAbbrev = launch.status ? launch.status.abbrev : "TBD";
  var providerName = launch.launch_service_provider ? launch.launch_service_provider.name : "Unknown";
  var rocketName = launch.rocket && launch.rocket.configuration ? launch.rocket.configuration.name : "Unknown";
  var padName = launch.pad ? launch.pad.name : "Unknown";
  var padLocation = launch.pad && launch.pad.location ? launch.pad.location.name : "";
  var missionDescription = launch.mission ? launch.mission.description : "No mission description available yet.";
  var imageUrl = launch.image ? launch.image.image_url : "";

  var html = "";
  html += '<div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">';
  html += '  <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>';
  html += '  <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">';
  html += '    <div class="flex flex-col justify-between">';
  html += '      <div>';
  html += '        <div class="flex items-center gap-3 mb-4">';
  html += '          <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2"><i class="fas fa-star"></i> Featured Launch</span>';
  html += '          <span class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">' + statusAbbrev + '</span>';
  html += '        </div>';
  html += '        <h3 class="text-3xl font-bold mb-3 leading-tight">' + launch.name + '</h3>';
  html += '        <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">';
  html += '          <div class="flex items-center gap-2"><i class="fas fa-building"></i><span>' + providerName + '</span></div>';
  html += '          <div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>' + rocketName + '</span></div>';
  html += '        </div>';
  html += '        <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">';
  html += '          <i class="fas fa-clock text-2xl text-blue-400"></i>';
  html += '          <div><p class="text-2xl font-bold text-blue-400">' + daysLeft + '</p><p class="text-xs text-slate-400">Days Until Launch</p></div>';
  html += '        </div>';
  html += '        <div class="grid xl:grid-cols-2 gap-4 mb-6">';
  html += '          <div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i>Launch Date</p><p class="font-semibold">' + formatLaunchDate(launch.net) + '</p></div>';
  html += '          <div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i>Launch Time</p><p class="font-semibold">' + formatLaunchTime(launch.net) + '</p></div>';
  html += '          <div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i>Location</p><p class="font-semibold text-sm">' + padName + '</p></div>';
  html += '          <div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i>Country</p><p class="font-semibold">' + padLocation + '</p></div>';
  html += '        </div>';
  html += '        <p class="text-slate-300 leading-relaxed mb-6">' + missionDescription + '</p>';
  html += '      </div>';
  html += '    </div>';
  html += '    <div class="relative">';
  html += '      <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50">';
  if (imageUrl) {
    html += '        <img src="' + imageUrl + '" class="w-full h-full object-cover" alt="' + launch.name + '" />';
  } else {
    html += '        <div class="flex items-center justify-center h-full min-h-[400px] bg-slate-800"><i class="fas fa-rocket text-9xl text-slate-700/50"></i></div>';
  }
  html += '        <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>';
  html += '      </div>';
  html += '    </div>';
  html += '  </div>';
  html += '</div>';

  featuredLaunchContainer.innerHTML = html;
}

function displayLaunchesGrid(launches) {
  var html = "";

  for (var i = 0; i < launches.length; i++) {
    var launch = launches[i];
    var statusAbbrev = launch.status ? launch.status.abbrev : "TBD";
    var providerName = launch.launch_service_provider ? launch.launch_service_provider.name : "Unknown";
    var rocketName = launch.rocket && launch.rocket.configuration ? launch.rocket.configuration.name : "Unknown";
    var padName = launch.pad ? launch.pad.name : "Unknown";
    var imageUrl = launch.image ? launch.image.image_url : "";

    var statusColor = "bg-blue-500/90";
    if (statusAbbrev === "Go") {
      statusColor = "bg-green-500/90";
    } else if (statusAbbrev === "TBC" || statusAbbrev === "TBD") {
      statusColor = "bg-yellow-500/90";
    }

    html += '<div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">';
    html += '  <div class="relative h-48 bg-slate-900/50 flex items-center justify-center">';
    if (imageUrl) {
      html += '    <img src="' + imageUrl + '" class="w-full h-full object-cover" alt="' + launch.name + '" />';
    } else {
      html += '    <i class="fas fa-rocket text-5xl text-slate-700"></i>';
    }
    html += '    <div class="absolute top-3 right-3"><span class="px-3 py-1 ' + statusColor + ' text-white backdrop-blur-sm rounded-full text-xs font-semibold">' + statusAbbrev + '</span></div>';
    html += '  </div>';
    html += '  <div class="p-5">';
    html += '    <div class="mb-3">';
    html += '      <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">' + launch.name + '</h4>';
    html += '      <p class="text-sm text-slate-400 flex items-center gap-2"><i class="fas fa-building text-xs"></i>' + providerName + '</p>';
    html += '    </div>';
    html += '    <div class="space-y-2 mb-4">';
    html += '      <div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">' + formatLaunchDate(launch.net) + '</span></div>';
    html += '      <div class="flex items-center gap-2 text-sm"><i class="fas fa-clock text-slate-500 w-4"></i><span class="text-slate-300">' + formatLaunchTime(launch.net) + '</span></div>';
    html += '      <div class="flex items-center gap-2 text-sm"><i class="fas fa-rocket text-slate-500 w-4"></i><span class="text-slate-300">' + rocketName + '</span></div>';
    html += '      <div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">' + padName + '</span></div>';
    html += '    </div>';
    html += '    <div class="flex items-center gap-2 pt-4 border-t border-slate-700">';
    html += '      <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>';
    html += '      <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>';
    html += '    </div>';
    html += '  </div>';
    html += '</div>';
  }

  launchesGrid.innerHTML = html;
}

fetchLaunchesData();


/* ============================================================
   SECTION 4: Planets (Solar System OpenData API)
   ============================================================ */

var PLANETS_API_URL = "https://api.le-systeme-solaire.net/rest/bodies/";

var planetCards = document.querySelectorAll(".planet-card");

var planetDetailImage = document.getElementById("planet-detail-image");
var planetDetailName = document.getElementById("planet-detail-name");
var planetDetailDescription = document.getElementById("planet-detail-description");
var planetDistance = document.getElementById("planet-distance");
var planetRadius = document.getElementById("planet-radius");
var planetMass = document.getElementById("planet-mass");
var planetDensity = document.getElementById("planet-density");
var planetOrbitalPeriod = document.getElementById("planet-orbital-period");
var planetRotation = document.getElementById("planet-rotation");
var planetMoons = document.getElementById("planet-moons");
var planetGravity = document.getElementById("planet-gravity");
var planetDiscoverer = document.getElementById("planet-discoverer");
var planetDiscoveryDate = document.getElementById("planet-discovery-date");
var planetBodyType = document.getElementById("planet-body-type");
var planetVolume = document.getElementById("planet-volume");
var planetFacts = document.getElementById("planet-facts");
var planetPerihelion = document.getElementById("planet-perihelion");
var planetAphelion = document.getElementById("planet-aphelion");
var planetEccentricity = document.getElementById("planet-eccentricity");
var planetInclination = document.getElementById("planet-inclination");
var planetAxialTilt = document.getElementById("planet-axial-tilt");
var planetTemp = document.getElementById("planet-temp");
var planetEscape = document.getElementById("planet-escape");
var planetComparisonTbody = document.getElementById("planet-comparison-tbody");

var planetImages = {
  mercury: "./assets/images/mercury.png",
  venus: "./assets/images/venus.png",
  earth: "./assets/images/earth.png",
  mars: "./assets/images/mars.png",
  jupiter: "./assets/images/jupiter.png",
  saturn: "./assets/images/saturn.png",
  uranus: "./assets/images/uranus.png",
  neptune: "./assets/images/neptune.png"
};

var planetColors = {
  mercury: "#eab308",
  venus: "#f97316",
  earth: "#3b82f6",
  mars: "#ef4444",
  jupiter: "#fb923c",
  saturn: "#facc15",
  uranus: "#06b6d4",
  neptune: "#2563eb"
};

var planetOrder = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"];

var planetsDataCache = {};

function fetchPlanetData(planetId) {
  // If cached, display instantly with no delay
  if (planetsDataCache[planetId]) {
    displayPlanetDetails(planetsDataCache[planetId]);
    return;
  }

  // Not cached yet (preload still running): fetch this planet individually
  fetch(PLANETS_API_URL + planetId)
    .then(function (response) { return response.json(); })
    .then(function (data) {
      planetsDataCache[planetId] = data;
      displayPlanetDetails(data);
    })
    .catch(function (error) {
      console.log("Planet fetch error:", error);
    });
}

function displayPlanetDetails(data) {
  var planetId = data.id;
  console.log("Planet data.id:", data.id, "| englishName:", data.englishName);

  // Try data.id first, then englishName lowercase as fallback
  var imgKey = planetImages[data.id] ? data.id : data.englishName.toLowerCase();
  planetDetailImage.src = planetImages[imgKey] || "./assets/images/placeholder.webp";
  planetDetailImage.alt = data.englishName;
  planetDetailName.textContent = data.englishName;

  planetDetailDescription.textContent = buildPlanetDescription(data);

  planetDistance.textContent = formatBigNumber(data.semimajorAxis) + " km";
  planetRadius.textContent = formatNumber(data.meanRadius) + " km";

  if (data.mass) {
    planetMass.textContent = data.mass.massValue + " × 10" + toSuperscript(data.mass.massExponent) + " kg";
  } else {
    planetMass.textContent = "N/A";
  }

  planetDensity.textContent = data.density + " g/cm³";
  planetOrbitalPeriod.textContent = formatNumber(data.sideralOrbit) + " days";

  var rotationHours = Math.abs(data.sideralRotation);
  planetRotation.textContent = formatNumber(rotationHours) + " hours";

  var moonsCount = data.moons ? data.moons.length : 0;
  planetMoons.textContent = moonsCount;

  planetGravity.textContent = data.gravity + " m/s²";

  planetDiscoverer.textContent = data.discoveredBy ? data.discoveredBy : "Known since antiquity";
  planetDiscoveryDate.textContent = data.discoveryDate ? data.discoveryDate : "Ancient";
  planetBodyType.textContent = data.bodyType;

  if (data.vol && data.vol.volValue) {
    planetVolume.textContent = data.vol.volValue + " × 10" + toSuperscript(data.vol.volExponent) + " km³";
  } else {
    planetVolume.textContent = "N/A";
  }

  buildPlanetFacts(data);

  planetPerihelion.textContent = formatBigNumber(data.perihelion) + " km";
  planetAphelion.textContent = formatBigNumber(data.aphelion) + " km";
  planetEccentricity.textContent = data.eccentricity;
  planetInclination.textContent = data.inclination + "°";
  planetAxialTilt.textContent = data.axialTilt + "°";
  planetTemp.textContent = (data.avgTemp - 273) + "°C"; // API returns Kelvin, convert to Celsius
  planetEscape.textContent = (data.escape / 1000).toFixed(1) + " km/s"; // API returns m/s, convert to km/s

  highlightSelectedPlanet(planetId);
}

function buildPlanetDescription(data) {
  var description = data.englishName + " is ";

  if (data.bodyType === "Planet") {
    description += "one of the planets in our solar system, ";
  }

  description += "located at an average distance of " + formatBigNumber(data.semimajorAxis) + " km from the Sun, ";
  description += "with a mean radius of " + formatNumber(data.meanRadius) + " km. ";

  if (data.moons && data.moons.length > 0) {
    description += "It has " + data.moons.length + " known moon" + (data.moons.length > 1 ? "s" : "") + ". ";
  } else {
    description += "It has no known natural moons. ";
  }

  description += "It completes a full orbit around the Sun in " + formatNumber(data.sideralOrbit) + " days.";

  return description;
}

function buildPlanetFacts(data) {
  var facts = [];

  facts.push("Density of " + data.density + " g/cm³");
  facts.push("Axial tilt of " + data.axialTilt + "°");

  if (data.moons && data.moons.length > 0) {
    facts.push("Orbited by " + data.moons.length + " known moon" + (data.moons.length > 1 ? "s" : ""));
  } else {
    facts.push("No known natural moons");
  }

  facts.push("Escape velocity of " + (data.escape / 1000).toFixed(1) + " km/s");

  var html = "";
  for (var i = 0; i < facts.length; i++) {
    html += '<li class="flex items-start">';
    html += '<i class="fas fa-check text-green-400 mt-1 mr-2"></i>';
    html += '<span class="text-slate-300">' + facts[i] + '</span>';
    html += '</li>';
  }
  planetFacts.innerHTML = html;
}

function formatBigNumber(num) {
  if (!num) return "0";
  return num.toLocaleString();
}

function formatNumber(num) {
  if (!num) return "0";
  return num.toLocaleString();
}

function toSuperscript(num) {
  var superscripts = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  var result = "";
  var numString = String(num);
  for (var i = 0; i < numString.length; i++) {
    result += superscripts[numString[i]] || numString[i];
  }
  return result;
}

function highlightSelectedPlanet(planetId) {
  for (var i = 0; i < planetCards.length; i++) {
    var card = planetCards[i];
    if (card.getAttribute("data-planet-id") === planetId) {
      card.style.borderColor = planetColors[planetId];
    } else {
      card.style.borderColor = "";
    }
  }
}

for (var p = 0; p < planetCards.length; p++) {
  planetCards[p].addEventListener("mouseenter", function () {
    var planetId = this.getAttribute("data-planet-id");
    fetchPlanetData(planetId);
  });
  planetCards[p].addEventListener("click", function () {
    var planetId = this.getAttribute("data-planet-id");
    fetchPlanetData(planetId);
  });
}


/* ============================================================
   Build the full comparison table across all eight planets
   ============================================================ */

function fetchAllPlanetsForComparison() {
  var allRequests = [];

  for (var i = 0; i < planetOrder.length; i++) {
    allRequests.push(fetch(PLANETS_API_URL + planetOrder[i]).then(function (response) {
      return response.json();
    }));
  }

  Promise.all(allRequests)
    .then(function (allPlanetsData) {
       // Cache every planet so hover is instant with no loading
      for (var i = 0; i < allPlanetsData.length; i++) {
        planetsDataCache[allPlanetsData[i].id] = allPlanetsData[i];
      }
      // Show Earth by default once all data is ready
      displayPlanetDetails(planetsDataCache["earth"]);
      // Build the comparison table
      buildComparisonTable(allPlanetsData);
    })
    .catch(function (error) {
      console.log("Comparison table fetch error:", error);
    });
}

function buildComparisonTable(allPlanetsData) {
  var html = "";

  var earthMassValue = 5.97;
  var earthMassExponent = 24;

  for (var i = 0; i < allPlanetsData.length; i++) {
    var planet = allPlanetsData[i];
    var planetId = planet.id;
    var color = planetColors[planetId];

    var massRatio = "N/A";
    if (planet.mass) {
      var planetMassNum = planet.mass.massValue * Math.pow(10, planet.mass.massExponent);
      var earthMassNum = earthMassValue * Math.pow(10, earthMassExponent);
      massRatio = (planetMassNum / earthMassNum).toFixed(2);
    }

    var moonsCount = planet.moons ? planet.moons.length : 0;

    var distanceAU = (planet.semimajorAxis / 149597870).toFixed(2);

    var diameter = (planet.meanRadius * 2).toLocaleString();

    html += '<tr class="hover:bg-slate-800/30 transition-colors">';
    html += '  <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">';
    html += '    <div class="flex items-center space-x-2 md:space-x-3">';
    html += '      <div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color: ' + color + '"></div>';
    html += '      <span class="font-semibold text-sm md:text-base whitespace-nowrap">' + planet.englishName + '</span>';
    html += '    </div>';
    html += '  </td>';
    html += '  <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' + distanceAU + '</td>';
    html += '  <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' + diameter + '</td>';
    html += '  <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' + massRatio + '</td>';
    html += '  <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' + formatNumber(planet.sideralOrbit) + ' days</td>';
    html += '  <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' + moonsCount + '</td>';
    html += '  <td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' + planet.bodyType + '</td>';
    html += '</tr>';
  }

  planetComparisonTbody.innerHTML = html;
}

// Fetch all 8 planets at once on startup — Earth shows first, all others instantly cached
fetchAllPlanetsForComparison();