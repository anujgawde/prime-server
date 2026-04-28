import { Document } from 'mongoose';

export interface ITemplateUpdate extends Document {
  templateId: string;
  update: Buffer;
  createdAt: Date;
}
