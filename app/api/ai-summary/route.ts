import { GoogleGenerativeAI } from "@google/generative-ai";

async function generateSummary(leads: number, bookings: number, staff: number) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
You are an AI dashboard assistant.

Write a short, insight-focused summary for a business owner based on this data:
- Leads: ${leads}
- Bookings: ${bookings}
- Staff: ${staff}

Highlight trends or concerns (conversion, staffing vs workload, etc.).
Keep it under 3 lines and don't repeat the raw numbers exactly; interpret them.
`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}

// Fallback GET for testing
export async function GET() {
  try {
    const text = await generateSummary(12, 5, 3);
    return Response.json({ text });
  } catch (error) {
    console.log(error);
    return Response.json({ text: "AI unavailable" }, { status: 500 });
  }
}

// Main entry used by the dashboard (POST with live stats)
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const leads = Number(body.leads ?? 0);
    const bookings = Number(body.bookings ?? 0);
    const staff = Number(body.staff ?? 0);

    const text = await generateSummary(leads, bookings, staff);
    return Response.json({ text });
  } catch (error) {
    console.log(error);
    return Response.json({ text: "AI unavailable" }, { status: 500 });
  }
}
