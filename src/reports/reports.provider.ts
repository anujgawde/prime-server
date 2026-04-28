import { Connection } from 'mongoose';
import { ReportSchema, ReportUpdateSchema } from './schemas/report.schema';

export const reportProviders = [
  {
    provide: 'REPORT_MODEL',
    useFactory: (connection: Connection) =>
      connection.model('Report', ReportSchema),
    inject: ['DATABASE_CONNECTION'],
  },
  {
    provide: 'REPORT_UPDATE_MODEL',
    useFactory: (connection: Connection) =>
      connection.model('ReportUpdate', ReportUpdateSchema),
    inject: ['DATABASE_CONNECTION'],
  },
];
