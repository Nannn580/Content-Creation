export default function useExports() {

  const download = (content, filename, type) => {
    const blob = new Blob([content], { type });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = (content, query) => {
    const data = { query, generated_at: new Date().toISOString(), ...content };
    download(JSON.stringify(data, null, 2), `${query}.json`, "application/json");
  };

  const exportTXT = (content, query) => {
    let text = "";
    text += `TOPIC: ${query}\n`;
    text += `Generated: ${new Date().toLocaleString()}\n`;
    text += `${"=".repeat(50)}\n\n`;
    text += `OVERVIEW\n${"-".repeat(30)}\n${content.overview}\n\n`;
    text += `STEPS\n${"-".repeat(30)}\n`;
    (content.steps || []).forEach(s => {
      text += `Step ${s.step}: ${s.title}\n  ${s.description}\n\n`;
    });
    if (content.key_concepts?.length) {
      text += `KEY CONCEPTS\n${"-".repeat(30)}\n`;
      text += content.key_concepts.join(", ") + "\n\n";
    }
    text += `FLOWCHART NODES\n${"-".repeat(30)}\n`;
    (content.flowchart?.nodes || []).forEach(n => { text += `  → ${n.label}\n`; });
    text += `\nSUMMARY\n${"-".repeat(30)}\n${content.summary}`;
    download(text, `${query}.txt`, "text/plain");
  };

  const exportCSV = (content, query) => {
    const rows = [
      ["Step Number", "Title", "Description"],
      ...(content.steps || []).map(s => [
        s.step,
        `"${s.title.replace(/"/g, '""')}"`,
        `"${s.description.replace(/"/g, '""')}"`
      ])
    ];
    if (content.key_concepts?.length) {
      rows.push([]);
      rows.push(["Key Concepts", "", ""]);
      content.key_concepts.forEach((c, i) => rows.push([i + 1, c, ""]));
    }
    download(rows.map(r => r.join(",")).join("\n"), `${query}.csv`, "text/csv");
  };

  const exportDOCX = async (content, query) => {
    const {
      Document, Packer, Paragraph, TextRun,
      HeadingLevel, Table, TableRow, TableCell, WidthType
    } = await import("docx");

    const children = [];

    children.push(new Paragraph({
      text: query, heading: HeadingLevel.HEADING_1, spacing: { after: 200 }
    }));
    children.push(new Paragraph({
      children: [new TextRun({ text: `Generated: ${new Date().toLocaleString()}`, color: "888888", size: 20 })],
      spacing: { after: 400 }
    }));

    children.push(new Paragraph({ text: "Overview", heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } }));
    children.push(new Paragraph({ children: [new TextRun({ text: content.overview })], spacing: { after: 300 } }));

    children.push(new Paragraph({ text: "Step-by-Step", heading: HeadingLevel.HEADING_2, spacing: { before: 200, after: 100 } }));
    (content.steps || []).forEach(s => {
      children.push(new Paragraph({
        children: [new TextRun({ text: `Step ${s.step}: `, bold: true }), new TextRun({ text: s.title, bold: true })],
        spacing: { before: 150, after: 60 }
      }));
      children.push(new Paragraph({
        children: [new TextRun({ text: s.description })],
        spacing: { after: 200 }, indent: { left: 360 }
      }));
    });

    if (content.flowchart?.nodes?.length) {
      children.push(new Paragraph({ text: "Flowchart", heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 100 } }));
      children.push(new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({ children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Node", bold: true })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Label", bold: true })] })] }),
          ]}),
          ...content.flowchart.nodes.map(n =>
            new TableRow({ children: [
              new TableCell({ children: [new Paragraph({ text: n.id })] }),
              new TableCell({ children: [new Paragraph({ text: n.label })] }),
            ]})
          )
        ]
      }));
    }

    if (content.key_concepts?.length) {
      children.push(new Paragraph({ text: "Key Concepts", heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 100 } }));
      content.key_concepts.forEach(c => {
        children.push(new Paragraph({ children: [new TextRun({ text: "• ", bold: true }), new TextRun({ text: c })], spacing: { after: 80 } }));
      });
    }

    children.push(new Paragraph({ text: "Summary", heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 100 } }));
    children.push(new Paragraph({ children: [new TextRun({ text: content.summary })], spacing: { after: 300 } }));

    const doc  = new Document({ sections: [{ children }] });
    const blob = await Packer.toBlob(doc);
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `${query}.docx`; a.click();
    URL.revokeObjectURL(url);
  };

  return { exportJSON, exportTXT, exportCSV, exportDOCX };
}
