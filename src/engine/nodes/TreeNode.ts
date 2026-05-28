import { Node } from '../core/Node'
import { ImageNode } from './ImageNode'

export class TreeNode extends Node {
  trunk: ImageNode
  leaves: ImageNode[]
  flower: ImageNode

  constructor() {
    super()

    // 树干
    this.trunk = new ImageNode()
    this.trunk.anchorX = 0.5
    this.trunk.anchorY = 1
    this.trunk.x = 0
    this.trunk.y = 0
    this.addChild(this.trunk)

    // 树叶
    const leaf1 = new ImageNode()
    leaf1.anchorX = 0.5
    leaf1.anchorY = 1
    leaf1.x = -30
    leaf1.y = -80

    const leaf2 = new ImageNode()
    leaf2.anchorX = 0.5
    leaf2.anchorY = 1
    leaf2.x = 30
    leaf2.y = -90

    this.leaves = [leaf1, leaf2]
    this.addChild(leaf1)
    this.addChild(leaf2)

    // 花
    this.flower = new ImageNode()
    this.flower.anchorX = 0.5
    this.flower.anchorY = 1
    this.flower.x = 0
    this.flower.y = -120
    this.addChild(this.flower)
  }
}
