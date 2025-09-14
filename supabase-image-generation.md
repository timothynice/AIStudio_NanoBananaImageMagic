
# Generating Images with Supabase Edge Functions and Gemini

This guide demonstrates how to create a Supabase Edge Function that accepts a text prompt and uses the Google Gemini API to generate four images. This approach is secure because your API key is stored as a Supabase secret and is never exposed to the client.

## Prerequisites

1.  A Supabase project.
2.  The [Supabase CLI](https://supabase.com/docs/guides/cli) installed on your local machine.
3.  A Google AI API Key, which you can get from [AI Studio](https://aistudio.google.com/app/apikey).

---

## Step 1: Create a New Edge Function

First, navigate to your Supabase project's root directory in your terminal and create a new function. We'll call it `generate-images`.

```bash
supabase functions new generate-images
```

This command creates a new folder at `supabase/functions/generate-images` with a basic `index.ts` file inside.

---

## Step 2: Set Your Google AI API Key as a Secret

To keep your API key secure, we'll add it to your Supabase project's secrets. This makes it available as an environment variable within your Edge Functions.

**Important:** Never hardcode your API key directly in your function code.

Run the following command, replacing `your_api_key_here` with your actual key:

```bash
supabase secrets set GOOGLE_API_KEY=your_api_key_here
```

Inside the function, you will access this key using `Deno.env.get('GOOGLE_API_KEY')`.

---

## Step 3: Write the Edge Function Code

Now, replace the contents of `supabase/functions/generate-images/index.ts` with the following code. This code sets up a server that listens for `POST` requests, calls the Gemini API to generate images, and returns them as base64 strings.

```typescript
// supabase/functions/generate-images/index.ts

import { GoogleGenAI } from 'npm:@google/genai';

// These headers are required for the browser to interact with the function
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 1. Get the API key from secrets and the user's prompt from the request body
    const apiKey = Deno.env.get('GOOGLE_API_KEY');
    if (!apiKey) {
      throw new Error('GOOGLE_API_KEY is not set in Supabase secrets.');
    }

    const { prompt } = await req.json();
    if (!prompt) {
      return new Response(JSON.stringify({ error: 'Prompt is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 2. Initialize the Google GenAI client
    const ai = new GoogleGenAI({ apiKey });

    // 3. Call the 'imagen-4.0-generate-001' model
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 4, // Generate 4 images
        outputMimeType: 'image/png',
      },
    });

    // 4. Extract the base64 image data from the response
    const images = response.generatedImages.map(
      (img) => img.image.imageBytes
    );

    // 5. Return the array of base64 image strings
    return new Response(JSON.stringify({ images }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
```

### Code Explanation:

1.  **CORS Headers**: We define `corsHeaders` to allow our web application (running on a different domain) to call this function. The `OPTIONS` method handler is a standard part of handling CORS.
2.  **Input Validation**: The function expects a `POST` request with a JSON body containing a `prompt` key. It checks for the API key and the prompt, returning an error if they are missing.
3.  **Gemini API Call**: It initializes the `@google/genai` client and calls `ai.models.generateImages`. We specifically configure it to generate `4` images.
4.  **Process Response**: The API returns a list of generated images. We map over this list to extract just the `imageBytes` (the base64-encoded string for each image).
5.  **Return Data**: The function returns a JSON object containing an `images` array, where each element is a base64 string representing one of the generated images.

---

## Step 4: Deploy and Invoke the Function

Deploy your function to Supabase with the following command:

```bash
supabase functions deploy generate-images --no-verify-jwt
```

*   `--no-verify-jwt`: We use this flag because the function will be called from a client-side application and doesn't require a logged-in Supabase user. For production apps, you might want to enforce authentication.

Once deployed, you can call it from your frontend application using `fetch`.

### Client-Side Example

Here's how you might call this function from a React component:

```javascript
const generateImages = async (prompt) => {
  const supabaseUrl = 'YOUR_SUPABASE_PROJECT_URL'; // e.g., https://xyz.supabase.co
  const anonKey = 'YOUR_SUPABASE_ANON_KEY';

  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/generate-images`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': anonKey, // Supabase requires the anon key
      },
      body: JSON.stringify({ prompt: prompt }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to generate images.');
    }

    const { images } = await response.json();
    
    // `images` is now an array of 4 base64 strings
    // You can display them by creating image URLs
    const imageUrls = images.map(base64 => `data:image/png;base64,${base64}`);
    console.log(imageUrls);
    
    // Set these URLs in your component's state to render the images
    // e.g., setGeneratedImages(imageUrls);

  } catch (error) {
    console.error('Error:', error);
    // Handle the error in your UI
  }
};

// Example usage:
// generateImages('A majestic lion wearing a crown, cinematic lighting');
```
