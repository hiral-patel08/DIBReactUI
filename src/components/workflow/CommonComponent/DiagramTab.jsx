import React from "react";
import { Clock, Cpu } from "lucide-react";
import "@/style/DetailsTab.css";

export default function DiagramTab({
    diagramUrl
}) {


    return (
        <div className="fade-in">
            <div className="card">
                <div className="card-header">
                    <Cpu size={18} />
                    <h3>Live Process Flow</h3>
                </div>

                <div className="diagram-viewport" style={{ textAlign: 'center', padding: '20px', background: '#f4f4f4' }}>
                    {diagramUrl ? (
                        <img
                            src={diagramUrl}
                            alt="Process Diagram"
                            className="process-diagram-img"
                            style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px', border: '1px solid #ddd' }}
                            onError={(e) => {
                                e.target.onerror = null;
                                showMessage("Failed to load diagram. Check connection to Flowable.", "error");
                            }}
                        />
                    ) : (
                        <div className="loading-spinner">
                            <Clock className="animate-spin" />
                            <p>Generating diagram...</p>
                        </div>
                    )}
                </div>

                <div className="diagram-footer">
                    <small>The red highlight indicates the current step in the workflow.</small>
                </div>
            </div>
        </div>
    );
}