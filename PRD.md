# AI 换装工作室 - 产品需求文档 (PRD)

**版本**: V1.0 MVP  
**创建日期**: 2025-10-16  
**最后更新**: 2025-10-16  
**产品负责人**: 首席产品设计师  

---

## 📋 目录
1. [产品路线图](#产品路线图)
2. [MVP原型设计](#mvp原型设计)
3. [架构设计蓝图](#架构设计蓝图)
4. [技术实现规范](#技术实现规范)
5. [验收标准](#验收标准)

---

## 🎯 产品路线图

### 一、核心目标 (Mission)
**"让电商换装变得简单高效 - 一键实现AI虚拟试衣，保持人物特征与服饰细节的完美结合"**

### 二、用户画像 (Persona)

#### 主要用户群体
- **年龄**: 20-50岁
- **职业**: 电商从业者、服装店主、平面设计师、社交媒体运营
- **使用场景**: 需要快速生成模特试穿效果图，用于商品展示、广告投放、社交媒体营销

#### 核心痛点
1. 实体拍摄成本高（模特费、场地费、摄影师）
2. 更换模特或服饰需要重新拍摄，效率低下
3. 无法快速测试不同搭配方案
4. 缺乏技术能力，无法使用复杂的PS工具

#### 用户期待
- 10秒内生成高质量换装图
- 保持人物特征和服饰细节
- 操作简单，无需学习成本
- 支持多种服饰组合搭配

---

### 三、V1: 最小可行产品 (MVP) 功能清单

#### 3.1 图片上传模块 ✅
- 上传1张人物照片（支持全身/半身/局部/头像）
- 上传多张服饰图片（最多5张，平铺图/模特图均可）
- 支持PNG/JPG格式
- **文件大小限制**：
  - 人物照片：≤100MB（自动压缩至≤10MB）
  - 服饰图片：单张≤20MB（自动压缩至≤5MB）
- 图片预览与自动编号显示（图1、图2、图3...）
- 单独删除/替换已上传图片
- 上传进度条显示

#### 3.2 描述输入模块 ✅
- 文本输入框（支持复杂描述，限制200字）
- 智能引用已上传图片编号
- 示例："把图2的红色连衣裙和图3的白色运动鞋穿在图1的人物上"
- 可选背景描述："在海边场景拍摄"
- 字符数实时提示

#### 3.3 图片生成模块 ✅
- 点击生成按钮，显示加载状态（预计10秒）
- 调用火山引擎ARK API进行AI换装
- 生成失败自动重试机制（最多3次）
- 超时控制（30秒）
- 错误提示友好化（网络错误、API错误等）

#### 3.4 结果展示模块 ✅
- 高清图片预览（支持点击放大查看）
- **"重新生成"按钮**：保持原描述，生成不同姿势/表情
- **"下载图片"按钮**：下载PNG格式高清图
- 显示本次生成消耗的次数

#### 3.5 使用限制模块 ✅
- 每天5次免费生成（基于浏览器LocalStorage）
- 剩余次数显示（实时更新）
- 次数用尽提示（明日凌晨0点自动重置）
- 失败自动退还次数
- 重新生成不额外消耗次数（同一次生成允许多次重试）

#### 3.6 响应式设计 ✅
- PC端大屏优化（并排展示、拖拽上传）
- **移动端适配**（手机相册选择、垂直布局）
- 平板端适配

#### 3.7 性能优化 ✅
- 客户端图片自动压缩（降低上传时间）
- 生成进度实时反馈
- 关键操作防抖处理（防止重复点击）

---

### 四、V2 及以后版本 (Future Releases)

#### V2.0 - 用户体系与数据管理 🚀
- 用户账号系统（手机号/邮箱注册登录）
- 历史记录管理（查看/搜索/删除历史生成）
- 作品集功能（收藏喜欢的生成结果）
- 分享链接生成（生成可分享的URL）
- 社交媒体一键分享（微信、微博、小红书）

#### V2.1 - 高级编辑功能 🚀
- 局部重绘（只修改某个区域）
- 背景智能替换（一键换背景，保留人物）
- 风格滤镜（复古、时尚、街拍、杂志风）
- 批量生成（同一人物 + 多套服饰批量处理）

#### V2.2 - 商业化功能 🚀
- 付费套餐（按次付费/月度订阅/年费会员）
- 高清无水印下载
- 商用授权证书
- API接口开放（对接电商平台）

#### V3.0 - AI能力升级 🚀
- 视频换装（生成动态展示视频）
- 3D试衣效果
- 智能推荐搭配（AI建议最佳组合）
- 语音描述输入

---

### 五、关键业务逻辑 (Business Rules)

#### 5.1 图片处理规则
| 项目 | 规则 |
|------|------|
| 人物图片 | 单张，原始≤100MB，压缩后≤10MB，长边≤2048px |
| 服饰图片 | 最多5张，单张原始≤20MB，压缩后≤5MB，长边≤1536px |
| 支持格式 | PNG, JPG/JPEG |
| 自动编号 | 按上传顺序分配"图1、图2、图3..." |
| 背景处理 | 默认保留原背景；如描述包含背景关键词则生成新背景 |

#### 5.2 生成逻辑
1. **描述解析**：提取图片引用 + 服饰类型 + 背景需求
2. **API调用**：将人物图、服饰图数组、描述发送给火山引擎ARK API
3. **生成时间**：预计10秒，超过30秒视为超时
4. **失败重试**：自动重试最多3次，仍失败则提示用户手动重试

#### 5.3 次数计费规则
| 规则项 | 说明 |
|--------|------|
| 初始配额 | 每天5次，凌晨0点重置 |
| 扣除时机 | 点击"生成"按钮时立即扣除1次 |
| 退还条件 | 生成失败（API错误、网络错误、超时） |
| 重新生成 | 不额外扣除次数（同一组图片可无限重试） |
| 存储方式 | LocalStorage，键名：`dailyQuota_YYYYMMDD` |

#### 5.4 错误处理
| 错误类型 | 处理方式 | 是否退还次数 |
|---------|---------|-------------|
| 网络超时 | 提示重试 | ✅ 退还 |
| API错误 | 显示错误信息 | ✅ 退还 |
| 图片格式错误 | 上传时拦截 | ❌ 未消耗 |
| 文件过大 | 上传时拦截 | ❌ 未消耗 |
| 次数用尽 | 禁用生成按钮 | ❌ 未消耗 |
| 描述为空 | 提示必填 | ❌ 未消耗 |

---

### 六、数据契约 (Data Contract)

#### 6.1 前端数据结构

```javascript
// 上传的图片对象
{
  id: "img_001",              // 图片唯一ID
  file: File,                 // 原始文件对象
  type: "person" | "clothing", // 图片类型
  preview: "data:image/png...", // Base64预览
  order: 1,                   // 显示编号（图1、图2...）
  size: 1024000,              // 文件大小（字节）
  compressed: true            // 是否已压缩
}

// 生成请求数据
{
  personImage: "base64_string",           // 人物图片（Base64）
  clothingImages: ["base64_1", "base64_2"], // 服饰图片数组
  description: "把图2的连衣裙和图3的鞋子穿在图1上",
  background: "在海边"  // 可选
}

// 生成结果数据
{
  success: true,
  resultImage: "https://cdn.xxx/result.png",
  generatedAt: "2025-10-16T10:30:00Z",
  remainingQuota: 4
}

// 使用次数数据（LocalStorage）
{
  date: "2025-10-16",
  used: 1,
  total: 5,
  history: [
    { time: "10:30:00", success: true },
    { time: "10:35:00", success: false, refunded: true }
  ]
}
```

#### 6.2 API接口定义

**POST /api/generate**
```json
// Request
{
  "personImage": "base64_encoded_string",
  "clothingImages": ["base64_1", "base64_2"],
  "description": "把图2的红色连衣裙穿在图1上",
  "background": "在咖啡厅场景"  // 可选
}

// Response (Success)
{
  "code": 200,
  "message": "生成成功",
  "data": {
    "imageUrl": "https://cdn.example.com/result_xxx.png",
    "generatedAt": "2025-10-16T10:30:00Z"
  }
}

// Response (Error)
{
  "code": 500,
  "message": "生成失败：API超时",
  "shouldRefund": true
}
```

---

## 🎨 MVP原型设计

**设计方案：极简主义 - 单栏流式布局**

### 设计理念
- ✨ 单栏垂直布局，从上到下自然流动
- ✨ 移动端友好，无需左右滚动
- ✨ 视觉焦点清晰，一步步引导用户完成
- ✨ 适合首次使用的小白用户

### 原型图

```
┌─────────────────────────────────────────────────────────────┐
│  🎨 AI 换装工作室                    今日剩余: 5/5 次  ⚙️   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  📤 上传图片                                           │  │
│  │                                                         │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  │  │
│  │  │   📷    │  │   👗    │  │   👟    │  │   🎩    │  │  │
│  │  │         │  │         │  │         │  │         │  │  │
│  │  │  人物   │  │  服饰1  │  │  服饰2  │  │  服饰3  │  │  │
│  │  │  点击   │  │  点击   │  │  点击   │  │  点击   │  │  │
│  │  │  上传   │  │  添加   │  │  添加   │  │  添加   │  │  │
│  │  │         │  │         │  │         │  │         │  │  │
│  │  │  (必选) │  │  [×]    │  │  [×]    │  │  [×]    │  │  │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘  │  │
│  │                                                         │  │
│  │  支持: 全身/半身/局部照片 | PNG/JPG | 最多5张服饰    │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  ✏️  描述你的换装想法                                  │  │
│  │  ┌───────────────────────────────────────────────────┐│  │
│  │  │ 例如: 把图2的红色连衣裙和图3的白色运动鞋穿在图1  ││  │
│  │  │ 上,背景改成在海边拍摄的场景                       ││  │
│  │  │                                                     ││  │
│  │  │                                                     ││  │
│  │  └───────────────────────────────────────────────────┘│  │
│  │  💡 提示: 引用图片请使用"图1、图2、图3"               │  │
│  │                                         125/200 字      │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
│              ┌───────────────────────────┐                   │
│              │  🎨 开始生成 (约10秒)     │                   │
│              └───────────────────────────┘                   │
│                                                               │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  🖼️  生成结果                                          │  │
│  │                                                         │  │
│  │            ┌─────────────────────────┐                 │  │
│  │            │                         │                 │  │
│  │            │                         │                 │  │
│  │            │     生成的图片显示区     │                 │  │
│  │            │                         │                 │  │
│  │            │                         │                 │  │
│  │            └─────────────────────────┘                 │  │
│  │                                                         │  │
│  │       [ 🔄 重新生成 ]     [ 💾 下载图片 ]              │  │
│  │                                                         │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

### 移动端适配示例

```
┌─────────────────────┐
│  🎨 AI 换装工作室   │
│  今日剩余: 5/5 ⚙️  │
├─────────────────────┤
│                     │
│  📤 上传图片        │
│                     │
│  ┌───────────────┐ │
│  │     📷       │ │
│  │   人物照片    │ │
│  │   点击上传    │ │
│  └───────────────┘ │
│                     │
│  ┌──────┐  ┌──────┐│
│  │ 👗  │  │ 👟  ││
│  │服饰1 │  │服饰2 ││
│  └──────┘  └──────┘│
│  [+ 添加服饰]       │
│                     │
├─────────────────────┤
│  ✏️ 描述换装想法    │
│  ┌─────────────────┐│
│  │把图2的连衣裙和  ││
│  │图3的鞋子穿在图1 ││
│  │上              ││
│  └─────────────────┘│
│           50/200 字 │
│                     │
│  ┌─────────────────┐│
│  │  🎨 开始生成    ││
│  └─────────────────┘│
│                     │
├─────────────────────┤
│  🖼️ 生成结果       │
│  ┌─────────────────┐│
│  │                 ││
│  │   生成的图片    ││
│  │                 ││
│  └─────────────────┘│
│                     │
│  [ 🔄 重新生成 ]   │
│  [ 💾 下载图片 ]   │
│                     │
└─────────────────────┘
```

### UI规范

#### 色彩方案
- **主色调**: #4F46E5 (Indigo) - 按钮、强调元素
- **辅助色**: #10B981 (Green) - 成功状态
- **警告色**: #EF4444 (Red) - 错误提示
- **中性色**: #6B7280 (Gray) - 文字、边框
- **背景色**: #F9FAFB (Light Gray) - 页面背景

#### 字体规范
- **标题**: 24px, 加粗
- **副标题**: 18px, 加粗
- **正文**: 16px, 常规
- **提示文字**: 14px, 灰色

#### 间距规范
- **组件间距**: 32px
- **内部间距**: 16px
- **按钮内边距**: 12px 24px

---

## 🏗️ 架构设计蓝图

### 一、技术栈选型

#### 前端技术
| 技术 | 选型 | 版本 |
|------|------|------|
| 框架 | React | 18.2+ |
| 构建工具 | Vite | 4.0+ |
| 状态管理 | React Hooks | - |
| HTTP客户端 | Axios | 1.6+ |
| 图片压缩 | browser-image-compression | 2.0+ |
| UI组件 | 原生CSS | - |

#### 后端技术
| 技术 | 选型 | 版本 |
|------|------|------|
| 运行时 | Node.js | 18+ |
| 框架 | Express.js | 4.18+ |
| 文件上传 | Multer | 1.4+ |
| HTTP客户端 | Axios | 1.6+ |
| 图片存储 | 本地文件系统 | - |

#### 部署方案
| 环节 | 方案 |
|------|------|
| 前端 | Vercel / Netlify |
| 后端 | Railway / Render |
| 域名 | 自定义域名 |

### 二、系统架构图

```
┌─────────────────────────────────────────────────────┐
│                     用户浏览器                       │
│  ┌──────────────────────────────────────────────┐  │
│  │         React 前端应用 (Vite构建)            │  │
│  │  ┌──────────┐  ┌──────────┐  ┌───────────┐  │  │
│  │  │图片上传  │  │描述输入  │  │结果展示   │  │  │
│  │  │组件      │  │组件      │  │组件       │  │  │
│  │  └────┬─────┘  └────┬─────┘  └─────┬─────┘  │  │
│  │       │             │               │        │  │
│  │  ┌────┴─────────────┴───────────────┴─────┐  │  │
│  │  │      图片压缩器 + 配额管理器           │  │  │
│  │  │  (browser-image-compression + LS)      │  │  │
│  │  └────────────────┬───────────────────────┘  │  │
│  └───────────────────┼──────────────────────────┘  │
└────────────────────┼─────────────────────────────┘
                     │ HTTPS/JSON
                     ▼
┌─────────────────────────────────────────────────────┐
│              后端服务 (Express.js)                   │
│  ┌──────────────────────────────────────────────┐  │
│  │  API路由层                                    │  │
│  │  ┌──────────────┐  ┌──────────────────────┐  │  │
│  │  │ POST /api/   │  │ GET /api/health      │  │  │
│  │  │   generate   │  │ (健康检查)            │  │  │
│  │  └──────┬───────┘  └──────────────────────┘  │  │
│  └─────────┼──────────────────────────────────────┘  │
│            │                                         │
│  ┌─────────▼─────────────────────────────────────┐  │
│  │  业务逻辑层                                    │  │
│  │  - 参数验证                                    │  │
│  │  - 图片处理                                    │  │
│  │  - Seedream API调用封装                       │  │
│  │  - 错误处理                                    │  │
│  └─────────┬─────────────────────────────────────┘  │
└────────────┼─────────────────────────────────────────┘
             │ HTTPS/JSON
             ▼
┌─────────────────────────────────────────────────────┐
│           Seedream API (第三方AI服务)               │
│  - 虚拟试衣/换装模型                                 │
│  - 返回生成的图片URL                                 │
└─────────────────────────────────────────────────────┘
```

### 三、核心流程图

#### 3.1 完整业务流程

```mermaid
flowchart TD
    Start([用户访问页面]) --> CheckQuota{检查今日配额}
    CheckQuota -->|有剩余| ShowUI[显示上传界面]
    CheckQuota -->|已用完| ShowLimit[显示限制提示]
    
    ShowUI --> Upload1[上传人物照片]
    Upload1 --> Validate1{验证文件}
    Validate1 -->|失败| Error1[提示错误]
    Validate1 -->|成功| Compress1[自动压缩至≤10MB]
    
    Compress1 --> Upload2[上传服饰图片]
    Upload2 --> Validate2{验证文件}
    Validate2 -->|失败| Error2[提示错误]
    Validate2 -->|成功| Compress2[自动压缩至≤5MB]
    
    Compress2 --> Input[输入描述文本]
    Input --> Generate[点击生成按钮]
    
    Generate --> Deduct[扣除1次配额]
    Deduct --> CallAPI[调用后端API]
    CallAPI --> Seedream[Seedream AI处理]
    
    Seedream --> Wait{等待响应}
    Wait -->|超时30s| Timeout[超时错误]
    Wait -->|失败| APIError[API错误]
    Wait -->|成功| Result[显示生成结果]
    
    Timeout --> Refund[退还配额]
    APIError --> Refund
    Refund --> Retry[显示重试按钮]
    
    Result --> Action{用户操作}
    Action -->|下载| Download[下载PNG]
    Action -->|重新生成| Regenerate[保持描述重新生成]
    
    Regenerate --> Seedream
    Download --> End([结束])
```

#### 3.2 图片压缩流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Upload as 上传组件
    participant Validator as 验证器
    participant Compressor as 压缩器
    participant State as 状态管理
    
    User->>Upload: 选择图片
    Upload->>Validator: 验证文件
    
    alt 格式不支持
        Validator->>User: 提示"仅支持PNG/JPG"
    else 文件过大
        Validator->>User: 提示"文件超出限制"
    else 验证通过
        Validator->>Compressor: 传递文件
        Compressor->>User: 显示"正在优化..."
        Compressor->>Compressor: 等比缩放+质量调整
        Compressor->>State: 保存压缩后文件
        State->>User: 显示预览图+编号
    end
```

#### 3.3 配额管理流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant App as 应用
    participant LS as LocalStorage
    
    User->>App: 访问页面
    App->>LS: 读取配额数据
    
    alt 首次访问
        LS-->>App: 无数据
        App->>LS: 初始化{used:0, total:5}
    else 非首次访问
        LS-->>App: {used:2, total:5}
    end
    
    App->>User: 显示"剩余3次"
    
    User->>App: 点击生成
    App->>LS: used += 1
    App->>User: 更新为"剩余2次"
    
    alt 生成成功
        App->>User: 展示结果
    else 生成失败
        App->>LS: used -= 1
        App->>User: 更新为"剩余3次"
    end
```

### 四、目录结构

```
project-root/
├── frontend/                    # 前端项目
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── App.jsx              # 主应用
│   │   ├── main.jsx             # 入口文件
│   │   ├── components/          # 组件目录
│   │   │   ├── Header.jsx
│   │   │   ├── UploadSection.jsx
│   │   │   ├── PersonUploader.jsx
│   │   │   ├── ClothingUploader.jsx
│   │   │   ├── DescriptionInput.jsx
│   │   │   ├── GenerateButton.jsx
│   │   │   ├── ResultDisplay.jsx
│   │   │   └── QuotaIndicator.jsx
│   │   ├── utils/               # 工具函数
│   │   │   ├── imageCompressor.js
│   │   │   ├── quotaManager.js
│   │   │   ├── validator.js
│   │   │   └── apiClient.js
│   │   ├── hooks/               # 自定义Hooks
│   │   │   ├── useQuota.js
│   │   │   ├── useImageUpload.js
│   │   │   └── useGenerate.js
│   │   └── styles/
│   │       └── main.css
│   ├── package.json
│   └── vite.config.js
│
├── backend/                     # 后端项目
│   ├── src/
│   │   ├── server.js            # 服务器入口
│   │   ├── routes/
│   │   │   └── generateRoute.js # 生成API路由
│   │   ├── services/
│   │   │   └── arkOutfitService.js # ARK API集成
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   └── validator.js
│   │   └── utils/
│   │       └── imageUtil.js
│   ├── uploads/                 # 临时上传目录
│   ├── package.json
│   └── .env.example
│
├── PRD.md                       # 本文档
└── README.md                    # 项目说明
```

### 五、核心代码示例

#### 5.1 图片压缩工具 (imageCompressor.js)

```javascript
import imageCompression from 'browser-image-compression';

/**
 * 压缩图片
 * @param {File} file - 原始文件
 * @param {string} type - 图片类型 'person' | 'clothing'
 * @returns {Promise<File>} 压缩后的文件
 */
export async function compressImage(file, type) {
  const options = {
    maxSizeMB: type === 'person' ? 10 : 5,
    maxWidthOrHeight: type === 'person' ? 2048 : 1536,
    useWebWorker: true,
    fileType: 'image/jpeg'
  };
  
  try {
    const compressedFile = await imageCompression(file, options);
    console.log(`压缩完成: ${(file.size/1024/1024).toFixed(2)}MB → ${(compressedFile.size/1024/1024).toFixed(2)}MB`);
    return compressedFile;
  } catch (error) {
    console.error('压缩失败:', error);
    throw new Error('图片压缩失败，请重试');
  }
}

/**
 * 文件转Base64
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

#### 5.2 配额管理器 (quotaManager.js)

```javascript
const DAILY_QUOTA = 5;

/**
 * 获取今日配额键名
 */
function getQuotaKey() {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  return `dailyQuota_${today}`;
}

/**
 * 获取剩余次数
 */
export function getRemaining() {
  const key = getQuotaKey();
  const data = JSON.parse(localStorage.getItem(key) || '{"used":0}');
  return Math.max(0, DAILY_QUOTA - data.used);
}

/**
 * 消耗1次配额
 */
export function consume() {
  const key = getQuotaKey();
  const data = JSON.parse(localStorage.getItem(key) || '{"used":0}');
  data.used += 1;
  data.history = data.history || [];
  data.history.push({ time: new Date().toISOString(), action: 'consume' });
  localStorage.setItem(key, JSON.stringify(data));
}

/**
 * 退还1次配额
 */
export function refund() {
  const key = getQuotaKey();
  const data = JSON.parse(localStorage.getItem(key) || '{"used":0}');
  data.used = Math.max(0, data.used - 1);
  data.history = data.history || [];
  data.history.push({ time: new Date().toISOString(), action: 'refund' });
  localStorage.setItem(key, JSON.stringify(data));
}

/**
 * 检查是否还有配额
 */
export function hasQuota() {
  return getRemaining() > 0;
}
```

#### 5.3 API客户端 (apiClient.js)

```javascript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60秒超时
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * 生成换装图片
 */
export async function generateImage(data) {
  try {
    const response = await client.post('/generate', data);
    return {
      success: true,
      imageUrl: response.data.data.imageUrl,
      generatedAt: response.data.data.generatedAt
    };
  } catch (error) {
    console.error('API调用失败:', error);
    return {
      success: false,
      message: error.response?.data?.message || '生成失败，请重试',
      shouldRefund: true
    };
  }
}

/**
 * 健康检查
 */
export async function healthCheck() {
  try {
    const response = await client.get('/health');
    return response.data.status === 'ok';
  } catch {
    return false;
  }
}
```

#### 5.4 后端API路由 (backend/src/routes/generateRoute.js)

```javascript
const express = require('express');
const router = express.Router();
const arkOutfitService = require('../services/arkOutfitService');

router.post('/generate', async (req, res) => {
  try {
    const { personImage, clothingImages, description, background } = req.body;
    
    // 参数验证
    if (!personImage || !clothingImages || !description) {
      return res.status(400).json({
        code: 400,
        message: '缺少必要参数'
      });
    }
    
    // 调用ARK API
    const result = await arkOutfitService.generateOutfit({
      personImageUrl: personImage,
      clothingImageUrls: clothingImages,
      description,
      background
    });
    
    if (result.success) {
      res.json({
        code: 200,
        message: '生成成功',
        data: {
          imageUrl: result.imageUrl,
          generatedAt: new Date().toISOString()
        }
      });
    } else {
      res.status(500).json({
        code: 500,
        message: result.error || '生成失败',
        shouldRefund: true
      });
    }
  } catch (error) {
    console.error('生成失败:', error);
    res.status(500).json({
      code: 500,
      message: 'API内部错误',
      shouldRefund: true
    });
  }
});

module.exports = router;
```

#### 5.5 ARK API服务封装 (backend/src/services/arkOutfitService.js)

```javascript
const ArkOutfitService = require('./arkOutfitService');

const arkService = new ArkOutfitService();

/**
 * 调用ARK换装API
 */
async function generateOutfit({ personImageUrl, clothingImageUrls, description, background }) {
  try {
    // 参数验证
    const validation = arkService.validateInput({
      personImageUrl,
      clothingImageUrls,
      description
    });
    
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error
      };
    }
    
    // 调用ARK API
    const result = await arkService.generateOutfit({
      personImageUrl,
      clothingImageUrls,
      description,
      background,
      size: '2K'
    });
    
    return result;
  } catch (error) {
    console.error('ARK API调用失败:', error);
    return {
      success: false,
      error: 'API调用失败，请重试'
    };
  }
}

module.exports = { generateOutfit };
```

### 六、技术风险与应对

| 风险项 | 风险等级 | 应对措施 |
|--------|---------|---------|
| ARK API兼容性 | ⚠️ 高 | 优先完成API对接测试；准备备用方案（Stable Diffusion） |
| 大文件上传性能 | ⚠️ 中 | 前端压缩+进度显示；提示用户优化图片大小 |
| 浏览器兼容性 | ⚠️ 低 | 最低支持Chrome 90+；显示升级提示 |
| 移动端内存限制 | ⚠️ 中 | 移动端额外限制50MB；分步压缩 |
| 配额绕过 | ⚠️ 低 | MVP接受此风险；V2加后端限流 |

---

## ✅ 验收标准

### 功能验收

#### 1. 图片上传 ✅
- [ ] 支持点击上传PNG/JPG格式图片
- [ ] 支持拖拽上传图片
- [ ] 人物图限制≤100MB，服饰图限制≤20MB
- [ ] 超出大小显示明确错误提示
- [ ] 自动压缩至人物≤10MB，服饰≤5MB
- [ ] 显示上传进度条（大文件）
- [ ] 图片自动编号（图1、图2...）
- [ ] 可删除已上传图片
- [ ] 最多上传5张服饰图片

#### 2. 描述输入 ✅
- [ ] 文本框限制200字
- [ ] 实时显示字符数
- [ ] 提示引用格式（"图1、图2"）
- [ ] 支持输入背景描述

#### 3. 图片生成 ✅
- [ ] 点击生成按钮立即扣除1次配额
- [ ] 显示加载动画（约10秒）
- [ ] 超时30秒自动提示错误
- [ ] 生成失败自动退还配额
- [ ] 生成成功展示高清结果图

#### 4. 结果展示 ✅
- [ ] 图片可点击放大查看
- [ ] "下载图片"按钮下载PNG格式
- [ ] "重新生成"按钮不扣除额外配额
- [ ] 显示本次消耗的次数

#### 5. 配额管理 ✅
- [ ] 页面顶部实时显示剩余次数
- [ ] 每天5次配额
- [ ] 凌晨0点自动重置
- [ ] 配额用尽时禁用生成按钮
- [ ] 失败自动退还次数

#### 6. 响应式设计 ✅
- [ ] PC端（≥1024px）布局正常
- [ ] 平板端（768-1023px）布局正常
- [ ] 手机端（<768px）布局正常
- [ ] 移动端可调用相册选择图片

### 性能验收

- [ ] 首屏加载时间 < 3秒
- [ ] 图片压缩时间 < 5秒（10MB图片）
- [ ] 生成按钮防抖（避免重复点击）
- [ ] 图片预览加载使用懒加载

### 兼容性验收

- [ ] Chrome 90+ 正常运行
- [ ] Safari 14+ 正常运行
- [ ] Edge 90+ 正常运行
- [ ] iOS Safari 正常运行
- [ ] Android Chrome 正常运行

### 错误处理验收

- [ ] 网络错误显示友好提示
- [ ] API超时显示友好提示
- [ ] 文件格式错误提示明确
- [ ] 文件大小超限提示明确
- [ ] 配额用尽提示明确

---

## 📝 开发建议

### 开发顺序

**第一阶段：基础框架搭建（1-2天）**
1. 初始化前端项目（Vite + React）
2. 初始化后端项目（Express.js）
3. 搭建基础UI布局（静态页面）
4. 实现响应式设计

**第二阶段：核心功能开发（3-4天）**
1. 实现图片上传组件
2. 实现图片压缩功能
3. 实现描述输入组件
4. 实现配额管理器
5. 实现生成按钮逻辑

**第三阶段：API集成（2-3天）**
1. 对接Seedream API
2. 实现后端生成接口
3. 实现错误处理机制
4. 实现重试逻辑

**第四阶段：结果展示（1天）**
1. 实现结果展示组件
2. 实现下载功能
3. 实现重新生成功能

**第五阶段：测试与优化（2-3天）**
1. 功能测试
2. 性能优化
3. 兼容性测试
4. Bug修复

**预计总工期：9-13天**

### 关键注意事项

1. **优先级最高**：先完成Seedream API对接测试，确认可行性
2. **图片压缩**：必须在前端完成，否则上传时间过长
3. **配额管理**：MVP阶段LocalStorage足够，V2再做后端
4. **错误处理**：每个失败场景都要有明确提示
5. **移动端**：从一开始就考虑响应式设计，避免返工

---

## 📞 联系与支持

**产品设计师**: 首席产品设计师  
**文档版本**: V1.0 MVP  
**最后更新**: 2025-10-16

---

## 附录：环境配置示例

### 前端环境变量 (.env)
```bash
VITE_API_URL=http://localhost:3000/api
VITE_MAX_PERSON_SIZE_MB=100
VITE_MAX_CLOTHING_SIZE_MB=20
VITE_DAILY_QUOTA=5
```

### 后端环境变量 (.env)
```bash
PORT=3000
NODE_ENV=production
ARK_API_URL=https://ark.cn-beijing.volces.com/api/v3/images/generations
ARK_API_KEY=your_api_key_here
ARK_MODEL=ep-20251016124720-2rt22
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=104857600
```

---

**文档结束**

🎉 恭喜！MVP产品需求文档已完成。请确认所有内容无误后，即可开始开发工作。祝项目成功！

