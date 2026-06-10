import React, { useEffect, useState } from "react";
import { User, CreditCard, TrendingUp, Building, FileText } from "lucide-react";
import "@/style/DetailsTab.css";
import { getCollateralsByCif, saveCollateralDetailsApi } from "../../../api/addCollateralApi";
import { Building2, Car, Banknote, Handshake } from "lucide-react";

export default function DetailsTab({ variables, task }) {
  console.log("variables details is ", variables);
  console.log("task details is ", task);
  console.log("TASK =", task);
  console.log("TASK DATA =", task?.data);
  console.log("CUSTOMER =", task?.data?.customer);
  const loan = variables?.loanApplication || {};
  const customer = variables?.customer || {};
  const financial = loan?.financialDetails || {};
  const cifNumber = customer?.cifNumber;

  const obligationsList = customer?.obligations || [];

  const totalObligations = obligationsList.reduce(
    (sum, item) => sum + (item.monthlyCommitment || 0),
    0
  );

  const finalObligations =
    totalObligations + (loan.proposedInstalment || 0);

  const [collateralList, setCollateralList] = useState([]);
  console.log("collateralList is ", collateralList);
  // InfoRow component
  const InfoRow = ({ label, value }) => (
    <div className="info-row">
      <span className="label">{label}</span>
      <span className="value">{value || "—"}</span>
    </div>
  );

  const formatKenyanPhone = (phone) => {
    if (!phone) return "-";

    let cleaned = phone.toString().replace(/\D/g, "");

    // Normalize to 254
    if (cleaned.startsWith("0")) {
      cleaned = "254" + cleaned.slice(1);
    } else if (cleaned.startsWith("7")) {
      cleaned = "254" + cleaned;
    }

    // Format: +254 710 000 002
    return cleaned.replace(/^254(\d{3})(\d{3})(\d{3})$/, "+254 $1 $2 $3");
  };

  const formatKenyanDate = (date) => {
    if (!date) return "-";

    const d = new Date(date);

    if (isNaN(d)) return "-";

    return d.toLocaleDateString("en-KE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatKES = (amount) => {
    if (!amount && amount !== 0) return "-";

    return new Intl.NumberFormat("en-KE", {
      currency: "KES",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const fetchCollaterals = async () => {
    try {

      const data = await saveCollateralDetailsApi(task.processInstanceId);

      console.log("Collateral API:", data);

      const mapped = (data || []).map((item) => {
        const land = item.detail?.land || {};
        const mv = item.detail?.motor_vehicle || {};
        const cash = item.detail?.cash || {};
        const guarantee = item.detail?.guarantee || {};

        return {
          id: item.id,
          securityType: item.securityType,
          description: item.description,

          // 🔥 Keep FULL detail (important for flexible UI)
          detail: item.detail,

          // ✅ CASH
          customerName: cash.bank_holder_name,
          accountNumber: cash.bank_account_number,
          accountType: cash.bank_type,

          // ✅ VEHICLE
          ownerName: mv.owner_name,
          vehicleRegistration: mv.vehicle_registration,
          chassisNumber: mv.chassis_number,

          // ✅ LAND
          titleDeed: land.title_deed_number,
          propertyLocation: land.property_location,

          // ✅ VALUES (shared)
          estimatedMarketValue:
            mv.estimated_market_value || land.estimated_market_value,

          forcedSaleValue: mv.forced_sale_value || land.forced_sale_value,

          // ✅ GUARANTEE
          guarantorName: guarantee.full_name,
          guarantorMobile: guarantee.mobile,
        };
      });

      setCollateralList(mapped);
    } catch (err) {
      console.error("Error fetching collaterals:", err);
    }
  };

  useEffect(() => {
    fetchCollaterals();
  }, [task.processInstanceId]);

  return (
    <div id="pane-financial" className="detail-pane detail-on">
      <div
        className="detail-g2"
        style={{ marginBottom: 14, alignItems: "start" }}
      >
        <div className="detail-stack">
          <div className="detail-card">
            <div className="detail-ch">
              <span
                className="detail-ct"
                style={{ display: "flex", alignItems: "center", gap: 6 }}
              >
                <User size={16} />
                Customer Information
              </span>
              <span
                className="detail-b detail-bB detail-bnd"
                style={{ fontSize: 10 }}
              >
                {variables.product_type}
              </span>
            </div>
            <div className="detail-cb">
              <div className="detail-ig detail-ig2">
                <div className="detail-ii">
                  <div className="detail-il">Registered name</div>
                  <div className="detail-iv"> {customer.fullName} </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">CIF number</div>
                  <div
                    className="detail-iv detail-mono"
                    style={{ color: "var(--blue)" }}
                  >
                    {customer.cifNumber}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Industry / sector</div>
                  <div className="detail-iv">
                  {loan.customerCategory} &amp;{" "}
                    {loan.businessSector}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Years in operation</div>
                  <div className="detail-iv">
                  {financial.yearsOfBusiness} Years
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Directors</div>
                  <div className="detail-iv">Ramesh Patel, Priya Patel</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">KRA PIN (iTax confirmed)</div>
                  <div className="detail-iv detail-vG">
                  {customer.kraPin}  · Active ✓
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Contact email</div>
                  <div className="detail-iv">{customer.email}</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Contact mobile</div>
                  <div className="detail-iv">
                  {formatKenyanPhone(customer.mobileNumber)}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Gender</div>
                  <div className="detail-iv">{customer.gender}</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Date of Birth</div>
                  <div className="detail-iv">
                    {formatKenyanDate(customer.dateOfBirth)}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">National ID</div>
                  <div className="detail-iv">{customer.nationalId}</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Nationality</div>
                  <div className="detail-iv">{customer.nationality}</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Marital Status</div>
                  <div className="detail-iv">{customer.maritalStatus}</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Physical Address</div>
                  <div className="detail-iv">{customer.physicalAddress}</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Postal Address</div>
                  <div className="detail-iv">{customer.postalAddress}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="detail-stack">
          <div className="detail-card">
            <div className="detail-ch">
              <span
                className="detail-ct"
                style={{ display: "flex", alignItems: "center", gap: 6 }}
              >
                <TrendingUp size={16} />
                Financial Summary
              </span>
              <span className="detail-b detail-bG detail-bnd">
                Source: 12-month bank statement analysis
              </span>
            </div>
            <div className="detail-cb">
              <div
                className="detail-ig detail-ig2"
                style={{ marginBottom: 12 }}
              >
                <div className="detail-ii">
                  <div className="detail-il">Average monthly revenue (12m)</div>
                  <div className="detail-iv detail-mono">
                    KES {formatKES(financial.monthlyBusinessRevenue)}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Revenue trend (YoY)</div>
                  <div className="detail-iv detail-vG">+14% — positive ↑</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">
                    Net operating income (monthly)
                  </div>
                  <div className="detail-iv detail-mono">
                    KES {formatKES(financial.monthlyNetIncome)}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">NOI basis</div>
                  <div className="detail-iv" style={{ color: "var(--blue)" }}>
                    Cash-based · Bank statement
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Proposed instalment (est.)</div>
                  <div className="detail-iv detail-mono detail-vA">
                    KES {formatKES(loan.proposedInstalment)} / month
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">
                    Total obligations after facility
                  </div>
                  <div className="detail-iv detail-mono detail-vA">
                    KKES {formatKES(totalObligations)} / month
                  </div>
                </div>
              </div>
              <div className="detail-dsr">
                <div className="detail-dsr-r">
                  <span className="detail-dsr-l">
                    Debt Service Ratio (on NOI)
                  </span>
                  <span className="detail-dsr-v detail-vG">
                    {financial.debtServiceRatio}
                  </span>
                </div>
                <div
                  className="detail-pw"
                  style={{ height: 8, borderRadius: 4, margin: "7px 0" }}
                >
                  <div
                    className="detail-pb"
                    style={{
                      width: `${financial.debtServiceRatio || 0}%`,
                      background: "var(--greenv)",
                      height: 8,
                      borderRadius: 4,
                    }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 10,
                    color: "var(--tm)",
                  }}
                >
                  <span>0%</span>
                  <span style={{ color: "var(--amber)", fontWeight: 700 }}>
                    40% policy cap
                  </span>
                  <span>100%</span>
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 8,
                    marginTop: 10,
                  }}
                >
                  <div>
                    <div className="detail-il">Policy compliance</div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--green)",
                      }}
                    >
                      ✓ Within cap (38.4% &lt; 40%)
                    </div>
                  </div>
                  <div>
                    <div className="detail-il">DSR basis</div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>
                      Net operating income · not gross
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="detail-card">
            <div className="detail-ch">
              <span
                className="detail-ct"
                style={{ display: "flex", alignItems: "center", gap: 6 }}
              >
                <CreditCard size={16} />
                Product Details — {loan.productName}
              </span>
              <span className="detail-b detail-bA detail-bnd">
                {loan.productType}
              </span>
            </div>
            <div className="detail-cb">
              <div className="detail-ig detail-ig2">
                <div className="detail-ii">
                  <div className="detail-il">Financing structure</div>
                  <div className="detail-iv">Wakala (agency-based)</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Facility amount</div>
                  <div className="detail-iv detail-mono">
                    KES {formatKES(loan.costPrice)}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Asset / good description</div>
                  <div className="detail-iv">{loan.assetDescription}</div>
                </div>
                <div className="detail-ii detail-full">
                  <div className="detail-il">Loan Purpose Description</div>

                  <div className="detail-iv">
                    {loan.loanPurposeDescription || "-"}
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Financing tenor</div>
                  <div className="detail-iv">
                    {loan.financingTenor} Months
                  </div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Payment structure</div>
                  <div className="detail-iv">{loan.paymentStructure}</div>
                </div>
                <div className="detail-ii">
                  <div className="detail-il">Wakeel (agent)</div>
                  <div className="detail-iv">
                    {customer.fullName}  (self-agency)
                  </div>
                </div>
              </div>
              <div
                className="detail-alt detail-alt-isl"
                style={{ marginTop: 10 }}
              >
                ☽{" "}
                <div>
                  <b>Islamic Product:</b> Application routes through Shariah
                  Compliance Gate at step 4. Profit expressed as fixed amount —
                  no Riba element permitted.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* OBLIGATIONS TABLE */}
      <div className="card" style={{ marginBottom: 14 }}>
        <div className="ch">
          <span
            className="ct"
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            <FileText size={16} />
            Existing Obligations — All Sources
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            <span className="tag tA">CBS auto-fetched</span>
            <span className="tag tA">OCR-detected</span>
            <span className="tag tA">Manual</span>
          </div>
        </div>
        <div className="cb0">
          {obligationsList.length === 0 ? (
            <div className="alt alt-s" style={{ margin: 16 }}>
              No obligations added yet. Use the form above to add customer
              liabilities.
            </div>
          ) : (
            <>
              <table
                className="tbl"
                style={{ width: "100%", borderCollapse: "collapse" }}
              >
                <thead>
                  <tr
                    style={{
                      textAlign: "left",
                      background: "var(--page)",
                      fontSize: "11px",
                    }}
                  >
                    <th style={{ padding: "10px 16px" }}>Lender</th>
                    <th>Facility type</th>
                    <th>Outstanding (KES)</th>
                    <th>Monthly commitment (KES)</th>
                    <th>Source</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {obligationsList.map((item, index) => (
                    <tr
                      key={index}
                      style={{
                        borderBottom: "1px solid var(--bdr)",
                        fontSize: "12px",
                      }}
                    >
                      <td style={{ padding: "10px 16px" }}>
                        <b>{item.lender}</b>
                      </td>
                      <td>{ item.facilityType} </td>
                      <td className="mono">
                        {Number(item.outstanding).toLocaleString()}
                      </td>
                      <td className="mono">
                        {Number(item.monthlyCommitment).toLocaleString()}
                      </td>
                      <td>
                        <span className="tag tB">{item.source}</span>
                      </td>
                      <td>
                        <span className="b bG bnd">{item.status}</span>
                      </td>
                    </tr>
                  ))}

                  {/* Calculation Rows */}
                  <tr
                    className="total"
                    style={{ background: "#f9fafb", fontWeight: "600" }}
                  >
                    <td
                      colSpan="3"
                      style={{
                        textAlign: "right",
                        padding: "10px",
                        color: "var(--tm)",
                      }}
                    >
                      Total existing monthly obligations
                    </td>
                    <td className="mono" style={{ padding: "10px" }}>
                    {formatKES(totalObligations)}
                    </td>
                    <td colSpan="2"></td>
                  </tr>
                  <tr
                    className="total"
                    style={{ background: "#f9fafb", fontWeight: "600" }}
                  >
                    <td
                      colSpan="3"
                      style={{
                        textAlign: "right",
                        padding: "10px",
                        color: "var(--tm)",
                      }}
                    >
                      + Proposed instalment ({variables.proposed_instalment})
                    </td>
                    <td
                      className="mono"
                      style={{ padding: "10px", color: "var(--blue)" }}
                    >
                      {formatKES(finalObligations)}
                    </td>
                    <td colSpan="2"></td>
                  </tr>
                  <tr
                    className="total"
                    style={{ background: "var(--bluel)", fontWeight: "700" }}
                  >
                    <td
                      colSpan="3"
                      style={{
                        textAlign: "right",
                        padding: "12px",
                        color: "var(--blue)",
                      }}
                    >
                      Final DSR (%)
                    </td>
                    <td
                      colSpan="3"
                      className="mono"
                      style={{
                        padding: "12px",
                        color:
                        financial.debtServiceRatio > 50
                            ? "red"
                            : "var(--green)",
                      }}
                    >
                      {financial.debtServiceRatio}%{" "}
                      {financial.debtServiceRatio <= 50
                        ? "✓ Within policy"
                        : "⚠ Exceeds limit"}
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
      {/* COLLATERAL */}
      <div className="col-main">
        {collateralList.length === 0 ? (
          <div className="col-empty">
            No collateral found for this customer.
          </div>
        ) : (
          <div className="col-grid">
            {collateralList.map((item, index) => (
              <div
                className={`col-card col-card--${item.securityType}`}
                key={index}
              >
                <div className="col-card-head">
                  <div className="col-icon">
                    {item.securityType === "land" && <Building2 />}
                    {item.securityType === "motor_vehicle" && <Car />}
                    {item.securityType === "cash" && <Banknote />}
                    {item.securityType === "guarantee" && <Handshake />}
                  </div>
                  <span className={`col-badge col-badge--${item.securityType}`}>
                    {item.securityType === "motor_vehicle"
                      ? "Motor Vehicle"
                      : item.securityType === "land"
                        ? "Land"
                        : item.securityType === "cash"
                          ? "Cash"
                          : "Guarantee"}
                  </span>
                </div>

                {item.description && (
                  <div className="col-desc">{item.description}</div>
                )}

                <div className="col-divider"></div>

                <div className="col-fields">
                  {item.securityType === "cash" && (
                    <>
                      <div className="col-row">
                        <span>Customer Name</span>
                        <b>{item.customerName}</b>
                      </div>
                      <div className="col-row">
                        <span>Account Number</span>
                        <b className="mono">{item.accountNumber}</b>
                      </div>
                      <div className="col-row">
                        <span>Account Type</span>
                        <b>{item.accountType}</b>
                      </div>
                    </>
                  )}

                  {item.securityType === "motor_vehicle" && (
                    <>
                      <div className="col-row">
                        <span>Owner</span>
                        <b>{item.ownerName}</b>
                      </div>
                      <div className="col-row">
                        <span>Vehicle Reg</span>
                        <b className="mono">{item.vehicleRegistration}</b>
                      </div>
                      <div className="col-row">
                        <span>Chassis No</span>
                        <b className="mono">{item.chassisNumber}</b>
                      </div>
                      <div className="col-row col-row--hl">
                        <span>Market Value</span>
                        <b>
                          KES{" "}
                          {Number(item.estimatedMarketValue).toLocaleString()}
                        </b>
                      </div>
                      <div className="col-row">
                        <span>FSV</span>
                        <b>
                          KES {Number(item.forcedSaleValue).toLocaleString()}
                        </b>
                      </div>
                    </>
                  )}

                  {item.securityType === "land" && (
                    <>
                      <div className="col-row">
                        <span>Owner</span>
                        <b>{item.ownerName}</b>
                      </div>
                      <div className="col-row">
                        <span>Title Deed</span>
                        <b className="mono">{item.titleDeed || "—"}</b>
                      </div>
                      <div className="col-row">
                        <span>Location</span>
                        <b>{item.propertyLocation || "—"}</b>
                      </div>
                      <div className="col-row col-row--hl">
                        <span>Market Value</span>
                        <b>
                          KES{" "}
                          {Number(item.estimatedMarketValue).toLocaleString()}
                        </b>
                      </div>
                      <div className="col-row">
                        <span>FSV</span>
                        <b>
                          KES {Number(item.forcedSaleValue).toLocaleString()}
                        </b>
                      </div>
                    </>
                  )}

                  {item.securityType === "guarantee" && (
                    <>
                      <div className="col-row">
                        <span>Guarantor</span>
                        <b>{item.guarantorName}</b>
                      </div>
                      <div className="col-row">
                        <span>Mobile</span>
                        <b className="mono">{item.guarantorMobile}</b>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
