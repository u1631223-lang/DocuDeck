import PptxGenJS from "pptxgenjs";
import { PresentationData, SlideElement } from "../types";

export const generatePptx = async (data: PresentationData): Promise<void> => {
  const pptx = new PptxGenJS();
  
  // Set Metadata
  pptx.title = data.topic;
  pptx.author = "DocuDeck AI";

  // Define a master slide template (simple, modern dark theme)
  pptx.defineSlideMaster({
    title: "MASTER_SLIDE",
    background: { color: "1e293b" }, // Slate-800
    objects: [
      {
        rect: { x: 0, y: 0, w: "100%", h: 0.15, fill: { color: "6366f1" } }, // Indigo top bar
      },
    ],
  });

  data.slides.forEach((slideData) => {
    const slide = pptx.addSlide({ masterName: "MASTER_SLIDE" });
    
    // Add Speaker Notes
    if (slideData.notes) {
      slide.addNotes(slideData.notes);
    }

    // Y position tracker for dynamic layout
    let currentY = 0.5;

    // Filter elements
    const titleObj = slideData.elements.find(e => e.type === 'title') || { content: slideData.title, type: 'title' };
    const contentObjs = slideData.elements.filter(e => e.type !== 'title');

    // 1. Render Title
    slide.addText(titleObj.content, {
      x: 0.5,
      y: 0.5,
      w: "90%",
      h: 1,
      fontSize: 32,
      fontFace: "Arial",
      bold: true,
      color: "FFFFFF", // White
      align: "left",
    });

    currentY += 1.2;

    // 2. Render Body Content
    // We group bullets and body text
    const textItems: PptxGenJS.TextItem[] = [];
    
    contentObjs.forEach((element: SlideElement) => {
      const isBullet = element.type === 'bullet';
      const isSubtitle = element.type === 'subtitle';

      // Mapping types to styles
      if (isSubtitle) {
        // Add previous block if any
        if (textItems.length > 0) {
            slide.addText(textItems, { x: 0.5, y: currentY, w: "90%", h: "auto", color: "e2e8f0" });
            currentY += (textItems.length * 0.5) + 0.5; // Estimate height
            textItems.length = 0; // Clear
        }
        
        // Add Subtitle as separate object
        slide.addText(element.content, {
            x: 0.5, y: currentY, w: "90%", h: 0.5,
            fontSize: 20, color: "cbd5e1", bold: true
        });
        currentY += 0.6;
      } else {
        // Body or Bullet
        textItems.push({
            text: element.content,
            options: {
                fontSize: 16,
                color: "e2e8f0",
                bullet: isBullet,
                breakLine: true,
                indentLevel: isBullet ? 1 : 0
            }
        });
      }
    });

    // Flush remaining items
    if (textItems.length > 0) {
        slide.addText(textItems, { 
            x: 0.5, 
            y: currentY, 
            w: "90%", 
            h: 5, // fill remaining space roughly
            valign: 'top' 
        });
    }
  });

  await pptx.writeFile({ fileName: `${data.topic || "Presentation"}.pptx` });
};
