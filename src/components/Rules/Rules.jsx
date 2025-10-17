/*
 Created on 4/15/2025
 Project: frontend
 Author: Donis Abraham
*/

import ReactFlow, { Background, Controls } from 'react-flow-renderer';

export default function RulesView({ rules }) {
    if (!rules || !rules.unit || !rules.edition || !rules.flow) {
        return (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                No rule data available
            </div>
        );
    }
    const nodes = [];
    const edges = [];

    const xOffsets = {
        unit: 50,
        edition: 200,
        district: 400,
        gp: 600,
    };

    const verticalSpacing = 40;
    let globalYOffset = 40;

    const unitId = `unit-${rules.unit}`;
    nodes.push({
        id: unitId,
        data: { label: rules.unit },
        position: { x: xOffsets.unit, y: globalYOffset },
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

    const editionId = `edition-${rules.unit}-${rules.edition}`;
    nodes.push({
        id: editionId,
        data: { label: `Ed: ${rules.edition}` },
        position: { x: xOffsets.edition, y: globalYOffset },
        sourcePosition: 'right',
        targetPosition: 'left',
        style: {
            background: '#fef08a',
            borderRadius: 8,
            padding: 5,
            fontSize: 10,
        },
    });

    edges.push({
        id: `e-${unitId}-${editionId}`,
        source: unitId,
        target: editionId,
        animated: true,
        type: 'smoothstep',
    });

    Object.entries(rules.flow).forEach(([districtName, gps]) => {
        const districtId = `district-${districtName}`;
        nodes.push({
            id: districtId,
            data: { label: districtName },
            position: { x: xOffsets.district, y: globalYOffset },
            sourcePosition: 'right',
            targetPosition: 'left',
            style: {
                background: '#fca5a5',
                borderRadius: 8,
                padding: 5,
                fontSize: 10,
            },
        });

        edges.push({
            id: `e-${editionId}-${districtId}`,
            source: editionId,
            target: districtId,
            animated: true,
            type: 'smoothstep',
        });

        gps.forEach((gp, index) => {
            const gpId = `gp-${districtName}-${index}`;
            const yOffset = globalYOffset + index * verticalSpacing;

            nodes.push({
                id: gpId,
                data: { label: gp },
                position: { x: xOffsets.gp, y: yOffset },
                targetPosition: 'left',
                style: {
                    background: '#bbf7d0',
                    borderRadius: 8,
                    padding: 5,
                    fontSize: 10,
                },
            });

            edges.push({
                id: `e-${districtId}-${gpId}`,
                source: districtId,
                target: gpId,
                animated: true,
                type: 'smoothstep',
            });
        });

        globalYOffset += gps.length * verticalSpacing + 30;
    });

    return (
        <div style={{ height: '64.5vh', background:"black", width: '100%', marginTop:"-8px", borderRadius:"5px" }}>
            <ReactFlow nodes={nodes} edges={edges} fitView>
                <Background />
                <Controls />
            </ReactFlow>
        </div>
    );
}
