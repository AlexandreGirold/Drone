document.addEventListener('DOMContentLoaded', () => {
    // Simple GPS coordinates - just add your lat, lng here!
    const coordinates = [
        [48.845083, 2.218224],
        [48.845445, 2.218662],
        [48.846290, 2.219174],
        [48.847258, 2.219410],
        [48.848578, 2.219635],
        [48.851014, 2.217532],
        [48.851014, 2.217532],
        [48.852990, 2.211181],
        [48.853668, 2.208027],
        [48.854190, 2.203338],
        [48.855560, 2.201128],
        [48.857572, 2.199476],
        [48.860113, 2.199250],
        [48.859160, 2.202694],
        [48.858408, 2.205666],
        [48.858225, 2.208810],
        [48.602, 7.729]
    ];
    
    //Not a real altitude/speed 
    const droneFlightData = coordinates.map((coord, index) => ({
        lat: coord[0],
        lng: coord[1],
        alt: 50 + (index * 3) + Math.random() * 10, 
        speed: index === 0 ? 0 : index === coordinates.length - 1 ? 0 : 35
    }));


    let currentPosition = { ...droneFlightData[0] };
    let simulationActive = false;
    let gpsTimer = null;
    let currentDataIndex = 0; //the coordinate we're currently "receiving"
    
    // Map variables
    let map = null;
    let droneMarker = null;
    let flightPath = null;
    let pathCoordinates = [];
    let visitedPoints = []; 

    function init() {
        initializeMap();
        setupEventListeners();
        updateDisplay();
        console.log('Drone GPS Tracker ready!');
    }

    // Set up the Leaflet map
    function initializeMap() {
        // Create map centered on starting position
        map = L.map('map').setView([droneFlightData[0].lat, droneFlightData[0].lng], 18);
        
        // Add OpenStreetMap tiles (freeeeeeeee)
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);
        
        const droneIcon = L.divIcon({
            html: '🚁',
            iconSize: [30, 30],
            className: 'drone-icon'
        });
        
        // Add drone marker
        droneMarker = L.marker([currentPosition.lat, currentPosition.lng], {
            icon: droneIcon
        }).addTo(map);
        
        //Where the drone has been (as if it was tracked in real life)
        
        flightPath = L.polyline([], {
            color: 'red',
            weight: 3,
            opacity: 0.7
        }).addTo(map);
        
        console.log('Map initialized with drone at:', currentPosition);
    }

    // Set up button event listeners
    function setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', startSimulation);
        document.getElementById('stopBtn').addEventListener('click', stopSimulation);
        document.getElementById('resetBtn').addEventListener('click', resetSimulation);
    }

    // Start receiving GPS coordinates from "drone"
    function startSimulation() {
        if (simulationActive) return;
        
        console.log('Started receiving GPS data from drone');
        simulationActive = true;
        currentDataIndex = 0; // Start from first coordinate
        
        // Update button states
        document.getElementById('startBtn').disabled = true;
        document.getElementById('stopBtn').disabled = false;
        
        // evry 2 sec
        gpsTimer = setInterval(receiveNextGPSCoordinate, 2000);
        updateDisplay();
    }

    // Stop receiving GPS data
    function stopSimulation() {
        console.log('Stopped receiving GPS data from drone');
        simulationActive = false;
        
        // Update button states
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
        
        // Clear GPS data stream
        if (gpsTimer) {
            clearInterval(gpsTimer);
            gpsTimer = null;
        }
        updateDisplay();
    }

    // Reset to starting position
    function resetSimulation() {
        stopSimulation();
        
        // Reset to first coordinate
        currentPosition = { ...droneFlightData[0] };
        currentDataIndex = 0;
        pathCoordinates = [];
        
        // Remove all visited point markers
        visitedPoints.forEach(marker => {
            map.removeLayer(marker);
        });
        visitedPoints = [];
        
        // Reset map
        if (droneMarker) {
            droneMarker.setLatLng([currentPosition.lat, currentPosition.lng]);
        }
        if (flightPath) {
            flightPath.setLatLngs([]);
        }
        
        updateDisplay();
        console.log('Reset to starting position - cleared all visited markers');
    }

    // Simulate receiving the next GPS coordinate from drone
    function receiveNextGPSCoordinate() {
        if (!simulationActive) return;
        
        // Check if we've reached the end of flight data
        if (currentDataIndex >= droneFlightData.length) {
            console.log('Flight completed - no more GPS data');
            stopSimulation();
            return;
        }
        
        // Get the next coordinate (as if sent from drone)
        const nextGPSData = droneFlightData[currentDataIndex];
        
        // Process the received GPS data
        processNewGPSPosition(nextGPSData);
        
        // Log the received data (like telemetry)
        console.log(`GPS Data Received [${currentDataIndex + 1}/${droneFlightData.length}]: 
                     Lat: ${nextGPSData.lat.toFixed(6)}, 
                     Lng: ${nextGPSData.lng.toFixed(6)}, 
                     Alt: ${nextGPSData.alt}m, 
                     Speed: ${nextGPSData.speed} km/h`);
        
        // Move to next coordinate for next update
        currentDataIndex++;
    }
    
    // Process incoming GPS position (this is what you'd do with real drone data)
    function processNewGPSPosition(gpsData) {
        // Update current position with new GPS data
        currentPosition = { ...gpsData };
        
        // Add to flight path for tracking
        pathCoordinates.push([currentPosition.lat, currentPosition.lng]);
        
        // Add a marker for this visited point (only when drone reaches it)
        addVisitedPointMarker(gpsData, currentDataIndex);
        
        // Update map with new position
        if (droneMarker) {
            droneMarker.setLatLng([currentPosition.lat, currentPosition.lng]);
        }
        if (flightPath) {
            flightPath.setLatLngs(pathCoordinates);
        }
        
        // Update display with latest data
        updateDisplay();
        
        // Check if flight is complete
        if (currentDataIndex >= droneFlightData.length) {
            console.log('🎯 Flight completed successfully!');
        }
    }
    
    // Add a marker for a point the drone has actually visited
    function addVisitedPointMarker(pointData, index) {
        // Determine marker color based on position in flight
        let markerColor, labelText;
        
        if (index === 0) {
            markerColor = 'green';
            labelText = '🛫 Takeoff';
        } else if (index === droneFlightData.length - 1) {
            markerColor = 'red'; 
            labelText = '🛬 Landing';
        } else {
            markerColor = 'orange';
            labelText = `✅ Point ${index}`;
        }
        
        // Create marker for visited point
        const visitedMarker = L.circleMarker([pointData.lat, pointData.lng], {
            radius: 6,
            fillColor: markerColor,
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
        }).addTo(map);
        
        // Add popup with flight data
        visitedMarker.bindPopup(`
            <strong>${labelText}</strong><br>
            Coordinates: ${pointData.lat.toFixed(6)}, ${pointData.lng.toFixed(6)}<br>
            Altitude: ${pointData.alt}m<br>
            Speed: ${pointData.speed} km/h<br>
            <small>Visited: ${new Date().toLocaleTimeString()}</small>
        `);
        
        // Store reference to remove on reset
        visitedPoints.push(visitedMarker);
        
        console.log(`📍 Added marker for visited point: ${labelText}`);
    }

    // Update the coordinate display with real-time data
    function updateDisplay() {
        document.getElementById('currentLat').textContent = currentPosition.lat.toFixed(6);
        document.getElementById('currentLng').textContent = currentPosition.lng.toFixed(6);
        document.getElementById('currentAlt').textContent = Math.round(currentPosition.alt || 0);
        document.getElementById('currentSpeed').textContent = Math.round(currentPosition.speed || 0);
    }
    
    // Function to simulate connecting to real drone (for future use)
    function connectToRealDrone() {
        // This is where you'd connect to actual drone GPS data
        // Example: WebSocket connection, API calls, serial connection, etc.
        console.log('Ready to connect to real drone GPS data');
        
        // Example of how you'd handle real GPS data:
        // websocket.onmessage = function(event) {
        //     const gpsData = JSON.parse(event.data);
        //     processNewGPSPosition(gpsData);
        // };
    }

    // Start the application
    init();
});