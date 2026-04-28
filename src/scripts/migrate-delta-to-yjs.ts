// One-off migration: for every Report and Template that has a Quill Delta in
// `data` but no `yjsSnapshot`, build a Y.Doc, apply the Delta to a Y.Text named
// "quill", encode the doc state, and persist it as `yjsSnapshot`. The original
// `data` field is left intact for rollback.
//
// Run with: npx ts-node -r tsconfig-paths/register src/scripts/migrate-delta-to-yjs.ts
//
// Optional flags:
//   --dry-run     report counts but write nothing
//   --reports     only migrate reports
//   --templates   only migrate templates
import 'dotenv/config';
import * as mongoose from 'mongoose';
import * as Y from 'yjs';
import { ReportSchema } from '../reports/schemas/report.schema';
import { TemplateSchema } from '../templates/schemas/template.schema';

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const onlyReports = args.has('--reports');
  const onlyTemplates = args.has('--templates');
  const doReports = !onlyTemplates;
  const doTemplates = !onlyReports;

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL not set');

  await mongoose.connect(url);
  const Report = mongoose.model('Report', ReportSchema);
  const Template = mongoose.model('Template', TemplateSchema);

  const stats = { reports: { migrated: 0, skipped: 0 }, templates: { migrated: 0, skipped: 0 } };

  if (doReports) {
    const cursor = Report.find({ yjsSnapshot: { $in: [null, undefined] } }).cursor();
    for await (const doc of cursor) {
      const snapshot = encode((doc as any).data);
      if (!snapshot) {
        stats.reports.skipped++;
        continue;
      }
      if (!dryRun) {
        await Report.updateOne({ _id: doc._id }, { yjsSnapshot: snapshot });
      }
      stats.reports.migrated++;
    }
  }

  if (doTemplates) {
    const cursor = Template.find({ yjsSnapshot: { $in: [null, undefined] } }).cursor();
    for await (const doc of cursor) {
      const snapshot = encode((doc as any).data);
      if (!snapshot) {
        stats.templates.skipped++;
        continue;
      }
      if (!dryRun) {
        await Template.updateOne({ _id: doc._id }, { yjsSnapshot: snapshot });
      }
      stats.templates.migrated++;
    }
  }

  console.log(JSON.stringify({ dryRun, ...stats }, null, 2));
  await mongoose.disconnect();
}

function encode(data: any): Buffer | null {
  const ops = data?.ops ?? (Array.isArray(data) ? data : null);
  if (!ops || ops.length === 0) return null;
  const ydoc = new Y.Doc();
  ydoc.getText('quill').applyDelta(ops);
  const bytes = Y.encodeStateAsUpdate(ydoc);
  ydoc.destroy();
  return Buffer.from(bytes);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
