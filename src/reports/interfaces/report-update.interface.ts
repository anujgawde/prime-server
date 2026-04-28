import { Document } from 'mongoose';

export interface IReportUpdate extends Document {
  reportId: string;
  update: Buffer;
  createdAt: Date;
}
