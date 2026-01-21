import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PresentationData, Language } from "../types";

const MODEL_NAME = "gemini-3-pro-preview";

// Define the response schema for strict JSON output
const slideSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "The main title of the slide."
    },
    layoutSuggestion: {
      type: Type.STRING,
      enum: ["Title Slide", "Title and Content", "Two Content", "Section Header"],
      description: "The best PowerPoint layout matching this content."
    },
    notes: {
      type: Type.STRING,
      description: "Speaker notes or context extracted from the document."
    },
    elements: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ["title", "subtitle", "body", "bullet"],
            description: "The structural role of this text."
          },
          content: {
            type: Type.STRING,
            description: "The actual text content. Cleaned up and formatted."
          }
        },
        required: ["type", "content"]
      }
    }
  },
  required: ["title", "elements"]
};

const presentationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    topic: {
      type: Type.STRING,
      description: "A short topic or title for the entire presentation file."
    },
    slides: {
      type: Type.ARRAY,
      items: slideSchema,
      description: "List of slides extracted from the document."
    }
  },
  required: ["topic", "slides"]
};

export const analyzeDocument = async (base64Data: string, mimeType: string, lang: Language): Promise<PresentationData> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error(lang === 'ja' ? "APIキーが設定されていません。" : "API Key is missing. Please check your configuration.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = lang === 'ja'
    ? "あなたは優秀なプレゼンテーション再構築AIです。ユーザーは「AIが生成したPDF」や「スライドの写真」を提供します。あなたの仕事は、それらの視覚データを分析し、編集可能なPowerPointスライドの構造に分解することです。"
    : "You are an expert presentation reconstruction AI. Users provide 'AI-generated PDFs' or 'photos of slides'. Your job is to analyze this visual data and decompose it into editable PowerPoint slide structures.";

  const promptJa = `
    提供された画像またはPDFは、プレゼンテーションのスライド資料です。
    これを編集可能なPowerPoint形式に変換するために、内容を構造化してください。
    
    【分析ルール】
    1. **スライドの識別**: 入力が1枚の画像なら「1枚のスライド」、複数ページのPDFなら「複数枚のスライド」として扱ってください。
    2. **テキスト抽出**: タイトル、サブタイトル、本文、箇条書きを正確に抜き出してください。
    3. **ノイズ除去**: スライド番号、日付、コピーライト表記などの装飾的なヘッダー・フッターは、コンテンツの文脈で重要でない限り除外してください。
    4. **レイアウト推論**: 箇条書きなのか、段落テキストなのかを区別してください。
    5. **言語**: テキストは画像内の言語に従いますが、補完が必要な場合は自然な日本語にしてください。
    6. **出力**: 指定されたJSONスキーマに厳密に従って出力してください。
  `;

  const promptEn = `
    The provided image or PDF is presentation slide data.
    Structure the content to convert it into an editable PowerPoint format.
    
    【Analysis Rules】
    1. **Slide Identification**: Treat a single image as "1 slide". Treat multi-page PDFs as "multiple slides".
    2. **Text Extraction**: Accurately extract Titles, Subtitles, Body text, and Bullet points.
    3. **Noise Removal**: Exclude decorative headers/footers (page numbers, dates, copyright) unless critical to the content.
    4. **Layout Inference**: Distinguish between bullet points and paragraph text.
    5. **Language**: Keep the text in the original language found in the image.
    6. **Output**: Return valid JSON adhering strictly to the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: lang === 'ja' ? promptJa : promptEn
          }
        ]
      },
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: presentationSchema,
        thinkingConfig: { thinkingBudget: 2048 }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error(lang === 'ja' ? "AIからの応答がありませんでした。" : "No response received from AI.");
    }

    return JSON.parse(text) as PresentationData;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};