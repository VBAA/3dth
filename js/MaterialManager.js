/**
 * 材质管理器 - 负责材质的创建、管理和替换
 */

import * as THREE from 'three';

export class MaterialManager {
    constructor() {
        // 预设材质库
        this.materials = this.createMaterialLibrary();

        // 当前选中的物体
        this.selectedObject = null;

        // 材质历史记录(用于撤销功能,暂未实现)
        this.history = [];
    }

    /**
     * 创建材质库 - 预设多种颜色材质
     */
    createMaterialLibrary() {
        return [
            {
                name: '原木色',
                color: 0xD4A574,
                roughness: 0.8,
                metalness: 0.1
            },
            {
                name: '深棕色',
                color: 0x654321,
                roughness: 0.7,
                metalness: 0.1
            },
            {
                name: '白色',
                color: 0xF5F5F5,
                roughness: 0.6,
                metalness: 0.1
            },
            {
                name: '黑色',
                color: 0x2C2C2C,
                roughness: 0.5,
                metalness: 0.2
            },
            {
                name: '灰色',
                color: 0x808080,
                roughness: 0.6,
                metalness: 0.3
            },
            {
                name: '米色',
                color: 0xF5DEB3,
                roughness: 0.7,
                metalness: 0.1
            },
            {
                name: '浅蓝',
                color: 0x87CEEB,
                roughness: 0.6,
                metalness: 0.1
            },
            {
                name: '薄荷绿',
                color: 0x98D8C8,
                roughness: 0.6,
                metalness: 0.1
            },
            {
                name: '珊瑚粉',
                color: 0xFF7F7F,
                roughness: 0.6,
                metalness: 0.1
            },
            {
                name: '深灰',
                color: 0x4A4A4A,
                roughness: 0.5,
                metalness: 0.4
            },
            {
                name: '金色',
                color: 0xFFD700,
                roughness: 0.3,
                metalness: 0.9
            },
            {
                name: '银色',
                color: 0xC0C0C0,
                roughness: 0.2,
                metalness: 0.9
            }
        ];
    }

    /**
     * 获取材质库
     */
    getMaterials() {
        return this.materials;
    }

    /**
     * 应用材质到物体
     * @param {THREE.Mesh} mesh - 目标网格对象
     * @param {Object} materialConfig - 材质配置
     */
    applyMaterial(mesh, materialConfig) {
        if (!mesh || !mesh.isMesh) {
            console.warn('无效的网格对象');
            return;
        }

        // 创建新材质
        const newMaterial = new THREE.MeshStandardMaterial({
            color: materialConfig.color,
            roughness: materialConfig.roughness,
            metalness: materialConfig.metalness,
            side: THREE.DoubleSide // 双面渲染
        });

        // 如果原材质有贴图,尝试保留(可选)
        if (mesh.material.map) {
            newMaterial.map = mesh.material.map;
        }

        // 释放旧材质（但保留原始材质引用）
        if (mesh.material && mesh.material !== mesh.userData.originalMaterial) {
            mesh.material.dispose();
        }

        // 应用新材质，并保存为新的原始材质
        mesh.material = newMaterial;
        mesh.userData.originalMaterial = newMaterial;
        mesh.material.needsUpdate = true;

        console.log(`材质已应用: ${materialConfig.name}`, mesh.name || '未命名物体');
    }

    /**
     * 重置物体材质为原始材质
     * @param {THREE.Mesh} mesh - 目标网格对象
     */
    resetMaterial(mesh) {
        if (!mesh || !mesh.isMesh) {
            console.warn('无效的网格对象');
            return;
        }

        if (mesh.userData.originalMaterial) {
            // 释放当前材质
            if (mesh.material && mesh.material !== mesh.userData.originalMaterial) {
                mesh.material.dispose();
            }

            // 恢复原始材质
            mesh.material = mesh.userData.originalMaterial.clone();
            mesh.material.needsUpdate = true;

            console.log('材质已重置为原始材质');
        } else {
            console.warn('未找到原始材质');
        }
    }

    /**
     * 设置当前选中的物体
     */
    setSelectedObject(object) {
        this.selectedObject = object;
    }

    /**
     * 获取当前选中的物体
     */
    getSelectedObject() {
        return this.selectedObject;
    }

    /**
     * 根据颜色值创建材质预览元素
     * @param {number} color - 颜色值
     * @returns {string} - 十六进制颜色字符串
     */
    colorToHex(color) {
        return '#' + color.toString(16).padStart(6, '0');
    }

    /**
     * 销毁材质管理器
     */
    dispose() {
        // 清空选中对象
        this.selectedObject = null;

        // 清空历史记录
        this.history = [];
    }
}
