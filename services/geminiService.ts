import { GoogleGenAI } from "@google/genai";
import { Book } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System instruction to act as a librarian
const SYSTEM_INSTRUCTION = `Bạn là một thủ thư AI thông minh, nhiệt tình và am hiểu về sách. 
Nhiệm vụ của bạn là hỗ trợ người dùng tìm kiếm sách trong danh mục hiện có, gợi ý sách dựa trên tâm trạng hoặc nhu cầu, 
và tóm tắt nội dung sách. Câu trả lời cần ngắn gọn, chuyên nghiệp và thân thiện bằng tiếng Việt.`;

export const askLibrarian = async (query: string, bookCatalog: Book[]): Promise<string> => {
  try {
    const catalogSummary = bookCatalog.map(b => 
      `- ${b.title} (Tác giả: ${b.author}, Năm: ${b.year}, Thể loại: ${b.category})`
    ).join('\n');

    const prompt = `
    Đây là danh mục sách hiện có trong thư viện:
    ${catalogSummary}

    Câu hỏi của người dùng: "${query}"

    Hãy trả lời dựa trên danh mục sách trên. Nếu không tìm thấy sách phù hợp trong danh mục, hãy lịch sự thông báo và gợi ý một cuốn gần đúng nhất nếu có.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    return response.text || "Xin lỗi, tôi không thể xử lý yêu cầu lúc này.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Đã xảy ra lỗi khi kết nối với thủ thư AI. Vui lòng thử lại sau.";
  }
};

export const generateBookDescription = async (title: string, author: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Hãy viết một mô tả ngắn hấp dẫn (khoảng 50 từ) bằng tiếng Việt cho cuốn sách "${title}" của tác giả "${author}".`,
    });
    return response.text || "Không có mô tả.";
  } catch (error) {
    return "Không thể tạo mô tả tự động.";
  }
};
