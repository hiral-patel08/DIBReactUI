import "@/style/ocrViewer.css";
 
export default function orcViewer({
  fileURL,
  ocrContent,
  previewType,
  onClose
}) {
  if (!previewType) return null;
 
  return (
    <div className="document-viewer">
 
      {/* HEADER */}
      <div className="dv-header">
        <span className="dv-title">
          {previewType === "ocr" ? "OCR Preview" : "Document Preview"}
        </span>
 
        <div className="dv-actions">
          <button onClick={onClose} className="dv-close-btn">
            ✖
          </button>
        </div>
      </div>
 
      {/* BODY */}
      <div className="dv-body">
 
        {/* OCR VIEW */}
        {previewType === "ocr" && (
          <div
            className="dv-ocr"
            dangerouslySetInnerHTML={{ __html: ocrContent }}
          />
        )}
 
      </div>
    </div>
  );
}
 