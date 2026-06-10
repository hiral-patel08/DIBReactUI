import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import "./style/main.css";
import Login from "./components/auth/Login";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import MainLayout from "./components/MainLayout";
import Dashboard from "./components/Dashboard";
import Pipeline from "./components/Pipeline";
import Obligations from "./components/Obligations";
import Messages from "./components/messages/Messages";
import DraftApplications from "./components/origination/DraftApplications";
import NewApplication from "./components/origination/NewApplication";
import MyApplications from "./components/origination/MyApplications";
import { getStoredUser, setStoredUser, clearStoredUser, getInitials } from "./utils/auth";

// BM
import BranchManagerTasks from "./components/origination/BranchManagerTask/BranchManagerTasks";
import BranchManagerTaskDetails from "./components/origination/BranchManagerTask/BranchManagerTaskDetails";
import ConventionalBranchManagerTaskDetails from "./components/workflow/convetional_product/tasks/BranchManagerTasks/BranchManagerTaskDetails";

// CO
import BranchCreditOfficerTasks from "./components/origination/BranchCreditOfficerTask/BranchCreditOfficerTasks";
import BranchCreditOfficerTaskDetails from "./components/origination/BranchCreditOfficerTask/BranchCreditOfficerTaskDetails";
import ConventionalBranchCreditOfficerTaskDetails from "./components/workflow/convetional_product/tasks/BranchCreditOfficerTask/BranchCreditOfficerTaskDetails";

// BSCM
import BranchSeniorCreditManagerTasks from "./components/origination/BranchSeniorCreditManagerTask/BranchSeniorCreditManagerTasks";
import BranchSeniorCreditManagerTaskDetails from "./components/origination/BranchSeniorCreditManagerTask/BranchSeniorCreditManagerTaskDetails";
import ConventionalBranchSeniorCreditManagerTaskDetails from "./components/workflow/convetional_product/tasks/BranchSeniorCreditManagerTask/BranchSeniorCreditManagerTaskDetails";

// CC
import CreditCommitteeTasks from "./components/origination/CreditCommitteeTask/CreditCommitteeTasks";
import CreditCommitteeTaskDetails from "./components/origination/CreditCommitteeTask/CreditCommitteeTaskDetails";
import ConventionalCreditCommitteeTaskDetails from "./components/workflow/convetional_product/tasks/CreditCommitteeTask/CreditCommitteeTaskDetails";

// BCC
import BranchCreditCommitteeTasks from "./components/origination/BranchCreditCommitteeTask/BranchCreditCommitteeTasks";
import BranchCreditCommitteeTaskDetails from "./components/origination/BranchCreditCommitteeTask/BranchCreditCommitteeTaskDetails";
import ConventionalBranchCreditCommitteeTaskDetails from "./components/workflow/convetional_product/tasks/BranchCreditCommitteeTask/BranchCreditCommitteeTaskDetails";

// BMS
import BranchManagerSupervisionTasks from "./components/origination/BranchManagerSupervisionTask/BranchManagerSupervisionTasks";
import BranchManagerSupervisionTaskDetails from "./components/origination/BranchManagerSupervisionTask/BranchManagerSupervisionTaskDetails";
import ConventionalBranchManagerSupervisionTaskDetails from "./components/workflow/convetional_product/tasks/BranchManagerSupervisonTasks/BranchManagerSupervisionTaskDetails"

// BDO
import BusinessDevelopmentOfficerTask from "./components/origination/BusinessDevelopmentOfficerTask/BusinessDevelopmentOfficerTasks";
import BusinessDevelopmentOfficerTaskDetails from "./components/origination/BusinessDevelopmentOfficerTask/BusinessDevelopmentOfficerTaskDetails";
import ConventionalBusinessDevelopmentOfficerTaskDetails from "./components/workflow/convetional_product/tasks/BDO/BusinessDevelopmentOfficerTaskDetails";

// CA
import CreditAnalysisTasks from "./components/origination/CreditAnalysisTask/CreditAnalysisTasks";
import CreditAnalysisTaskDetails from "./components/origination/CreditAnalysisTask/CreditAnalysisTaskDetails";
import ConventionalRiskCreditAnalysisTaskDetails from "./components/workflow/convetional_product/tasks/RiskCreditAnalysis/RiskCreditAnalysisTaskDetails";

// SG
import ShariahGateTasks from "./components/origination/ShariahGateTask/ShariahGateTasks";
import ShariahGateTaskDetails from "./components/origination/ShariahGateTask/ShariahGateTaskDetails";

// SGS
import ShariahGateSupervisionTasks from "./components/origination/ShariahGateSupervisionTask/ShariahGateSupervisionTasks";
import ShariahGateSupervisionTaskDetails from "./components/origination/ShariahGateSupervisionTask/ShariahGateSupervisionTaskDetails";

// LV
import LegalVerificationTasks from "./components/origination/LegalVerificationTask/LegalVerificationTasks";
import LegalVerificationTaskDetails from "./components/origination/LegalVerificationTask/LegalVerificationTaskDetails";
import ConventionalLegalVerificationTaskDetails from "./components/workflow/convetional_product/tasks/LegalVerificationTask/LegalVerificationTaskDetails";

// FP
import FinancialProcessingTasks from "./components/origination/FinancialProcessingTask/FinancialProcessingTasks";
import FinancialProcessingTaskDetails from "./components/origination/FinancialProcessingTask/FinancialProcessingTaskDetails";
import ConventionalFinancialProcessingTaskDetails from "./components/workflow/convetional_product/tasks/FinancialProcessingTask/FinancialProcessingTaskDetails";

// Disbursement
import DisbursementTasks from "./components/origination/Disbursement/DisbursementTasks";
import DisbursementTaskDetails from "./components/origination/Disbursement/DisbursementTaskDetails";
import ConventionalDisbursementTaskDetails from "./components/workflow/convetional_product/tasks/Disbursement/DisbursementTaskDetails";

import ApplicationDetails from "./components/origination/processDetails";
import DocumentViewerPage from "./components/workflow/CommonComponent/DocumentViewerPage";
// import ProductPage from "./components/product/ProductPage";
// import DocumentChecklistPage from "./components/document/DocumentChecklistPage";
// import CustomerPage from "./components/customer/CustomerPage";
// import CustomerDetail from "./components/customer/CustomerDetail";
import UserProfile from "./components/profile/UserProfile";
import CustomerDashboard from "./components/customerProfile/dashboard";
import CustomerApplications from "./components/customerProfile/applications";
import CustomerApply from "./components/customerProfile/newApplication";
import CustomerDocuments from "./components/customerProfile/documents";



export default function App() {
  const [user, setUser] = useState(() => {
    const stored = getStoredUser();
    if (stored) {
      return { ...stored, initials: getInitials(stored) };
    }
    return null;
  });

  const userGroups = JSON.parse(localStorage.getItem("userGroups")) || [];

  const isCustomer = userGroups.some(
    (group) => group.id === "CUSTOMER"
  );
  console.log("isCustomer is ", isCustomer)

  const handleLogin = (loggedInUser) => {
    const token =
      loggedInUser?.token ||
      loggedInUser?.access_token ||
      loggedInUser?.accessToken;

    if (!token) {
      console.error("No token received from login API");
    }

    const userWithInitials = {
      ...loggedInUser,
      token,
      initials: getInitials(loggedInUser),
    };
    console.log("")
    const groups = userWithInitials.groups
    console.log("Storing user:", userWithInitials);

    setStoredUser(userWithInitials, groups);
    setUser(userWithInitials, groups);
  };
  const handleLogout = () => {
    clearStoredUser();
    setUser(null);
  };
  return <Routes>
    <Route
      path="/login"
      element={
        user ? (
          <Navigate
            to={isCustomer ? "/customer-dashboard" : "/dashboard"}
            replace
          />
        ) : (
          <Login onLogin={handleLogin} />
        )
      }
    />

    <Route element={<ProtectedRoute user={user} />}>
      <Route path="/" element={<MainLayout user={user} onLogout={handleLogout} />}>
        {/* <Route element={<Navigate to="/dashboard" replace />} /> */}
        <Route
          index
          element={
            <Navigate
              to={isCustomer ? "/customer-dashboard" : "/dashboard"}
              replace
            />
          }
        />

        <Route
          path="/customer-dashboard"
          element={<CustomerDashboard />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />
        <Route path="pipeline" element={<Pipeline />} />
        <Route path="draft" element={<DraftApplications />} />
        <Route
          path="new"
          element={
            isCustomer
              ? <CustomerApply />
              : <NewApplication />
          }
        />
        <Route
          path="applications"
          element={
            isCustomer
              ? <CustomerApplications />
              : <MyApplications />
          }
        />
        <Route path="applications/:id" element={<ApplicationDetails />} />
        <Route path="/document-viewer" element={<DocumentViewerPage />} />
        <Route path="obligations" element={<Obligations />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/document-upload" element={<CustomerDocuments />} />


        {/* BDO */}
        <Route path="usertask_business_development_officer" element={<BusinessDevelopmentOfficerTask />} />
        <Route path="usertask_business_development_officer/task/:id" element={<BusinessDevelopmentOfficerTaskDetails />} />
        <Route path="usertask_conventional_business_development_officer/task/:id" element={<ConventionalBusinessDevelopmentOfficerTaskDetails />} />

        {/* BM */}
        <Route path="usertask_branch_manager" element={<BranchManagerTasks />} />
        <Route path="usertask_branch_manager/task/:id" element={<BranchManagerTaskDetails />} />
        <Route path="usertask_conventional_branch_manager/task/:id" element={<ConventionalBranchManagerTaskDetails />} />

        {/* CO */}
        <Route path="usertask_credit_officer" element={<BranchCreditOfficerTasks />} />
        <Route path="usertask_credit_officer/task/:id" element={<BranchCreditOfficerTaskDetails />} />
        <Route path="usertask_conventional_credit_officer/task/:id" element={<ConventionalBranchCreditOfficerTaskDetails />} />

        {/* SCM*/}
        <Route path="usertask_senior_credit_manager" element={<BranchSeniorCreditManagerTasks />} />
        <Route path="usertask_senior_credit_manager/task/:id" element={<BranchSeniorCreditManagerTaskDetails />} />
        <Route path="usertask_conventional_senior_credit_manager/task/:id" element={<ConventionalBranchSeniorCreditManagerTaskDetails />} />

        {/* CC */}
        <Route path="usertask_credit_committe" element={<CreditCommitteeTasks />} />
        <Route path="usertask_credit_committe/task/:id" element={<CreditCommitteeTaskDetails />} />
        <Route path="usertask_conventional_credit_committe/task/:id" element={<ConventionalCreditCommitteeTaskDetails />} />

        {/* BCC */}
        <Route path="usertask_branch_credit_committe" element={<BranchCreditCommitteeTasks />} />
        <Route path="usertask_branch_credit_committe/task/:id" element={<BranchCreditCommitteeTaskDetails />} />
        <Route path="usertask_conventional_branch_credit_committe/task/:id" element={<ConventionalBranchCreditCommitteeTaskDetails />} />

        {/* BMS */}
        <Route path="usertask_branch_manager_supervision" element={<BranchManagerSupervisionTasks />} />
        <Route path="usertask_branch_manager_supervision/task/:id" element={<BranchManagerSupervisionTaskDetails />} />
        <Route path="usertask_conventional_branch_manager_supervision/task/:id" element={<ConventionalBranchManagerSupervisionTaskDetails />} />

        {/* RCA */}
        <Route path="usertask_risk_credit_analyst" element={<CreditAnalysisTasks />} />
        <Route path="usertask_risk_credit_analyst/task/:id" element={<CreditAnalysisTaskDetails />} />
        <Route path="usertask_conventional_risk_credit_analyst/task/:id" element={<ConventionalRiskCreditAnalysisTaskDetails />} />

        {/* SG */}
        <Route path="usertask_shariah_officer" element={<ShariahGateTasks />} />
        <Route path="usertask_shariah_officer/task/:id" element={<ShariahGateTaskDetails />} />

        {/* SGS */}
        <Route path="usertask_shariah_officer_supervision" element={<ShariahGateSupervisionTasks />} />
        <Route path="usertask_shariah_officer_supervision/task/:id" element={<ShariahGateSupervisionTaskDetails />} />

        {/* LV */}
        <Route path="usertask_legal_verification" element={<LegalVerificationTasks />} />
        <Route path="usertask_legal_verification/task/:id" element={<LegalVerificationTaskDetails />} />
        <Route path="usertask_conventional_legal_verification/task/:id" element={<ConventionalLegalVerificationTaskDetails />} />

        {/* FP */}
        <Route path="usertask_financial_processing" element={<FinancialProcessingTasks />} />
        <Route path="usertask_financial_processing/task/:id" element={<FinancialProcessingTaskDetails />} />
        <Route path="usertask_conventional_financial_processing/task/:id" element={<ConventionalFinancialProcessingTaskDetails />} />

        {/* disbursement */}
        <Route path="usertask_disbursement" element={<DisbursementTasks />} />
        <Route path="usertask_disbursement/task/:id" element={<DisbursementTaskDetails />} />
        <Route path="usertask_conventional_disbursement/task/:id" element={<ConventionalDisbursementTaskDetails />} />

        {/* <Route path="products" element={<ProductPage />} />
        <Route path="documents" element={<DocumentChecklistPage />} />
        <Route path="customers" element={<CustomerPage />} />
        <Route path="customers/:id" element={<CustomerDetail />} /> */}
        <Route path="profile" element={<UserProfile user={user} setUser={setUser} />} />

      </Route>
    </Route>

    <Route
      path="*"
      element={
        <Navigate
          to={
            user
              ? (isCustomer
                ? "/customer-dashboard"
                : "/dashboard")
              : "/login"
          }
          replace
        />
      }
    />
  </Routes>;
}
