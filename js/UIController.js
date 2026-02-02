/**
 * UI控制器 - 负责用户界面的交互逻辑
 */

export class UIController {
    constructor(materialManager) {
        this.materialManager = materialManager;

        // DOM元素
        this.loadingScreen = document.getElementById('loading-screen');
        this.progressFill = document.getElementById('progress-fill');
        this.progressText = document.getElementById('progress-text');
        this.materialPanel = document.getElementById('material-panel');
        this.materialGrid = document.getElementById('material-grid');
        this.selectedObjectName = document.getElementById('selected-object-name');
        this.resetBtn = document.getElementById('reset-btn');
        this.closePanelBtn = document.getElementById('close-panel-btn');

        // 当前选中的材质索引
        this.currentMaterialIndex = -1;

        // 绑定事件
        this.bindEvents();

        // 初始化材质网格
        this.initMaterialGrid();
    }

    /**
     * 绑定UI事件
     */
    bindEvents() {
        // 关闭面板按钮
        this.closePanelBtn.addEventListener('click', () => {
            this.hideMaterialPanel();
        });

        // 点击面板外部关闭(移动端优化)
        this.materialPanel.addEventListener('click', (e) => {
            if (e.target === this.materialPanel) {
                this.hideMaterialPanel();
            }
        });
    }

    /**
     * 初始化材质选择网格
     */
    initMaterialGrid() {
        const materials = this.materialManager.getMaterials();

        this.materialGrid.innerHTML = '';

        materials.forEach((material, index) => {
            const item = document.createElement('div');
            item.className = 'material-item';
            item.style.background = this.materialManager.colorToHex(material.color);
            item.dataset.index = index;

            // 添加材质名称
            const nameLabel = document.createElement('span');
            nameLabel.className = 'material-name';
            nameLabel.textContent = material.name;
            item.appendChild(nameLabel);

            // 点击事件
            item.addEventListener('click', () => {
                this.onMaterialSelect(index);
            });

            this.materialGrid.appendChild(item);
        });
    }

    /**
     * 材质选择事件
     */
    onMaterialSelect(index) {
        const selectedObject = this.materialManager.getSelectedObject();

        if (!selectedObject) {
            console.warn('未选中物体');
            return;
        }

        // 更新选中状态
        this.currentMaterialIndex = index;
        this.updateMaterialSelection();

        // 应用材质
        const materials = this.materialManager.getMaterials();
        this.materialManager.applyMaterial(selectedObject, materials[index]);
    }

    /**
     * 更新材质选择状态
     */
    updateMaterialSelection() {
        const items = this.materialGrid.querySelectorAll('.material-item');
        items.forEach((item, index) => {
            if (index === this.currentMaterialIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    /**
     * 显示材质面板
     */
    showMaterialPanel(objectName) {
        this.selectedObjectName.textContent = `已选中: ${objectName || '未命名物体'}`;
        this.materialPanel.classList.add('active');

        // 重置选中状态
        this.currentMaterialIndex = -1;
        this.updateMaterialSelection();
    }

    /**
     * 隐藏材质面板
     */
    hideMaterialPanel() {
        this.materialPanel.classList.remove('active');
    }

    /**
     * 更新加载进度
     */
    updateProgress(percent) {
        const rounded = Math.round(percent);
        this.progressFill.style.width = `${rounded}%`;
        this.progressText.textContent = `${rounded}%`;
    }

    /**
     * 隐藏加载屏幕
     */
    hideLoadingScreen() {
        setTimeout(() => {
            this.loadingScreen.classList.add('hidden');
        }, 500);
    }

    /**
     * 显示加载屏幕
     */
    showLoadingScreen() {
        this.loadingScreen.classList.remove('hidden');
        this.updateProgress(0);
    }

    /**
     * 设置重置按钮回调
     */
    setResetCallback(callback) {
        this.resetBtn.addEventListener('click', callback);
    }

    /**
     * 显示错误提示
     */
    showError(message) {
        alert(`错误: ${message}`);
    }
}
