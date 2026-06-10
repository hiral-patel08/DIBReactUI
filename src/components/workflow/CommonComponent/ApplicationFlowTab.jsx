import React from "react";
import "@/style/DetailsTab.css";
import ReactFlow, { Background, Controls, ReactFlowProvider } from 'reactflow';

export default function ApplicationFlowTab({
    nodes,
    edges,
    StatusNode,
    flowSteps,
    FlowAutoCenter
}) {


    return (
        <ReactFlowProvider>
            <div className="flow-wrapper">
                <div className="flow-inner">

                    {flowSteps.length === 0 ? (
                        <div style={{ textAlign: "center", padding: "40px" }}>
                            <p>Loading flow...</p>
                        </div>
                    ) : (
                        <ReactFlow
                            nodes={nodes}
                            edges={edges}
                            nodeTypes={{ statusNode: StatusNode }}
                            fitView
                            fitViewOptions={{ padding: 0.2 }}
                        >
                            <Background color="#e2e8f0" gap={20} />
                            <Controls />
                            <FlowAutoCenter flowSteps={flowSteps} />
                        </ReactFlow>
                    )}

                </div>
            </div>
        </ReactFlowProvider>
    );
}