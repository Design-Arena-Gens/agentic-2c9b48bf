import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return NextResponse.json(
        { error: 'No image provided' },
        { status: 400 }
      );
    }

    // Convert image to base64
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString('base64');

    // Call Clarifai API
    const clarifaiResponse = await fetch(
      'https://api.clarifai.com/v2/models/food-item-recognition/outputs',
      {
        method: 'POST',
        headers: {
          'Authorization': `Key ${process.env.CLARIFAI_API_KEY || ''}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: [
            {
              data: {
                image: {
                  base64: base64Image,
                },
              },
            },
          ],
        }),
      }
    );

    if (!clarifaiResponse.ok) {
      // If Clarifai fails, return mock data for demo purposes
      console.error('Clarifai API error:', await clarifaiResponse.text());
      return NextResponse.json({
        ingredients: ['tomato', 'onion', 'garlic'],
        source: 'demo',
      });
    }

    const data = await clarifaiResponse.json();

    // Extract ingredients from Clarifai response
    const concepts = data.outputs?.[0]?.data?.concepts || [];
    const ingredients = concepts
      .filter((concept: any) => concept.value > 0.7)
      .map((concept: any) => concept.name)
      .slice(0, 10);

    return NextResponse.json({
      ingredients,
      source: 'clarifai',
    });
  } catch (error) {
    console.error('Error processing image:', error);

    // Return mock data for demo purposes
    return NextResponse.json({
      ingredients: ['tomato', 'onion', 'pepper'],
      source: 'demo',
    });
  }
}
