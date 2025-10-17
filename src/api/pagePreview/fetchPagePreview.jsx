import axios from 'axios';
import { API_BASE_URL } from "@/configs/config.jsx";

const FetchPagePreviewPDF = async (data) => {
    try {
        console.log("📡 FetchPagePreviewPDF called with data:", data);
        
        // Extract unit_code and edition from the data
        const { unit_code, edition } = data;
        
        if (!unit_code || !edition) {
            throw new Error('Missing required parameters: unit_code and edition');
        }

        // Build the API URL using your config
        const apiUrl = `${API_BASE_URL}/api/pageflow-files-by-unit-edition`;
        
        console.log("📡 Calling API:", apiUrl);
        console.log("🌐 API Base URL:", API_BASE_URL);
        
        // Use axios with your configuration
        const response = await axios.get(apiUrl, {
            params: {
                unit_code: unit_code,
                edition: edition,
                include_base64: true
            },
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            timeout: 30000,
        });

        console.log("📊 Axios Response status:", response.status);
        console.log("📊 Axios Response headers:", response.headers);
        console.log("✅ Axios Response data keys:", Object.keys(response.data));
        
        const result = response.data;
        
        if (result.status_code === 200 && result.success && result.data) {
            console.log("✅ API Response success:", result.success);
            console.log("✅ Response data keys:", Object.keys(result.data));
            console.log("✅ Has PDF:", result.data.has_pdf);
            console.log("✅ Has SLA:", result.data.has_sla);
            
            return result;
        } else {
            throw new Error(`API returned unsuccessful response: ${result.message || 'Unknown error'}`);
        }
        
    } catch (error) {
        console.error('❌ Error in FetchPagePreviewPDF:', error);
        
        if (error.response) {
            // Axios error with response
            console.error('❌ Response Status:', error.response.status);
            console.error('❌ Response Data:', error.response.data);
            throw new Error(`HTTP ${error.response.status}: ${error.response.data?.detail || error.response.data?.message || error.message}`);
        } else if (error.request) {
            // Network error
            console.error('❌ Network Error:', error.request);
            throw new Error(`Network error: Cannot reach backend server at ${API_BASE_URL}. Please check if the backend is running.`);
        } else {
            // Other error
            throw error;
        }
    }
};

export default FetchPagePreviewPDF;
