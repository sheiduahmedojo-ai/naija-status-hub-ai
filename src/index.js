
export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        }
      });

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method === "GET") {
      return json({
        success: true,
        message: "Naija Status Hub AI backend is running."
      });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405);
    }

    if (!env.OPENAI_API_KEY) {
      return json({ error: "AI service is not configured." }, 500);
    }

    try {
      const body = await request.json();
      const prompt = String(body.prompt || "").trim();

      if (!prompt) {
        return json({ error: "Please enter a prompt." }, 400);
      }

      if (prompt.length > 4000) {
        return json({ error: "Your prompt is too long." }, 400);
      }

      const response = await fetch(
        "https://api.openai.com/v1/responses",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "gpt-4.1-mini",
            instructions:
              "You are Naija Status Hub AI, a helpful social media assistant. Create engaging captions, Nigerian Pidgin content, advertisements, hashtags and social media ideas. Follow the user's requested tone and language.",
            input: prompt
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return json({
          error: "AI request failed. Please try again."
        }, response.status);
      }

      return json({
        success: true,
        result: result.output_text || "No response generated."
      });

    } catch (error) {
      return json({
        error: "Something went wrong. Please try again."
      }, 500);
    }
  }
};
