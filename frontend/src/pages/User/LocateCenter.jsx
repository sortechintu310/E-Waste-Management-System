import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { facilityService } from "../../services/facilityService";
import { FaSearch } from "react-icons/fa";
import L from "leaflet";

import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

export default function LocateCenter() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const data = await facilityService.getFacilities();
        setFacilities(data.facilities || []);
      } catch (error) {
        console.error("Error fetching facilities:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchFacilities();
  }, []);

  const filteredFacilities = facilities.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 className="page-title">Locate Center</h1>
          <p className="page-subtitle">Find an e-waste collection facility near you.</p>
        </div>
        <div className="input-wrapper" style={{ width: "300px" }}>
          <FaSearch className="input-icon" />
          <input 
            type="text" 
            className="auth-input" 
            placeholder="Search by name or city..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div style={{ flex: 1, borderRadius: "var(--radius-lg)", overflow: "hidden", border: "1px solid var(--color-border)" }}>
        {loading ? (
          <div className="page-loader"><div className="btn-spinner" style={{ width: 40, height: 40 }} /></div>
        ) : (
          <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: "100%", width: "100%" }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {filteredFacilities.map((facility) => (
              facility.latitude && facility.longitude && (
                <Marker key={facility.id} position={[facility.latitude, facility.longitude]}>
                  <Popup>
                    <strong>{facility.name}</strong><br />
                    {facility.address}, {facility.city}<br />
                    {facility.contactNumber && <span>📞 {facility.contactNumber}</span>}
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
        )}
      </div>
    </div>
  );
}
