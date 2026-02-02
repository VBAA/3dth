# 家装选配可视化系统

基于 Three.js 开发的 Web 端家装材质选配可视化工具,支持 GLTF/GLB 模型加载和实时材质替换。

## 📁 项目结构

```
家装可视化/
├── index.html              # 主页面
├── model.glb               # 3D模型文件
├── README.md               # 项目说明文档
├── 需求.md                 # 需求文档
├── css/
│   └── main.css           # 主样式文件
└── js/
    ├── main.js            # 主入口文件
    ├── SceneManager.js    # 场景管理器
    ├── ModelLoader.js     # 模型加载器
    ├── MaterialManager.js # 材质管理器
    ├── PickingManager.js  # 拾取管理器
    └── UIController.js    # UI控制器
```

## ✨ 核心功能

### 已实现功能 (MVP)
- ✅ **模型加载**: 支持 GLTF/GLB 格式模型加载
- ✅ **加载进度**: 实时显示模型加载进度
- ✅ **交互控制**: 支持旋转、缩放、平移查看模型
- ✅ **射线拾取**: 点击选中家具部件
- ✅ **材质替换**: 实时预览和应用12种预设材质
- ✅ **移动端优化**: 支持触摸操作和响应式布局
- ✅ **浅色主题**: 简约现代的UI设计

### 预设材质库
1. 原木色 - 温暖自然
2. 深棕色 - 沉稳大气
3. 白色 - 简约纯净
4. 黑色 - 现代时尚
5. 灰色 - 中性百搭
6. 米色 - 柔和舒适
7. 浅蓝 - 清新淡雅
8. 薄荷绿 - 活力清爽
9. 珊瑚粉 - 温馨浪漫
10. 深灰 - 高级质感
11. 金色 - 奢华典雅
12. 银色 - 科技感

## 🚀 使用方法

### 1. 本地运行

由于浏览器的 CORS 安全策略,需要通过本地服务器运行:

**方法一: 使用 Python (推荐)**
```bash
# Python 3
python -m http.server 8000

# 访问: http://localhost:8000
```

**方法二: 使用 Node.js**
```bash
# 安装 http-server
npm install -g http-server

# 运行
http-server -p 8000

# 访问: http://localhost:8000
```

**方法三: 使用 VS Code Live Server 插件**
- 安装 Live Server 插件
- 右键 `index.html` → "Open with Live Server"

### 2. 操作说明

#### PC端
- **旋转视图**: 鼠标左键拖拽
- **缩放视图**: 鼠标滚轮
- **平移视图**: 鼠标右键拖拽
- **选中物体**: 鼠标左键点击家具部件
- **更换材质**: 在弹出的材质面板中选择颜色
- **重置视图**: 点击右上角重置按钮

#### 移动端
- **旋转视图**: 单指滑动
- **缩放视图**: 双指捏合
- **平移视图**: 双指滑动
- **选中物体**: 点击家具部件
- **更换材质**: 在底部弹出的材质面板中选择颜色

## 🛠️ 技术栈

- **核心引擎**: Three.js v0.170.0
- **开发语言**: 原生 JavaScript (ES6 Modules)
- **样式**: 原生 CSS3
- **模型格式**: GLTF/GLB
- **浏览器支持**: 现代浏览器 (Chrome, Firefox, Safari, Edge)

## 📱 移动端优化

- 响应式布局设计
- 触摸事件优化
- 性能优化 (限制像素比)
- 底部抽屉式材质面板
- 平滑滚动支持

## 🎨 设计特点

- **浅色主题**: 清爽简约的视觉风格
- **现代UI**: 圆角、阴影、渐变等现代设计元素
- **流畅动画**: 平滑的过渡效果
- **直观交互**: 简单易用的操作流程

## 📝 代码结构说明

### SceneManager.js
负责 Three.js 场景的初始化和管理:
- 场景、相机、渲染器创建
- 轨道控制器配置
- 光照系统设置
- 渲染循环管理

### ModelLoader.js
负责 GLTF/GLB 模型的加载:
- 异步模型加载
- 加载进度回调
- 模型自动居中和缩放
- 阴影和材质预处理

### MaterialManager.js
负责材质的创建和管理:
- 预设材质库
- 材质应用和替换
- 原始材质保存和恢复

### PickingManager.js
负责 3D 物体的射线拾取:
- Raycaster 射线检测
- 鼠标/触摸事件处理
- 物体选中状态管理

### UIController.js
负责用户界面的交互:
- 加载进度显示
- 材质面板控制
- 用户操作反馈

### main.js
应用主入口,整合所有模块:
- 模块初始化
- 模块间通信
- 事件流程控制

## 🔧 自定义配置

### 修改材质库
编辑 `js/MaterialManager.js` 中的 `createMaterialLibrary()` 方法:

```javascript
{
    name: '自定义名称',
    color: 0xRRGGBB,      // 十六进制颜色
    roughness: 0.0-1.0,   // 粗糙度
    metalness: 0.0-1.0    // 金属度
}
```

### 调整相机位置
编辑 `js/SceneManager.js` 中的相机初始位置:

```javascript
this.camera.position.set(x, y, z);
```

### 修改光照
编辑 `js/SceneManager.js` 中的 `setupLights()` 方法。

## 📄 许可证

本项目仅供学习和参考使用。

## 🤝 贡献

欢迎提出问题和改进建议!

---

**开发日期**: 2026-02-02  
**Three.js 版本**: 0.170.0
