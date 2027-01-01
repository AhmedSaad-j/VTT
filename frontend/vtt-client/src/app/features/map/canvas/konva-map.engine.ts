import Konva from 'konva';
import { TokenMoveDto } from '../models/token.model';

export class KonvaMapEngine {
  private stage: Konva.Stage;
  private layer: Konva.Layer;
  private activeDragId: string | null = null;
  private lastSentAt = 0;

  constructor(
    container: HTMLDivElement,
    private readonly onLocalMove: (move: TokenMoveDto) => void,
    private readonly throttleMs = 40
  ) {
    this.stage = new Konva.Stage({
      container,
      width: container.clientWidth || 800,
      height: container.clientHeight || 500,
    });

    this.layer = new Konva.Layer();
    this.stage.add(this.layer);

    this.addToken('token-1', 160, 160, '#e11d48');
  }

  addToken(id: string, x: number, y: number, fill: string): void {
    const token = new Konva.Circle({ id, x, y, radius: 28, fill, draggable: true });

    token.on('dragstart', () => {
      this.activeDragId = id;
    });

    token.on('dragmove', () => {
      const now = performance.now();
      if (now - this.lastSentAt < this.throttleMs) return;
      this.lastSentAt = now;
      this.onLocalMove({ tokenId: id, x: token.x(), y: token.y() });
    });

    token.on('dragend', () => {
      this.activeDragId = null;
      this.lastSentAt = 0;
      this.onLocalMove({ tokenId: id, x: token.x(), y: token.y() });
    });

    this.layer.add(token);
    this.layer.batchDraw();
  }

  applyRemoteMove(move: TokenMoveDto): void {
    if (this.activeDragId === move.tokenId) return; // Avoid fighting local drag

    const node = this.stage.findOne(`#${move.tokenId}`);
    if (!node) return;

    node.position({ x: move.x, y: move.y });
    this.layer.batchDraw();
  }

  destroy(): void {
    this.stage.destroy();
  }
}