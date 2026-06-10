import { useState, useEffect, useRef, useContext } from "react";
import {
  useNavigate,
  UNSAFE_NavigationContext,
  useLocation,
} from "react-router-dom";
import {
  getCustomerObligations,
  searchCustomerApi,
} from "../../api/searchCustomer";
import { getProductsPaginatedApi } from "../../api/productApi";
import { startWorkflowApi } from "../../api/workflowApi";
// import {
//   deleteCollateralApi,
//   updateCollateralApi,
// } from "../../api/CollateralApi";
import {
  addDocumentMetadataBulkApi,
  getChecklistByProductApi,
} from "../../api/documentApi";
import { message } from "antd";
import { uploadDocumentApi } from "../../api/documentApi";
import {
  saveDraftApi,
  getDraftApi,
  deleteDraftApi,
  getAllDraftsApi,
} from "../../api/draftApi";
import {
  addCollateralApi,
  getCollateralsByCif,
  saveCollateralDetailsApi,
} from "../../api/addCollateralApi";
import { Building2, Car, Banknote, Handshake } from "lucide-react";

export default function NewApplication() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState();
  const [nationalId, setNationalId] = useState("");
  const [phone, setPhone] = useState("");
  const [cifNumber, setCifNumber] = useState("");
  const [customer, setCustomer] = useState(null);
  const userGroups = JSON.parse(localStorage.getItem("userGroups")) || [];
  const isCustomer = userGroups.some((g) => g.id === "CUSTOMER");
  const isApplicationByCustomer = isCustomer ? true : false;
  console.log("customer is ", customer);
  const [isDeclared, setIsDeclared] = useState(false);
  const [showError, setShowError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [documents, setDocuments] = useState([]);
  console.log("documents is ", documents)
  const [productError, setProductError] = useState("");
  const [fullname, setFullname] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [step3Errors, setStep3Errors] = useState({});
  const [docError, setDocError] = useState(false);
  const fileInputRef = useRef(null);
  const location = useLocation();
  // const [collateralList, setCollateralList] = useState([]);
  // console.log("collateralList is ", collateralList);
  const [obligationsList, setObligationsList] = useState([]);
  const [collateralDetails, setCollateralDetails] = useState([]);
  console.log("collateralDetails is ", collateralDetails);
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
  console.log("formData is ", formData);
  const paymentOptions = [
    "Monthly",
    "Quarterly",
    "Deferred Payment",
    "Bullet Payment",
    "Reducing Balance",
    "Equal Instalment",
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await getProductsPaginatedApi({ size: 100, page: 0 });
        const allProducts = response.data?.content || [];
        setProducts(allProducts);
        console.log("Products loaded:", allProducts.length);
      } catch (err) {
        console.error("Error fetching products:", err);
        console.error("Product API Error:", err.response?.data);
        console.error("Status:", err.response?.status);
      }
    };

    fetchProducts();
  }, []);

  const [selectedFile, setSelectedFile] = useState(null);
  const [documentTypeId, setDocumentTypeId] = useState(2);
  const [description, setDescription] = useState("");
  // const [documentChecklist, setDocumentChecklist] = useState([
  //   { id: 2, name: "KRA PIN Certificate", required: true, status: "pending", file: null },
  //   { id: 3, name: "Bank Statements — 6 months", required: true, status: "pending", file: null },
  //   { id: 4, name: "Management Accounts 2024", required: true, status: "pending", file: null },

  //   { id: 5, name: "Proforma Invoice — 3x Isuzu NQR", required: false, status: "pending", file: null },
  //   { id: 6, name: "Certificate of Incorporation", required: false, status: "pending", file: null },
  //   { id: 7, name: "CR12 — Directors & Shareholders", required: false, status: "pending", file: null },
  //   { id: 8, name: "Vehicle Log Books (3 units)", required: false, status: "pending", file: null },
  //   { id: 9, name: "Guarantor National ID", required: false, status: "pending", file: null }
  // ]);
  const [documentChecklist, setDocumentChecklist] = useState([]);
  console.log("documentChecklist is ", documentChecklist);
  const uploadedCount = documents.length;

  const requiredDocs = documentChecklist.filter((d) => d.required);

  const uploadedRequiredDocs = documents.filter((d) =>
    requiredDocs.some((r) => r.id === d.id),
  );

  const isAllDocumentsUploaded =
    uploadedRequiredDocs.length === requiredDocs.length;

  const totalDocs = documentChecklist.length;
  const missingDocs = requiredDocs.length - uploadedRequiredDocs.length;

  const progress =
    requiredDocs.length > 0
      ? (uploadedRequiredDocs.length / requiredDocs.length) * 100
      : 0;
  const getFileType = (filename) => {
    if (!filename) return "+";
    const ext = filename.split(".").pop().toLowerCase();

    if (["pdf"].includes(ext)) return "PDF";
    if (["doc", "docx"].includes(ext)) return "DOC";
    if (["xls", "xlsx"].includes(ext)) return "XLS";
    if (["jpg", "jpeg", "png"].includes(ext)) return "IMG";

    return "FILE";
  };

  const [obligations, setObligations] = useState({
    lender: "",
    facilitytype: "",
    outstanding: "",
    commitment: "",
    source: "Manual",
    status: "Current",
  });

  const handleObligationsChange = (e) => {
    const { name, value } = e.target;

    setObligations((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [originalSecurityType, setOriginalSecurityType] = useState("");

  // const handleAddObligation = () => {
  //   // validation (optional)
  //   if (!obligations.lender || !obligations.facilitytype) {
  //     message.error("Please fill required fields");
  //     return;
  //   }

  //   const newObligation = {
  //     lender: obligations.lender,
  //     facility_type: obligations.facilitytype,
  //     outstanding: Number(obligations.outstanding),
  //     monthly_commitment: Number(obligations.commitment),
  //     source: obligations.source || "Manual",
  //     status: obligations.status || "Current"
  //   };

  //   setObligationsList((prev) => [...prev, newObligation]);

  //   // reset form
  //   setObligations({
  //     lender: '',
  //     type: '',
  //     outstanding: '',
  //     commitment: '',
  //     source: 'Manual',
  //     status: 'Current'
  //   });
  // };
  // console.log("customer is ", customer?.accountType)

  const buildPayload = () => {
    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
    const username = authUser.username;
    setUsername(username);
    console.log("username1 : ", username);
    return {
      requester: username,

      // Customer
      cif_number: customer?.cifNumber,
      full_name: customer?.fullName,
      gender: customer?.gender,
      date_of_birth: customer?.dateOfBirth,
      national_id: customer?.nationalId,
      kra_id: customer?.kraPin,
      nationality: customer?.nationality,
      marital_status: customer?.maritalStatus,
      physical_address: customer?.physicalAddress,
      postal_address: customer?.postalAddress,
      mobile_number: Number(customer?.mobileNumber),
      email_id: customer?.email,
      account_number: customer?.accountNumber,
      account_type: customer?.accountType,
      bank_name: customer?.bankName,
      branch_name: customer?.branchName,
      swift_code: customer?.swiftCode,
      rmuser: customer?.relationshipManager,
      isApplicationByCustomer: isApplicationByCustomer,

      // Product
      // product_type: productType,
      product_name: selectedProduct,
      cost_price: Number(formData.costPrice),
      financing_tenor: Number(formData.tenor),
      payment_structure: formData.paymentStructure,
      loan_purpose_description: formData.purposeDescription,
      asset_description: formData.asset,
      profit_rate: Number(formData.rate),
      profit_amount: Number(formData.profit),
      total_loan_amount: Number(formData.total),
      monthly_installment: Number(formData.emi),

      // FinancialsDescription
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

      // security_type: securityData.type,
      // security_description: securityData.description,
      // security_ownership: securityData.ownership,

      // // Collateral (static for now, you can bind later)
      // bank_holder_name: collateralData.bankHolderName,
      // collateral_account_number: collateralData.account_number,
      // collateral_account_type: collateralData.account_type,

      // owner_name: collateralData.OwnerName,
      // valuation_date: collateralData.valuerDate,
      // estimated_market_value: Number(collateralData.estimatedMarketValue),
      // forced_sale_value: Number(collateralData.forcedSaleValue),

      // title_deed_number: collateralData.titleDeed,
      // property_location: collateralData.propertyLocation,

      // vehicle_registration: collateralData.vehicleReg,
      // chassis_number: collateralData.chassisNumber,

      // guarantor_customer_id: guarantorData.customerId,
      // guarantor_full_name: guarantorData.fullName,
      // guarantor_national_id: guarantorData.nationalId,
      // guarantor_address: guarantorData.physicalAddress,
      // guarantor_mobile: guarantorData.mobile,
      // guarantor_email: guarantorData.email,
      // employer_name: guarantorData.employer,
      // guarantor_gross_income: guarantorData.grossIncome,
      // guarantor_net_income: guarantorData.netIncome,
      // guarantor_obligations: guarantorData.guarantor_obligations,
      // guarantor_status: guarantorData.status,

      obligations: obligationsPayload,
      deb_service_ratio: dsr.toFixed(2),
      coverage_ratio: coverageRatio,
      disbursement_type: disbursementType,
    };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleAddDocument = () => {
    if (!selectedFile || !documentTypeId) {
      message.error("Select file and document type");
      return;
    }

    const docMeta = documentChecklist.find(
      (d) => d.id === Number(documentTypeId),
    );

    const newDoc = {
      id: Number(documentTypeId),
      name: docMeta?.name,
      file: selectedFile,
      fileName: selectedFile.name,
      description,
      status: "pending",
    };

    setDocuments((prev) => {
      const filtered = prev.filter((d) => d.id !== newDoc.id);
      return [...filtered, newDoc];
    });

    setSelectedFile(null);
    setDescription("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Fetch User from localstorage
  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
    console.log("authUser is ", authUser.username);
    const firstname = authUser.firstname;
    const lastname = authUser.lastname;
    const fullname = firstname + " " + lastname;
    console.log("full name is ", fullname);

    if (fullname) {
      setFullname(fullname);
    }
    if (authUser?.username) {
      setUsername(authUser.username);
    }
  }, []);

  useEffect(() => {
    if (!isCustomer) return;

    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));

    console.log("AUTH USER:", authUser); // 🔍 debug

    if (authUser?.username) {
      setCifNumber(authUser.username);

      searchCustomerApi(authUser.username, "", "")
        .then((res) => {
          const data = res?.[0] || res;
          setCustomer(data);
        })
        .catch((err) => console.error(err));
    }
  }, [isCustomer]);

  useEffect(() => {
    console.log("selectedProduct:", selectedProduct);
    console.log("step:", step);

    if (!selectedProduct || step !== 4) return;

    const fetchChecklist = async () => {
      try {
        const data = await getChecklistByProductApi(selectedProduct);

        console.log("API data:", data);

        const collateralDocumentMap = {
          motor_vehicle: "Collateral document (MOTOR_VEHICLE)",
          land: "Collateral document (LAND)",
          cash: "Collateral document (CASH)",
          guarantee: "Collateral document (EQUIPMENT)",
        };

        // get selected collateral docs
        const selectedCollateralDocs = collateralDetails
          .map((c) => collateralDocumentMap[c.securityType])
          .filter(Boolean);

        console.log("collateralDetails", collateralDetails);
        console.log("selectedCollateralDocs", selectedCollateralDocs);

        const conditionalCollateralDocs = Object.values(collateralDocumentMap);

        const mapped = (data || [])
          .filter((item) => {
            const docType = item.documentType;

            // apply condition only for collateral docs
            if (conditionalCollateralDocs.includes(docType)) {
              return selectedCollateralDocs.includes(docType);
            }

            return true;
          })
          .map((item) => ({
            id: item.documentTypeId,
            name: item.documentType,

            // selected collateral docs become mandatory
            required: conditionalCollateralDocs.includes(item.documentType)
              ? true
              : item.isMandatory,

            status: item.isActive,
          }))
          .sort((a, b) => {
            // required first
            if (a.required !== b.required) {
              return b.required - a.required;
            }

            // collateral required docs should appear after normal required docs
            const aCollateral = a.name.startsWith("Collateral document");
            const bCollateral = b.name.startsWith("Collateral document");

            if (aCollateral && !bCollateral) return 1;
            if (!aCollateral && bCollateral) return -1;

            return 0;
          });

        console.log("mapped is ", mapped);

        setDocumentChecklist(mapped);
        setDocuments([]);
      } catch (err) {
        console.error("Checklist fetch error:", err);
      }
    };

    fetchChecklist();
  }, [selectedProduct, step, collateralDetails]);

  useEffect(() => {
    const fetchObligations = async () => {
      try {
        if (!customer?.cifNumber || step !== 3) return;

        const result = await getCustomerObligations(customer.cifNumber);

        console.log("Obligations API:", result);

        // 🔥 Map API → UI format
        const mapped = (result || []).map((item) => ({
          lender: item.lender,
          facility_type: item.facilityType,
          outstanding: item.outstanding,
          monthly_commitment: item.monthlyCommitment,
          source: item.source || "CBS",
          status: item.status || "Current",
        }));

        setObligationsList(mapped);
      } catch (err) {
        console.error("Obligations fetch error:", err.message);
      }
    };

    fetchObligations();
  }, [step, customer]);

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

  const totalObligations =
    Number(financialData.obligations || 0) + Number(formData.emi || 0);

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

  const isTwoThirdsCompliant = dsr <= 66.67;

  const [securityData, setSecurityData] = useState({
    type: "",
    description: "",
    value: "",
    ownership: "",
  });

  // const handleSecurityChange = (e) => {

  //   const { name, value } = e.target;

  //   if (name === "type") {
  //     setEditMode(false);
  //     setEditId(null);
  //   }

  //   setSecurityData((prev) => ({
  //     ...prev,
  //     [name]: value
  //   }));

  //   setStep3Errors({});
  // };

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

  const selectedProductData = Array.isArray(products)
    ? products.find(
      (p) => p.productName === selectedProduct
    )
    : null;

  console.log("selectedProductData is ", selectedProductData);

  // const productType = selectedProductData?.productType;
  // console.log("productType is ", productType);
  const category = selectedProductData?.category;
  console.log("category is ", category);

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

  const updatedChecklist = documentChecklist.map((doc) => {
    const uploaded = documents.find((d) => d.id === doc.id);

    return uploaded
      ? {
        ...doc,
        status: "uploaded",
        file: uploaded.fileName,
      }
      : {
        ...doc,
        status: "missing",
      };
  });

  const handleGuarantorChange = (e) => {
    const { name, value } = e.target;

    setGuarantorData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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

  useEffect(() => {
    if (customer?.fullName && !collateralData.OwnerName) {
      setCollateralData((prev) => ({
        ...prev,
        OwnerName: customer?.fullName,
      }));
    }
  }, [customer]);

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

  // const fetchCollaterals = async () => {
  //   try {
  //     if (!customer?.cifNumber) return;

  //     const data = await getCollateralsByCif(customer.cifNumber);

  //     console.log("Collateral API:", data);

  //     const mapped = (data || []).map((item) => {
  //       const land = item.detail?.land || {};
  //       const mv = item.detail?.motor_vehicle || {};
  //       const cash = item.detail?.cash || {};
  //       const guarantee = item.detail?.guarantee || {};

  //       return {
  //         id: item.id,
  //         securityType: item.securityType,
  //         description: item.description,

  //         // 🔥 Keep FULL detail (important for flexible UI)
  //         detail: item.detail,

  //         // ✅ CASH
  //         customerName: cash.bank_holder_name,
  //         bankAccountNumber: cash.bank_account_number,
  //         bankType: cash.bank_type,

  //         // ✅ VEHICLE
  //         mvownerName: mv.owner_name,
  //         vehicleRegistration: mv.vehicle_registration,
  //         chassisNumber: mv.chassis_number,

  //         // ✅ LAND
  //         landownerName: land.owner_name,
  //         titleDeed: land.title_deed_number,
  //         propertyLocation: land.property_location,

  //         // ✅ VALUES (shared)
  //         estimatedMarketValue:
  //           mv.estimated_market_value || land.estimated_market_value,

  //         forcedSaleValue: mv.forced_sale_value || land.forced_sale_value,

  //         // ✅ GUARANTEE
  //         guarantorName: guarantee.full_name,
  //         guarantorMobile: guarantee.mobile,
  //       };
  //     });

  //     setCollateralList(mapped);
  //   } catch (err) {
  //     console.error("Error fetching collaterals:", err);
  //   }
  // };

  // useEffect(() => {
  //   fetchCollaterals();
  // }, [customer]);

  const handleEditCollateral = (item, index) => {

    setEditMode(true);

    setEditId(index);

    setOriginalSecurityType(item.securityType);

    const reverseTypeMap = {
      motor_vehicle: "Motor Vehicle",
      land: "Property",
      cash: "Cash",
      guarantee: "Guarantee",
    };

    const selectedType =
      reverseTypeMap[item.securityType];

    setSecurityData({
      type: selectedType,
      description: item.description || "",
      ownership: item.ownership || "",
    });

    // GET DETAILS
    const cash = item.detail?.cash || {};

    const mv =
      item.detail?.motor_vehicle || {};

    const land =
      item.detail?.land || {};

    const guarantee =
      item.detail?.guarantee || {};

    // CASH
    if (selectedType === "Cash") {

      setCollateralData({

        customerName:
          cash.bank_holder_name || "",

        account_number:
          cash.bank_account_number || "",

        account_type:
          cash.bank_type || "",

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

        OwnerName:
          mv.owner_name || "",

        valuerDate:
          mv.valuation_date || "",

        estimatedMarketValue:
          mv.estimated_market_value || "",

        forcedSaleValue:
          mv.forced_sale_value || "",

        vehicleReg:
          mv.vehicle_registration || "",

        chassisNumber:
          mv.chassis_number || "",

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

        OwnerName:
          land.owner_name || "",

        valuerDate:
          land.valuation_date || "",

        estimatedMarketValue:
          land.estimated_market_value || "",

        forcedSaleValue:
          land.forced_sale_value || "",

        titleDeed:
          land.title_deed_number || "",

        propertyLocation:
          land.property_location || "",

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

        customerId:
          guarantee.customer_id || "",

        fullName:
          guarantee.full_name || "",

        nationalId:
          guarantee.national_id || "",

        physicalAddress:
          guarantee.address || "",

        mobile:
          guarantee.mobile || "",

        email:
          guarantee.email || "",

        employer:
          guarantee.employer || "",

        grossIncome:
          guarantee.gross_income || "",

        netIncome:
          guarantee.net_income || "",

        guarantor_obligations:
          guarantee.obligations || "",

        status:
          guarantee.status || "",
      });
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDeleteCollateral = (index) => {

    const updatedList =
      collateralDetails.filter((_, i) => i !== index);

    setCollateralDetails(updatedList);

    message.success("Collateral deleted successfully");
  };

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
        disbursementType: disbursementType,
        detail: detailData,
      };

      console.log("Final Request Body:", requestBody);

      // setCollateralDetails((prev) => [...prev, requestBody]);

      if (editMode) {

        setCollateralDetails((prev) =>
          prev.map((item, index) =>
            index === editId
              ? {
                ...item,
                ...requestBody,
              }
              : item
          )
        );

        message.success("Collateral updated successfully");

      } else {

        setCollateralDetails((prev) => [
          ...prev,
          requestBody,
        ]);

        message.success("Collateral added successfully");
      }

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

      // let response;

      // if (editMode && editId) {
      //   // UPDATE
      //   response = await updateCollateralApi(cifId, editId, requestBody);

      //   console.log("Collateral Updated:", response.data);

      //   message.success("Collateral updated successfully");
      // } else {
      //   // CREATE
      //   // response = await addCollateralApi(cifId, requestBody);

      //   // console.log("Collateral Added:", response.data);

      //   message.success("Collateral added successfully");
      // }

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

      // await fetchCollaterals(cifId);
    } catch (error) {
      console.error("Submit Error:", error);
    }
  };

  const handleFinalSubmit = async () => {
    if (!isDeclared) {
      setShowError(true); // 👈 show error ONLY after click
      return;
    }
    try {
      setLoading(true);
      setError(null);
      console.log("start final submit");
      if (documents.length === 0) {
        message.error("No documents to upload");
        return;
      }
      setShowError(false);
      console.log("documents is ", documents);

      // ✅ STEP 1: Start workflow
      const payload = buildPayload();

      console.log("Submitting payload:", payload);

      const response = await startWorkflowApi(payload);

      const processInstanceId = response.data;

      console.log("Workflow started:", processInstanceId);

      const uploadedDocs = [];

      // ✅ STEP 2: Upload all documents
      for (const doc of documents) {
        const uploadRes = await uploadDocumentApi(
          doc.file,
          doc.id,
          doc.fileName,
          doc.description,
        );
        console.log("start upload API", uploadRes);

        const documentId = uploadRes.id;
        console.log("documentId is", documentId);

        // ✅ STEP 3: Attach metadata
        if (processInstanceId) {
          await addDocumentMetadataBulkApi(documentId, {
            metadata_type_id: 1,
            value: processInstanceId,
            uploadedBy: fullname,
            status: "Under Review",
          });
        }

        uploadedDocs.push({
          ...doc,
          documentId,
          status: "uploaded",
        });
      }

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

      message.success("Application + Documents submitted successfully");

      // ✅ delete draft
      if (draftId) {
        await deleteDraftApi(draftId);
        localStorage.removeItem("draftId");
      }

      // ✅ STEP 5: Redirect AFTER everything
      navigate("/dashboard");
    } catch (error) {
      console.error("Final submission error:", error);

      setError(error.response?.data?.message || "Submission failed");

      message.error("Submission failed ❌");
    } finally {
      setLoading(false);
    }
  };

  // ===================== DRAFT STATE =====================
  const [draftId, setDraftId] = useState(null);
  const draftIdRef = useRef(null);
  const [isDraftLoaded, setIsDraftLoaded] = useState(false);

  useEffect(() => {
    draftIdRef.current = draftId;
  }, [draftId]);

  useEffect(() => {
    const loadDraft = async () => {
      try {
        const params = new URLSearchParams(location.search);
        const draftFromUrl = params.get("draftId");

        console.log("Draft from URL:", draftFromUrl);

        if (!draftFromUrl) {
          setIsDraftLoaded(true);
          return;
        }

        const user = JSON.parse(localStorage.getItem("authenticatedUser"));

        const allDrafts = await getAllDraftsApi(user.username);

        const draft = allDrafts.find((d) => d.draftId === draftFromUrl);

        console.log("Matched Draft:", draft);

        if (draft) {
          setDraftId(draft.draftId);
          draftIdRef.current = draft.draftId;

          const data =
            typeof draft.formData === "string"
              ? JSON.parse(draft.formData)
              : draft.formData || {};

          console.log("Restored Data:", data);

          setStep(draft.currentStep || 1);
          setCustomer(data.customer || null);

          const product = data.selectedProduct || {};
          setSelectedProduct(product.name || "");

          const { name, ...productFields } = product;
          setFormData(productFields);

          setFinancialData(data.financialData || {});
          setSecurityData(data.securityData || {});
          setDocuments(data.documents || []);
        }
      } catch (err) {
        console.error("Draft load error:", err);
      } finally {
        setIsDraftLoaded(true);
      }
    };

    loadDraft();
  }, [location.search]);

  const isSavingRef = useRef(false);

  const autoSaveDraft = async () => {
    try {
      if (!customer || !customer.cifNumber) return;
      const user = JSON.parse(localStorage.getItem("authenticatedUser"));
      if (!user) return;
      console.log("selectedProduct", selectedProduct);
      const payload = {
        userId: user.username,
        draftId: draftIdRef.current || null,
        step: step,
        formData: {
          customer,
          formData: {
            ...formData,
            selectedProduct,
          },
          financialData,
          securityData,
          documents,
        },
      };

      const res = await saveDraftApi(payload);

      if (!draftIdRef.current && res?.draftId) {
        setDraftId(res.draftId);
        draftIdRef.current = res.draftId;
      }

      console.log("Draft auto-saved ✅");
    } catch (err) {
      console.error("Draft save failed ❌", err);
    }
  };

  // ===================== DEBOUNCE SAVE =====================
  useEffect(() => {
    if (!isDraftLoaded) return;

    if (!customer || !customer.cifNumber) return;

    const timeout = setTimeout(() => {
      autoSaveDraft();
    }, 1500);

    return () => clearTimeout(timeout);
  }, [
    isDraftLoaded,
    step,
    customer,
    formData,
    selectedProduct,
    financialData,
    securityData,
    documents,
  ]);

  useEffect(() => {
    if (products.length > 0 && draftId && isDraftLoaded) {
      const params = new URLSearchParams(location.search);
      const draftFromUrl = params.get("draftId");

      if (!draftFromUrl) return;

      const user = JSON.parse(localStorage.getItem("authenticatedUser"));

      getAllDraftsApi(user.username).then((allDrafts) => {
        const draft = allDrafts.find((d) => d.draftId === draftFromUrl);

        if (draft) {
          const data =
            typeof draft.formData === "string"
              ? JSON.parse(draft.formData)
              : draft.formData || {};

          setSelectedProduct(data.selectedProduct?.name || "");
        }
      });
    }
  }, [products]);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!draftIdRef.current) return; // no draft → no warning

      e.preventDefault();
      e.returnValue = ""; // required for Chrome
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  const handleLeave = async (path) => {
    const confirmSave = window.confirm(
      "Do you want to save draft before leaving?",
    );

    if (confirmSave) {
      await autoSaveDraft();
    } else {
      localStorage.removeItem("draftId");
    }

    navigate(path);
  };

  function useBlockNavigation(when, onConfirm) {
    const { navigator } = useContext(UNSAFE_NavigationContext);

    useEffect(() => {
      if (!when) return;

      const originalPush = navigator.push;

      navigator.push = (...args) => {
        const confirmLeave = window.confirm(
          "Do you want to save draft before leaving?",
        );

        if (confirmLeave) {
          onConfirm();
        }

        originalPush(...args);
      };

      return () => {
        navigator.push = originalPush;
      };
    }, [when, navigator, onConfirm]);
  }

  useEffect(() => {
    if (selectedProductData?.rateType) {
      // extract number from "Profit from 13.5% p.a."
      const rateValue = selectedProductData.rateType;

      setFormData((prev) => ({
        ...prev,
        rate: rateValue,
      }));
    }
  }, [selectedProductData]);

  useEffect(() => {
    const cost = parseFloat(formData.costPrice) || 0;
    const rate = parseFloat(formData.rate) || 0;
    const tenor = parseFloat(formData.tenor) || 0;
    const profitAmount = parseFloat(formData.profitAmount) || 0;
    console.log("profitAmount is ", profitAmount);

    let profit = 0;
    let total = 0;
    let emi = 0;

    if (category === "ISLAMIC") {
      // ✅ Islamic
      profit = profitAmount;
      total = cost + profit;
      emi = tenor > 0 ? total / tenor : 0;
    } else {
      // ✅ CONVENTIONAL (EMI formula)
      const r = rate / 100 / 12;

      emi = Number(
        (
          (cost * (r * Math.pow(1 + r, tenor))) /
          (Math.pow(1 + r, tenor) - 1)
        ).toFixed(2),
      );

      console.log("emi : ", emi);
      total = emi * tenor;
      profit = total - cost;
      console.log("total : ", total);
      console.log("profile : ", profit);
    }

    setFormData((prev) => ({
      ...prev,
      profit: profit.toFixed(2),
      total: total.toFixed(2),
      emi: emi.toFixed(2),
    }));
  }, [
    formData.costPrice,
    formData.rate,
    formData.tenor,
    formData.profitAmount,
    category,
  ]);

  const Stepper = ({ current }) => (
    <div className="stepper">
      {["Customer", "Product", "Financials", "Documents", "Review"].map(
        (label, i) => {
          const n = i + 1;
          const done = n < current;
          const act = n === current;
          return (
            <div
              key={label}
              style={{
                display: "flex",
                alignItems: "center",
                flex: i < 4 ? "1" : "0",
              }}
            >
              <div className="snd">
                <div className={`sc3${act ? " act" : done ? " done" : ""}`}>
                  {done ? "\u2713" : n}
                </div>
                <div className={`stxt${act ? " act" : done ? " done" : ""}`}>
                  {label}
                </div>
              </div>
              {i < 4 && <div className={`sline${done ? " done" : ""}`} />}
            </div>
          );
        },
      )}
    </div>
  );

  const searchCustomer = async () => {
    try {
      setLoading(true);
      setError(null);
      setCustomer(null);

      const response = await searchCustomerApi(cifNumber, nationalId, phone);

      const data = response?.[0] || response; // ✅ handle both array/object

      if (!data) {
        setError("No customer found");
        return;
      }

      setCustomer(data);
    } catch (err) {
      console.log("FULL ERROR:", err);

      // ✅ SIMPLE & CORRECT (uses your API error)
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const validateProductForm = () => {
    const errors = {};

    if (!formData.costPrice) {
      errors.costPrice = "Cost Price is required";
    }

    if (!formData.tenor) {
      errors.tenor = "Financing Tenor is required";
    }

    if (!formData.paymentStructure) {
      errors.paymentStructure = "Payment Structure is required";
    }

    if (!formData.asset) {
      errors.asset = "Asset Description is required";
    }
    setFormErrors(errors);

    if (!formData.purposeDescription?.trim()) {
      errors.purposeDescription = "Loan purpose description is required";
    } else if (formData.purposeDescription.trim().length < 20) {
      errors.purposeDescription = "Minimum 20 characters required";
    }

    return Object.keys(errors).length === 0;
  };
  const errors = {};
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

  const coverageRatio =
    collateralData.forcedSaleValue && formData.costPrice
      ? (
        Number(formData.costPrice) / Number(collateralData.forcedSaleValue)
      ).toFixed(2)
      : null;

  const disbursementType =
    category === "ISLAMIC" ? "SUPPLIER_PAYMENT" : "BORROWER_ACCOUNT";

  if (step === 2) {
    return (
      <div id="sc-s2" className="scr">
        <div className="bc">
          <a href="#" onClick={() => handleLeave("/dashboard")}>
            Dashboard
          </a>
          <span className="bc-s">›</span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              localStorage.removeItem("draftId");
              draftIdRef.current = null;
              setDraftId(null);

              navigate("/new");
            }}
          >
            New Application
          </a>
          <span className="bc-s">›</span>
          <span className="bc-c">Step 2 Product</span>
        </div>
        <div className="ph">
          <div>
            <div className="ph-t">Select Financing Product</div>
            <div className="ph-s">
              {customer?.fullName || "Null"} · {customer?.cifNumber || "Null"} ·
              Step 2 of 5
            </div>
          </div>
        </div>
        <Stepper current={2} />
        <div className="sdiv2">Select Products</div>
        <select
          className="fsel"
          value={selectedProduct}
          onChange={(e) => {
            setSelectedProduct(e.target.value);
            setProductError("");
          }}
        >
          <option value="">Select Product</option>

          <optgroup label="Islamic">
            {Array.isArray(products) &&
              products
                .filter((p) => p.category === "ISLAMIC" && p.status === "ACTIVE")
                .map((p) => (
                  <option key={p.id} value={p.productName}>
                    {p.productName}
                  </option>
                ))}
          </optgroup>

          <optgroup label="CONVENTIONAL">
            {Array.isArray(products) &&
              products
                .filter((p) => p.category === "CONVENTIONAL" && p.status === "ACTIVE")
                .map((p) => (
                  <option key={p.id} value={p.productName}>
                    {p.productName}
                  </option>
                ))}
          </optgroup>
        </select>
        {productError && (
          <div
            style={{
              marginTop: 10,
              padding: "10px",
              marginBottom: "10px",
              background: "#FEF2F2",
              color: "#B91C1C",
              border: "1px solid #FCA5A5",
              borderRadius: "6px",
              fontSize: "12px",
              width: "300px",
            }}
          >
            ⚠️ {productError}
          </div>
        )}
        {selectedProductData && (
          <div
            className="card"
            id="prod-det"
            style={{ border: "2px solid var(--blue)", marginBottom: 14 }}
          >
            <div className="ch" style={{ background: "var(--bluel)" }}>
              <span className="ct" style={{ color: "var(--blue)" }}>
                {selectedProductData
                  ? `${selectedProductData?.category === "ISLAMIC"
                    ? "☽"
                    : "💰"
                  } ${selectedProductData.productName} — Selected`
                  : "Select Product"}
              </span>
              <span className="tag tA">
                {selectedProductData?.category === "ISLAMIC"
                  ? "Islamic workflow will apply"
                  : "Conventional workflow"}
              </span>
            </div>
            <div className="cb">
              {selectedProductData?.category === "ISLAMIC" ? (
                <div className="fg f3">
                  <div className="fgrp">
                    <label className="flbl req">Financing Amount</label>
                    <input
                      type="number"
                      className="fi"
                      name="costPrice"
                      value={formData.costPrice}
                      onChange={handleChange}
                      placeholder="Enter Financing Amount"
                      style={{
                        border: formErrors.costPrice ? "1px solid red" : "",
                      }}
                    />

                    {formErrors.costPrice && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.costPrice}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Financing Tenor (Months)</label>
                    <input
                      type="number"
                      className="fi"
                      name="tenor"
                      value={formData.tenor}
                      onChange={handleChange}
                      placeholder="Enter Financing Tenor"
                      style={{
                        border: formErrors.tenor ? "1px solid red" : "",
                      }}
                    />

                    {formErrors.tenor && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.tenor}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Payment Structure</label>

                    <select
                      className="fsel"
                      name="paymentStructure"
                      value={formData.paymentStructure}
                      onChange={handleChange}
                      style={{
                        border: formErrors.paymentStructure
                          ? "1px solid red"
                          : "",
                      }}
                    >
                      <option value="">Select Payment Structure</option>
                      {paymentOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    {formErrors.paymentStructure && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.paymentStructure}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Financing Purpose</label>
                    <input
                      className="fi"
                      name="asset"
                      value={formData.asset}
                      onChange={handleChange}
                      placeholder="Enter Financing Purpose"
                      style={{
                        border: formErrors.asset ? "1px solid red" : "",
                      }}
                    />

                    {formErrors.asset && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.asset}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Grace Period Months </label>
                    <input
                      className="fi"
                      name="gracePeriodMonths"
                      value={formData.gracePeriodMonths ?? 0}
                      onChange={handleChange}
                      placeholder="Enter Grace Period Months"
                    />
                  </div>

                  <div className="fgrp fspan2">
                    <label className="flbl req">Loan Purpose Description</label>

                    <textarea
                      className="fi fta"
                      name="purposeDescription"
                      value={formData.purposeDescription}
                      onChange={handleChange}
                      placeholder="Enter detailed loan purpose description (minimum 20 characters)"
                      rows={4}
                      style={{
                        border: formErrors.purposeDescription
                          ? "1px solid red"
                          : "",
                      }}
                    />

                    {formErrors.purposeDescription && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.purposeDescription}
                      </div>
                    )}
                  </div>

                  {/* <div className="fgrp">
                  <label className="flbl">Profit Rate %</label>
                  <input
                    className="fi fpre"
                    value={formData.rate}
                    readOnly
                  />
                </div> */}

                  <div className="fgrp">
                    <label className="flbl req">Profit Amount </label>
                    <input
                      className="fi"
                      name="profitAmount"
                      value={formData.profitAmount}
                      onChange={handleChange}
                      placeholder="Enter Profit Amount"
                      style={{
                        border: formErrors.profitAmount ? "1px solid red" : "",
                      }}
                    />

                    {formErrors.profitAmount && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.profitAmount}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl">Total Sale Price</label>
                    <input
                      className="fi fpre"
                      value={formData.total}
                      readOnly
                    />
                  </div>

                  <div className="fgrp">
                    <label className="flbl">Est. Monthly Instalment</label>
                    <input className="fi fpre" value={formData.emi} readOnly />
                  </div>
                </div>
              ) : (
                <div className="fg f3">
                  <div className="fgrp">
                    <label className="flbl req">Loan Amount</label>
                    <input
                      type="number"
                      className="fi"
                      name="costPrice"
                      value={formData.costPrice}
                      onChange={handleChange}
                      placeholder="Enter Loan Amount"
                      style={{
                        border: formErrors.costPrice ? "1px solid red" : "",
                      }}
                    />

                    {formErrors.costPrice && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.costPrice}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Loan Tenor (Months)</label>
                    <input
                      type="number"
                      className="fi"
                      name="tenor"
                      value={formData.tenor}
                      onChange={handleChange}
                      placeholder="Enter Loan Tenor"
                      style={{
                        border: formErrors.tenor ? "1px solid red" : "",
                      }}
                    />

                    {formErrors.tenor && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.tenor}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Payment Structure</label>

                    <select
                      className="fsel"
                      name="paymentStructure"
                      value={formData.paymentStructure}
                      onChange={handleChange}
                      style={{
                        border: formErrors.paymentStructure
                          ? "1px solid red"
                          : "",
                      }}
                    >
                      <option value="">Select Payment Structure</option>
                      {paymentOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    {formErrors.paymentStructure && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.paymentStructure}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Loan Purpose</label>
                    <input
                      className="fi"
                      name="asset"
                      value={formData.asset}
                      onChange={handleChange}
                      placeholder="Enter Loan Purpose"
                      style={{
                        border: formErrors.asset ? "1px solid red" : "",
                      }}
                    />

                    {formErrors.asset && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.asset}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl req">Grace Period Months </label>
                    <input
                      className="fi"
                      name="gracePeriodMonths"
                      value={formData.gracePeriodMonths}
                      onChange={handleChange}
                      placeholder="Enter Grace Period Months"
                      style={{
                        border: formErrors.gracePeriodMonths
                          ? "1px solid red"
                          : "",
                      }}
                    />

                    {formErrors.gracePeriodMonths && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.gracePeriodMonths}
                      </div>
                    )}
                  </div>

                  <div className="fgrp fspan2">
                    <label className="flbl req">Loan Purpose Description</label>

                    <textarea
                      className="fi fta"
                      name="purposeDescription"
                      value={formData.purposeDescription}
                      onChange={handleChange}
                      placeholder="Enter detailed loan purpose description (minimum 20 characters)"
                      rows={4}
                      style={{
                        border: formErrors.purposeDescription
                          ? "1px solid red"
                          : "",
                      }}
                    />

                    {formErrors.purposeDescription && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px",
                          marginBottom: "10px",
                          background: "#FEF2F2",
                          color: "#B91C1C",
                          border: "1px solid #FCA5A5",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                      >
                        {formErrors.purposeDescription}
                      </div>
                    )}
                  </div>

                  <div className="fgrp">
                    <label className="flbl">Interest Rate %</label>
                    <input className="fi fpre" value={formData.rate} readOnly />
                  </div>

                  <div className="fgrp">
                    <label className="flbl">Interest Amount</label>
                    <input
                      className="fi fpre"
                      value={formData.profit}
                      readOnly
                    />
                  </div>

                  <div className="fgrp">
                    <label className="flbl">Total Repayable Amount</label>
                    <input
                      className="fi fpre"
                      value={formData.total}
                      readOnly
                    />
                  </div>

                  <div className="fgrp">
                    <label className="flbl">Est. Monthly Instalment</label>
                    <input className="fi fpre" value={formData.emi} readOnly />
                  </div>
                </div>
              )}

              {selectedProductData?.category === "ISLAMIC" && (
                <div className="alt alt-isl" style={{ marginTop: 12 }}>
                  ☽
                  <div>
                    <b>Islamic Product:</b> Application will route through
                    Shariah Compliance Gate after credit analysis.
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            marginTop: 8,
          }}
        >
          <button className="btn bo" onClick={() => setStep(1)}>
            ← Back
          </button>
          {/* <button className="btn bp" disabled={!selectedProduct} onClick={() => setStep(3)}>Continue to Financials →</button> */}
          <button
            className="btn bo"
            onClick={async () => {
              await autoSaveDraft();
              message.success("Draft saved ✅");
            }}
          >
            Save Draft
          </button>
          <button
            className="btn bp"
            onClick={() => {
              if (!selectedProduct) {
                setProductError("Please select a product");
                return;
              }

              const isValid = validateProductForm();

              if (!isValid) return;

              setProductError("");
              setStep(3);
            }}
          >
            Continue to Financials →
          </button>
        </div>
      </div>
    );
  }
  if (step === 3) {
    return (
      <div id="sc-s3" className="scr">
        <div className="bc">
          <a href="#" onClick={() => handleLeave("/dashboard")}>
            Dashboard
          </a>
          <span className="bc-s">›</span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              localStorage.removeItem("draftId");
              draftIdRef.current = null;
              setDraftId(null);

              navigate("/new");
            }}
          >
            New Application
          </a>
          <span className="bc-s">›</span>
          <span className="bc-c">Step 3: Financial Details</span>
        </div>
        <div className="ph">
          <div>
            <div className="ph-t">Financial Information</div>
            <div className="ph-s">
              {customer?.fullName || "Null"} · Cost Price {formData.costPrice} ·
              Step 3 of 5
            </div>
          </div>
        </div>
        <div className="stepper">
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Customer</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Product</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 act">3</div>
            <div className="stxt act">Financials</div>
          </div>
          <div className="sline" />
          <div className="snd">
            <div className="sc3">4</div>
            <div className="stxt">Documents</div>
          </div>
          <div className="sline" />
          <div className="snd">
            <div className="sc3">5</div>
            <div className="stxt">Review</div>
          </div>
        </div>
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
                  <input className="fi" value={disbursementType} readOnly />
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
                        value={formData.total}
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
                        onClick={() => handleEditCollateral(item, index)}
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
                        onClick={() => handleDeleteCollateral(index)}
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
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              marginTop: 8,
            }}
          >
            <button className="btn bo" onClick={() => setStep(2)}>
              ← Back
            </button>
            <button
              className="btn bo"
              onClick={async () => {
                await autoSaveDraft();
                message.success("Draft saved ✅");
              }}
            >
              Save Draft
            </button>
            <button
              className="btn bp"
              onClick={() => {
                if (!selectedProduct) {
                  setProductError("Please select a product");
                  console.log("Please select a product");
                  return;
                }

                const isValid = validateStep3();

                if (!isValid) return;

                setProductError("");
                setStep(4);
              }}
            >
              Continue to Financials →
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (step === 4) {
    return (
      <div id="sc-s4" className="scr">
        <div className="bc">
          <a href="#" onClick={() => handleLeave("/dashboard")}>
            Dashboard
          </a>
          <span className="bc-s">›</span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              localStorage.removeItem("draftId");
              draftIdRef.current = null;
              setDraftId(null);

              navigate("/new");
            }}
          >
            New Application
          </a>
          <span className="bc-s">›</span>
          <span className="bc-c">Step 4: Documents</span>
        </div>

        <div className="ph">
          <div>
            <div className="ph-t">Document Upload</div>
            <div className="ph-s">
              {customer?.fullName || "Null"} · Cost Price KES{" "}
              {formData.costPrice} · Step 4 of 5
            </div>
          </div>
          <div className="ph-a">
            <span className="b bA">
              {uploadedCount} / {totalDocs} uploaded
            </span>
          </div>
        </div>

        <div className="stepper">
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Customer</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Product</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Financials</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 act">4</div>
            <div className="stxt act">Documents</div>
          </div>
          <div className="sline" />
          <div className="snd">
            <div className="sc3">5</div>
            <div className="stxt">Review</div>
          </div>
        </div>

        <div className="g2" style={{ alignItems: "start" }}>
          <div className="card">
            <div className="ch">
              <span className="ct">Document Checklist</span>
              <span className="b bR">{missingDocs} required missing</span>
            </div>

            <div className="cb0">
              {updatedChecklist.length === 0 ? (
                <div
                  style={{ padding: 16, textAlign: "center", color: "#888" }}
                >
                  No documents available for this product
                </div>
              ) : (
                (updatedChecklist || []).map((doc) => (
                  <div
                    key={doc.id}
                    className="drow"
                    style={{
                      background: doc.status === "uploaded" ? "" : "#FFFBF0",
                    }}
                  >
                    <div
                      className={`dic ${doc.status === "uploaded" ? "dpdf" : "dem"}`}
                    >
                      {getFileType(doc.file)}
                    </div>

                    <div style={{ flex: 1 }}>
                      <div className="dname">{doc.name}</div>

                      <div className="dmeta">
                        {doc.status === "uploaded"
                          ? doc.file
                          : doc.required
                            ? "Required"
                            : "Optional"}
                      </div>
                    </div>

                    {doc.status === "uploaded" ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <span className="b bG bnd">Uploaded</span>
                        <button
                          className="btn bo bxs"
                          onClick={() => {
                            setDocumentTypeId(doc.id);
                            setSelectedFile(null);
                            document
                              .getElementById("upload-section")
                              ?.scrollIntoView({
                                behavior: "smooth",
                              });
                          }}
                        >
                          Change
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn bp bxs"
                        onClick={() => {
                          setDocumentTypeId(doc.id);
                          document
                            .getElementById("upload-section")
                            ?.scrollIntoView({
                              behavior: "smooth",
                            });
                        }}
                      >
                        Upload
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card" id="upload-section">
              <div className="ch">
                <span className="ct">Upload Document</span>
              </div>

              <div className="cb">
                <div className="uzone" style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>📁</div>

                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: "var(--ts)",
                      marginBottom: 4,
                    }}
                  >
                    Drag & drop files here
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--tm)",
                      marginBottom: 10,
                    }}
                  >
                    PDF, JPG, PNG, DOC — max 10 MB
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={(e) => setSelectedFile(e.target.files[0])}
                  />
                </div>

                <div className="fg f2">
                  <div className="fgrp">
                    <label className="flbl req">Document Type</label>
                    <select
                      className="fsel"
                      value={documentTypeId}
                      onChange={(e) =>
                        setDocumentTypeId(Number(e.target.value))
                      }
                    >
                      {documentChecklist.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="fgrp">
                    <label className="flbl">Narration</label>
                    <input
                      className="fi"
                      placeholder="Optional description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  className="btn bp bsm"
                  style={{
                    marginTop: 10,
                    width: "50%",
                    textAlign: "center",
                    padding: "10px",
                  }}
                  onClick={handleAddDocument}
                >
                  Upload File
                </button>
              </div>
            </div>

            <div className="card">
              <div className="ch">
                <span className="ct">Completeness</span>
              </div>

              <div className="cb">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 6,
                  }}
                >
                  <span style={{ fontSize: 12, color: "var(--ts)" }}>
                    Mandatory documents
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>
                    {uploadedCount} / {totalDocs}
                  </span>
                </div>

                <div
                  className="pw"
                  style={{ height: 8, borderRadius: 4, marginBottom: 10 }}
                >
                  <div
                    className="pb"
                    style={{
                      width: `${progress}%`,
                      background: "var(--amberv)",
                      height: 8,
                      borderRadius: 4,
                    }}
                  />
                </div>

                <div className="alt alt-w">
                  ⚠
                  <div>
                    {missingDocs} mandatory documents missing. Upload all to
                    continue.
                  </div>
                </div>
                {docError && (
                  <div className="error">
                    Please upload all mandatory documents before proceeding.
                  </div>
                )}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 8,
                marginTop: 8,
              }}
            >
              <button className="btn bo" onClick={() => setStep(3)}>
                ← Back
              </button>
              <button
                className="btn bo"
                onClick={async () => {
                  await autoSaveDraft();
                  message.success("Draft saved ✅");
                }}
              >
                Save Draft
              </button>
              <button
                className="btn bp"
                onClick={() => {
                  if (!isAllDocumentsUploaded) {
                    setDocError(true);
                    return;
                  }
                  setDocError(false);
                  setStep(5);
                }}
              >
                Continue to Review Application →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (step === 5) {
    return (
      <div id="sc-s5" className="scr">
        <div className="bc">
          <a href="#" onClick={() => handleLeave("/dashboard")}>
            Dashboard
          </a>
          <span className="bc-s">›</span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              localStorage.removeItem("draftId");
              draftIdRef.current = null;
              setDraftId(null);

              navigate("/new");
            }}
          >
            New Application
          </a>

          <span className="bc-s">›</span>
          <span className="bc-c">Step 5: Review &amp; Submit</span>
        </div>
        <div className="ph">
          <div>
            <div className="ph-t">Review &amp; Submit Application</div>
            <div className="ph-s">
              {customer?.fullName || "Null"} · Cost Price KES{" "}
              {formData.costPrice} · Step 5 of 5
            </div>
          </div>
        </div>
        <div className="stepper">
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Customer</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Product</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Financials</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 done">✓</div>
            <div className="stxt done">Documents</div>
          </div>
          <div className="sline done" />
          <div className="snd">
            <div className="sc3 act">5</div>
            <div className="stxt act">Review</div>
          </div>
        </div>
        <div className="g2" style={{ alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card">
              <div className="ch">
                <span className="ct">Application Summary</span>
                {/* <button className="btn bg bxs" onclick="go('s1')">
                Edit ✎
              </button> */}
              </div>
              <div className="cb">
                <div className="ig ig2">
                  <div className="ii">
                    <div className="il">Customer</div>
                    <div
                      className="iv"
                      style={{ fontFamily: '"DM Mono",monospace' }}
                    >
                      {customer?.fullName}
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">CIF</div>
                    <div
                      className="iv"
                      style={{ fontFamily: '"DM Mono",monospace' }}
                    >
                      {customer?.cifNumber || "CIF Number"}
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">Product</div>
                    <div className="iv">
                      <span className="tag tA">{selectedProduct}</span>
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">Amount (KES)</div>
                    <div
                      className="iv"
                      style={{ fontFamily: '"DM Mono",monospace' }}
                    >
                      {Number(formData.costPrice || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">Tenor</div>
                    <div className="iv">{formData.tenor} months</div>
                  </div>
                  <div className="ii">
                    <div className="il">Monthly Instalment</div>
                    <div
                      className="iv"
                      style={{ fontFamily: '"DM Mono",monospace' }}
                    >
                      KES {Number(formData.emi || 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">Purpose</div>
                    <div className="iv">{formData.asset}</div>
                  </div>
                  {/* <div className="ii">
                    <div className="il">Security</div>
                    <div className="iv">{securityData.description}</div>
                  </div> */}
                  <div className="ii">
                    <div className="il">DSR</div>
                    <div className="iv" style={{ color: "var(--green)" }}>
                      {dsr.toFixed(1)}% ✓
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">Documents</div>
                    <div className="iv">5 / 9 uploaded</div>
                  </div>
                  {/* <div className="ii">
                    <div className="il">Intake Channel</div>
                    <div className="iv">
                      {JSON.parse(localStorage.getItem("branchCode"))}
                    </div>
                  </div> */}
                  <div className="ii">
                    <div className="il">RM</div>
                    {/* <div className="iv">{JSON.parse(localStorage.getItem("firstname"))} {JSON.parse(localStorage.getItem("lastname"))}</div> */}
                    <div className="iv">{fullname}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card" style={{ border: "2px solid var(--green)" }}>
              <div
                className="ch"
                style={{ background: "#F0FDF4", borderBottomColor: "#A7F3D0" }}
              >
                <span className="ct" style={{ color: "var(--green)" }}>
                  System Actions on Submit
                </span>
              </div>
              <div className="cb">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  <div
                    style={{ display: "flex", gap: 10, alignItems: "center" }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "var(--blue)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      1
                    </div>
                    <span style={{ fontSize: 12, color: "var(--ts)" }}>
                      Generate{" "}
                      <b
                        style={{
                          fontFamily: '"DM Mono",monospace',
                          color: "var(--blue)",
                        }}
                      >
                        DIB-MUR-2026-XXXX
                      </b>{" "}
                      reference
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", gap: 10, alignItems: "center" }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "var(--blue)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      2
                    </div>
                    <span style={{ fontSize: 12, color: "var(--ts)" }}>
                      Route to Credit Operations (KES 12.5M → Level 1+2 approval
                      required)
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", gap: 10, alignItems: "center" }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "var(--blue)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      3
                    </div>
                    <span style={{ fontSize: 12, color: "var(--ts)" }}>
                      Start TAT clock — SLA target: 48 hours for credit analysis
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", gap: 10, alignItems: "center" }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "var(--blue)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      4
                    </div>
                    <span style={{ fontSize: 12, color: "var(--ts)" }}>
                      Send acknowledgement to customer (SMS + email)
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", gap: 10, alignItems: "center" }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: "50%",
                        background: "var(--amberv)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      5
                    </div>
                    <span style={{ fontSize: 12, color: "var(--ts)" }}>
                      Set ISLAMIC flag → Shariah Gate mandatory after credit
                      analysis
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card">
              <div className="ch">
                <span className="ct">Routing Preview</span>
              </div>
              <div className="cb">
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 0 }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      borderBottom: "1px dashed var(--bdr)",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "var(--blue)",
                        color: "#fff",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      A
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        Origination Submitted
                      </div>
                      <div style={{ fontSize: 11, color: "var(--tm)" }}>
                        → Credit Operations Queue
                      </div>
                    </div>
                    <span className="b bB bnd" style={{ marginLeft: "auto" }}>
                      Now
                    </span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      borderBottom: "1px dashed var(--bdr)",
                      opacity: ".7",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "var(--page)",
                        color: "var(--tm)",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--bdr)",
                        flexShrink: 0,
                      }}
                    >
                      B
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        Credit Analysis
                      </div>
                      <div style={{ fontSize: 11, color: "var(--tm)" }}>
                        SLA: 48 hours
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      borderBottom: "1px dashed var(--bdr)",
                      opacity: ".55",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "var(--page)",
                        color: "var(--tm)",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--bdr)",
                        flexShrink: 0,
                      }}
                    >
                      C
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        Shariah Gate
                      </div>
                      <div style={{ fontSize: 11, color: "var(--amber)" }}>
                        Islamic product — mandatory
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      opacity: ".4",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "var(--page)",
                        color: "var(--tm)",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--bdr)",
                        flexShrink: 0,
                      }}
                    >
                      D
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        Business Credit Control
                      </div>
                      <div style={{ fontSize: 11, color: "var(--tm)" }}>
                        KES 12.5M requires 2 levels
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      opacity: ".4",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "var(--page)",
                        color: "var(--tm)",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--bdr)",
                        flexShrink: 0,
                      }}
                    >
                      E
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        Legal Verification
                      </div>
                      <div style={{ fontSize: 11, color: "var(--tm)" }}>
                        KES 12.5M requires 2 levels
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      opacity: ".4",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "var(--page)",
                        color: "var(--tm)",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--bdr)",
                        flexShrink: 0,
                      }}
                    >
                      F
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        Financial Processing
                      </div>
                      <div style={{ fontSize: 11, color: "var(--tm)" }}>
                        KES 12.5M requires 2 levels
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 0",
                      opacity: ".4",
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: "var(--page)",
                        color: "var(--tm)",
                        fontSize: 11,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "1px solid var(--bdr)",
                        flexShrink: 0,
                      }}
                    >
                      G
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        Disbursement
                      </div>
                      <div style={{ fontSize: 11, color: "var(--tm)" }}>
                        KES 12.5M requires 2 levels
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card">
              <div className="ch">
                <span className="ct">RM Declaration</span>
              </div>
              <div className="cb">
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                    marginBottom: 14,
                  }}
                >
                  <input
                    type="checkbox"
                    id="decl"
                    checked={isDeclared}
                    onChange={(e) => {
                      setIsDeclared(e.target.checked);
                      if (e.target.checked) setShowError(false);
                    }}
                    style={{
                      marginTop: 2,
                      width: 14,
                      height: 14,
                      accentColor: "var(--blue)",
                    }}
                  />
                  <label
                    htmlFor="decl"
                    style={{
                      fontSize: 11,
                      color: "var(--ts)",
                      cursor: "pointer",
                    }}
                  >
                    I confirm all information is accurate. I have verified
                    customer identity and supporting documents. This application
                    is submitted per DIB Bank Kenya credit policies.
                  </label>
                </div>
                <div
                  style={{ fontSize: 11, color: "var(--tm)", marginBottom: 12 }}
                >
                  RM: A. Kipchoge · 19 Mar 2026 · Nairobi HQ
                </div>
                {showError && !isDeclared && (
                  <div className="error">
                    Please accept the declaration before submitting.
                  </div>
                )}
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    className="btn bo"
                    style={{ flex: 1, justifyContent: "center" }}
                    onClick={() => setStep(4)}
                  >
                    ← Back
                  </button>
                  <button
                    className="btn bp"
                    onClick={handleFinalSubmit}
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "✓ Submit Application"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div id="sc-s1" className="scr">
      <div className="bc">
        <a href="#" onClick={() => handleLeave("/dashboard")}>
          Dashboard
        </a>
        <span className="bc-s">›</span>
        <span className="bc-c">New Application — Step 1</span>
      </div>
      <div className="ph">
        <div>
          <div className="ph-t">New Financing Application</div>
          <div className="ph-s">Step 1 of 5 · Customer Identification</div>
        </div>
      </div>
      <div className="stepper">
        <div className="snd">
          <div className="sc3 act">1</div>
          <div className="stxt act">Customer</div>
        </div>
        <div className="sline" />
        <div className="snd">
          <div className="sc3">2</div>
          <div className="stxt">Product</div>
        </div>
        <div className="sline" />
        <div className="snd">
          <div className="sc3">3</div>
          <div className="stxt">Financials</div>
        </div>
        <div className="sline" />
        <div className="snd">
          <div className="sc3">4</div>
          <div className="stxt">Documents</div>
        </div>
        <div className="sline" />
        <div className="snd">
          <div className="sc3">5</div>
          <div className="stxt">Review</div>
        </div>
      </div>
      <div className="g2" style={{ alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="card">
            <div className="ch">
              <span className="ct">Find Customer</span>
              <span className="b bB bnd">Step 1 of 5</span>
            </div>
            <div className="cb">
              <div className="fg f3" style={{ marginBottom: 14 }}>
                <div className="fgrp">
                  <label className="flbl req">CIF Number</label>
                  <input
                    className="fi"
                    value={cifNumber}
                    disabled={isCustomer}
                    placeholder="Enter CIF Number"
                    onChange={(e) => {
                      setCifNumber(e.target.value);
                      setError(null); // clear error while typing
                    }}
                  />
                </div>
                <div className="fgrp">
                  <label className="flbl">National ID</label>
                  <input
                    className="fi"
                    value={nationalId}
                    disabled={isCustomer}
                    placeholder="Enter National ID"
                    onChange={(e) => {
                      setNationalId(e.target.value);
                      setError(null); // clear error while typing
                    }}
                  />
                </div>
                <div className="fgrp">
                  <label className="flbl">Phone Number</label>
                  <input
                    className="fi"
                    value={phone}
                    disabled={isCustomer}
                    placeholder="Enter Phone Number"
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setError(null); // clear error while typing
                    }}
                  />
                </div>
              </div>
              {error && (
                <div
                  style={{
                    marginTop: 10,
                    padding: "10px",
                    marginBottom: "10px",
                    background: "#FEF2F2",
                    color: "#B91C1C",
                    border: "1px solid #FCA5A5",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                >
                  {error}
                </div>
              )}
              {!isCustomer && (
                <button
                  className="btn bp"
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={searchCustomer}
                >
                  {loading
                    ? "Searching..."
                    : "🔍 Search Customer in Oracle Flexcube"}
                </button>
              )}
            </div>
          </div>
          {customer && (
            <div className="card" style={{ border: "2px solid var(--green)" }}>
              <div
                className="ch"
                style={{ background: "#F0FDF4", borderBottomColor: "#A7F3D0" }}
              >
                <span className="ct" style={{ color: "var(--green)" }}>
                  ✓ Customer Found — Oracle Flexcube
                </span>
                <span className="b bG bnd">Existing Customer</span>
              </div>
              <div className="cb">
                <div className="fg f2" style={{ marginBottom: 14 }}>
                  <div className="fgrp">
                    <label className="flbl">Full Name / Business Name</label>
                    <input
                      className="fi fpre"
                      value={customer?.fullName || "Null"}
                      placeholder="Full Name / Business Name"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Gender</label>
                    <input
                      className="fi fpre"
                      value={customer?.gender || "Null"}
                      placeholder="Gender"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Date of Birth</label>
                    <input
                      className="fi fpre"
                      value={customer?.dateOfBirth || "Null"}
                      placeholder="Date of Birth"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">National ID / Passport</label>
                    <input
                      className="fi fpre"
                      value={customer?.nationalId || "Null"}
                      placeholder="National ID / Passport"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">KRA PIN</label>
                    <input
                      className="fi fpre"
                      value={customer?.kraPin || "Null"}
                      placeholder="KRA PIN"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Nationality</label>
                    <input
                      className="fi fpre"
                      value={customer?.nationality || "Null"}
                      placeholder="Nationality"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Marital Status</label>
                    <input
                      className="fi fpre"
                      value={customer?.maritalStatus || "Null"}
                      placeholder="Marital Status"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Physical Address</label>
                    <input
                      className="fi fpre"
                      value={customer?.physicalAddress || "Null"}
                      placeholder="Physical Address"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Postal Address</label>
                    <input
                      className="fi fpre"
                      value={customer?.postalAddress || "Null"}
                      placeholder="Postal Address"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Mobile Phone Number</label>
                    <input
                      className="fi fpre"
                      value={customer?.mobileNumber || "Null"}
                      placeholder="Mobile Phone Number"
                      readOnly
                    />
                  </div>
                  <div className="fgrp">
                    <label className="flbl">Email Address</label>
                    <input
                      type="email"
                      className="fi fpre"
                      value={customer?.email || "Null"}
                      placeholder="Email Address"
                      readOnly
                    />
                  </div>
                </div>
                <div className="alt alt-s">
                  ✓{" "}
                  <div>
                    No adverse credit history. Customer verified against Oracle
                    Flexcube core banking. CIF active since 2019.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        {customer && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="card">
              <div className="ch">
                <span className="ct">Customer Profile</span>
              </div>
              <div className="cb">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 12,
                      background: "linear-gradient(135deg,#1B6FD8,#5B9BF0)",
                      color: "#fff",
                      fontSize: 16,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    HA
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>
                      {customer?.fullName || "Full Name / Business Name"}
                    </div>
                    <div style={{ fontSize: 11, color: "var(--tm)" }}>
                      {customer?.cifNumber || "CIF Number"}
                    </div>
                  </div>
                </div>
                <div className="ig ig2">
                  <div className="ii">
                    <div className="il">Marital Status</div>
                    <div className="iv">
                      {customer?.maritalStatus || "Marital Status"}
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">Physical Address</div>
                    <div className="iv">
                      {customer?.physicalAddress || "Physical Address"}
                    </div>
                  </div>
                  <div className="ii">
                    <div className="il">Postal Address</div>
                    {customer?.postalAddress || "Postal Address"}
                  </div>
                  <div className="ii">
                    <div className="il">Email Address</div>
                    <div className="iv">
                      {customer?.email || "Email Address"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div
              className="card"
              style={{ background: "var(--sb)", borderColor: "var(--sb)" }}
            >
              <div className="cb">
                <div
                  style={{
                    fontSize: 10,
                    color: "var(--sbac)",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: ".07em",
                    marginBottom: 8,
                  }}
                >
                  On Submission
                </div>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 6 }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.6)",
                      display: "flex",
                      gap: 7,
                    }}
                  >
                    <span style={{ color: "var(--sbac)" }}>→</span>Auto-generate
                    DIB-[PRODUCT]-2026-XXXX reference
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.6)",
                      display: "flex",
                      gap: 7,
                    }}
                  >
                    <span style={{ color: "var(--sbac)" }}>→</span>Route to
                    Credit Operations queue by amount tier
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.6)",
                      display: "flex",
                      gap: 7,
                    }}
                  >
                    <span style={{ color: "var(--sbac)" }}>→</span>Start TAT
                    clock · SLA timer
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.6)",
                      display: "flex",
                      gap: 7,
                    }}
                  >
                    <span style={{ color: "var(--sbac)" }}>→</span>Send
                    acknowledgement SMS + email to customer
                  </div>
                </div>
              </div>
            </div>
            <div
              style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}
            >
              <button className="btn bo">Cancel</button>
              <button
                className="btn bp"
                disabled={!customer}
                onClick={() => {
                  if (!customer) {
                    console.log("no customer");
                    setError("Please search and select a valid customer first");
                    return;
                  }
                  setStep(2);
                }}
              >
                Continue to Product Selection →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
