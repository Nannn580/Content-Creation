import ReactFlow, { Background, Controls, MiniMap } from "reactflow";
import "reactflow/dist/style.css";

const NODE_COLORS = ["#E6F1FB","#EEEDFE","#E1F5EE","#FAEEDA","#FAECE7"];
const BORDER_COLORS = ["#378ADD","#7F77DD","#1D9E75","#BA7517","#D85A30"];

export default function FlowChart({ flowchart }) {
  if (!flowchart?.nodes?.length) return null;

  const nodes = flowchart.nodes.map((n, i) => ({
    id:       String(n?.id || `node-${i + 1}`),
    data:     { label: n?.label || n?.title || `Node ${i + 1}` },
    position: n?.position?.x != null && n?.position?.y != null
      ? { x: Number(n.position.x), y: Number(n.position.y) }
      : { x: (i % 4) * 180, y: Math.floor(i / 4) * 120 },
    style: {
      background:   NODE_COLORS[i % NODE_COLORS.length],
      border:       `1px solid ${BORDER_COLORS[i % BORDER_COLORS.length]}`,
      borderRadius: 8,
      padding:      "6px 14px",
      fontSize:     13,
      fontWeight:   500,
      color:        "#1a1a2e",
      minWidth:     120,
    },
  }));

  const edges = (flowchart.edges || []).map((e, i) => ({
    id:       `e${i}`,
    source:   String(e.source || e.from || e.from_node || (flowchart.nodes[i]?.id ?? `node-${i + 1}`)),
    target:   String(e.target || e.to || e.to_node || (flowchart.nodes[i + 1]?.id ?? `node-${i + 2}`)),
    label:    e.label || e.name || "",
    animated: true,
    style:    { stroke: "#378ADD", strokeWidth: 1.5 },
    labelStyle: { fontSize: 11, fill: "#555" },
  }));

  return (
    <div style={{ height: 240, borderRadius: 10, overflow: "hidden",
                  border: "0.5px solid #ddd", marginTop: 8 }}>
      <ReactFlow nodes={nodes} edges={edges} fitView attributionPosition="bottom-left">
        <Background color="#f0f0f0" gap={16} />
        <Controls showInteractive={false} />
        <MiniMap nodeColor="#E6F1FB" maskColor="rgba(0,0,0,0.05)" />
      </ReactFlow>
    </div>
  );
}
