import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, inject } from '@angular/core';
import { KonvaMapEngine } from './canvas/konva-map.engine';
import { MapHubService } from '../../Core/realtime/map-hub.service';

@Component({
  selector: 'app-map-stage',
  standalone: true,
  template: `
    <div style="padding: 12px; font-family: system-ui, sans-serif;">
      <div>Status: {{ hub.state() }}</div>
      <div #stageHost style="width: 800px; height: 500px; border: 1px solid #444; margin-top: 8px;"></div>
    </div>
  `,
})
export class MapStageComponent implements AfterViewInit, OnDestroy {
  @ViewChild('stageHost', { static: true }) stageHost!: ElementRef<HTMLDivElement>;

  protected readonly hub = inject(MapHubService);
  private engine?: KonvaMapEngine;
  private unsubscribe?: () => void;

  async ngAfterViewInit(): Promise<void> {
    this.engine = new KonvaMapEngine(this.stageHost.nativeElement, (move) => {
      void this.hub.sendTokenMove(move);
    });

    this.unsubscribe = this.hub.onTokenMoved((move) => {
      this.engine?.applyRemoteMove(move);
    });

    await this.hub.connect();
  }

  ngOnDestroy(): void {
    this.unsubscribe?.();
    this.engine?.destroy();
  }
}