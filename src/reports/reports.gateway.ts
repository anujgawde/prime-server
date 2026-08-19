import {
  ConnectedSocket,
  MessageBody,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Inject } from '@nestjs/common';
import { Model } from 'mongoose';
import { Socket } from 'socket.io';
import { ReportsService } from './reports.service';
import { IReport } from './interfaces/report.interface';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  maxHttpBufferSize: 100 * 1024 * 1024,
})
export class ReportsGateway implements OnGatewayInit {
  constructor(
    private readonly reportService: ReportsService,
    @Inject('REPORT_MODEL')
    private reportModel: Model<IReport>,
  ) {}

  @WebSocketServer() socket;

  @SubscribeMessage('get-report')
  async getReport(
    @MessageBody() reportData,
    @ConnectedSocket() client: Socket,
  ) {
    const report = await this.reportService.findOrCreateReport(
      reportData.docReference,
      reportData.userId,
      reportData.templateId,
      reportData.organizationId,
    );

    client.join(reportData.docReference);

    client.emit('load-report', {
      data: report.data,
      name: report.name,
    });
  }

  @SubscribeMessage('send-report-changes')
  async sendChanges(
    @MessageBody() reportData,
    @ConnectedSocket() client: Socket,
  ) {
    client.broadcast
      .to(reportData.docReference)
      .emit('receive-report-changes', reportData.delta);
  }

  @SubscribeMessage('save-report')
  async saveReport(
    @MessageBody() reportData,
    @ConnectedSocket() client: Socket,
  ) {
    await this.reportModel.findByIdAndUpdate(reportData.docReference, {
      data: reportData.quillData,
      modifiedAt: Date.now(),
    });
  }

  @SubscribeMessage('update-report-details')
  async updateReportpDetails(@MessageBody() reportData) {
    await this.reportModel.findByIdAndUpdate(reportData.docReference, {
      name: reportData.name,
    });
  }

  // Yjs collaborative-editing channel.
  // The client emits `report-yjs-join` once after connecting, receives the
  // current snapshot + update log via `report-yjs-init`, then exchanges
  // binary updates via `report-yjs-update` (persisted + broadcast) and
  // ephemeral cursor/presence via `report-yjs-awareness` (broadcast only).
  @SubscribeMessage('report-yjs-join')
  async yjsJoin(@MessageBody() payload, @ConnectedSocket() client: Socket) {
    const report = await this.reportService.findOrCreateReport(
      payload.docReference,
      payload.userId,
      payload.templateId,
      payload.organizationId,
    );

    client.join(payload.docReference);

    const [snapshot, updates] = await Promise.all([
      this.reportService.getYjsSnapshot(payload.docReference),
      this.reportService.loadYjsUpdates(payload.docReference),
    ]);

    client.emit('report-yjs-init', {
      snapshot,
      updates,
      name: report?.name,
      data: report?.data,
    });
  }

  @SubscribeMessage('report-yjs-update')
  async yjsUpdate(@MessageBody() payload, @ConnectedSocket() client: Socket) {
    const update = Buffer.isBuffer(payload.update)
      ? payload.update
      : Buffer.from(payload.update);

    await this.reportService.appendYjsUpdate(payload.docReference, update);

    client.broadcast
      .to(payload.docReference)
      .emit('report-yjs-update', { update });
  }

  @SubscribeMessage('report-yjs-awareness')
  async yjsAwareness(
    @MessageBody() payload,
    @ConnectedSocket() client: Socket,
  ) {
    client.broadcast
      .to(payload.docReference)
      .emit('report-yjs-awareness', { update: payload.update });
  }

  afterInit(server: any) {
    console.log('server');
  }
}
