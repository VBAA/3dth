/**
 * 主入口文件 - 整合所有模块
 */

import { SceneManager } from './SceneManager.js';
import { ModelLoader } from './ModelLoader.js';
import { MaterialManager } from './MaterialManager.js';
import { PickingManager } from './PickingManager.js';
import { UIController } from './UIController.js';

class App {
    constructor() {
        // 初始化各个模块
        this.sceneManager = null;
        this.modelLoader = null;
        this.materialManager = null;
        this.pickingManager = null;
        this.uiController = null;
        this.boundingInfo = null; // 保存模型包围盒信息

        this.init();
    }

    /**
     * 初始化应用
     */
    async init() {
        try {
            // 1. 初始化场景管理器
            const container = document.getElementById('canvas-container');
            this.sceneManager = new SceneManager(container);
            console.log('✓ 场景初始化完成');

            // 2. 初始化材质管理器
            this.materialManager = new MaterialManager();
            console.log('✓ 材质管理器初始化完成');

            // 3. 初始化UI控制器
            this.uiController = new UIController(this.materialManager);
            console.log('✓ UI控制器初始化完成');

            // 4. 初始化拾取管理器
            this.pickingManager = new PickingManager(
                this.sceneManager.getCamera(),
                this.sceneManager.getScene(),
                this.sceneManager.renderer.domElement
            );
            console.log('✓ 拾取管理器初始化完成');

            // 5. 设置拾取回调
            this.pickingManager.setOnObjectClick((object) => {
                this.onObjectPicked(object);
            });

            // 6. 设置重置按钮回调
            this.uiController.setResetCallback(() => {
                // 如果有包围盒信息,恢复到自适应位置,否则使用默认位置
                if (this.boundingInfo) {
                    this.sceneManager.fitCameraToModel(this.boundingInfo);
                } else {
                    this.sceneManager.resetCamera();
                }
            });

            // 7. 加载模型
            await this.loadModel();

            console.log('✓ 应用初始化完成');
        } catch (error) {
            console.error('应用初始化失败:', error);
            this.uiController.showError('应用初始化失败: ' + error.message);
        }
    }

    /**
     * 加载模型
     */
    async loadModel() {
        try {
            // 创建模型加载器
            this.modelLoader = new ModelLoader();

            // 加载模型,获取模型和包围盒信息
            const { model, boundingInfo } = await this.modelLoader.load(
                'model.glb',
                (progress) => {
                    this.uiController.updateProgress(progress);
                }
            );

            // 添加模型到场景
            this.sceneManager.addToScene(model);

            // 保存包围盒信息
            this.boundingInfo = boundingInfo;

            // 根据模型尺寸自动调整相机位置和控制器目标
            this.sceneManager.fitCameraToModel(boundingInfo);

            // 设置可交互物体
            const interactiveMeshes = this.modelLoader.getInteractiveMeshes();
            this.pickingManager.setInteractiveObjects(interactiveMeshes);

            // 隐藏加载屏幕
            this.uiController.hideLoadingScreen();

            console.log('✓ 模型加载完成');
        } catch (error) {
            console.error('模型加载失败:', error);
            this.uiController.hideLoadingScreen();
            this.uiController.showError('模型加载失败,请检查model.glb文件是否存在');
        }
    }

    /**
     * 物体被选中时的回调
     */
    onObjectPicked(object) {
        // 设置材质管理器的选中物体
        this.materialManager.setSelectedObject(object);

        // 获取中文名称
        const chineseName = this.modelLoader.getChineseName(object);

        // 显示材质面板，显示中文名称
        this.uiController.showMaterialPanel(chineseName);

        console.log('物体已选中:', chineseName, '原始名称:', object.name);
    }
}

// 页面加载完成后启动应用
window.addEventListener('DOMContentLoaded', () => {
    new App();
});
