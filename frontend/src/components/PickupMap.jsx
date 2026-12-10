import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  GRATIS_RADIUS_KM,
  ONGKIR_PER_KM,
  TOKO_KOORDINAT,
} from '../utils/geo';
import { rp } from '../utils/storage';

const storeIcon = L.divIcon({
  className: 'pin-toko',
  html: `<div style="display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:#0b4fcf;color:#fff;border:3px solid #fff;box-shadow:0 4px 12px rgba(11,79,207,.45);font-weight:800;font-size:13px;">P</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const customerIcon = L.divIcon({
  className: 'pin-pelanggan',
  html: `<div style="display:grid;place-items:center;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#15803d;border:3px solid #fff;box-shadow:0 4px 12px rgba(21,128,61,.45);"><span style="width:8px;height:8px;border-radius:50%;background:#fff;transform:rotate(45deg);"></span></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

export default function PickupMap({ coords, jarakKm, ongkir, onChangeCoords, onAddressHint }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const lineRef = useRef(null);

  const [cariQuery, setCariQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [searching, setSearching] = useState(false);

  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data?.display_name && onAddressHint) {
        onAddressHint(data.display_name);
      }
    } catch {
      // ignore reverse geocode failure when offline
    }
  };

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;

    const map = L.map(mapElRef.current, {
      center: [TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng],
      zoom: 14,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Free zone around Ketintang store
    L.circle([TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng], {
      radius: GRATIS_RADIUS_KM * 1000,
      color: '#0b4fcf',
      weight: 1.5,
      dashArray: '6 6',
      fillColor: '#0b4fcf',
      fillOpacity: 0.08,
    }).addTo(map);

    // Store marker
    L.marker([TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng], { icon: storeIcon })
      .addTo(map)
      .bindPopup(`<b>${TOKO_KOORDINAT.nama}</b><br/>${TOKO_KOORDINAT.alamat}`);

    // Draggable customer marker
    const marker = L.marker([coords.lat, coords.lng], {
      icon: customerIcon,
      draggable: true,
    }).addTo(map);

    const line = L.polyline(
      [
        [TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng],
        [coords.lat, coords.lng],
      ],
      { color: '#15803d', weight: 2, dashArray: '5 5' }
    ).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onChangeCoords({ lat: pos.lat, lng: pos.lng });
      reverseGeocode(pos.lat, pos.lng);
    });

    map.on('click', (e) => {
      onChangeCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
      reverseGeocode(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    customerMarkerRef.current = marker;
    lineRef.current = line;

    return () => {
      map.remove();
      mapRef.current = null;
      customerMarkerRef.current = null;
      lineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapRef.current || !customerMarkerRef.current || !lineRef.current) return;
    customerMarkerRef.current.setLatLng([coords.lat, coords.lng]);
    lineRef.current.setLatLngs([
      [TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng],
      [coords.lat, coords.lng],
    ]);
  }, [coords.lat, coords.lng]);

  const handleSearch = async () => {
    const q = cariQuery.trim();
    if (!q || searching) return;
    setSearching(true);
    setStatusMsg('');
    try {
      const searchUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        q.toLowerCase().includes('surabaya') ? q : `${q}, Surabaya`
      )}`;
      const res = await fetch(searchUrl);
      const list = await res.json();
      if (!Array.isArray(list) || !list.length) {
        setStatusMsg('Lokasi tidak ditemukan. Silakan klik langsung titik alamat di peta.');
        return;
      }
      const hit = list[0];
      const lat = Number(hit.lat);
      const lng = Number(hit.lon);
      onChangeCoords({ lat, lng });
      if (hit.display_name && onAddressHint) {
        onAddressHint(hit.display_name);
      }
      if (mapRef.current) {
        mapRef.current.setView([lat, lng], 15);
      }
    } catch {
      setStatusMsg('Gagal mencari alamat. Klik langsung lokasi pada peta.');
    } finally {
      setSearching(false);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setStatusMsg('Browser tidak mendukung GPS. Klik langsung lokasi pada peta.');
      return;
    }
    setStatusMsg('Mendeteksi lokasi Anda...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setStatusMsg('');
        onChangeCoords({ lat, lng });
        reverseGeocode(lat, lng);
        if (mapRef.current) {
          mapRef.current.setView([lat, lng], 15);
        }
      },
      () => {
        setStatusMsg('Izin lokasi ditolak. Klik langsung titik jemput pada peta.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleResetKetintang = () => {
    setStatusMsg('');
    onChangeCoords({ lat: TOKO_KOORDINAT.lat, lng: TOKO_KOORDINAT.lng });
    if (mapRef.current) {
      mapRef.current.setView([TOKO_KOORDINAT.lat, TOKO_KOORDINAT.lng], 14);
    }
  };

  const inKetintang = ongkir === 0;

  return (
    <div className="peta-wrap">
      <div className="peta-bar">
        <input
          type="text"
          placeholder="Cari jalan / kecamatan di Surabaya (mis. Wonokromo, Rungkut)"
          aria-label="Cari lokasi di peta"
          value={cariQuery}
          onChange={(e) => setCariQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
        />
        <button
          type="button"
          className="btn garis"
          disabled={searching}
          onClick={handleSearch}
        >
          {searching ? 'Mencari...' : 'Cari di Peta'}
        </button>
        <button type="button" className="btn garis" onClick={handleUseGps}>
          Lokasi Saya
        </button>
        <button type="button" className="btn garis" onClick={handleResetKetintang}>
          Toko Ketintang
        </button>
      </div>

      <div ref={mapElRef} className="peta-box" aria-label="Peta lokasi jemput laundry" />

      {statusMsg && <p className="sub" style={{ margin: '8px 0 0', fontSize: '12px' }}>{statusMsg}</p>}

      <div className="peta-info">
        <div>
          <b>Toko:</b> {TOKO_KOORDINAT.nama} ({TOKO_KOORDINAT.alamat})
          <br />
          <span className="sub" style={{ margin: 0, fontSize: '12px' }}>
            Klik atau geser pin hijau di peta untuk menentukan titik jemput/antar.
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <b>Jarak: {jarakKm.toFixed(2)} km</b>
          <br />
          <span className={`lencana ${inKetintang ? 'hijau' : ''}`}>
            {inKetintang
              ? `Area Ketintang (Gratis ≤ ${GRATIS_RADIUS_KM} km)`
              : `Di luar Ketintang (+${rp(ongkir)} · ${rp(ONGKIR_PER_KM)}/km)`}
          </span>
        </div>
      </div>
    </div>
  );
}
