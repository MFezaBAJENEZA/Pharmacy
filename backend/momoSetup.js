require('dotenv').config();
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const MOMO_BASE_URL = "https://sandbox.momodeveloper.mtn.com";
const SUB_KEY = process.env.MOMO_SUB_KEY;

async function setupMoMo() {
    if (!SUB_KEY) {
        console.error("❌ Error: MOMO_SUB_KEY is missing in .env");
        process.exit(1);
    }

    try {
        console.log("🚀 Starting MTN MoMo Sandbox Setup...");

        // 1. Generate API User (UUID)
        const userId = uuidv4();
        console.log(`📡 Creating API User: ${userId}`);

        await axios.post(`${MOMO_BASE_URL}/v1_0/apiuser`, {
            providerCallbackHost: "localhost"
        }, {
            headers: {
                "X-Reference-Id": userId,
                "Ocp-Apim-Subscription-Key": SUB_KEY
            }
        });

        console.log("✅ API User Registered Successfully.");

        // 2. Generate API Key
        console.log("🔑 Generating API Key...");
        const keyRes = await axios.post(`${MOMO_BASE_URL}/v1_0/apiuser/${userId}/apikey`, {}, {
            headers: {
                "Ocp-Apim-Subscription-Key": SUB_KEY
            }
        });

        const apiKey = keyRes.data.apiKey;
        console.log(`✅ API Key Generated: ${apiKey}`);

        // 3. Update .env file
        const envPath = path.join(__dirname, '.env');
        let envContent = fs.readFileSync(envPath, 'utf8');

        // Check if values already exist and update, otherwise append
        if (envContent.includes('MOMO_USER_ID=')) {
            envContent = envContent.replace(/MOMO_USER_ID=.*/, `MOMO_USER_ID=${userId}`);
        } else {
            envContent += `\nMOMO_USER_ID=${userId}`;
        }

        if (envContent.includes('MOMO_API_KEY=')) {
            envContent = envContent.replace(/MOMO_API_KEY=.*/, `MOMO_API_KEY=${apiKey}`);
        } else {
            envContent += `\nMOMO_API_KEY=${apiKey}`;
        }

        fs.writeFileSync(envPath, envContent);
        console.log("📝 .env file updated successfully!");
        console.log("\n✨ Setup Complete! You can now use MoMo payments in sandbox mode.");

    } catch (err) {
        console.error("❌ Setup Failed:", err.response?.data || err.message);
    }
}

setupMoMo();
