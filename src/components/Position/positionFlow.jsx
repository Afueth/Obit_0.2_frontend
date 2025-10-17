import ReactFlow, { Background, Controls } from 'react-flow-renderer';

export default function PositionFlow({ position_locked }) {
  // Helper function to determine if a position value should be treated as 'UD'
  function isUD(posVal) {
    if (posVal === null || posVal === undefined) return true;
    if (typeof posVal === "string") {
      return posVal.trim() === "" || posVal === "null" || posVal === "0";
    }
    if (Array.isArray(posVal)) {
      // empty array or all null/0/"0" => UD
      if (posVal.length === 0) return true;
      return posVal.every(
          v => v === null || v === undefined || v === 0 || v === "0" || v === "null"
      );
    }
    if (typeof posVal === "number") return posVal === 0;
    return false;
  }

  // Transform flat array to grouped units and editions
  const unitsMap = {};
  for (const item of position_locked) {
    const unitKey = `${item.unit_id}_${item.unit_code}`;
    if (!unitsMap[unitKey]) {
      unitsMap[unitKey] = {
        unit_id: item.unit_id,
        unit_code: item.unit_code,
        editions: {},
      };
    }
    let posVal = item.locked_positions;

    if (isUD(posVal)) {
      posVal = "UD";
    } else if (Array.isArray(posVal)) {
      posVal = posVal.filter(v => v !== null && v !== undefined).join(', ');
    }
    unitsMap[unitKey].editions[item.edition] = posVal;
  }
  const units = Object.values(unitsMap);

  // Build react-flow nodes and edges
  const nodes = [];
  const edges = [];
  let globalYOffset = 40;

  const xOffsets = {
    unit: 50,
    edition: 210,
    position: 420,
  };
  const verticalSpacing = 35;

  const filteredUnits = units.filter(
      (unit) => unit.unit_id !== null && Object.keys(unit.editions || {}).length > 0
  );

  filteredUnits.forEach((unit) => {
    const validEditions = Object.entries(unit.editions).filter(
        ([_, pos]) => pos && pos !== '0' && pos !== 'Unknown'
    );

    if (validEditions.length === 0) return;

    const unitNodeId = `unit-${unit.unit_id}`;
    const unitLabel = unit.unit_code;
    const blockHeight = validEditions.length * verticalSpacing;
    const unitNodeYOffset = globalYOffset + blockHeight / 2 - 20;

    nodes.push({
      id: unitNodeId,
      data: { label: unitLabel },
      position: { x: xOffsets.unit, y: unitNodeYOffset },
      sourcePosition: 'right',
      style: {
        background: '#3b82f6',
        color: '#fff',
        borderRadius: '9999px',
        width: 70,
        height: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: 12,
      },
    });

    let localYOffset = globalYOffset;

    validEditions.forEach(([ed, pos], index) => {
      const edNodeId = `ed-${unit.unit_id}-${ed}`;
      const posNodeId = `pos-${unit.unit_id}-${ed}`;

      nodes.push({
        id: edNodeId,
        data: { label: `Ed: ${ed}` },
        position: { x: xOffsets.edition, y: localYOffset },
        sourcePosition: 'right',
        targetPosition: 'left',
        style: {
          background: '#fef08a',
          borderRadius: 8,
          padding: 5,
          fontSize: 10,
        },
      });

      nodes.push({
        id: posNodeId,
        data: { label: `Pos: ${pos}` },
        position: { x: xOffsets.position, y: localYOffset },
        targetPosition: 'left',
        style: {
          background: pos === "UD" ? '#fecaca' : '#bbf7d0', // Red if UD, else green
          borderRadius: 8,
          padding: 5,
          fontSize: 10,
          color: pos === "UD" ? '#991b1b' : undefined,
          fontWeight: pos === "UD" ? 'bold' : undefined,
        },
      });

      edges.push({
        id: `e-${unitNodeId}-${edNodeId}`,
        source: unitNodeId,
        target: edNodeId,
        animated: true,
        type: 'smoothstep',
      });

      edges.push({
        id: `e-${edNodeId}-${posNodeId}`,
        source: edNodeId,
        target: posNodeId,
        animated: true,
        type: 'smoothstep',
      });

      localYOffset += verticalSpacing;
    });

    globalYOffset = localYOffset + 30;
  });

  if (nodes.length === 0) return <div>No locked positions found.</div>;

  return (
      <div style={{ height: '58vh', width: '100%', marginTop: '1rem' }}>
        <ReactFlow nodes={nodes} edges={edges} fitView>
          <Background />
          <Controls />
        </ReactFlow>
      </div>
  );
}
