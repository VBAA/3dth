/**
 * 场景管理器 - 负责Three.js场景的初始化和管理
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export class SceneManager {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;

        this.init();
    }

    /**
     * 初始化场景
     */
    init() {
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xF5F7FA); // 浅色背景

        // 创建相机
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 1000);
        this.camera.position.set(3, 2, 5);

        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({
            antialias: true, // 抗锯齿
            alpha: true
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 移动端性能优化
        this.renderer.shadowMap.enabled = true; // 启用阴影
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace; // 色彩空间
        this.container.appendChild(this.renderer.domElement);

        // 创建轨道控制器
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true; // 阻尼效果
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 2;
        this.controls.maxDistance = 20;
        this.controls.maxPolarAngle = Math.PI / 2; // 限制垂直旋转角度
        this.controls.enablePan = true; // 允许平移

        // 移动端触摸优化
        this.controls.touches = {
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN
        };

        // 添加光照
        this.setupLights();

        // 添加网格辅助线(可选,调试用)
        // const gridHelper = new THREE.GridHelper(10, 10);
        // this.scene.add(gridHelper);

        // 监听窗口大小变化
        window.addEventListener('resize', () => this.onWindowResize());

        // 开始渲染循环
        this.animate();
    }

    /**
     * 设置光照系统
     */
    setupLights() {
        // 环境光 - 提供基础照明
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        // 主光源 - 模拟太阳光
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 7);
        directionalLight.castShadow = true;
        directionalLight.shadow.camera.near = 0.1;
        directionalLight.shadow.camera.far = 50;
        directionalLight.shadow.camera.left = -10;
        directionalLight.shadow.camera.right = 10;
        directionalLight.shadow.camera.top = 10;
        directionalLight.shadow.camera.bottom = -10;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // 补光 - 从另一侧补充光线
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);

        // 半球光 - 模拟天空和地面反射
        const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.4);
        this.scene.add(hemisphereLight);
    }

    /**
     * 渲染循环
     */
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());

        // 更新控制器
        this.controls.update();

        // 渲染场景
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * 窗口大小变化处理
     */
    onWindowResize() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();

        this.renderer.setSize(width, height);
    }

    /**
     * 重置相机视图
     */
    resetCamera() {
        this.camera.position.set(3, 2, 5);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
    }

    /**
     * 根据模型包围盒自动调整相机位置
     * @param {Object} boundingInfo - 模型包围盒信息 {center, size, maxDim}
     */
    fitCameraToModel(boundingInfo) {
        const { center, size, maxDim } = boundingInfo;

        // 设置控制器目标为模型中心
        this.controls.target.copy(center);

        // 计算相机距离,确保模型完整显示
        const fov = this.camera.fov * (Math.PI / 180); // 转换为弧度
        const distance = Math.abs(maxDim / Math.sin(fov / 2)) * 1.6; // 1.2是安全系数

        // 设置相机位置(从右前上方观察)
        const cameraOffset = new THREE.Vector3(
            distance * 0.5,  // X轴偏移
            distance * 0.4,  // Y轴偏移(稍微从上方看)
            distance * 0.8   // Z轴偏移
        );

        this.camera.position.copy(center).add(cameraOffset);

        // 更新控制器距离限制
        this.controls.minDistance = distance * 0.3;
        this.controls.maxDistance = distance * 3;

        // 更新控制器
        this.controls.update();

        console.log('相机已自适应模型:', {
            模型中心: center,
            模型尺寸: size,
            相机距离: distance,
            相机位置: this.camera.position
        });
    }

    /**
     * 添加模型到场景
     */
    addToScene(object) {
        this.scene.add(object);
    }

    /**
     * 从场景移除模型
     */
    removeFromScene(object) {
        this.scene.remove(object);
    }

    /**
     * 获取相机(用于射线拾取)
     */
    getCamera() {
        return this.camera;
    }

    /**
     * 获取场景(用于射线拾取)
     */
    getScene() {
        return this.scene;
    }

    /**
     * 销毁场景
     */
    dispose() {
        // 停止动画循环
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }

        // 移除事件监听
        window.removeEventListener('resize', this.onWindowResize);

        // 销毁控制器
        if (this.controls) {
            this.controls.dispose();
        }

        // 销毁渲染器
        if (this.renderer) {
            this.renderer.dispose();
        }

        // 清空场景
        if (this.scene) {
            this.scene.traverse((object) => {
                if (object.geometry) {
                    object.geometry.dispose();
                }
                if (object.material) {
                    if (Array.isArray(object.material)) {
                        object.material.forEach(material => material.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
            });
        }
    }
}
