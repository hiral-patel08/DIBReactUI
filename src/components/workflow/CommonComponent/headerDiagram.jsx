import { useEffect, useState } from "react";
import "@/style/headerDiagram.css";
import { getHeaderFlowAPI } from "@/api/headerFlowApi";

// Stage order (UI)
const STAGE_ORDER = [
  "BDO",
  "BM",
  "RCA",
  "Shariah",
  "BCC",
  "Legal",
  "Finance",
  "Disburse"
];

const getStageOrder = (productType) => {
  if (productType === "Conventional Financing Products") {
    return STAGE_ORDER.filter(stage => stage !== "Shariah");
  }
  return STAGE_ORDER;
};

// Backend → UI mapping
const STAGE_MAPPING = {
  BDO: ["Business Development Officer"],

  BM: ["Branch Manager", "Branch Manager Supervision"],

  RCA: ["Risk Credit Analyst"],

  Shariah: ["Shariah Officer", "Shariah Officer Supervision"],

  BCC: [
    "Credit Officer",
    "Senior Credit Manager",
    "Credit Committe",
    "Branch Credit Committee",
    "Credit Approval"
  ],

  Legal: ["Legal"],

  Finance: ["Finance"],

  Disburse: ["Disbursement"]
};


const STAGE_MAPPING_CONVENTIONAL = {
  BDO: ["Business Development Officer"],
  BM: ["Branch Manager", "Branch Manager Supervision"],
  RCA: ["Risk Credit Analyst"],
  BCC: [
    "Credit Officer",
    "Senior Credit Manager",
    "Credit Committee",
    "Branch Credit Committee",
    "Credit Approval"
  ],
  Legal: ["Legal"],
  Finance: ["Finance"],
  Disburse: ["Disbursement"]
};

const getStageMapping = (productType) => {
  if (productType === "Conventional Financing Products") {
    return STAGE_MAPPING_CONVENTIONAL;
  }
  return STAGE_MAPPING; // fallback (your old one)
};

const HeaderDiagram = ({ processInstanceId, productType }) => {
  const [stages, setStages] = useState([]);

  useEffect(() => {
    const fetchFlow = async () => {
      try {
        const data = await getHeaderFlowAPI(processInstanceId);

        const normalize = (str) => str?.toLowerCase().trim();

        const active = data?.activeStages?.map(s => normalize(s.name)) || [];

        const dynamicStages = getStageOrder(productType);

        let currentIndex = -1;

        const mappedStages = dynamicStages.map((stage, index) => {

          const stageMapping = getStageMapping(productType);

          const mappedNames = stageMapping[stage]?.map(name => normalize(name)) || [];

          const isActive = mappedNames.some(name =>
            active.includes(name)
          );

          if (isActive) {
            currentIndex = Math.max(currentIndex, index);
          }

          return {
            step: index + 1,
            label: stage
          };
        });

        const isProcessCompleted =
          (!data?.activeStages || data.activeStages.length === 0) &&
          (data?.completedStages && data.completedStages.length > 0);

        const finalStages = mappedStages.map((stage, index) => {
          let status = "pending";

          if (isProcessCompleted) {
            status = "done";
          }

          else if (currentIndex !== -1) {
            if (index < currentIndex) {
              status = "done";
            } else if (index === currentIndex) {
              status = "current";
            }
          }

          else {
            status = index === 0 ? "current" : "pending";
          }

          return {
            ...stage,
            status,
            subLabel:
              isProcessCompleted
                ? "Completed"
                : status === "done"
                  ? "Done"
                  : status === "current"
                    ? "You are here"
                    : "Pending"
          };
        });

        setStages(finalStages);

        console.log("API DATA:", data);
        console.log("ACTIVE:", active);
        console.log("CURRENT INDEX:", currentIndex);

      } catch (err) {
        console.error("Header flow error:", err);
      }
    };

    if (!processInstanceId || !productType) return;

    fetchFlow();
  }, [processInstanceId, productType]);

  return (
    <div className="wf-rail">
      {stages.map((s, i) => {
        const next = stages[i + 1];

        return (
          <div key={i} className="wf-wrap">

            {/* NODE */}
            <div className={`wf-node ${s.status}`}>
              <div className="wf-c">
                {s.status === "done" ? "✓" : s.step}
              </div>
              <div className="wf-lbl">{s.label}</div>
              <div className="wf-sub">{s.subLabel}</div>
            </div>

            {/* LINE */}
            {i < stages.length - 1 && (
              <div
                className={`wf-line ${next?.status === "done"
                  ? "done"
                  : next?.status === "current"
                    ? "current"
                    : ""
                  }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default HeaderDiagram;