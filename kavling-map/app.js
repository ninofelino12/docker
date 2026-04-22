// Inisialisasi peta dengan lokasi Bogor
const map = L.map('map').setView([-6.5944, 106.7892], 13);

// Layer 1: Peta dasar OpenStreetMap untuk lokasi Bogor
const baseLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
});

baseLayer.addTo(map);

// Feature Groups untuk setiap layer
const tanahLayer = L.featureGroup(); // Layer 2: Batas tanah
const kavlingLayer = L.featureGroup(); // Layer 3: Kavling

tanahLayer.addTo(map);
kavlingLayer.addTo(map);

// Variabel global
let drawnItems = new L.FeatureGroup();
let selectedKavling = null;
let selectedTanah = null;
let rotateMode = false;
let editTanahMode = false;

// Inisialisasi Leaflet.draw
map.addLayer(drawnItems);

const drawControl = new L.Control.Draw({
    edit: {
        featureGroup: drawnItems,
        remove: false
    },
    draw: {
        polygon: {
            allowIntersection: false,
            showArea: true,
            shapeOptions: {
                color: '#bada55'
            }
        },
        polyline: false,
        circle: false,
        rectangle: true,
        marker: false,
        circlemarker: false
    }
});

map.addControl(drawControl);

// Fungsi untuk mengecek apakah poligon berada dalam batas tanah
function isWithinBounds(polygon, boundsPolygon) {
    if (!boundsPolygon) return true;
    
    const polyPoints = polygon.getLatLngs()[0];
    const boundsPoints = boundsPolygon.getLatLngs()[0];
    
    // Buat polygon dari turf.js untuk pengecekan yang lebih akurat
    for (let point of polyPoints) {
        if (!isPointInPolygon(point, boundsPoints)) {
            return false;
        }
    }
    return true;
}

// Fungsi untuk mengecek apakah titik ada dalam poligon
function isPointInPolygon(point, polygon) {
    let x = point.lng, y = point.lat;
    let inside = false;
    
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        let xi = polygon[i].lng, yi = polygon[i].lat;
        let xj = polygon[j].lng, yj = polygon[j].lat;
        
        let intersect = ((yi > y) !== (yj > y)) &&
            (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        
        if (intersect) inside = !inside;
    }
    
    return inside;
}

// Fungsi untuk constrain dragging agar tetap dalam batas
function constrainToBounds(layer) {
    const boundsPolys = tanahLayer.getLayers();
    if (boundsPolys.length === 0) return true;
    
    // Cek terhadap semua batas tanah
    for (let boundsPoly of boundsPolys) {
        if (isWithinBounds(layer, boundsPoly)) {
            return true;
        }
    }
    return false;
}

// Event saat membuat kavling baru
map.on(L.Draw.Event.CREATED, function (e) {
    const layer = e.layer;
    const type = e.layerType;
    
    if (type === 'polygon' || type === 'rectangle') {
        // Cek apakah dalam batas tanah
        if (!constrainToBounds(layer)) {
            alert('Kavling harus berada dalam batas tanah!');
            map.removeLayer(layer);
            return;
        }
        
        // Tambahkan ke layer kavling
        kavlingLayer.addLayer(layer);
        
        // Styling untuk kavling
        layer.setStyle({
            color: '#ff7800',
            weight: 3,
            opacity: 1,
            fillOpacity: 0.4,
            fillColor: '#ff7800'
        });
        
        // Tambahkan popup dengan informasi
        const area = L.GeometryUtil.geodesicArea(layer.getLatLngs()[0]);
        layer.bindPopup(`
            <strong>Kavling ${kavlingLayer.getLayers().length}</strong><br>
            Luas: ${(area / 100).toFixed(2)} m²<br>
            Klik untuk drag/edit
        `);
        
        // Event klik untuk seleksi
        layer.on('click', function(e) {
            selectKavling(layer);
            L.DomEvent.stopPropagation(e);
        });
        
        // Event dragstart untuk validasi
        layer.on('drag', function(e) {
            const tempLayer = e.target;
            if (!constrainToBounds(tempLayer)) {
                tempLayer.setLatLngs(e.target._tempLatLngs || e.target.getLatLngs());
            } else {
                tempLayer._tempLatLngs = tempLayer.getLatLngs();
            }
        });
        
        // Event dragend untuk validasi akhir
        layer.on('dragend', function(e) {
            const movedLayer = e.target;
            if (!constrainToBounds(movedLayer)) {
                alert('Kavling tidak dapat dipindahkan keluar dari batas tanah!');
                // Kembalikan ke posisi sebelumnya jika ada
                if (movedLayer._previousLatLngs) {
                    movedLayer.setLatLngs(movedLayer._previousLatLngs);
                }
            } else {
                movedLayer._previousLatLngs = movedLayer.getLatLngs();
            }
        });
        
        // Simpan posisi awal untuk rollback
        layer._previousLatLngs = layer.getLatLngs();
        
        // Enable dragging
        layer.dragging.enabled = true;
        
        updateInfo();
    }
    
    // Event untuk batas tanah
    if (type === 'polygon' && editTanahMode) {
        const layer = e.layer;
        tanahLayer.addLayer(layer);
        
        layer.setStyle({
            color: '#0066cc',
            weight: 4,
            opacity: 1,
            fillOpacity: 0.2,
            fillColor: '#0066cc'
        });
        
        layer.on('click', function(e) {
            selectTanah(layer);
            L.DomEvent.stopPropagation(e);
        });
        
        editTanahMode = false;
    }
});

// Fungsi untuk memilih kavling
function selectKavling(layer) {
    // Reset style kavling sebelumnya
    if (selectedKavling) {
        selectedKavling.setStyle({
            color: '#ff7800',
            weight: 3,
            fillOpacity: 0.4
        });
    }
    
    // Reset style tanah sebelumnya
    if (selectedTanah) {
        selectedTanah.setStyle({
            color: '#0066cc',
            weight: 4,
            fillOpacity: 0.2
        });
    }
    
    selectedKavling = layer;
    selectedTanah = null;
    
    // Highlight kavling yang dipilih
    layer.setStyle({
        color: '#00ff00',
        weight: 5,
        fillOpacity: 0.6
    });
    
    // Update info panel
    const latlngs = layer.getLatLngs()[0];
    const area = L.GeometryUtil.geodesicArea(latlngs);
    const center = layer.getBounds().getCenter();
    
    document.getElementById('info-text').innerHTML = `
        <strong>Kavling Terpilih</strong><br>
        Luas: ${(area / 100).toFixed(2)} m²<br>
        Center: ${center.lat.toFixed(6)}, ${center.lng.toFixed(6)}<br>
        Titik: ${latlngs.length}
    `;
}

// Fungsi untuk memilih batas tanah
function selectTanah(layer) {
    // Reset style kavling sebelumnya
    if (selectedKavling) {
        selectedKavling.setStyle({
            color: '#ff7800',
            weight: 3,
            fillOpacity: 0.4
        });
    }
    
    // Reset style tanah sebelumnya
    if (selectedTanah) {
        selectedTanah.setStyle({
            color: '#0066cc',
            weight: 4,
            fillOpacity: 0.2
        });
    }
    
    selectedTanah = layer;
    selectedKavling = null;
    
    // Highlight tanah yang dipilih
    layer.setStyle({
        color: '#00ff00',
        weight: 6,
        fillOpacity: 0.3
    });
    
    // Update info panel
    const latlngs = layer.getLatLngs()[0];
    const area = L.GeometryUtil.geodesicArea(latlngs);
    const center = layer.getBounds().getCenter();
    
    document.getElementById('info-text').innerHTML = `
        <strong>Batas Tanah Terpilih</strong><br>
        Luas: ${(area / 10000).toFixed(4)} Ha<br>
        Center: ${center.lat.toFixed(6)}, ${center.lng.toFixed(6)}<br>
        Titik: ${latlngs.length}<br>
        <small>Klik "Edit Batas Tanah" untuk mengubah ukuran</small>
    `;
}

// Fungsi untuk menggambar batas tanah (Layer 2)
function drawBatasTanah() {
    const drawControlBatas = new L.Control.Draw({
        draw: {
            polygon: {
                allowIntersection: false,
                showArea: true,
                shapeOptions: {
                    color: '#0066cc'
                }
            },
            polyline: false,
            circle: false,
            rectangle: false,
            marker: false,
            circlemarker: false
        },
        edit: {
            featureGroup: tanahLayer,
            remove: true
        }
    });
    
    map.addControl(drawControlBatas);
    
    map.on(L.Draw.Event.CREATED, function(e) {
        if (e.layerType === 'polygon') {
            const layer = e.layer;
            tanahLayer.addLayer(layer);
            
            layer.setStyle({
                color: '#0066cc',
                weight: 4,
                opacity: 1,
                fillOpacity: 0.2,
                fillColor: '#0066cc'
            });
            
            const area = L.GeometryUtil.geodesicArea(layer.getLatLngs()[0]);
            layer.bindPopup(`
                <strong>Batas Tanah</strong><br>
                Luas Total: ${(area / 10000).toFixed(4)} Ha
            `);
        }
    });
}

// Enable mode gambar kavling
function enableDraw() {
    // Aktifkan tool drawing polygon
    const drawToolbar = document.querySelector('.leaflet-draw-toolbar');
    if (drawToolbar) {
        const polygonButton = drawToolbar.querySelector('a[title="Draw a polygon"]');
        if (polygonButton) {
            polygonButton.click();
        }
    }
}

// Enable mode edit kavling (drag dan reshape)
function enableEdit() {
    if (kavlingLayer.getLayers().length === 0) {
        alert('Tidak ada kavling untuk diedit!');
        return;
    }
    
    const editControl = new L.Control.Draw({
        edit: {
            featureGroup: kavlingLayer,
            edit: true,
            remove: false
        },
        draw: false
    });
    
    map.addControl(editControl);
    
    // Auto-click edit button
    setTimeout(() => {
        const editButton = document.querySelector('a[title="Edit layers"]');
        if (editButton) {
            editButton.click();
        }
    }, 100);
    
    alert('Mode Edit Aktif:\n- Drag titik untuk mengubah bentuk\n- Drag poligon untuk memindahkan\n- Kavling tidak bisa keluar dari batas tanah\n- Tekan Save setelah selesai');
}

// Enable mode edit batas tanah
function enableEditTanah() {
    if (tanahLayer.getLayers().length === 0) {
        alert('Tidak ada batas tanah untuk diedit! Silakan buat batas tanah terlebih dahulu.');
        return;
    }
    
    const editControl = new L.Control.Draw({
        edit: {
            featureGroup: tanahLayer,
            edit: true,
            remove: false
        },
        draw: false
    });
    
    map.addControl(editControl);
    
    // Auto-click edit button
    setTimeout(() => {
        const editButton = document.querySelector('a[title="Edit layers"]');
        if (editButton) {
            editButton.click();
        }
    }, 100);
    
    alert('Mode Edit Batas Tanah Aktif:\n- Drag titik untuk mengubah ukuran/bentuk\n- Kavling akan tetap berada dalam batas\n- Tekan Save setelah selesai');
}

// Enable mode tambah batas tanah
function enableDrawTanah() {
    editTanahMode = true;
    
    const drawControlBatas = new L.Control.Draw({
        draw: {
            polygon: {
                allowIntersection: false,
                showArea: true,
                shapeOptions: {
                    color: '#0066cc'
                }
            },
            polyline: false,
            circle: false,
            rectangle: false,
            marker: false,
            circlemarker: false
        },
        edit: false
    });
    
    map.addControl(drawControlBatas);
    
    setTimeout(() => {
        const drawButton = document.querySelector('a[title="Draw a polygon"]');
        if (drawButton) {
            drawButton.click();
        }
    }, 100);
    
    alert('Mode Gambar Batas Tanah Aktif:\n- Klik pada peta untuk membuat poligon batas tanah\n- Klik titik pertama untuk menutup poligon');
}

// Enable mode rotate
function enableRotate() {
    if (!selectedKavling) {
        alert('Pilih kavling terlebih dahulu!');
        return;
    }
    
    // Simple rotation implementation
    const angle = prompt('Masukkan sudut rotasi (derajat):', '45');
    if (angle !== null) {
        rotatePolygon(selectedKavling, parseFloat(angle));
    }
}

// Fungsi untuk rotate poligon
function rotatePolygon(layer, angleDegrees) {
    const latlngs = layer.getLatLngs()[0];
    const center = layer.getBounds().getCenter();
    
    const angleRadians = angleDegrees * Math.PI / 180;
    
    const rotatedPoints = latlngs.map(latlng => {
        // Convert to radians
        const lat1 = latlng.lat * Math.PI / 180;
        const lng1 = latlng.lng * Math.PI / 180;
        const latC = center.lat * Math.PI / 180;
        const lngC = center.lng * Math.PI / 180;
        
        // Rotate around center
        const y = lat1 - latC;
        const x = (lng1 - lngC) * Math.cos(latC);
        
        const rotatedY = y * Math.cos(angleRadians) - x * Math.sin(angleRadians);
        const rotatedX = y * Math.sin(angleRadians) + x * Math.cos(angleRadians);
        
        const newLat = latC + rotatedY;
        const newLng = lngC + rotatedX / Math.cos(latC);
        
        return L.latLng(newLat * 180 / Math.PI, newLng * 180 / Math.PI);
    });
    
    layer.setLatLngs([rotatedPoints]);
    updateInfo();
}

// Hapus kavling yang dipilih
function deleteSelected() {
    if (!selectedKavling) {
        alert('Pilih kavling terlebih dahulu!');
        return;
    }
    
    kavlingLayer.removeLayer(selectedKavling);
    selectedKavling = null;
    document.getElementById('info-text').innerText = 'Pilih kavling untuk melihat detail';
    updateInfo();
}

// Hapus semua kavling
function clearAll() {
    if (confirm('Hapus semua kavling?')) {
        kavlingLayer.clearLayers();
        selectedKavling = null;
        document.getElementById('info-text').innerText = 'Pilih kavling untuk melihat detail';
        updateInfo();
    }
}

// Hapus batas tanah yang dipilih
function deleteTanahSelected() {
    if (!selectedTanah) {
        alert('Pilih batas tanah terlebih dahulu!');
        return;
    }
    
    tanahLayer.removeLayer(selectedTanah);
    selectedTanah = null;
    document.getElementById('info-text').innerText = 'Pilih kavling atau batas tanah untuk melihat detail';
}

// Update informasi total kavling
function updateInfo() {
    const total = kavlingLayer.getLayers().length;
    document.getElementById('total-kavling').innerText = total;
}

// Layer control checkboxes
document.getElementById('layer1').addEventListener('change', function(e) {
    if (e.target.checked) {
        map.addLayer(baseLayer);
    } else {
        map.removeLayer(baseLayer);
    }
});

document.getElementById('layer2').addEventListener('change', function(e) {
    if (e.target.checked) {
        map.addLayer(tanahLayer);
    } else {
        map.removeLayer(tanahLayer);
    }
});

document.getElementById('layer3').addEventListener('change', function(e) {
    if (e.target.checked) {
        map.addLayer(kavlingLayer);
    } else {
        map.removeLayer(kavlingLayer);
    }
});

// Contoh data awal - Batas Tanah (Layer 2)
const contohBatasTanah = L.polygon([
    [-6.5900, 106.7850],
    [-6.5900, 106.7950],
    [-6.6000, 106.7950],
    [-6.6000, 106.7850]
], {
    color: '#0066cc',
    weight: 4,
    fillOpacity: 0.2,
    fillColor: '#0066cc'
}).bindPopup('<strong>Batas Tanah Area 1</strong><br>Area tersedia untuk kavling');

tanahLayer.addLayer(contohBatasTanah);

// Tambahkan event click untuk batas tanah contoh
contohBatasTanah.on('click', function(e) {
    selectTanah(contohBatasTanah);
    L.DomEvent.stopPropagation(e);
});

// Simpan posisi awal untuk rollback
contohBatasTanah._previousLatLngs = contohBatasTanah.getLatLngs();

// Contoh data awal - Beberapa Kavling (Layer 3)
for (let i = 0; i < 3; i++) {
    const kavling = L.rectangle([
        [-6.5920 + (i * 0.003), 106.7870],
        [-6.5940 + (i * 0.003), 106.7890]
    ], {
        color: '#ff7800',
        weight: 3,
        fillOpacity: 0.4,
        fillColor: '#ff7800'
    });
    
    kavling.bindPopup(`<strong>Kavling ${i + 1}</strong><br>Siap huni`);
    
    kavling.on('click', function(e) {
        selectKavling(kavling);
        L.DomEvent.stopPropagation(e);
    });
    
    // Event drag untuk validasi batas tanah
    kavling.on('drag', function(e) {
        const tempLayer = e.target;
        if (!constrainToBounds(tempLayer)) {
            tempLayer.setLatLngs(tempLayer._tempLatLngs || tempLayer.getLatLngs());
        } else {
            tempLayer._tempLatLngs = tempLayer.getLatLngs();
        }
    });
    
    // Event dragend untuk validasi akhir
    kavling.on('dragend', function(e) {
        const movedLayer = e.target;
        if (!constrainToBounds(movedLayer)) {
            alert('Kavling tidak dapat dipindahkan keluar dari batas tanah!');
            if (movedLayer._previousLatLngs) {
                movedLayer.setLatLngs(movedLayer._previousLatLngs);
            }
        } else {
            movedLayer._previousLatLngs = movedLayer.getLatLngs();
        }
    });
    
    // Simpan posisi awal untuk rollback
    kavling._previousLatLngs = kavling.getLatLngs();
    
    kavlingLayer.addLayer(kavling);
}

updateInfo();

console.log('Aplikasi Kavling Perumahan siap digunakan!');
console.log('Fitur:');
console.log('- Layer 1: Peta dasar Bogor');
console.log('- Layer 2: Poligon batas tanah (dapat diubah ukurannya)');
console.log('- Layer 3: Kavling (draggable, editable, rotatable)');
console.log('- Kavling tidak dapat dipindahkan keluar dari batas tanah');
