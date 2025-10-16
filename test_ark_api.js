/**
 * 火山引擎ARK API测试脚本
 * 用于验证图片生成和换装功能
 */

const axios = require('axios');

// API配置
const ARK_API_URL = 'https://ark.cn-beijing.volces.com/api/v3/images/generations';
const ARK_API_KEY = process.env.ARK_API_KEY || 'your_api_key_here';
const MODEL_NAME = 'ep-20251016124720-2rt22';

/**
 * 测试1: 基础换装生成
 */
async function testBasicOutfitChange() {
  console.log('🧪 测试1: 基础换装生成');
  
  try {
    const response = await axios.post(ARK_API_URL, {
      model: MODEL_NAME,
      prompt: "将图1的服装换为图2的服装",
      image: [
        "https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_1.png",
        "https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_2.png"
      ],
      sequential_image_generation: "disabled",
      response_format: "url",
      size: "2K",
      stream: false,
      watermark: true
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_API_KEY}`
      }
    });
    
    console.log('✅ 基础换装生成成功:');
    console.log('生成的图片URL:', response.data.data[0].url);
    console.log('完整响应:', JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.error('❌ 基础换装生成失败:', error.response?.data || error.message);
    return false;
  }
}

/**
 * 测试2: 复杂换装场景（多件服饰）
 */
async function testComplexOutfitChange() {
  console.log('\n🧪 测试2: 复杂换装场景');
  
  try {
    const response = await axios.post(ARK_API_URL, {
      model: MODEL_NAME,
      prompt: "将图1的人物换上图2的上衣和图3的裤子，保持原背景",
      image: [
        "https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_1.png",
        "https://example.com/shirt.jpg", // 假设的上衣图片
        "https://example.com/pants.jpg"  // 假设的裤子图片
      ],
      sequential_image_generation: "disabled",
      response_format: "url",
      size: "2K",
      stream: false,
      watermark: true
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_API_KEY}`
      }
    });
    
    console.log('✅ 复杂换装生成成功:');
    console.log('生成的图片URL:', response.data.data[0].url);
    return true;
  } catch (error) {
    console.error('❌ 复杂换装生成失败:', error.response?.data || error.message);
    return false;
  }
}

/**
 * 测试3: 背景替换功能
 */
async function testBackgroundChange() {
  console.log('\n🧪 测试3: 背景替换功能');
  
  try {
    const response = await axios.post(ARK_API_URL, {
      model: MODEL_NAME,
      prompt: "将图1的人物换上图2的服装，背景改为在海边沙滩",
      image: [
        "https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_1.png",
        "https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_2.png"
      ],
      sequential_image_generation: "disabled",
      response_format: "url",
      size: "2K",
      stream: false,
      watermark: true
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ARK_API_KEY}`
      }
    });
    
    console.log('✅ 背景替换生成成功:');
    console.log('生成的图片URL:', response.data.data[0].url);
    return true;
  } catch (error) {
    console.error('❌ 背景替换生成失败:', error.response?.data || error.message);
    return false;
  }
}

/**
 * 测试4: API参数测试
 */
async function testApiParameters() {
  console.log('\n🧪 测试4: API参数测试');
  
  try {
    // 测试不同尺寸
    const sizes = ['1K', '2K', '4K'];
    const results = {};
    
    for (const size of sizes) {
      try {
        const response = await axios.post(ARK_API_URL, {
          model: MODEL_NAME,
          prompt: "将图1的服装换为图2的服装",
          image: [
            "https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_1.png",
            "https://ark-project.tos-cn-beijing.ivolces.com/doc_image/seedream4_imagesToimage_2.png"
          ],
          response_format: "url",
          size: size,
          stream: false,
          watermark: true
        }, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${ARK_API_KEY}`
          }
        });
        
        results[size] = '✅ 支持';
        console.log(`${size} 尺寸测试成功`);
      } catch (error) {
        results[size] = '❌ 不支持';
        console.log(`${size} 尺寸测试失败:`, error.response?.data?.message);
      }
    }
    
    console.log('\n尺寸支持情况:');
    Object.entries(results).forEach(([size, status]) => {
      console.log(`${size}: ${status}`);
    });
    
    return true;
  } catch (error) {
    console.error('❌ 参数测试失败:', error.response?.data || error.message);
    return false;
  }
}

/**
 * 主测试函数
 */
async function runTests() {
  console.log('🚀 开始ARK图片生成API测试\n');
  console.log('='.repeat(50));
  
  const results = {
    basicOutfit: false,
    complexOutfit: false,
    backgroundChange: false,
    apiParameters: false
  };
  
  // 运行所有测试
  results.basicOutfit = await testBasicOutfitChange();
  results.complexOutfit = await testComplexOutfitChange();
  results.backgroundChange = await testBackgroundChange();
  results.apiParameters = await testApiParameters();
  
  // 输出测试总结
  console.log('\n' + '='.repeat(50));
  console.log('📊 测试结果总结:');
  console.log('='.repeat(50));
  console.log(`基础换装生成: ${results.basicOutfit ? '✅ 支持' : '❌ 不支持'}`);
  console.log(`复杂换装场景: ${results.complexOutfit ? '✅ 支持' : '❌ 不支持'}`);
  console.log(`背景替换功能: ${results.backgroundChange ? '✅ 支持' : '❌ 不支持'}`);
  console.log(`API参数测试: ${results.apiParameters ? '✅ 支持' : '❌ 不支持'}`);
  
  // 给出建议
  console.log('\n💡 建议:');
  if (results.basicOutfit) {
    console.log('🎉 ARK API完全支持换装功能！可以开始产品开发');
    console.log('📋 下一步: 更新PRD文档，开始前端开发');
  } else {
    console.log('❌ API测试失败，请检查API密钥和网络连接');
  }
}

// 运行测试
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = {
  testBasicOutfitChange,
  testComplexOutfitChange,
  testBackgroundChange,
  testApiParameters,
  runTests
};
