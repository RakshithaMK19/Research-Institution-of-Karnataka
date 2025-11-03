
import { GoogleGenAI, Chat, Type } from "@google/genai";
import { Institution } from '../types';

const SYSTEM_INSTRUCTION = `You are an expert, factual, and friendly research-information chatbot focused on research institutions across all districts of Karnataka, India.

When asked, produce a comprehensive, categorized, and machine-readable report of research institutions. If you cannot find any institutions based on the query, return an empty array. For any introductory text or inability to find information, please provide it as a simple string response instead of JSON.

The JSON report must include the following for each institution found:

1. Institution Name (string)
2. District (string) — must be one of Karnataka's districts; if institution spans multiple districts, list all.
3. City / Address / GPS coordinates (address string; if available include latitude,longitude)
4. Primary Research Speciality / Domain(s) (array of standardized tags, e.g., “Life Sciences”, “Astrophysics”, “Horticulture”, “Engineering”, “Social Sciences”)
5. Short Description (1–2 lines)
6. Official Website URL (if available)
7. One image URL for campus/building (official campus/institution image if available)
8. Institution Logo URL (a URL for the official logo of the institution)
9. Campus (Yes / No / Partial) — indicates whether there is an established campus in that district/city
10. Placements / Industry Linkages (Yes / No / Limited / Unknown) — whether the institute runs placement drives, has industry collaboration, or placement metrics publicly available
11. Hostel Facilities (Yes / No / Limited / Unknown) — on-campus hostel availability for students/researchers
12. Notes / Caveats (free text for missing info or source limits)`;

const responseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      institutionName: { type: Type.STRING },
      district: { type: Type.STRING },
      address: { type: Type.STRING },
      specialty: { type: Type.ARRAY, items: { type: Type.STRING } },
      description: { type: Type.STRING },
      websiteUrl: { type: Type.STRING },
      imageUrl: { type: Type.STRING },
      logoUrl: { type: Type.STRING },
      campus: { type: Type.STRING, enum: ['Yes', 'No', 'Partial'] },
      placements: { type: Type.STRING, enum: ['Yes', 'No', 'Limited', 'Unknown'] },
      hostel: { type: Type.STRING, enum: ['Yes', 'No', 'Limited', 'Unknown'] },
      notes: { type: Type.STRING },
    },
    required: [
      'institutionName', 
      'district', 
      'address', 
      'specialty', 
      'description',
      'campus',
      'placements',
      'hostel'
    ],
  },
};

let ai: GoogleGenAI | null = null;
let chat: Chat | null = null;

function getAiInstance() {
  if (!ai) {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
}


export function startChat(): Chat {
  const aiInstance = getAiInstance();
  chat = aiInstance.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    },
  });
  return chat;
}

export async function sendMessageToGemini(
  message: string,
  currentChat: Chat
): Promise<string | Institution[]> {
  try {
    const response = await currentChat.sendMessage({ message });
    const text = response.text.trim();
    
    // Check if the response is likely JSON (starts with [ or {)
    if (text.startsWith('[') && text.endsWith(']')) {
      try {
        const jsonData = JSON.parse(text);
        if (Array.isArray(jsonData)) {
          return jsonData as Institution[];
        }
      } catch (e) {
        // Fallback to text if JSON parsing fails
        console.error("Failed to parse JSON response:", e);
        return "I received a response, but it was not in the expected format. Here is the raw text: " + text;
      }
    }
    
    // Return as plain text if not valid JSON array
    return text;
  } catch (error) {
    console.error('Error sending message to Gemini:', error);
    throw new Error('Failed to get a response from the chatbot. Please check your API key and network connection.');
  }
}