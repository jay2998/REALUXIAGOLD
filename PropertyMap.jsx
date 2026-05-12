import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './PropertyMap.css';

// Fix for default marker icon issues in Webpack/React
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Function to create a custom Price Tag icon
const createPriceIcon = (price) => {
    return L.divIcon({
        className: 'custom-price-marker',
        html: `<div class="price-tag">$${(price / 1000).toFixed(0)}k</div>`,
        iconSize: [50, 25],
        iconAnchor: [25, 25],
        popupAnchor: [0, -20]
    });
};

/**
 * PropertyMap Component
 * @param {Array} properties - List of property objects with lat, lng, title, and price.
 * @param {Array} center - Initial [lat, lng] for the map center.
 */
const PropertyMap = ({ properties, center = [51.505, -0.09] }) => {
    return (
        <div className="map-wrapper">
            <MapContainer 
                center={center} 
                zoom={13} 
                scrollWheelZoom={true} 
                className="leaflet-container"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MarkerClusterGroup chunkedLoading>
                    {properties.map((property) => (
                        property.lat && property.lng ? (
                            <Marker 
                                key={property.id} 
                                position={[property.lat, property.lng]}
                                icon={createPriceIcon(property.price)}
                            >
                                <Popup>
                                    <div className="map-popup">
                                        <img src={property.image} alt={property.title} className="popup-img" />
                                        <h3>{property.title}</h3>
                                        <p className="popup-price">${property.price.toLocaleString()}</p>
                                        <a href={`/property/${property.id}`} className="popup-link">View Details</a>
                                    </div>
                                </Popup>
                            </Marker>
                        ) : null
                    ))}
                </MarkerClusterGroup>
            </MapContainer>
        </div>
    );
};

export default PropertyMap;