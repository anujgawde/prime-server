import * as mongoose from 'mongoose';

export const TemplateSchema = new mongoose.Schema({
  _id: String,
  data: Object,
  yjsSnapshot: Buffer,
  name: String,
  createdBy: { type: String, ref: 'User', required: false },
  createAt: Date,
  modifiedAt: Date,
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: false,
  },
});

export const TemplateUpdateSchema = new mongoose.Schema({
  templateId: { type: String, ref: 'Template', required: true, index: true },
  update: { type: Buffer, required: true },
  createdAt: { type: Date, default: Date.now },
});
