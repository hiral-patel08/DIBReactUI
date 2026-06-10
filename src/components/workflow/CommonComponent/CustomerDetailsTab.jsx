import React, { useEffect, useState } from "react";

import {
    Building2,
    Car,
    Banknote,
    Handshake,
} from "lucide-react";

import {
    getCollateralsByCif,
    addCollateralApi,
} from "../../../api/addCollateralApi";
import { getCustomerObligations } from "../../../api/searchCustomer";
import { addProcessVariablesApi } from "../../../api/AddProcessVariablesApi";

export default function CustomerDetailsTab({
    task,
    variables,
    showMessage,
}) {
    console.log("variables is ", variables)

    const [financialData, setFinancialData] = useState({
        category: "Business Owner / Director",
        business_sector: "Transport & Logistics",
        income: "",
        revenue: "",
        turnover: "",
        years: "",
        obligations: "",
        facilities: "",
    });
    console.log("financialData is ", financialData)

    const [securityData, setSecurityData] = useState({
        type: "",
        description: "",
        value: "",
        ownership: "",
    });

    const [guarantorData, setGuarantorData] = useState({
        customerId: "",
        fullName: "",
        nationalId: "",
        physicalAddress: "",
        mobile: "",
        email: "",

        employer: "",
        grossIncome: "",
        netIncome: "",
        obligations: "",
        financingAmount: "",
        status: "",
    });

    const [collateralData, setCollateralData] = useState({
        OwnerName: "",
        type: "",
        collateral_account_number: "",

        titleDeed: "",
        propertyLocation: "",

        // Vehicle
        vehicleReg: "",
        chassisNumber: "",
    });
    console.log("collateralData is ", collateralData);

    const [collateralDetails, setCollateralDetails] = useState([]);
    const [step3Errors, setStep3Errors] = useState({});

    const [editMode, setEditMode] = useState(false);
    const [editId, setEditId] = useState(null);
    const [originalSecurityType, setOriginalSecurityType] = useState("");
    const [obligationsList, setObligationsList] = useState([]);
    const [formData, setFormData] = useState({
        costPrice: "",
        rate: "",
        tenor: "",
        profit: "",
        total: "",
        emi: "",
        purpose: "",
        asset: "",
        paymentStructure: "",
        gracePeriodMonths: 0,
        profitAmount: "",
        purposeDescription: "",
    });


    useEffect(() => {
        if (variables) {

            // formData
            setFormData({
                costPrice: variables?.cost_price || "",
                rate: variables?.profit_rate || "",
                tenor: variables?.financing_teor || "",
                profit: variables?.profit_amount || "",
                total: variables?.total_loan_amount || "",
                emi: variables?.monthly_installment || "",
                purpose: variables?.product_name || "",
                asset: variables?.asset_description || "",
                paymentStructure:
                    variables?.payment_structure || "",
                gracePeriodMonths:
                    variables?.grace_period_months || 0,
                profitAmount:
                    variables?.profit_amount || "",
                purposeDescription:
                    variables?.purposeDescription || "",
            });

            // financialData
            setFinancialData({
                category:
                    variables?.customer_category || "",
                business_sector:
                    variables?.business_sector || "",
                income:
                    variables?.monthly_net_income || "",
                revenue:
                    variables?.monthly_business_revenue || "",
                turnover:
                    variables?.annual_turnover || "",
                years:
                    variables?.years_of_Business || "",
                obligations:
                    variables?.existing_monthly_obligations || "",
                facilities:
                    variables?.number_of_existing_facilities || "",
            });

        }
    }, [variables]);



    const coverageRatio =
        collateralData.forcedSaleValue &&
            variables?.facility_amount
            ? (
                Number(variables?.facility_amount || 0) /
                Number(collateralData.forcedSaleValue)
            ).toFixed(2)
            : null;

    const customer = {
        fullName: variables?.full_name,
        accountNumber: variables?.account_number,
        accountType: variables?.account_type,
        cifNumber: variables?.cif_number,
    };


    const totalExistingCommitment = obligationsList.reduce(
        (sum, item) => sum + Number(item.monthly_commitment || 0),
        0,
    );
    const grandTotalObligations =
        totalExistingCommitment + Number(formData.emi || 0);
    const income = Number(financialData.income || 0);
    const dsr = income > 0 ? (grandTotalObligations / income) * 100 : 0;

    let decision = "";
    let color = "";

    if (dsr > 67) {
        decision = "DECLINE";
        color = "red";
    } else if (dsr >= 50) {
        decision = "REVIEW";
        color = "orange";
    } else if (dsr >= 30) {
        decision = "ACCEPT";
        color = "gold";
    } else {
        decision = "APPROVE";
        color = "green";
    }
    const isTwoThirdsCompliant = dsr <= 66.67;

    const totalObligations =
        Number(financialData.obligations || 0) + Number(formData.emi || 0);

    useEffect(() => {
        if (customer?.fullName && !collateralData.OwnerName) {
            setCollateralData((prev) => ({
                ...prev,
                OwnerName: customer?.fullName,
            }));
        }
    }, [customer]);





    const handleFinancialChange = (e) => {
        const { name, value } = e.target;

        setFinancialData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setStep3Errors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };
    const handleSecurityChange = (e) => {
        const { name, value } = e.target;

        const typeMap = {
            "Motor Vehicle": "motor_vehicle",
            Property: "land",
            Cash: "cash",
            Guarantee: "guarantee",
        };

        // if changing to different type during edit
        if (
            name === "type" &&
            editMode &&
            typeMap[value] !== originalSecurityType
        ) {
            setEditMode(false);
            setEditId(null);
        }

        setSecurityData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setStep3Errors({});
    };

    const handleGuarantorChange = (e) => {
        const { name, value } = e.target;

        setGuarantorData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCollateralChange = (e) => {
        const { name, value } = e.target;

        setCollateralData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setStep3Errors((prev) => ({
            ...prev,
            [name]: "",
        }));
    };

    useEffect(() => {

        const fetchObligations = async () => {

            try {

                // ✅ prevent empty call
                if (!customer?.cifNumber) return;

                const result =
                    await getCustomerObligations(
                        customer.cifNumber
                    );

                console.log(
                    "Obligations API:",
                    result
                );

                // ✅ map API response
                const mapped = (result || []).map(
                    (item) => ({
                        lender: item.lender,
                        facility_type:
                            item.facilityType,
                        outstanding:
                            item.outstanding,
                        monthly_commitment:
                            item.monthlyCommitment,
                        source:
                            item.source || "CBS",
                        status:
                            item.status || "Current",
                    })
                );

                setObligationsList(mapped);

            } catch (err) {

                console.error(
                    "Obligations fetch error:",
                    err.message
                );
            }
        };

        fetchObligations();

    }, [customer?.cifNumber]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            // ✅ Step 1: Build request body (match your curl)
            const securityTypeMap = {
                "Motor Vehicle": "motor_vehicle",
                Property: "land",
                Cash: "cash",
                Guarantee: "guarantee",
            };

            const typeKey = securityTypeMap[securityData.type];
            console.log("typeKey is ", typeKey);

            let detailData = {};

            // ✅ Build payload based on type
            if (typeKey === "land") {
                detailData = {
                    land: {
                        owner_name: collateralData?.OwnerName,
                        valuation_date: collateralData.valuerDate,
                        estimated_market_value: collateralData.estimatedMarketValue,
                        forced_sale_value: collateralData.forcedSaleValue,
                        title_deed_number: collateralData.titleDeed,
                        property_location: collateralData.propertyLocation,
                    },
                };
            }

            if (typeKey === "motor_vehicle") {
                detailData = {
                    motor_vehicle: {
                        owner_name: collateralData?.OwnerName,
                        valuation_date: collateralData.valuerDate,
                        estimated_market_value: collateralData.estimatedMarketValue,
                        forced_sale_value: collateralData.forcedSaleValue,
                        vehicle_registration: collateralData.vehicleReg,
                        chassis_number: collateralData.chassisNumber,
                    },
                };
            }

            if (typeKey === "cash") {
                detailData = {
                    cash: {
                        bank_holder_name: customer?.fullName,
                        bank_type: customer?.accountType,
                        bank_account_number: customer?.accountNumber,
                    },
                };
            }

            if (typeKey === "guarantee") {
                detailData = {
                    guarantee: {
                        customer_id: guarantorData.customerId,
                        full_name: guarantorData.fullName,
                        national_id: guarantorData.nationalId,
                        address: guarantorData.physicalAddress,
                        mobile: guarantorData.mobile,
                        email: guarantorData.email,
                        employer: guarantorData.employer,
                        gross_income: guarantorData.grossIncome,
                        net_income: guarantorData.netIncome,
                        obligations: guarantorData.guarantor_obligations,
                        status: guarantorData.status,
                    },
                };
            }

            // ✅ Final request body
            const requestBody = {
                securityType: typeKey,
                description: securityData.description,
                ownership: securityData.ownership,
                detail: detailData,
            };

            console.log("Final Request Body:", requestBody);

            // ✅ Step 2: Get CIF dynamically (you already have customer)
            const cifId = customer?.cifNumber;
            console.log("cifId is ", cifId);

            if (!cifId) {
                console.error("CIF ID missing");
                return;
            }

            // ✅ Step 3: Call API
            // const response = await addCollateralApi(cifId, requestBody);

            // console.log("API Success:", response.data);

            let response;

            if (editMode) {
                const updatedList = collateralDetails.map((item) =>
                    item.id === editId
                        ? {
                            ...item,
                            ...requestBody,
                            detail: requestBody.detail,
                        }
                        : item
                );

                setCollateralDetails(updatedList);

                showMessage("Collateral updated successfully", "success");
            } else {
                // CREATE
                setCollateralDetails((prev) => [
                    ...prev,
                    requestBody,
                ]);
            }

            // REFRESH LIST
            // await fetchCollaterals(cifId);

            setSecurityData({
                type: "",
                description: "",
                ownership: "",
                value: "",
            });

            setCollateralData({
                valuerDate: "",
                estimatedMarketValue: "",
                forcedSaleValue: "",
                vehicleReg: "",
                chassisNumber: "",
                titleDeed: "",
                propertyLocation: "",
            });

            setEditId(null);
            setEditMode(false);

            setGuarantorData({
                customerId: "",
                fullName: "",
                nationalId: "",
                physicalAddress: "",
                mobile: "",
                email: "",
                employer: "",
                grossIncome: "",
                netIncome: "",
                guarantor_obligations: "",
                status: "",
            });

        } catch (error) {
            console.error("Submit Error:", error);
        }
    };

    const handleEditCollateral = (item) => {
        setEditMode(true);
        setEditId(item.id);
        setOriginalSecurityType(item.securityType);

        const reverseTypeMap = {
            motor_vehicle: "Motor Vehicle",
            land: "Property",
            cash: "Cash",
            guarantee: "Guarantee",
        };

        const selectedType = reverseTypeMap[item.securityType];

        setSecurityData({
            type: selectedType,
            description: item.description || "",
            ownership: item.ownership || "",
        });

        // CASH
        if (selectedType === "Cash") {
            setCollateralData({
                customerName: item.customerName || "",
                account_number: item.bankAccountNumber || "",
                account_type: item.bankType || "",

                OwnerName: "",
                valuerDate: "",
                estimatedMarketValue: "",
                forcedSaleValue: "",
                vehicleReg: "",
                chassisNumber: "",
                titleDeed: "",
                propertyLocation: "",
            });
        }

        // VEHICLE
        if (selectedType === "Motor Vehicle") {
            setCollateralData({
                OwnerName: item.ownerName || "",
                valuerDate: item.valuationDate || "",
                estimatedMarketValue: item.estimatedMarketValue || "",
                forcedSaleValue: item.forcedSaleValue || "",
                vehicleReg: item.vehicleRegistration || "",
                chassisNumber: item.chassisNumber || "",

                customerName: "",
                account_number: "",
                account_type: "",
                titleDeed: "",
                propertyLocation: "",
            });
        }

        // PROPERTY
        if (selectedType === "Property") {
            setCollateralData({
                OwnerName: item.ownerName || "",
                valuerDate: item.valuationDate || "",
                estimatedMarketValue: item.estimatedMarketValue || "",
                forcedSaleValue: item.forcedSaleValue || "",
                titleDeed: item.titleDeed || "",
                propertyLocation: item.propertyLocation || "",

                customerName: "",
                account_number: "",
                account_type: "",
                vehicleReg: "",
                chassisNumber: "",
            });
        }

        // GUARANTEE
        if (selectedType === "Guarantee") {
            setCollateralData({
                OwnerName: "",
                valuerDate: "",
                estimatedMarketValue: "",
                forcedSaleValue: "",
                vehicleReg: "",
                chassisNumber: "",
                customerName: "",
                account_number: "",
                account_type: "",
                titleDeed: "",
                propertyLocation: "",
            });

            setGuarantorData({
                customerId: item.customerId || "",
                fullName: item.guarantorName || "",
                nationalId: item.nationalId || "",
                physicalAddress: item.address || "",
                mobile: item.guarantorMobile || "",
                email: item.email || "",
                employer: item.employer || "",
                grossIncome: item.grossIncome || "",
                netIncome: item.netIncome || "",
                guarantor_obligations: item.obligations || "",
                status: item.status || "",
            });
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    };

    const handleDeleteCollateral = (id) => {
        const updatedList = collateralDetails.filter(
            (item) => item.id !== id
        );

        setCollateralDetails(updatedList);

        showMessage("Collateral deleted successfully", "success");
    };

    const validateStep3 = () => {
        const errors = {};

        // Financial
        if (!financialData.category) errors.category = "Required";
        if (!financialData.business_sector) errors.business_sector = "Required";
        if (!financialData.income) errors.income = "Required";
        if (!financialData.revenue) errors.revenue = "Required";
        if (!financialData.turnover) errors.turnover = "Required";

        setStep3Errors(errors);
        return Object.keys(errors).length === 0;
    };
    const obligationsPayload = {
        list: obligationsList.map((item) => ({
            lender: item.lender,
            facility_type: item.facility_type,
            outstanding: Number(item.outstanding),
            monthly_commitment: Number(item.monthly_commitment),
            source: item.source,
            status: item.status,
        })),
        total: totalExistingCommitment,
        total_proposed_instalment: grandTotalObligations,
    };

    const handleAddProcessVariablesApi = async () => {
        const processInstanceId = task?.processInstanceId;

        console.log("processInstanceId is", processInstanceId);

        if (!processInstanceId) {
            console.error("Process Instance ID not found");
            return;
        }

        const variablesPayload = {
            obligations: obligationsPayload,
            deb_service_ratio: dsr.toFixed(2),
            customer_category: financialData.category,
            business_sector: financialData.business_sector,
            monthly_net_income: Number(financialData.income),
            monthly_business_revenue: Number(financialData.revenue),
            annual_turnover: Number(financialData.turnover),
            years_of_Business: Number(financialData.years),
            existing_monthly_obligations: Number(financialData.obligations),
            number_of_existing_facilities: Number(financialData.facilities),
            proposed_instalment: Number(formData.emi),
            after_this_facility: Number(totalObligations),
        };

        try {
            const response = await addProcessVariablesApi(
                processInstanceId,
                variablesPayload
            );

            if (collateralDetails?.length > 0) {
                for (const collateral of collateralDetails) {
                    const collateralPayload = {
                        ...collateral,
                        cifNumber: customer?.cifNumber,
                        processInstanceId: processInstanceId,
                    };

                    console.log("Submitting collateral payload:", collateralPayload);

                    await addCollateralApi(customer?.cifNumber, collateralPayload);
                }

                console.log("Collateral details saved successfully");
            }

            console.log("Success response:", response);
        } catch (error) {
            console.error("Submit error:", error);
        }
    };


    return (
        <div id="sc-s3" className="scr">

            <div className="g2" style={{ alignItems: "start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div className="card">
                        <div className="ch">
                            <span className="ct">Income Information</span>
                        </div>
                        <div className="cb">
                            <div className="fs">
                                <div className="fstep">A</div>Employment / Business Details
                            </div>
                            <div className="fg f2" style={{ marginBottom: 14 }}>
                                <div className="fgrp">
                                    <label className="flbl req">Customer Category</label>
                                    <select
                                        className="fsel"
                                        name="category"
                                        value={financialData.category}
                                        onChange={handleFinancialChange}
                                        style={{
                                            border: step3Errors.category ? "1px solid red" : "",
                                        }}
                                    >
                                        <option value="">Select Customer Category</option>
                                        <option value="Business Owner / Director">
                                            Business Owner / Director
                                        </option>
                                        <option value="Salaried Employee">
                                            Salaried Employee
                                        </option>
                                        <option value="Self Employed">Self Employed</option>
                                    </select>
                                    {step3Errors.category && (
                                        <div className="error">{step3Errors.category}</div>
                                    )}
                                </div>

                                <div className="fgrp">
                                    <label className="flbl req">Business Sector</label>
                                    <select
                                        className="fsel"
                                        name="business_sector"
                                        value={financialData.business_sector}
                                        onChange={handleFinancialChange}
                                        style={{
                                            border: step3Errors.business_sector
                                                ? "1px solid red"
                                                : "",
                                        }}
                                    >
                                        <option value="">Select Business Sector</option>
                                        <option value="Transport & Logistics">
                                            Transport & Logistics
                                        </option>
                                        <option value="Manufacturing">Manufacturing</option>
                                        <option value="Retail & Trade">Retail & Trade</option>
                                        <option value="Agriculture">Agriculture</option>
                                    </select>
                                    {step3Errors.business_sector && (
                                        <div className="error">{step3Errors.business_sector}</div>
                                    )}
                                </div>
                                <div className="fgrp">
                                    <label className="flbl req">Monthly Net Income (KES)</label>
                                    <input
                                        type="number"
                                        className="fi"
                                        name="income"
                                        value={financialData.income}
                                        onChange={handleFinancialChange}
                                        placeholder="Enter Monthly Income"
                                        style={{
                                            border: step3Errors.income ? "1px solid red" : "",
                                        }}
                                    />
                                    {step3Errors.income && (
                                        <div className="error">{step3Errors.income}</div>
                                    )}
                                </div>

                                <div className="fgrp">
                                    <label className="flbl req">
                                        Monthly Business Revenue (KES)
                                    </label>
                                    <input
                                        type="number"
                                        className="fi"
                                        name="revenue"
                                        value={financialData.revenue}
                                        onChange={handleFinancialChange}
                                        placeholder="Enter Monthly Business Revenue"
                                        style={{
                                            border: step3Errors.revenue ? "1px solid red" : "",
                                        }}
                                    />
                                    {step3Errors.revenue && (
                                        <div className="error">{step3Errors.revenue}</div>
                                    )}
                                </div>

                                <div className="fgrp">
                                    <label className="flbl req">Annual Turnover (KES)</label>
                                    <input
                                        type="number"
                                        className="fi"
                                        name="turnover"
                                        value={financialData.turnover}
                                        onChange={handleFinancialChange}
                                        placeholder="Enter Annual Turnover"
                                        style={{
                                            border: step3Errors.turnover ? "1px solid red" : "",
                                        }}
                                    />
                                    {step3Errors.turnover && (
                                        <div className="error">{step3Errors.turnover}</div>
                                    )}
                                </div>

                                <div className="fgrp">
                                    <label className="flbl">Years in Business</label>
                                    <input
                                        type="number"
                                        className="fi"
                                        name="years"
                                        value={financialData.years}
                                        onChange={handleFinancialChange}
                                        placeholder="Enter Years in Business"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                    <div className="card">
                        <div className="ch">
                            <span className="ct">Live DSR Calculator</span>
                            <span className="b bG bnd">Auto-computed</span>
                        </div>
                        <div className="cb">
                            <div className="dsr">
                                <div className="dsr-r">
                                    <span className="dsr-l">Monthly Net Income</span>
                                    <span className="dsr-v">KES {financialData.income}</span>
                                </div>
                                <div className="dsr-r">
                                    <span className="dsr-l">Existing Obligations</span>
                                    <span className="dsr-v">KES {totalExistingCommitment}</span>
                                </div>
                                <div className="dsr-r">
                                    <span className="dsr-l">Proposed Instalment</span>
                                    <span className="dsr-v">KES {formData.emi}</span>
                                </div>
                                <div
                                    style={{
                                        height: 1,
                                        background: "var(--bdr)",
                                        margin: "8px 0",
                                    }}
                                />
                                <div className="dsr-r">
                                    <span className="dsr-l" style={{ fontWeight: 700 }}>
                                        Total Obligations
                                    </span>
                                    <span className="dsr-v" style={{ color: "var(--blue)" }}>
                                        KES {totalObligations.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                            <div style={{ marginTop: 13 }}>
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        marginBottom: 6,
                                    }}
                                >
                                    <span style={{ fontSize: 12, fontWeight: 700 }}>
                                        Debt Service Ratio (DSR)
                                    </span>
                                    <span
                                        style={{
                                            fontSize: 15,
                                            fontWeight: 800,
                                            color: "var(--green)",
                                            fontFamily: '"DM Mono",monospace',
                                        }}
                                    >
                                        {dsr.toFixed(2)}
                                    </span>
                                </div>
                                <div
                                    className="pw"
                                    style={{ height: 10, borderRadius: 5, marginBottom: 5 }}
                                >
                                    <div
                                        className="pb"
                                        style={{
                                            width: `${dsr}%`,
                                            background: "var(--greenv)",
                                            height: 10,
                                            borderRadius: 5,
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
                                    <span style={{ color, fontWeight: 800 }}>
                                        {dsr.toFixed(2)}% ({decision})
                                    </span>
                                    <span>100%</span>
                                </div>
                            </div>
                            <div className="ig ig2" style={{ marginTop: 12 }}>
                                <div className="ii">
                                    <div className="il">Two-Thirds Rule</div>
                                    <div
                                        className="iv"
                                        style={{ color: isTwoThirdsCompliant ? "green" : "red" }}
                                    >
                                        {isTwoThirdsCompliant ? "✓ Compliant" : "✗ Not Compliant"}
                                    </div>
                                </div>
                                <div className="ii">
                                    <div className="il">Disposable Income</div>
                                    <div className="iv">KES 127,000</div>
                                </div>
                                <div className="ii">
                                    <div className="il">LTV (Collateral)</div>
                                    <div className="iv" style={{ color: "var(--green)" }}>
                                        80.1% ✓
                                    </div>
                                </div>
                                <div className="ii">
                                    <div className="il">Collateral Cover</div>
                                    <div className="iv">124.8%</div>
                                </div>
                            </div>
                            <div className="alt alt-s" style={{ marginTop: 10 }}>
                                ✓{" "}
                                <div>
                                    Financial ratios within CBK regulatory thresholds.
                                    Application may proceed.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginBottom: 14 }}>
                <div className="ch">
                    <span className="ct">Existing Obligations — All Sources</span>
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
                                            <td>{item.facility_type}</td>
                                            <td className="mono">
                                                {Number(item.outstanding).toLocaleString()}
                                            </td>
                                            <td className="mono">
                                                {Number(item.monthly_commitment).toLocaleString()}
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
                                            {totalExistingCommitment.toLocaleString()}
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
                                            + Proposed instalment (KES{" "}
                                            {Number(formData.emi).toLocaleString()})
                                        </td>
                                        <td
                                            className="mono"
                                            style={{ padding: "10px", color: "var(--blue)" }}
                                        >
                                            {grandTotalObligations.toLocaleString()}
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
                                                color: dsr > 50 ? "red" : "var(--green)",
                                            }}
                                        >
                                            {dsr.toFixed(2)}%{" "}
                                            {dsr <= 50 ? "✓ Within policy" : "⚠ Exceeds limit"}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </>
                    )}
                </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="card">
                    <div className="ch">
                        <span className="ct">Security / Collateral</span>
                    </div>
                    <div className="cb">
                        <div className="fs">
                            <div className="fstep">C</div>Security Details
                        </div>
                        <div className="fg f4">
                            <div className="fgrp">
                                <label className="flbl req">Security Type</label>
                                <select
                                    className="fsel"
                                    name="type"
                                    value={securityData.type}
                                    onChange={handleSecurityChange}
                                    style={{ border: step3Errors.type ? "1px solid red" : "" }}
                                >
                                    <option value="">Select Security Type</option>
                                    <option value="Motor Vehicle">
                                        Motor Vehicle (Chattel)
                                    </option>
                                    <option value="Property">Land/Property Title</option>
                                    <option value="Cash">Cash Cover / Fixed Deposit</option>
                                    <option value="Guarantee">Equioment</option>
                                </select>
                                {step3Errors.type && (
                                    <div className="error">{step3Errors.type}</div>
                                )}
                            </div>

                            <div className="fgrp">
                                <label className="flbl req">Description</label>
                                <input
                                    className="fi"
                                    name="description"
                                    value={securityData.description}
                                    onChange={handleSecurityChange}
                                    placeholder="Enter description"
                                    style={{
                                        border: step3Errors.description ? "1px solid red" : "",
                                    }}
                                />
                                {step3Errors.description && (
                                    <div className="error">{step3Errors.description}</div>
                                )}
                            </div>

                            <div className="fgrp">
                                <label className="flbl">Ownership</label>
                                <select
                                    className="fsel"
                                    name="ownership"
                                    value={securityData.ownership}
                                    onChange={handleSecurityChange}
                                    style={{
                                        border: step3Errors.ownership ? "1px solid red" : "",
                                    }}
                                >
                                    <option value="">Select Ownership</option>
                                    <option value="verified">Yes — documents available</option>
                                    <option value="pending">Pending verification</option>
                                </select>
                                {step3Errors.ownership && (
                                    <div className="error">{step3Errors.ownership}</div>
                                )}
                            </div>

                            <div className="fgrp">
                                <label className="flbl">Disbursement Type</label>
                                <input
                                    className="fi"
                                    value={variables?.disbursement_type || "-"}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>
                    <div className="ch">
                        <span className="ct">
                            {securityData.type === "Guarantee" && "Guarantor"}
                            {securityData.type === "Cash" && "Cash Collateral"}
                            {securityData.type === "Property" && "Property Collateral"}
                            {securityData.type === "Motor Vehicle" && "Vehicle Collateral"}
                        </span>
                    </div>

                    <div className="cb">
                        <div className="fg f4">
                            {securityData.type === "Guarantee" && (
                                <>
                                    <div className="fgrp">
                                        <label className="flbl">Customer ID</label>
                                        <input
                                            className="fi"
                                            name="customerId"
                                            value={guarantorData.customerId}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter Customer ID"
                                            style={{
                                                border: step3Errors.customerId ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.customerId && (
                                            <div className="error">{step3Errors.customerId}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Full Legal Name</label>
                                        <input
                                            className="fi"
                                            name="fullName"
                                            value={guarantorData.fullName}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter full legal name"
                                            style={{
                                                border: step3Errors.fullName ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.fullName && (
                                            <div className="error">{step3Errors.fullName}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">National ID / Passport</label>
                                        <input
                                            className="fi"
                                            name="nationalId"
                                            value={guarantorData.nationalId}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter ID or passport number"
                                            style={{
                                                border: step3Errors.nationalId ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.nationalId && (
                                            <div className="error">{step3Errors.nationalId}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Physical Address</label>
                                        <input
                                            className="fi"
                                            name="physicalAddress"
                                            value={guarantorData.physicalAddress}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter physical address"
                                            style={{
                                                border: step3Errors.physicalAddress
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.physicalAddress && (
                                            <div className="error">
                                                {step3Errors.physicalAddress}
                                            </div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Mobile Number</label>
                                        <input
                                            type="number"
                                            className="fi"
                                            name="mobile"
                                            value={guarantorData.mobile}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter mobile number"
                                            style={{
                                                border: step3Errors.mobile ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.mobile && (
                                            <div className="error">{step3Errors.mobile}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Email Address</label>
                                        <input
                                            type="email"
                                            className="fi"
                                            name="email"
                                            value={guarantorData.email}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter email address"
                                            style={{
                                                border: step3Errors.email ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.email && (
                                            <div className="error">{step3Errors.email}</div>
                                        )}
                                    </div>

                                    {/* Column 2 */}

                                    <div className="fgrp">
                                        <label className="flbl">Employer Name</label>
                                        <input
                                            className="fi"
                                            name="employer"
                                            value={guarantorData.employer}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter employer name"
                                            style={{
                                                border: step3Errors.employer ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.employer && (
                                            <div className="error">{step3Errors.employer}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Gross Monthly Income</label>
                                        <input
                                            className="fi"
                                            type="number"
                                            name="grossIncome"
                                            value={guarantorData.grossIncome}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter gross monthly income"
                                            style={{
                                                border: step3Errors.grossIncome
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.grossIncome && (
                                            <div className="error">{step3Errors.grossIncome}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Net Monthly Income</label>
                                        <input
                                            className="fi"
                                            type="number"
                                            name="netIncome"
                                            value={guarantorData.netIncome}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter net monthly income"
                                            style={{
                                                border: step3Errors.netIncome ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.netIncome && (
                                            <div className="error">{step3Errors.netIncome}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Existing Obligations</label>
                                        <input
                                            className="fi"
                                            type="number"
                                            name="guarantor_obligations"
                                            value={guarantorData.guarantor_obligations}
                                            onChange={handleGuarantorChange}
                                            placeholder="Enter existing obligations"
                                            style={{
                                                border: step3Errors.guarantor_obligations
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.guarantor_obligations && (
                                            <div className="error">
                                                {step3Errors.guarantor_obligations}
                                            </div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Financing Amount</label>
                                        <input
                                            type="number"
                                            className="fi"
                                            value={variables?.facility_amount || ""}
                                            readOnly
                                            placeholder="Auto calculated"
                                            style={{
                                                border: step3Errors.total ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.total && (
                                            <div className="error">{step3Errors.total}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Guarantor Status</label>
                                        <select
                                            className="fsel"
                                            name="status"
                                            value={guarantorData.status}
                                            onChange={handleGuarantorChange}
                                            style={{
                                                border: step3Errors.status ? "1px solid red" : "",
                                            }}
                                        >
                                            <option value="">Select Status</option>
                                            <option value="active">Active</option>
                                            <option value="pending">Pending</option>
                                        </select>
                                        {step3Errors.status && (
                                            <div className="error">{step3Errors.status}</div>
                                        )}
                                    </div>
                                </>
                            )}
                            {securityData.type === "Cash" && (
                                <>
                                    <div className="fgrp">
                                        <label className="flbl">Customer Name</label>

                                        <input
                                            className="fi"
                                            value={customer?.fullName || ""}
                                            readOnly
                                        />
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Account Number</label>

                                        <input
                                            className="fi"
                                            value={customer?.accountNumber || ""}
                                            readOnly
                                        />
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Account Type</label>

                                        <input
                                            className="fi"
                                            value={customer?.accountType || ""}
                                            readOnly
                                        />
                                    </div>
                                    <div className="fgrp-Collateral">
                                        <button
                                            type="submit"
                                            onClick={handleSubmit}
                                            className="btn-primary"
                                        >
                                            {editMode ? "Update" : "Submit"}
                                        </button>
                                    </div>
                                </>
                            )}
                            {securityData.type === "Property" && (
                                <>
                                    <div className="fgrp">
                                        <label className="flbl">Owner Name</label>
                                        <input
                                            className="fi"
                                            name="OwnerName"
                                            value={collateralData.OwnerName}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Owner Name"
                                            style={{
                                                border: step3Errors.OwnerName ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.OwnerName && (
                                            <div className="error">{step3Errors.OwnerName}</div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Valuation Date</label>
                                        <input
                                            type="date"
                                            className="fi"
                                            name="valuerDate"
                                            value={collateralData.valuerDate}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Valuation Date"
                                            style={{
                                                border: step3Errors.valuerDate ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.valuerDate && (
                                            <div className="error">{step3Errors.valuerDate}</div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Estimated Market Value</label>
                                        <input
                                            type="number"
                                            className="fi"
                                            name="estimatedMarketValue"
                                            value={collateralData.estimatedMarketValue}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Estimated Market Value"
                                            style={{
                                                border: step3Errors.estimatedMarketValue
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.estimatedMarketValue && (
                                            <div className="error">
                                                {step3Errors.estimatedMarketValue}
                                            </div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Forced Sale Value (FSV)</label>
                                        <input
                                            type="number"
                                            className="fi"
                                            name="forcedSaleValue"
                                            value={collateralData.forcedSaleValue}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Forced Sale Value"
                                            style={{
                                                border: step3Errors.forcedSaleValue
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.forcedSaleValue && (
                                            <div className="error">
                                                {step3Errors.forcedSaleValue}
                                            </div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Title Deed Number</label>
                                        <input
                                            className="fi"
                                            name="titleDeed"
                                            value={collateralData.titleDeed}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Title Deed Number"
                                            style={{
                                                border: step3Errors.titleDeed ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.titleDeed && (
                                            <div className="error">{step3Errors.titleDeed}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Location</label>
                                        <input
                                            className="fi"
                                            name="propertyLocation"
                                            value={collateralData.propertyLocation}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Location"
                                            style={{
                                                border: step3Errors.propertyLocation
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.propertyLocation && (
                                            <div className="error">
                                                {step3Errors.propertyLocation}
                                            </div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">
                                            Coverage Ratio (FSV / Facility)
                                        </label>
                                        <input
                                            className="fi"
                                            value={coverageRatio ? `${coverageRatio}x` : "-"}
                                            readOnly
                                        />
                                    </div>
                                    <div className="fgrp-Collateral">
                                        <button
                                            type="submit"
                                            onClick={handleSubmit}
                                            className="btn-primary"
                                            disabled={Object.keys(step3Errors).length > 0}
                                        >
                                            {editMode ? "Update" : "Submit"}
                                        </button>
                                    </div>
                                </>
                            )}
                            {securityData.type === "Motor Vehicle" && (
                                <>
                                    <div className="fgrp">
                                        <label className="flbl">Owner Name</label>
                                        <input
                                            className="fi"
                                            name="OwnerName"
                                            value={collateralData.OwnerName}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Owner Name"
                                            style={{
                                                border: step3Errors.OwnerName ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.OwnerName && (
                                            <div className="error">{step3Errors.OwnerName}</div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Valuation Date</label>
                                        <input
                                            type="date"
                                            className="fi"
                                            name="valuerDate"
                                            value={collateralData.valuerDate}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Valuation Date"
                                            style={{
                                                border: step3Errors.valuerDate ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.valuerDate && (
                                            <div className="error">{step3Errors.valuerDate}</div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Estimated Market Value</label>
                                        <input
                                            type="number"
                                            className="fi"
                                            name="estimatedMarketValue"
                                            value={collateralData.estimatedMarketValue}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Estimated Market Value"
                                            style={{
                                                border: step3Errors.estimatedMarketValue
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.estimatedMarketValue && (
                                            <div className="error">
                                                {step3Errors.estimatedMarketValue}
                                            </div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Forced Sale Value (FSV)</label>
                                        <input
                                            type="number"
                                            className="fi"
                                            name="forcedSaleValue"
                                            value={collateralData.forcedSaleValue}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Forced Sale Value"
                                            style={{
                                                border: step3Errors.forcedSaleValue
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.forcedSaleValue && (
                                            <div className="error">
                                                {step3Errors.forcedSaleValue}
                                            </div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">Vehicle Registration No</label>
                                        <input
                                            className="fi"
                                            name="vehicleReg"
                                            value={collateralData.vehicleReg}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Reg Number"
                                            style={{
                                                border: step3Errors.vehicleReg ? "1px solid red" : "",
                                            }}
                                        />
                                        {step3Errors.vehicleReg && (
                                            <div className="error">{step3Errors.vehicleReg}</div>
                                        )}
                                    </div>

                                    <div className="fgrp">
                                        <label className="flbl">Chassis Number</label>
                                        <input
                                            className="fi"
                                            name="chassisNumber"
                                            value={collateralData.chassisNumber}
                                            onChange={handleCollateralChange}
                                            placeholder="Enter Chassis Number"
                                            style={{
                                                border: step3Errors.chassisNumber
                                                    ? "1px solid red"
                                                    : "",
                                            }}
                                        />
                                        {step3Errors.chassisNumber && (
                                            <div className="error">{step3Errors.chassisNumber}</div>
                                        )}
                                    </div>
                                    <div className="fgrp">
                                        <label className="flbl">
                                            Coverage Ratio (FSV / Facility)
                                        </label>
                                        <input
                                            className="fi"
                                            value={coverageRatio ? `${coverageRatio}x` : "-"}
                                            readOnly
                                        />
                                    </div>
                                    <div className="fgrp-Collateral">
                                        <button
                                            type="submit"
                                            onClick={handleSubmit}
                                            className="btn-primary"
                                        // disabled={Object.keys(step3Errors).length > 0}
                                        >
                                            {editMode ? "Update" : "Submit"}
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="col-main">
                    {collateralDetails.length === 0 ? (
                        <div className="col-empty">
                            No collateral found for this customer.
                        </div>
                    ) : (
                        <div className="col-grid">
                            {collateralDetails.map((item, index) => (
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

                                        <span
                                            className={`col-badge col-badge--${item.securityType}`}
                                        >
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
                                        {/* CASH */}
                                        {item.securityType === "cash" && (
                                            <>
                                                <div className="col-row">
                                                    <span>Customer Name</span>
                                                    <b>{item.detail?.cash?.bank_holder_name || "—"}</b>
                                                </div>

                                                <div className="col-row">
                                                    <span>Account Number</span>
                                                    <b className="mono">
                                                        {item.detail?.cash?.bank_account_number || "—"}
                                                    </b>
                                                </div>

                                                <div className="col-row">
                                                    <span>Account Type</span>
                                                    <b>{item.detail?.cash?.bank_type || "—"}</b>
                                                </div>
                                            </>
                                        )}

                                        {/* MOTOR VEHICLE */}
                                        {item.securityType === "motor_vehicle" && (
                                            <>
                                                <div className="col-row">
                                                    <span>Owner</span>
                                                    <b>
                                                        {item.detail?.motor_vehicle?.owner_name || "—"}
                                                    </b>
                                                </div>

                                                <div className="col-row">
                                                    <span>Vehicle Reg</span>
                                                    <b className="mono">
                                                        {item.detail?.motor_vehicle
                                                            ?.vehicle_registration || "—"}
                                                    </b>
                                                </div>

                                                <div className="col-row">
                                                    <span>Chassis No</span>
                                                    <b className="mono">
                                                        {item.detail?.motor_vehicle?.chassis_number ||
                                                            "—"}
                                                    </b>
                                                </div>

                                                <div className="col-row col-row--hl">
                                                    <span>Market Value</span>
                                                    <b>
                                                        KES{" "}
                                                        {Number(
                                                            item.detail?.motor_vehicle
                                                                ?.estimated_market_value || 0,
                                                        ).toLocaleString()}
                                                    </b>
                                                </div>

                                                <div className="col-row">
                                                    <span>FSV</span>
                                                    <b>
                                                        KES{" "}
                                                        {Number(
                                                            item.detail?.motor_vehicle?.forced_sale_value ||
                                                            0,
                                                        ).toLocaleString()}
                                                    </b>
                                                </div>
                                            </>
                                        )}

                                        {/* LAND */}
                                        {item.securityType === "land" && (
                                            <>
                                                <div className="col-row">
                                                    <span>Owner</span>
                                                    <b>{item.detail?.land?.owner_name || "—"}</b>
                                                </div>

                                                <div className="col-row">
                                                    <span>Title Deed</span>
                                                    <b className="mono">
                                                        {item.detail?.land?.title_deed_number || "—"}
                                                    </b>
                                                </div>

                                                <div className="col-row">
                                                    <span>Location</span>
                                                    <b>{item.detail?.land?.property_location || "—"}</b>
                                                </div>

                                                <div className="col-row col-row--hl">
                                                    <span>Market Value</span>
                                                    <b>
                                                        KES{" "}
                                                        {Number(
                                                            item.detail?.land?.estimated_market_value || 0,
                                                        ).toLocaleString()}
                                                    </b>
                                                </div>

                                                <div className="col-row">
                                                    <span>FSV</span>
                                                    <b>
                                                        KES{" "}
                                                        {Number(
                                                            item.detail?.land?.forced_sale_value || 0,
                                                        ).toLocaleString()}
                                                    </b>
                                                </div>
                                            </>
                                        )}

                                        {/* GUARANTEE */}
                                        {item.securityType === "guarantee" && (
                                            <>
                                                <div className="col-row">
                                                    <span>Guarantor</span>
                                                    <b>{item.detail?.guarantee?.full_name || "—"}</b>
                                                </div>

                                                <div className="col-row">
                                                    <span>Mobile</span>
                                                    <b className="mono">
                                                        {item.detail?.guarantee?.mobile || "—"}
                                                    </b>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {/* ACTION BUTTONS */}
                                    <div className="collateralActionWrapper">
                                        <button
                                            type="button"
                                            onClick={() => handleEditCollateral(item)}
                                            className="collateralEditBtn"
                                        >
                                            <svg
                                                width="13"
                                                height="13"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                            </svg>
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handleDeleteCollateral(item.id)}
                                            className="collateralDeleteBtn"
                                        >
                                            <svg
                                                width="13"
                                                height="13"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <polyline points="3 6 5 6 21 6" />
                                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                <path d="M10 11v6M14 11v6" />
                                                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                            </svg>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <button
                type="button"
                onClick={handleAddProcessVariablesApi}
                className="customer-btn-primary"
            >
                Update
            </button>
        </div>
    );
}