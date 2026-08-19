import {
  ConnectedSocket,
  MessageBody,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { TemplatesService } from './templates.service';
import { Inject } from '@nestjs/common';
import { ITemplate } from './interfaces/template.interface';
import { Model } from 'mongoose';
import { Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  maxHttpBufferSize: 100 * 1024 * 1024,
})
export class TemplateGateway implements OnGatewayInit {
  constructor(
    private readonly templateService: TemplatesService,
    @Inject('TEMPLATE_MODEL')
    private templateModel: Model<ITemplate>,
  ) {}

  @WebSocketServer() socket;

  @SubscribeMessage('get-template')
  async getTemplate(
    @MessageBody() templateData,
    @ConnectedSocket() client: Socket,
  ) {
    const template = await this.templateService.findOrCreateTemplate(
      templateData.docReference,
      templateData.userId,
      templateData.organizationId,
    );

    client.join(templateData.docReference);

    client.emit('load-template', {
      data: template.data,
      name: template.name,
    });
  }

  @SubscribeMessage('send-template-changes')
  async sendChanges(
    @MessageBody() templateData,
    @ConnectedSocket() client: Socket,
  ) {
    client.broadcast
      .to(templateData.docReference)
      .emit('receive-template-changes', templateData.delta);
  }

  @SubscribeMessage('save-template')
  async saveTemplate(
    @MessageBody() templateData,
    @ConnectedSocket() client: Socket,
  ) {
    await this.templateModel.findByIdAndUpdate(templateData.docReference, {
      data: templateData.quillData,
      modifiedAt: Date.now(),
    });
  }

  @SubscribeMessage('update-template-details')
  async updateTemplateDetails(@MessageBody() templateData) {
    await this.templateModel.findByIdAndUpdate(templateData.docReference, {
      name: templateData.name,
    });
  }

  @SubscribeMessage('get-report')
  async getReport(
    @MessageBody() reportData,
    @ConnectedSocket() client: Socket,
  ) {
    console.log('report');
  }

  // Yjs collaborative-editing channel for templates. Mirrors the report
  // gateway protocol; see comments there.
  @SubscribeMessage('template-yjs-join')
  async yjsJoin(@MessageBody() payload, @ConnectedSocket() client: Socket) {
    const template = await this.templateService.findOrCreateTemplate(
      payload.docReference,
      payload.userId,
      payload.organizationId,
    );

    client.join(payload.docReference);

    const [snapshot, updates] = await Promise.all([
      this.templateService.getYjsSnapshot(payload.docReference),
      this.templateService.loadYjsUpdates(payload.docReference),
    ]);

    client.emit('template-yjs-init', {
      snapshot,
      updates,
      name: template?.name,
      data: template?.data,
    });
  }

  @SubscribeMessage('template-yjs-update')
  async yjsUpdate(@MessageBody() payload, @ConnectedSocket() client: Socket) {
    const update = Buffer.isBuffer(payload.update)
      ? payload.update
      : Buffer.from(payload.update);

    await this.templateService.appendYjsUpdate(payload.docReference, update);

    client.broadcast
      .to(payload.docReference)
      .emit('template-yjs-update', { update });
  }

  @SubscribeMessage('template-yjs-awareness')
  async yjsAwareness(
    @MessageBody() payload,
    @ConnectedSocket() client: Socket,
  ) {
    client.broadcast
      .to(payload.docReference)
      .emit('template-yjs-awareness', { update: payload.update });
  }

  afterInit(server: any) {
    console.log('server');
  }
}
