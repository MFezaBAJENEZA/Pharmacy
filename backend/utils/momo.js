const axios = require("axios");
const { v4: uuidv4 } = require("uuid");

const MOMO_BASE_URL = "https://sandbox.momodeveloper.mtn.com";

const getMoMoToken = async () => {
    try {
        const auth = Buffer.from(`${process.env.MOMO_USER_ID}:${process.env.MOMO_API_KEY}`).toString("base64");
        const response = await axios.post(`${MOMO_BASE_URL}/collection/token/`, {}, {
            headers: {
                "Authorization": `Basic ${auth}`,
                "Ocp-Apim-Subscription-Key": process.env.MOMO_SUB_KEY
            }
        });
        return response.data.access_token;
    } catch (err) {
        console.error("MoMo Token Error:", err.message);
        throw err;
    }
};

exports.requestToPay = async (amount, phone, externalId) => {
    try {
        const token = await getMoMoToken();
        const referenceId = uuidv4();

        await axios.post(`${MOMO_BASE_URL}/collection/v1_0/requesttopay`, {
            amount: amount.toString(),
            currency: "EUR", // Sandbox strictly uses EUR
            externalId,
            payer: {
                partyIdType: "MSISDN",
                partyId: phone
            },
            payerMessage: "Payment for Pharmacy Order",
            payeeNote: "Pharmacy Order"
        }, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-Reference-Id": referenceId,
                "X-Target-Environment": "sandbox",
                "Ocp-Apim-Subscription-Key": process.env.MOMO_SUB_KEY
            }
        });

        return referenceId;
    } catch (err) {
        console.error("MoMo Pay Error:", err.response?.data || err.message);
        throw err;
    }
};

exports.getPaymentStatus = async (referenceId) => {
    try {
        const token = await getMoMoToken();
        const response = await axios.get(`${MOMO_BASE_URL}/collection/v1_0/requesttopay/${referenceId}`, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "X-Target-Environment": "sandbox",
                "Ocp-Apim-Subscription-Key": process.env.MOMO_SUB_KEY
            }
        });
        return response.data;
    } catch (err) {
        console.error("MoMo Status Error:", err.response?.data || err.message);
        throw err;
    }
};
