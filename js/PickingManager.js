/**
 * 拾取管理器 - 负责3D物体的射线拾取和高亮
 */

import * as THREE from 'three';

export class PickingManager {
    constructor(camera, scene, domElement) {
        this.camera = camera;
        this.scene = scene;
        this.domElement = domElement;

        // 射线投射器
        this.raycaster = new THREE.Raycaster();

        // 鼠标/触摸位置
        this.pointer = new THREE.Vector2();

        // 可交互的物体列表
        this.interactiveObjects = [];

        // 当前选中的物体
        this.selectedObject = null;

        // 高亮材质 - 改为红色（使用自发光增强效果）
        this.highlightMaterial = new THREE.MeshStandardMaterial({
            color: 0xFF4444,
            emissive: 0xFF0000,
            emissiveIntensity: 0.8,
            roughness: 0.4,
            metalness: 0.1,
            transparent: false
        });

        // 点击回调函数
        this.onObjectClick = null;

        // 绑定事件
        this.bindEvents();
    }

    /**
     * 绑定点击/触摸事件
     * 使用 pointerup 而不是 click，避免与 OrbitControls 冲突
     */
    bindEvents() {
        // pointerdown - 记录按下位置
        this.domElement.addEventListener('pointerdown', (e) => this.checkDragStart(e), false);
        
        // pointerup - 检测是否是点击
        this.domElement.addEventListener('pointerup', (e) => this.onPointerUp(e), false);
    }

    /**
     * 处理点击/触摸事件
     */
    onPointerUp(event) {
        // 先检查是否是拖拽
        this.checkDragEnd(event);
        
        // 防止与相机控制器冲突 - 只处理点击，不处理拖拽
        if (this.isDragging) {
            return;
        }

        // 计算归一化设备坐标
        const clientX = event.clientX;
        const clientY = event.clientY;

        const rect = this.domElement.getBoundingClientRect();
        this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

        // 执行射线检测
        this.raycast();
    }

    /**
     * 检查是否在拖拽
     * 用于区分点击和拖拽操作
     */
    checkDragStart(event) {
        this.dragStartX = event.clientX;
        this.dragStartY = event.clientY;
        this.isDragging = false;
    }

    checkDragEnd(event) {
        if (!this.dragStartX || !this.dragStartY) return;

        const deltaX = Math.abs(event.clientX - this.dragStartX);
        const deltaY = Math.abs(event.clientY - this.dragStartY);

        // 如果移动距离超过 5 像素，认为是拖拽而不是点击
        if (deltaX > 5 || deltaY > 5) {
            this.isDragging = true;
        } else {
            this.isDragging = false;
        }

        this.dragStartX = null;
        this.dragStartY = null;
    }

    /**
     * 射线检测
     */
    raycast() {
        // 更新射线
        this.raycaster.setFromCamera(this.pointer, this.camera);

        // 检测相交物体
        const intersects = this.raycaster.intersectObjects(this.interactiveObjects, true);

        if (intersects.length > 0) {
            const pickedObject = intersects[0].object;

            // 选中新物体
            this.selectObject(pickedObject);

            // 触发回调
            if (this.onObjectClick) {
                this.onObjectClick(pickedObject);
            }

            console.log('选中物体:', pickedObject.name || '未命名', pickedObject);
        } else {
            // 未选中任何物体,取消选择
            this.deselectObject();
        }
    }

    /**
     * 选中物体
     */
    selectObject(object) {
        // 如果已有选中物体,先取消选择
        if (this.selectedObject && this.selectedObject !== object) {
            this.deselectObject();
        }

        // 保存原始材质
        if (!object.userData.originalMaterial) {
            object.userData.originalMaterial = object.material;
        }

        // 应用红色高亮效果
        object.material = this.highlightMaterial;

        this.selectedObject = object;
        
        console.log('=== 选中物体 ===');
        console.log('原始名称:', object.name);
        console.log('中文名称:', object.userData.chineseName);
        console.log('当前材质:', object.material === this.highlightMaterial ? '红色高亮材质' : '其他材质');
        console.log('===============');
    }

    /**
     * 取消选中物体
     */
    deselectObject() {
        if (this.selectedObject) {
            // 恢复原始材质
            if (this.selectedObject.userData.originalMaterial) {
                this.selectedObject.material = this.selectedObject.userData.originalMaterial;
            }

            this.selectedObject = null;
        }
    }

    /**
     * 设置可交互物体列表
     */
    setInteractiveObjects(objects) {
        this.interactiveObjects = objects;
        console.log('可交互物体数量:', objects.length);
    }

    /**
     * 设置点击回调函数
     */
    setOnObjectClick(callback) {
        this.onObjectClick = callback;
    }

    /**
     * 获取当前选中的物体
     */
    getSelectedObject() {
        return this.selectedObject;
    }

    /**
     * 销毁拾取管理器
     */
    dispose() {
        // 移除事件监听
        this.domElement.removeEventListener('touchend', this.onPointerUp);
        this.domElement.removeEventListener('click', this.onPointerUp);

        // 清空引用
        this.interactiveObjects = [];
        this.selectedObject = null;
        this.onObjectClick = null;
    }
}
