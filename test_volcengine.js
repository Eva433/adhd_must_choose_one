require('dotenv').config();

async function testVolcengine() {
    const apiKey = process.env.OPENAI_API_KEY;
    const baseURL = process.env.OPENAI_BASE_URL;
    const model = process.env.OPENAI_MODEL_NAME;

    console.log('Testing Volcengine Connection...');
    console.log(`URL: ${baseURL}/chat/completions`);
    console.log(`Model: ${model}`);

    try {
        const response = await fetch(`${baseURL}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: model,
                messages: [
                    { role: 'user', content: 'Hello, are you ready?' }
                ]
            })
        });

        const data = await response.json();

        if (response.ok) {
            console.log('✅ Success!');
            console.log('Response:', JSON.stringify(data, null, 2));
        } else {
            console.log('❌ Failed');
            console.log('Status:', response.status);
            console.log('Error:', JSON.stringify(data, null, 2));
        }
    } catch (error) {
        console.error('❌ Network Error:', error.message);
    }
}

testVolcengine();
