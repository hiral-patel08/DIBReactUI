import { useLocation, useNavigate } from "react-router-dom";
import DocumentViewer from "./DocumentViewer";

export default function DocumentViewerPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  console.log("state is ", state)

  return (
    <DocumentViewer
      documentId={state?.documentId}
      fileURL={state?.fileURL}
      ocrContent={state?.ocrContent}
      previewType={state?.previewType}
      onClose={() => navigate(-1)}
      processInstanceId={state?.processInstanceId}
    />
  );
}