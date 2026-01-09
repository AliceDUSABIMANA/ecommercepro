const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const MOMO_BASE_URL = 'https://sandbox.momodeveloper.mtn.com';
const SUBSCRIPTION_KEY = process.env.MOMO_SUBSCRIPTION_KEY;
const TARGET_ENV = process.env.MOMO_TARGET_ENVIRONMENT || 'sandbox';

class MomoService {
    constructor() {
        this.userId = process.env.MOMO_USER_ID;
        this.apiKey = process.env.MOMO_API_KEY;
        this.isInitialized = false;
    }

    /**
     * Ensure the service has valid sandbox credentials.
     * Auto-provisions if missing.
     */
    async ensureInitialized() {
        if (this.isInitialized && this.userId && this.apiKey && !this.userId.includes('your_')) return;

        if (!this.userId || this.userId.includes('your_') || !this.apiKey || this.apiKey.includes('your_')) {
            console.log('🔄 MoMo Service: Provisioning new Sandbox User & API Key...');
            try {
                // 1. Create Sandbox User (UUID)
                const newUserId = uuidv4();
                await axios.post(
                    `${MOMO_BASE_URL}/v1_0/apiuser`,
                    { providerCallbackHost: 'localhost' },
                    {
                        headers: {
                            'X-Reference-Id': newUserId,
                            'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY
                        }
                    }
                );

                // 2. Generate API Key
                const apiKeyRes = await axios.post(
                    `${MOMO_BASE_URL}/v1_0/apiuser/${newUserId}/apikey`,
                    {},
                    {
                        headers: {
                            'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY
                        }
                    }
                );

                this.userId = newUserId;
                this.apiKey = apiKeyRes.data.apiKey;

                console.log('✅ MoMo Provisioned Successfully!');
                console.log('USER_ID:', this.userId);
                console.log('API_KEY:', this.apiKey);
                console.log('--- Save these to your .env to avoid re-provisioning ---');
            } catch (error) {
                console.error('MoMo Provisioning failed:', error.response?.data || error.message);
                throw new Error('MoMo Sandbox Provisioning failed. Check your Subscription Key.');
            }
        }
        this.isInitialized = true;
    }

    async getAccessToken() {
        await this.ensureInitialized();
        try {
            const auth = Buffer.from(`${this.userId}:${this.apiKey}`).toString('base64');
            const response = await axios.post(
                `${MOMO_BASE_URL}/collection/token/`,
                {},
                {
                    headers: {
                        'Authorization': `Basic ${auth}`,
                        'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY
                    }
                }
            );
            return response.data.access_token;
        } catch (error) {
            console.error('Error getting MoMo access token:', error.response?.data || error.message);
            throw new Error('Failed to authenticate with MoMo API');
        }
    }

    async requestToPay(amount, phoneNumber, externalId, orderId) {
        try {
            const token = await this.getAccessToken();
            const referenceId = uuidv4();

            const payload = {
                amount: amount.toString(),
                currency: 'EUR',
                externalId: externalId || orderId,
                payer: {
                    partyIdType: 'MSISDN',
                    partyId: phoneNumber
                },
                payerMessage: `Payment for Order ${orderId}`,
                payeeNote: 'E-Commerce Pro Purchase'
            };

            await axios.post(
                `${MOMO_BASE_URL}/collection/v1_0/requesttopay`,
                payload,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'X-Reference-Id': referenceId,
                        'X-Target-Environment': TARGET_ENV,
                        'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY,
                        'Content-Type': 'application/json'
                    }
                }
            );
            return referenceId;
        } catch (error) {
            console.error('MoMo RequestToPay error:', error.response?.data || error.message);
            throw new Error('MoMo Payment initiation failed: ' + (error.response?.data?.message || error.message));
        }
    }

    async getTransactionStatus(referenceId) {
        try {
            const token = await this.getAccessToken();
            const response = await axios.get(
                `${MOMO_BASE_URL}/collection/v1_0/requesttopay/${referenceId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'X-Target-Environment': TARGET_ENV,
                        'Ocp-Apim-Subscription-Key': SUBSCRIPTION_KEY
                    }
                }
            );
            return response.data;
        } catch (error) {
            console.error('MoMo Status error:', error.response?.data || error.message);
            throw new Error('Failed to fetch transaction status');
        }
    }
}

module.exports = new MomoService();
