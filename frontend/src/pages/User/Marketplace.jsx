import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { marketplaceService } from "../../services/marketplaceService";
import api from "../../services/api";
import {
  FaBoxOpen, FaCoins, FaRupeeSign, FaPlay
} from "react-icons/fa";
import "./Marketplace.css";

const COND = { LIKE_NEW: "Like New", GOOD: "Good", FAIR: "Fair", REFURBISHED: "Refurbished" };
const RATE = 10;

export default function Marketplace() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [availPts, setAvailPts] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      const [p, r] = await Promise.all([
        marketplaceService.getProducts(),
        api.get("/requests/rewards").then(r => r.data),
      ]);
      setProducts(p.products || []);
      setAvailPts(r.availablePoints || 0);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div className="marketplace-page">
      <div className="centers-header">
        <div>
          <h1 className="page-title">Marketplace</h1>
          <p className="page-subtitle">Buy refurbished electronics. Use reward points!</p>
        </div>
        <div className="mp-header-right">
          <div className="mp-points-badge"><FaCoins /> {availPts} pts <span className="mp-pts-val">(₹{(availPts / RATE).toFixed(0)})</span></div>
        </div>
      </div>

      {loading ? (
        <div className="centers-loader"><div className="btn-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} /></div>
      ) : products.length === 0 ? (
        <div className="centers-empty"><FaBoxOpen size={48} /><p>No products available yet.</p></div>
      ) : (
        <div className="mp-product-grid">
          {products.map(p => {
            const t = p.media?.[0];
            return (
              <Link to={`/marketplace/${p.id}`} className="mp-product-card" key={p.id}>
                <div className="mp-product-img-wrap">
                  {t ? (t.mediaType === "VIDEO" ? <><video src={marketplaceService.getMediaUrl(t.mediaUrl)} className="mp-product-img" muted /><div className="al-play-overlay"><FaPlay /></div></> : <img src={marketplaceService.getMediaUrl(t.mediaUrl)} alt={p.name} className="mp-product-img" />) : <div className="aw-media-placeholder"><FaBoxOpen /></div>}
                  <span className="mp-product-condition">{COND[p.condition]}</span>
                </div>
                <div className="mp-product-info">
                  <h3 className="mp-product-name">{p.name}</h3>
                  <p className="mp-product-cat">{p.category}</p>
                  <div className="mp-product-pricing">
                    <span className="mp-product-price"><FaRupeeSign /> {parseFloat(p.price).toFixed(0)}</span>
                    <span className="mp-product-pts"><FaCoins /> {p.pointsPrice || Math.round(parseFloat(p.price) * RATE)} pts</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
