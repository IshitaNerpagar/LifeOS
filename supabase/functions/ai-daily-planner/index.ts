// Optional Supabase Edge Function for secure server-side AI Daily Planning.
// Deploy with: supabase functions deploy ai-daily-planner
// Set your server-side secret with: supabase secrets set AI_API_KEY=your_secret_key

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const aiApiKey = Deno.env.get('AI_API_KEY')
    if (!aiApiKey) {
      return new Response(
        JSON.stringify({
          error: 'AI_API_KEY is not configured on the server.',
        }),
        {
          status: 501,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    const payload = await req.json()
    // Forward payload.tasks, payload.events, payload.habits, and payload.availability
    // to your chosen AI provider here using aiApiKey on the server,
    // returning { blocks: PlannedTimeBlock[], summary: string }.
    return new Response(
      JSON.stringify({
        error: 'Configure your AI provider call in supabase/functions/ai-daily-planner/index.ts.',
        receivedTasks: Array.isArray(payload?.tasks) ? payload.tasks.length : 0,
      }),
      {
        status: 501,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
})
