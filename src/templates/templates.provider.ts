import { Connection } from 'mongoose';
import {
  TemplateSchema,
  TemplateUpdateSchema,
} from './schemas/template.schema';

export const templateProviders = [
  {
    provide: 'TEMPLATE_MODEL',
    useFactory: (connection: Connection) =>
      connection.model('Template', TemplateSchema),
    inject: ['DATABASE_CONNECTION'],
  },
  {
    provide: 'TEMPLATE_UPDATE_MODEL',
    useFactory: (connection: Connection) =>
      connection.model('TemplateUpdate', TemplateUpdateSchema),
    inject: ['DATABASE_CONNECTION'],
  },
];
