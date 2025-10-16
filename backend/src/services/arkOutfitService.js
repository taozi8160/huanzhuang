const axios = require('axios');

const ARK_API_URL = process.env.ARK_API_URL || 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
const ARK_API_KEY = process.env.ARK_API_KEY || '';
const ARK_MODEL = process.env.ARK_MODEL || 'ep-20251016124720-2rt22';

class ArkOutfitService {
  constructor() {
    if (!ARK_API_KEY) {
      throw new Error('未配置 ARK_API_KEY');
    }
  }

  buildPrompt(userDescription, clothingCount, background) {
    let prompt = userDescription || '';
    if (!prompt.includes('图1') && !prompt.includes('图2')) {
      prompt = clothingCount === 1 ? `将图1的服装换为图2的服装` : `将图1的人物换上图2到图${clothingCount + 1}的服装`;
    }
    if (background && background.trim()) {
      prompt += `，背景改为${background}`;
    }
    return prompt;
  }

  validateInput(params) {
    const { personImage, clothingImages, description } = params;
    if (!personImage) return { valid: false, error: '人物图片不能为空' };
    if (!clothingImages || clothingImages.length === 0) return { valid: false, error: '至少需要一张服饰图片' };
    if (!description || description.trim().length === 0) return { valid: false, error: '描述不能为空' };
    if (description.length > 200) return { valid: false, error: '描述不能超过200字' };
    return { valid: true };
  }

  async generateOutfit({ personImage, clothingImages, description, background = null, size = '2K' }) {
    try {
      const validation = this.validateInput({ personImage, clothingImages, description });
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      const prompt = this.buildPrompt(description, clothingImages.length, background);
      const image = [personImage, ...clothingImages];

      const payload = {
        model: ARK_MODEL,
        prompt,
        image,
        sequential_image_generation: 'disabled',
        response_format: 'url',
        size,
        stream: false,
        watermark: true
      };

      const resp = await axios.post(ARK_API_URL, payload, {
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ARK_API_KEY}` },
        timeout: 60000
      });

      const first = resp?.data?.data?.[0];
      if (first?.url) {
        return { success: true, imageUrl: first.url, generatedAt: new Date().toISOString(), requestId: resp.data.id || null };
      }
      return { success: false, error: 'API返回格式异常' };
    } catch (error) {
      const msg = error?.response?.data?.message || error?.message || '生成失败';
      return { success: false, error: msg, shouldRefund: true };
    }
  }
}

const arkService = new ArkOutfitService();

async function generateOutfit(args) {
  return arkService.generateOutfit(args);
}

module.exports = { generateOutfit };


