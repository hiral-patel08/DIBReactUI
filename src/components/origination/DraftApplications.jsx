import { useEffect, useState } from "react";
import { getAllDraftsApi, deleteDraftApi } from "../../api/draftApi";
import { useNavigate, useLocation  } from "react-router-dom";
import { Eye, Trash2 } from "lucide-react";
import "../../style/draftApplication.css";

export default function DraftApplications() {
  const [drafts, setDrafts] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadDrafts();
  }, [location.search]);

  const loadDrafts = async () => {
    const user = JSON.parse(localStorage.getItem("authenticatedUser"));
  
    const data = await getAllDraftsApi(user.username);
  
    console.log("Draft list:", data);
  
    setDrafts(Array.isArray(data) ? data : []);
  };

  return (
    <div className="draft-container">
      <div className="ph">
        <div>
          <h1 className="ph-t">Draft Applications</h1>
          <p className="ph-s">Manage and resume your pending work</p>
        </div>
        <div className="draft-count-badge">{drafts.length} Active Drafts</div>
      </div>

      <div className="draft-list-container">
        {drafts.length === 0 ? (
          <div className="empty-state">
            <p>No drafts found.</p>
          </div>
        ) : (
          <table className="draft-table">
            <thead>
              <tr>
                <th>Applicant / Reference</th>
                <th>Product</th>
                <th>Progress</th>
                <th>Financials</th>
                <th>Last Updated</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {drafts.map((d) => {
                const customerName = d.formData?.customer?.fullName || "Unnamed Applicant";
                const sector = d.formData?.financialData?.business_sector || "General";
                const product = d.formData?.selectedProduct || {};
                const productName = product.name || "No product";
                const costPrice = product.costPrice;
                const paymentStructure = product.paymentStructure || "No structure";
                const cifNumber = d.formData?.customer?.cifNumber || "N/A";

                return (
                  <tr key={d.draftId}>
                    <td>
                      <div className="main-info">
                        <span className="customer-name">{customerName}</span>
                        <span className="sub-info"> {sector} • CIF: {cifNumber} </span>
                      </div>
                    </td>
                    <td>
                      <div className="main-info">
                        <span className="customer-name">{productName}</span>
                        <span className="sub-info">{product.asset || "—"}</span>
                      </div>
                    </td>
                    <td>
                      <div className="step-indicator">
                        <div className="step-pill" data-step={d.currentStep}>
                          Step {d.currentStep} of 3
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="main-info">
                        <span className="price-text">
                          {costPrice ? `KES ${Number(costPrice).toLocaleString()}` : "—"}
                        </span>
                        <span className="sub-info">{paymentStructure}</span>
                      </div>
                    </td>
                    <td>
                      <div className="date-info">
                        {new Date(d.updatedAt).toLocaleDateString()}
                        <span className="sub-info">
                          {new Date(d.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="text-right">
                      <div className="action-row">
                        <button 
                          className="icon-btn view-btn"
                          onClick={() => navigate(`/new?draftId=${d.draftId}`)}
                        >
                          <Eye size={14} />
                        </button>
                        <button 
                          className="icon-btn delete-btn"
                          onClick={async () => {
                            if (window.confirm("Delete this draft?")) {
                              await deleteDraftApi(d.draftId);
                              loadDrafts();
                            }
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}