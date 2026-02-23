#!/usr/bin/env node
/**
 * Nano Banana Pro - Gemini VLM CLI
 *
 * Usage:
 *   node nano_banana.mjs analyze <image_path> "<prompt>"
 *   node nano_banana.mjs compare <image1_path> <image2_path> "<prompt>" [label1] [label2]
 *   node nano_banana.mjs generate <output_path> "<prompt>" [reference_image_path]
 */

import { GoogleGenAI } from "@google/genai";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { dirname, extname } from "path";

const VISION_MODEL = "gemini-2.5-pro";
const IMAGE_GEN_MODEL = "gemini-3-pro-image-preview";

function getApiKey() {
  const key = process.env.GOOGLE_API_KEY;
  if (!key) {
    console.error("ERROR: GOOGLE_API_KEY environment variable not set.");
    console.error("Get your API key from: https://aistudio.google.com/apikey");
    process.exit(1);
  }
  return key;
}

function getMimeType(filePath) {
  const ext = extname(filePath).toLowerCase();
  const map = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" };
  return map[ext] ?? "image/png";
}

function loadImage(imagePath) {
  const data = readFileSync(imagePath);
  return {
    inlineData: {
      mimeType: getMimeType(imagePath),
      data: data.toString("base64"),
    },
  };
}

async function analyze(imagePath, prompt) {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const response = await ai.models.generateContent({
    model: VISION_MODEL,
    contents: [{ parts: [{ text: prompt }, loadImage(imagePath)] }],
  });
  console.log(response.text);
}

async function compare(image1Path, image2Path, prompt, label1 = "Original Mockup", label2 = "Current Implementation") {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const response = await ai.models.generateContent({
    model: VISION_MODEL,
    contents: [{
      parts: [
        { text: prompt },
        loadImage(image1Path),
        { text: `^ ${label1}` },
        loadImage(image2Path),
        { text: `^ ${label2}` },
      ],
    }],
  });
  console.log(response.text);
}

async function generate(outputPath, prompt, referenceImagePath = null) {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });

  const parts = [{ text: prompt }];
  if (referenceImagePath) {
    parts.push(loadImage(referenceImagePath));
  }

  const response = await ai.models.generateContent({
    model: IMAGE_GEN_MODEL,
    contents: [{ parts }],
  });

  let saved = false;
  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.inlineData) {
      const imgBuffer = Buffer.from(part.inlineData.data, "base64");
      mkdirSync(dirname(outputPath), { recursive: true });
      writeFileSync(outputPath, imgBuffer);
      console.log(`SAVED: ${outputPath}`);
      saved = true;
      break;
    }
  }

  if (!saved) {
    // Fallback: print any text response
    console.log(response.text ?? "No image generated.");
    process.exit(1);
  }
}

// CLI dispatch
const [,, operation, ...args] = process.argv;

if (!operation) {
  console.error("Usage: node nano_banana.mjs <analyze|compare|generate> ...");
  process.exit(1);
}

try {
  if (operation === "analyze") {
    const [imagePath, prompt] = args;
    if (!imagePath || !prompt) { console.error("analyze requires: <image_path> \"<prompt>\""); process.exit(1); }
    await analyze(imagePath, prompt);
  } else if (operation === "compare") {
    const [image1Path, image2Path, prompt, label1, label2] = args;
    if (!image1Path || !image2Path || !prompt) { console.error("compare requires: <image1> <image2> \"<prompt>\" [label1] [label2]"); process.exit(1); }
    await compare(image1Path, image2Path, prompt, label1, label2);
  } else if (operation === "generate") {
    const [outputPath, prompt, referenceImagePath] = args;
    if (!outputPath || !prompt) { console.error("generate requires: <output_path> \"<prompt>\" [reference_image_path]"); process.exit(1); }
    await generate(outputPath, prompt, referenceImagePath ?? null);
  } else {
    console.error(`Unknown operation: ${operation}. Use analyze, compare, or generate.`);
    process.exit(1);
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
