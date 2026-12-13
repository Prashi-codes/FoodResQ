
import { useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";
import "./CustomerFoodMap.css";

import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// Fix default Leaflet marker icons
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const BENGALURU_CENTER = [12.9716, 77.5946];

// Automatically adjust map to show all food locations
function MapBounds({ listings }) {
  const map = useMap();

  useEffect(() => {
    if (listings.length === 1) {
      const food = listings[0];

      map.setView(
        [
          Number(food.location.latitude),
          Number(food.location.longitude),
        ],
        15
      );
    } else if (listings.length > 1) {
      const bounds = listings.map((food) => [
        Number(food.location.latitude),
        Number(food.location.longitude),
      ]);

      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [listings, map]);

  return null;
}

function CustomerFoodMap({ foods = [], onSelectFood }) {
  const mappedFoods = foods.filter((food) => {
    const latitude = Number(food.location?.latitude);
    const longitude = Number(food.location?.longitude);

    return (
      food.location?.latitude !== undefined &&
      food.location?.latitude !== null &&
      food.location?.longitude !== undefined &&
      food.location?.longitude !== null &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
    );
  });

  return (
    <div className="customer-food-map-section">
      <div className="customer-map-heading">
        <div>
          <span className="customer-map-eyebrow">
            EXPLORE FOOD LOCATIONS
          </span>

          <h3>Find Surplus Food on Map</h3>

          <p>
            Discover available food and its pickup location.
            Select a marker to view listing details.
          </p>
        </div>

        <div className="customer-map-count">
          {mappedFoods.length} Mapped Locations
        </div>
      </div>

      {mappedFoods.length > 0 ? (
        <MapContainer
          center={BENGALURU_CENTER}
          zoom={12}
          scrollWheelZoom={true}
          className="customer-food-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapBounds listings={mappedFoods} />

          {mappedFoods.map((food) => {
            const provider = food.provider || {};

            return (
              <Marker
                key={food._id}
                position={[
                  Number(food.location.latitude),
                  Number(food.location.longitude),
                ]}
              >
                <Popup>
                  <div className="customer-map-popup">
                    <span className="customer-popup-category">
                      {food.category}
                    </span>

                    <h3>{food.foodName}</h3>

                    <p>
                      <strong>Provider:</strong>{" "}
                      {provider.businessName ||
                        provider.name ||
                        "Not provided"}
                    </p>

                    <p>
                      <strong>Quantity:</strong>{" "}
                      {food.quantityAvailable} {food.unit}
                    </p>

                    <p>
                      <strong>Price:</strong>{" "}
                      {Number(food.price) === 0
                        ? "Free"
                        : `₹${food.price}`}
                    </p>

                    <p>
                      <strong>Pickup:</strong>{" "}
                      {food.pickupAddress || "Not provided"}
                    </p>

                    {food.availableUntil && (
                      <p>
                        <strong>Available until:</strong>{" "}
                        {new Date(
                          food.availableUntil
                        ).toLocaleString()}
                      </p>
                    )}

                    <button
                      type="button"
                      className="customer-popup-request"
                      onClick={() => onSelectFood?.(food)}
                    >
                      View & Request Food
                    </button>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      ) : (
        <div className="customer-map-empty">
          <h4>No mapped food locations yet</h4>

          <p>
            New listings with selected pickup locations will
            appear here. You can still explore all available
            listings below.
          </p>
        </div>
      )}

      <div className="customer-map-note">
        Showing {mappedFoods.length} of {foods.length} available listings
        on the map.
      </div>
    </div>
  );
}

// IMPORTANT: Default export
export default CustomerFoodMap;
