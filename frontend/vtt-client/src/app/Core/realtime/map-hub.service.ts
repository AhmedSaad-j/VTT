import { Injectable, OnDestroy, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { TokenMoveDto } from '../../features/map/models/token.model';

export type ConnectionState = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

@Injectable({ providedIn: 'root' })
export class MapHubService implements OnDestroy {
  readonly state = signal<ConnectionState>('disconnected');

  private hub?: signalR.HubConnection;
  private listeners = new Set<(move: TokenMoveDto) => void>();

  async connect(hubUrl = 'http://localhost:5199/hubs/map'): Promise<void> {
    if (this.hub) return;

    this.state.set('connecting');
    const hub = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl)
      .withAutomaticReconnect()
      .build();

    hub.onreconnecting(() => this.state.set('reconnecting'));
    hub.onreconnected(() => this.state.set('connected'));
    hub.onclose(() => this.state.set('disconnected'));

    hub.on('TokenMoved', (move: TokenMoveDto) => {
      console.log('[SignalR] TokenMoved received:', move);
      for (const cb of this.listeners) cb(move);
    });

    this.hub = hub;

    try {
      await hub.start();
      this.state.set('connected');
    } catch {
      this.state.set('disconnected');
    }
  }

  onTokenMoved(cb: (move: TokenMoveDto) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

 async sendTokenMove(move: TokenMoveDto): Promise<void> {
  if (this.hub?.state !== signalR.HubConnectionState.Connected) {
    console.warn('[SignalR] Not connected, state:', this.hub?.state);
    return;
  }
  try {
    console.log('[SignalR] invoking MoveToken with:', move);
    await this.hub.invoke('MoveToken', move);
  } catch (err) {
    console.error('[SignalR] MoveToken invoke failed:', err);
  }
}

  ngOnDestroy(): void {
    void this.hub?.stop();
  }
}