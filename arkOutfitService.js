/**
 * ARK API 换装服务集成
 * 基于火山引擎ARK图片生成API
 */

const axios = require('axios');

class ArkOutfitService {
  constructor() {
    this.apiUrl = 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
    this.apiKey = process.env.ARK_API_KEY;
    this.model = 'ep-20251016124720-2rt22';
    
    if (!this.apiKey) {
      throw new Error('ARK_API_KEY 环境变量未设置');
    }
  }

  /**
   * 生成换装图片
   * @param {Object} params - 生成参数
   * @param {string} params.personImageUrl - 人物图片URL
   * @param {Array<string>} params.clothingImageUrls - 服饰图片URL数组
   * @param {string} params.description - 用户描述
   * @param {string} params.background - 背景描述（可选）
   * @param {string} params.size - 图片尺寸 (1K/2K/4K)
   * @returns {Promise<Object>} 生成结果
   */
  async generateOutfit({
    personImageUrl,
    clothingImageUrls,
    description,
    background = null,
    size = '2K'
  }) {
    try {
      // 构建prompt
      let prompt = this.buildPrompt(description, clothingImageUrls.length, background);
      
      // 构建图片数组（人物图片 + 服饰图片）
      const imageUrls = [personImageUrl, ...clothingImageUrls];
      
      const requestData = {
        model: this.model,
        prompt: prompt,
        image: imageUrls,
        sequential_image_generation: "disabled",
        response_format: "url",
        size: size,
        stream: false,
        watermark: true
      };

      console.log('🚀 调用ARK API:', {
        prompt: prompt,
        imageCount: imageUrls.length,
        size: size
      });

      const response = await axios.post(this.apiUrl, requestData, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        timeout: 60000 // 60秒超时
      });

      if (response.data && response.data.data && response.data.data[0]) {
        return {
          success: true,
          imageUrl: response.data.data[0].url,
          generatedAt: new Date().toISOString(),
          requestId: response.data.id || null
        };
      } else {
        throw new Error('API返回数据格式异常');
      }

    } catch (error) {
      console.error('ARK API调用失败:', error.response?.data || error.message);
      
      return {
        success: false,
        error: this.parseErrorMessage(error),
        shouldRefund: true
      };
    }
  }

  /**
   * 构建prompt文本
   * @param {string} userDescription - 用户描述
   * @param {number} clothingCount - 服饰图片数量
   * @param {string} background - 背景描述
   * @returns {string} 构建的prompt
   */
  buildPrompt(userDescription, clothingCount, background) {
    let prompt = userDescription;
    
    // 如果用户描述中没有明确引用图片编号，自动添加
    if (!prompt.includes('图1') && !prompt.includes('图2')) {
      if (clothingCount === 1) {
        prompt = `将图1的人物换上图2的服装`;
      } else {
        prompt = `将图1的人物换上图2到图${clothingCount + 1}的服装`;
      }
      
      // 添加用户原始描述
      if (userDescription.trim()) {
        prompt += `，${userDescription}`;
      }
    }
    
    // 添加背景描述
    if (background && background.trim()) {
      prompt += `，背景改为${background}`;
    }
    
    return prompt;
  }

  /**
   * 解析错误信息
   * @param {Error} error - 错误对象
   * @returns {string} 用户友好的错误信息
   */
  parseErrorMessage(error) {
    if (error.response?.data?.error) {
      const apiError = error.response.data.error;
      
      // 根据ARK API错误码返回友好提示
      switch (apiError.code) {
        case 'invalid_request_error':
          return '请求参数错误，请检查图片URL和描述';
        case 'rate_limit_exceeded':
          return 'API调用频率过高，请稍后重试';
        case 'insufficient_quota':
          return 'API配额不足，请联系管理员';
        case 'model_not_found':
          return '模型不可用，请联系技术支持';
        default:
          return apiError.message || '生成失败，请重试';
      }
    }
    
    if (error.code === 'ECONNABORTED') {
      return '请求超时，请检查网络连接';
    }
    
    if (error.code === 'ENOTFOUND') {
      return '网络连接失败，请检查网络设置';
    }
    
    return '生成失败，请重试';
  }

  /**
   * 验证输入参数
   * @param {Object} params - 输入参数
   * @returns {Object} 验证结果
   */
  validateInput(params) {
    const { personImageUrl, clothingImageUrls, description } = params;
    
    if (!personImageUrl) {
      return { valid: false, error: '人物图片URL不能为空' };
    }
    
    if (!clothingImageUrls || clothingImageUrls.length === 0) {
      return { valid: false, error: '至少需要一张服饰图片' };
    }
    
    if (clothingImageUrls.length > 5) {
      return { valid: false, error: '最多支持5张服饰图片' };
    }
    
    if (!description || description.trim().length === 0) {
      return { valid: false, error: '描述不能为空' };
    }
    
    if (description.length > 200) {
      return { valid: false, error: '描述不能超过200字' };
    }
    
    // 验证URL格式
    const urlPattern = /^https?:\/\/.+/;
    if (!urlPattern.test(personImageUrl)) {
      return { valid: false, error: '人物图片URL格式不正确' };
    }
    
    for (let i = 0; i < clothingImageUrls.length; i++) {
      if (!urlPattern.test(clothingImageUrls[i])) {
        return { valid: false, error: `第${i + 1}张服饰图片URL格式不正确` };
      }
    }
    
    return { valid: true };
  }

  /**
   * 健康检查
   * @returns {Promise<boolean>} API是否可用
   */
  async healthCheck() {
    try {
      // 使用一个简单的测试请求检查API可用性
      const response = await axios.post(this.apiUrl, {
        model: this.model,
        prompt: "测试",
        image: ["https://example.com/test.jpg"],
        response_format: "url",
        size: "1K"
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        timeout: 10000
      });
      
      return response.status === 200;
    } catch (error) {
      console.error('ARK API健康检查失败:', error.message);
      return false;
    }
  }
}

module.exports = ArkOutfitService;
