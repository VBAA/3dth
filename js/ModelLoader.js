/**
 * 模型加载器 - 负责GLTF/GLB模型的加载
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export class ModelLoader {
    constructor() {
        this.loader = new GLTFLoader();
        this.currentModel = null;
        
        // 中文名称映射字典
        this.chineseNameMap = new Map();
    }

    /**
     * 加载GLTF/GLB模型
     * @param {string} url - 模型文件路径
     * @param {Function} onProgress - 加载进度回调
     * @returns {Promise} - 返回包含模型和包围盒信息的对象
     */
    async load(url, onProgress) {
        return new Promise((resolve, reject) => {
            this.loader.load(
                url,
                (gltf) => {
                    // 加载成功
                    this.currentModel = gltf.scene;

                    // 处理模型并获取包围盒信息
                    const boundingInfo = this.processModel(this.currentModel);

                    resolve({
                        model: this.currentModel,
                        boundingInfo: boundingInfo
                    });
                },
                (xhr) => {
                    // 加载进度
                    if (onProgress) {
                        const percentComplete = (xhr.loaded / xhr.total) * 100;
                        onProgress(percentComplete);
                    }
                },
                (error) => {
                    // 加载失败
                    console.error('模型加载失败:', error);
                    reject(error);
                }
            );
        });
    }

    /**
     * 处理加载的模型
     * @returns {Object} 返回模型的包围盒信息
     */
    processModel(model) {
        // 中文名称映射 - 根据模型的实际名称设置
        this.setupChineseNames();
        
        // 启用阴影并设置中文名称
        let meshIndex = 0;
        console.log('=== 模型部件列表 ===');
        model.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;

                // 保存原始材质信息(用于后续材质替换)
                if (child.material) {
                    child.userData.originalMaterial = child.material.clone();
                }
                
                // 设置中文名称
                this.setChineseName(child, meshIndex);
                
                // 输出调试信息
                console.log(`部件${meshIndex + 1}:`, {
                    原始名称: child.name || '(无名称)',
                    中文名称: child.userData.chineseName,
                    材质颜色: child.material.color?.getHexString()
                });
                meshIndex++;
            }
        });
        console.log('===================');

        // 计算模型包围盒,用于居中和缩放
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        console.log("model.position:")
        console.log(model.position)
        console.log("center:")
        console.log(center)
        // 将模型居中到原点
        //model.position.x = -center.x;
        //model.position.y = -center.y;
        //model.position.z = -center.z;

        // 计算缩放比例,将模型缩放到合适大小
        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = maxDim;
        //model.scale.setScalar(scale);

        // 计算缩放后的实际尺寸
        const scaledSize = new THREE.Vector3(
            size.x * scale,
            size.y * scale,
            size.z * scale
        );

        console.log('模型加载完成:', {
            原始尺寸: size,
            缩放后尺寸: scaledSize,
            原始中心点: center,
            目前中心点: model.position,
            缩放比例: scale
        });

        // 返回包围盒信息,用于相机调整
        return {
            center, // 模型已居中到原点
            size: scaledSize,
            maxDim: Math.max(scaledSize.x, scaledSize.y, scaledSize.z)
        };
    }

    /**
     * 获取当前模型
     */
    getCurrentModel() {
        return this.currentModel;
    }

    /**
     * 获取模型中所有可交互的网格对象
     */
    getInteractiveMeshes() {
        const meshes = [];
        if (this.currentModel) {
            this.currentModel.traverse((child) => {
                if (child.isMesh) {
                    meshes.push(child);
                }
            });
        }
        return meshes;
    }

    /**
     * 根据名称查找模型中的对象
     */
    findObjectByName(name) {
        if (this.currentModel) {
            return this.currentModel.getObjectByName(name);
        }
        return null;
    }

    /**
     * 设置中文名称映射
     * 注意：这里需要根据你的实际模型名称来配置
     */
    setupChineseNames() {
        // 如果模型有命名，使用这个映射
        this.chineseNameMap.set('top', '顶盖');
        this.chineseNameMap.set('base', '底座');
        this.chineseNameMap.set('leg', '桌腿');
        this.chineseNameMap.set('drawer', '抽屉');
        this.chineseNameMap.set('handle', '把手');
        this.chineseNameMap.set('door', '柜门');
        this.chineseNameMap.set('shelf', '隔板');
        this.chineseNameMap.set('back', '背板');
        this.chineseNameMap.set('side', '侧板');
        // 添加更多映射...
    }

    /**
     * 为模型部件设置中文名称
     */
    setChineseName(mesh, index) {
        const originalName = mesh.name || `part_${index}`;
        
        // 优先使用映射的名称
        if (this.chineseNameMap.has(originalName)) {
            mesh.userData.chineseName = this.chineseNameMap.get(originalName);
        } else {
            // 如果没有映射，根据索引设置通用名称
            mesh.userData.chineseName = `部件${index + 1}`;
        }
    }

    /**
     * 获取物体的中文名称
     */
    getChineseName(object) {
        if (object && object.userData && object.userData.chineseName) {
            return object.userData.chineseName;
        }
        return object?.name || '未命名部件';
    }

    /**
     * 销毁模型
     */
    dispose() {
        if (this.currentModel) {
            this.currentModel.traverse((child) => {
                if (child.geometry) {
                    child.geometry.dispose();
                }
                if (child.material) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach(material => material.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            });
            this.currentModel = null;
        }
    }
}
