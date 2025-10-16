const express = require('express');
const router = express.Router();
const { generateOutfit } = require('../services/arkOutfitService');

router.post('/generate', async (req, res) => {
  try {
    // 支持 URL 或 dataURL(Base64) 输入
    const {
      personImageUrl,
      personImage, // dataURL 或 URL
      clothingImageUrls,
      clothingImages, // dataURL或URL数组
      description,
      background,
      size
    } = req.body || {};

    const finalPerson = personImage || personImageUrl;
    const finalClothes = (clothingImages && clothingImages.length ? clothingImages : clothingImageUrls) || [];

    if (!finalPerson || !Array.isArray(finalClothes) || finalClothes.length === 0 || !description) {
      return res.status(400).json({ code: 400, message: '参数错误：请提供personImage/clothingImages/description' });
    }

    const result = await generateOutfit({ personImage: finalPerson, clothingImages: finalClothes, description, background, size: size || '2K' });

    if (result.success) {
      return res.json({ code: 200, message: '生成成功', data: { imageUrl: result.imageUrl, generatedAt: result.generatedAt } });
    }

    return res.status(500).json({ code: 500, message: result.error || '生成失败', shouldRefund: true });
  } catch (err) {
    console.error('Generate error:', err);
    return res.status(500).json({ code: 500, message: '服务器错误', shouldRefund: true });
  }
});

module.exports = router;


