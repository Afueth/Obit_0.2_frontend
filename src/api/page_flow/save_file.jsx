// api/page_flow/save_file.jsx
import { API_BASE_URL } from "@/configs/config.jsx";

/**
 * Save PageFlow files to database as LONGTEXT
 */
export const savePageFlowFiles = async (fileData, unitCode, edition, filename, currentSessionId, unit, day_month) => {
  try {
    const payload = {
      unit_code: unitCode,
      edition: parseInt(edition),
      file_name: filename || `${unitCode}_${edition}_${Date.now()}`,
      pdf_base64: fileData.pdf_base64 || "",
      sla_base64: fileData.sla_base64 || "",
      rule_id: fileData.rule_id || "",
      processing_time: parseInt(fileData.processing_time || 0),
      obituaries_processed: parseInt(fileData.obituaries_processed || 0),
      obituaries_placed: parseInt(fileData.obituaries_placed || 0),
      output_sla_path: fileData.file_paths?.sla || "",
      output_pdf_path: fileData.file_paths?.pdf || "",
      session_id: currentSessionId || "",
      metadata: {  // Changed from file_metadata to metadata
        generated_at: fileData.generated_at,
        unit_name: unit.unit_name,
        day_month: day_month,
        browser_session: currentSessionId
      },
      created_by: 1
    };

    console.log('💾 Saving files to database:', payload.file_name);
    console.log('🔗 Using API URL:', `${API_BASE_URL}/api/save-pageflow-files`);
    
    const response = await fetch(`${API_BASE_URL}/api/save-pageflow-files`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Server response not OK:', response.status, errorText);
      throw new Error(`Server error ${response.status}: ${errorText || 'Unknown error'}`);
    }

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Files saved to database:', result.file_id);
      return {
        success: true,
        file_id: result.file_id,
        data: result.data,
        message: result.message
      };
    } else {
      throw new Error(result.message || 'Failed to save files');
    }
    
  } catch (error) {
    console.error('❌ Error saving files to database:', error);
    throw error;
  }
};
