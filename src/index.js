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
        message: "Naija Status Hub Groq AI backend is running."
      });
    }

    if (request.method !== "POST") {
      return json({ error: "Method not allowed." }, 405);
    }

    if (!env.GROQ_API_KEY) {
      return json({
        error: "Groq API key is not configured."
      }, 500);
    }

    try {
      const body = await request.json();
      const prompt = String(body.prompt || "").trim();

      if (!prompt) {
        return json({
          error: "Please enter a prompt."
        }, 400);
      }

      if (prompt.length > 4000) {
        return json({
          error: "Your prompt is too long."
        }, 400);
      }

      const response = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.GROQ_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "openai/gpt-oss-20b",
            messages: [
              {
                role: "system",
                content: "You are Naija Status Hub AI, a professional social media assistant. Create original, engaging captions, Nigerian Pidgin content, advertisements, hashtags and social media ideas. Follow the user's requested tone, platform and language. Avoid repeating the user's input as the entire answer. Give useful, creative and natural results."
              },
              {
                role: "user",
                content: prompt
              }
            ],
            temperature: 0.7,
            max_completion_tokens: 1200
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return json({
          error: "Groq AI request failed. Please try again.",
          provider_status: response.status
        }, response.status);
      }

      return json({
        success: true,
        result:
          result.choices?.[0]?.message?.content ||
          "No response generated."
      });

    } catch (error) {
      return json({
        error: "Something went wrong. Please try again."
      }, 500);
    }
  }
};
