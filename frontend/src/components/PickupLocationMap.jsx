import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "./PickupLocationMap.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const BENGALURU_CENTER = [12.9716, 77.5946];

function MapClickHandler({ onLocationChange }) {
  useMapEvents({
    click(event) {
      onLocationChange({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
      });
    },
  });

  return null;
}

function MapUpdater({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.setView(
        [location.latitude, location.longitude],
        map.getZoom()
      );
    }
  }, [location, map]);

  return null;
}

function PickupLocationMap({ value, onChange }) {
  const center = value
    ? [value.latitude, value.longitude]
    : BENGALURU_CENTER;

  function handleMarkerDrag(event) {
    const position = event.target.getLatLng();

    onChange({
      latitude: position.lat,
      longitude: position.lng,
    });
  }

  return (
    <div className="pickup-map-wrapper">
      <p className="pickup-map-instruction">
        Click anywhere on the map to select your pickup point.
        You can also drag the marker to adjust it.
      </p>

      <MapContainer
        center={center}
        zoom={value ? 15 : 12}
        scrollWheelZoom
        className="pickup-location-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onLocationChange={onChange} />
        <MapUpdater location={value} />

        {value && (
          <Marker
            position={[value.latitude, value.longitude]}
            draggable
            eventHandlers={{
              dragend: handleMarkerDrag,
            }}
          />
        )}
      </MapContainer>

      {value ? (
        <div className="pickup-coordinates">
          <span>Selected pickup coordinates</span>
          <strong>
            Latitude: {value.latitude.toFixed(6)}
          </strong>
          <strong>
            Longitude: {value.longitude.toFixed(6)}
          </strong>
        </div>
      ) : (
        <div className="pickup-map-empty">
          No location selected yet. Click the map to place a marker.
        </div>
      )}
    </div>
  );
}

export default PickupLocationMap;