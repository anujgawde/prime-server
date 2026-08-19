// Seeds a "Base Template" inspection report into the database.
// The template is assigned to the first user found (or --userId=<id>).
//
// Run with:
//   npx ts-node -r tsconfig-paths/register src/scripts/seed-base-template.ts
//   npx ts-node -r tsconfig-paths/register src/scripts/seed-base-template.ts --userId=<id>
import 'dotenv/config';
import * as mongoose from 'mongoose';
import * as Y from 'yjs';
import { v4 as uuidv4 } from 'uuid';
import { TemplateSchema } from '../templates/schemas/template.schema';
import { UserSchema } from '../users/schemas/user.schema';

const TEMPLATE_NAME = 'Base Template';

// ── Table helper ─────────────────────────────────────────────────────────────
// In Quill 2.x the "table" blot maps to <TD data-row="...">. All \n ops that
// share the same row-id become cells of one <TR>. Each row just needs a unique
// string id; columns are implied by insertion order within the same row-id.
type CellAttrs = { bold?: boolean; color?: string };
type Cell = { text: string; attrs?: CellAttrs };

function tableOps(
  rows: (string | Cell)[][],
): object[] {
  const ops: object[] = [];
  for (const row of rows) {
    const rowId = uuidv4();
    for (const cell of row) {
      const text = typeof cell === 'string' ? cell : cell.text;
      const attrs = typeof cell === 'string' ? {} : (cell.attrs ?? {});
      if (text) {
        ops.push(attrs && Object.keys(attrs).length
          ? { insert: text, attributes: attrs }
          : { insert: text });
      }
      ops.push({ insert: '\n', attributes: { table: rowId } });
    }
  }
  return ops;
}

// ── Delta ops ────────────────────────────────────────────────────────────────
const DELTA_OPS: object[] = [

  // ── Company Header ──────────────────────────────────────────────────────────
  { insert: 'Prime Company' },
  { insert: '\n', attributes: { header: 1, align: 'center' } },

  { insert: 'Creating Classy Clothing for Human', attributes: { italic: true, color: '#e74c3c' } },
  { insert: '\n', attributes: { align: 'center' } },

  { insert: 'W21/1201, Casa Vista A, Lodha Amara, Kolshet, Thane (W), 400 607. INDIA.  E-mail: anilagawde@gmail.com  Contact: +91 9819288501' },
  { insert: '\n', attributes: { align: 'center' } },

  { insert: '\n' },

  // ── Report Title ─────────────────────────────────────────────────────────────
  { insert: 'Inspection Report', attributes: { bold: true, underline: true } },
  { insert: '\n', attributes: { header: 2, align: 'center' } },

  { insert: '\n' },

  // ── Report meta (3-col table: Ref | Date | Page) ──────────────────────────
  ...tableOps([
    [
      { text: 'Report Ref. No.:  PC / ________________ / ______', attrs: {} },
      { text: 'Dated:  __________________', attrs: {} },
      { text: 'Page:  ___ / ___', attrs: {} },
    ],
  ]),

  { insert: '\n' },

  // ── Header fields (2-col table: label+value | label+value) ──────────────
  ...tableOps([
    [
      { text: 'To:  _________________________________', attrs: {} },
      { text: 'Vendor:  ___________________________', attrs: {} },
    ],
    [
      { text: 'From:  _______________________________', attrs: {} },
      { text: 'Inspector:  _______________________', attrs: {} },
    ],
    [
      { text: 'Buyer:  ___________________________________________________________________________', attrs: {} },
      { text: '', attrs: {} },
    ],
    [
      { text: 'Supplier / Factory Name:  ________________________________________________________________', attrs: {} },
      { text: '', attrs: {} },
    ],
    [
      { text: 'PO. No. / Color No.:  _____________________________________________________________________', attrs: {} },
      { text: '', attrs: {} },
    ],
    [
      { text: 'Style No.:  ___________________________________________________________________________', attrs: {} },
      { text: '', attrs: {} },
    ],
    [
      { text: 'Product Description:  _____________________________________________________________', attrs: {} },
      { text: '', attrs: {} },
    ],
  ]),

  { insert: '\n' },

  // ── Style / Quantity table ────────────────────────────────────────────────
  ...tableOps([
    [
      { text: 'Style No.',      attrs: { bold: true } },
      { text: 'Color Ref No.',  attrs: { bold: true } },
      { text: 'PO Qty',         attrs: { bold: true } },
      { text: 'Offered Qty',    attrs: { bold: true } },
      { text: 'No. of Ctn',     attrs: { bold: true } },
      { text: 'AQL Pass / Fail',attrs: { bold: true } },
      { text: 'Status',         attrs: { bold: true } },
    ],
    ['', '', '', '', '', '', ''],
    ['', '', '', '', '', '', ''],
    ['', '', '', '', '', '', ''],
    ['', '', '', '', '', '', ''],
    [
      { text: 'Total:', attrs: { bold: true } },
      '', '', '', '', '', '',
    ],
  ]),

  { insert: '\n' },

  // ── Inspection meta (2-col table) ────────────────────────────────────────
  ...tableOps([
    [
      { text: 'Inspection type performed:  ______________________________', attrs: {} },
      { text: 'Inspection date:  _______________', attrs: {} },
    ],
    [
      { text: 'Inspection location:  ___________________________________________________________________________', attrs: {} },
      { text: '', attrs: {} },
    ],
  ]),

  { insert: '\n' },

  // ── Observation Summary table ─────────────────────────────────────────────
  ...tableOps([
    [
      { text: 'OBSERVATION SUMMARY',    attrs: { bold: true } },
      { text: 'CONCLUSION',             attrs: { bold: true } },
      { text: '□ PASS    □ FAIL',        attrs: { bold: true } },
    ],
    ['Inspection Quantities Submitted', '[ CONFIRM / NOT CONFIRM ]', '□ Pass  □ Fail'],
    ['Style, Material, Color',          '[ CONFIRM / NOT CONFIRM ]', '□ Pass  □ Fail'],
    ['Workmanship / Functioning',       '[ CONFIRM / NOT CONFIRM ]', '□ Pass  □ Fail'],
    ['Packing / Marking',               '[ CONFIRM / NOT CONFIRM ]', '□ Pass  □ Fail'],
    ['Label / Wash care / Tags / Barcode', '[ CONFIRM / NOT CONFIRM ]', '□ Pass  □ Fail'],
    ['Data measurement',                '[ CONFIRM / NOT CONFIRM ]', '□ Pass  □ Fail'],
    ['Optic / Ironing / Appearance',    '[ CONFIRM / NOT CONFIRM ]', '□ Pass  □ Fail'],
    [
      { text: 'OVERALL INSPECTION CONCLUSION', attrs: { bold: true } },
      { text: '[ AQL PASS / AQL FAIL ]',       attrs: { bold: true } },
      { text: '', attrs: {} },
    ],
  ]),

  { insert: '\n' },

  // ── Conclusion disclaimer ─────────────────────────────────────────────────
  { insert: 'INSPECTION CONCLUSION: ', attributes: { bold: true } },
  { insert: 'Conclusion is based on random quality checked during inspection to best of our knowledge, in comparison to principal\'s instructions / approved samples as available. This report does not discharge seller from their commercial, legal or contractual obligation with regards to quality / quantity of delivery nor does it prejudice the buyer right of claim towards seller for compensation for any defect not detected during our random inspection or occurring thereafter.' },
  { insert: '\n' },

  { insert: '\n' },

  // ── Signatures ────────────────────────────────────────────────────────────
  ...tableOps([
    [
      { text: 'Factory Representative', attrs: { bold: true } },
      { text: 'Prime Company',          attrs: { bold: true } },
    ],
    [
      { text: 'Signature and Seal', attrs: { bold: true } },
      { text: 'Signature',          attrs: { bold: true } },
    ],
  ]),

  { insert: '\n' },

  // ════════════════════════════════════════════════════════════════════════════
  // PAGE 2
  // ════════════════════════════════════════════════════════════════════════════

  { insert: 'COMMENTS:', attributes: { bold: true, underline: true } },
  { insert: '\n' },
  { insert: '1. ' },
  { insert: '\n' },
  { insert: '2. ' },
  { insert: '\n' },
  { insert: '3. ' },
  { insert: '\n' },

  { insert: '\n' },

  // ── Inspection Method ─────────────────────────────────────────────────────
  { insert: 'INSPECTION METHOD APPLIED:', attributes: { bold: true, underline: true } },
  { insert: '\n' },
  { insert: 'ANSI / ASQ Z1.4-2003, Single sampling plans for Normal Inspection  Level -- II – 2.5 Major and 4.0 Minor' },
  { insert: '\n' },

  { insert: '\n' },

  // ── AQL table ────────────────────────────────────────────────────────────
  ...tableOps([
    [
      { text: 'Acceptance Quality Limit (AQL) for:', attrs: { bold: true } },
      { text: 'Critical:  00', attrs: { bold: true } },
      { text: 'Major:  2.5', attrs: { bold: true } },
      { text: 'Minor:  4.0', attrs: { bold: true } },
    ],
    [
      { text: 'Sample Size Inspected:  _____ PCS', attrs: { bold: true } },
      { text: 'Observed: ___', attrs: {} },
      { text: 'Observed: ___', attrs: {} },
      { text: 'Observed: ___', attrs: {} },
    ],
    [
      { text: 'Allowed defects overall:', attrs: { bold: true } },
      { text: 'Allowed: 00', attrs: {} },
      { text: 'Allowed: 05', attrs: {} },
      { text: 'Allowed: 07', attrs: {} },
    ],
    [
      { text: 'Size Measurements on:  _____ PCS', attrs: { bold: true } },
      { text: '', attrs: {} },
      { text: '', attrs: {} },
      { text: '', attrs: {} },
    ],
  ]),

  { insert: '\n' },

  // ── Product Conformity ────────────────────────────────────────────────────
  { insert: '1.  PRODUCT CONFORMITY:', attributes: { bold: true, underline: true } },
  { insert: '\n' },

  ...tableOps([
    [
      { text: '1.1  Style Conformity:', attrs: { bold: true } },
      { text: '[ CONFIRM / NOT CONFIRM / NA ]  — as per Ref sample provided by factory.', attrs: {} },
    ],
    [
      { text: '1.2  Material conformity:', attrs: { bold: true } },
      { text: '[ CONFIRM / NOT CONFIRM / NA ]  — visually as per Ref sample provided by factory.', attrs: {} },
    ],
    [
      { text: '1.3  Color conformity:', attrs: { bold: true } },
      { text: '[ CONFIRM / NOT CONFIRM / NA ]  — Verified with approved lot cutting.', attrs: {} },
    ],
    [
      { text: 'Reference sample:', attrs: { bold: true } },
      { text: '[ Provided by Supplier / Not Available at the time of inspection ]', attrs: {} },
    ],
  ]),

  { insert: '\n' },

  // ── Workmanship / Defects table ──────────────────────────────────────────
  { insert: '2.  WORKMANSHIP APPEARANCE / FUNCTION INSPECTION FINDINGS:', attributes: { bold: true, underline: true } },
  { insert: '\n' },

  ...tableOps([
    [
      { text: 'Defects',     attrs: { bold: true } },
      { text: 'PCS/OPTION', attrs: { bold: true } },
      { text: 'Critical',   attrs: { bold: true } },
      { text: 'Major',      attrs: { bold: true } },
      { text: 'Minor',      attrs: { bold: true } },
    ],
    ['1.  ', '0', '0', '0', '0'],
    ['2.  ', '0', '0', '0', '0'],
    ['3.  ', '0', '0', '0', '0'],
    ['4.  ', '0', '0', '0', '0'],
    ['5.  ', '0', '0', '0', '0'],
    [
      { text: 'TOTAL:', attrs: { bold: true } },
      { text: '00', attrs: { bold: true } },
      { text: '00', attrs: { bold: true } },
      { text: '00', attrs: { bold: true } },
      { text: '00', attrs: { bold: true } },
    ],
    [
      { text: 'Maximum Allowed:', attrs: { bold: true } },
      '',
      { text: '00', attrs: {} },
      { text: '05', attrs: {} },
      { text: '07', attrs: {} },
    ],
  ]),

  { insert: '\n' },

  // ── Reservation ──────────────────────────────────────────────────────────
  { insert: '3.  RESERVATION:', attributes: { bold: true, underline: true } },
  { insert: '\n\n' },

  // ── Barcode ──────────────────────────────────────────────────────────────
  { insert: '4.  BARCODE:', attributes: { bold: true, underline: true } },
  { insert: '  SPECIAL CASE AQL-0.65 BARCODE CHECK (scan at least one per size):' },
  { insert: '\n' },
  { insert: '[ CONFIRM / NOT CONFIRM / PENDING / NA ]' },
  { insert: '\n\n' },

  // ── Carton Packing table ──────────────────────────────────────────────────
  { insert: '5.  CARTON PACKING:', attributes: { bold: true, underline: true } },
  { insert: '\n' },

  ...tableOps([
    [
      { text: 'Item', attrs: { bold: true } },
      { text: 'Status', attrs: { bold: true } },
    ],
    ...[
      'Export Carton Marking',
      'Export Carton Conformity',
      'Export Carton Dimensions',
      'Inner packing Conformity',
      'Product packing Conformity',
      'Export Carton Weight',
      'Carton Assortment / Ratio',
    ].map((item) => [item, '[ CONFIRM / NOT CONFIRM / NA ]']),
  ]),

  { insert: '\n' },

  // ── Product Label table ───────────────────────────────────────────────────
  { insert: '6.  PRODUCT LABEL:', attributes: { bold: true, underline: true } },
  { insert: '\n' },

  ...tableOps([
    [
      { text: 'Item', attrs: { bold: true } },
      { text: 'Status', attrs: { bold: true } },
    ],
    ...[
      'A   Main label',
      'B   Wash Care / Composition label',
      'C   Size Label',
      'D   Country of Origin Label',
      'E   Hangtag',
      'F   Polybag Printing',
      'G   Inner box printing / label',
      'H   Other label',
      'I   Eco Embllage on all Packing Material',
      'J   Other Accessories',
    ].map((item) => [item, '[ CONFIRM / NOT CONFIRM / NA ]']),
  ]),

  { insert: '\n' },

  // ── Shipping Mark & Actual Packing ────────────────────────────────────────
  { insert: '7.  Shipping Mark:', attributes: { bold: true, underline: true } },
  { insert: '  Carton mark ref photo.' },
  { insert: '\n\n' },

  { insert: '8.  Actual Packing:', attributes: { bold: true, underline: true } },
  { insert: '  Each individual piece, attach with main label, wash care label, hang tag folded and packed in printed poly bag with barcode.' },
  { insert: '\n\n' },

  // ── Footer ────────────────────────────────────────────────────────────────
  { insert: 'Thanks & Best Regards,' },
  { insert: '\n' },
  { insert: 'Mr Anil GAWDE' },
  { insert: '\n' },
  { insert: 'Prime Company' },
  { insert: '\n\n' },

  { insert: 'End of Report', attributes: { bold: true } },
  { insert: '\n', attributes: { align: 'center' } },
];

function buildYjsSnapshot(ops: object[]): Buffer {
  const ydoc = new Y.Doc();
  ydoc.getText('quill').applyDelta(ops);
  const bytes = Y.encodeStateAsUpdate(ydoc);
  ydoc.destroy();
  return Buffer.from(bytes);
}

async function main() {
  const args = process.argv.slice(2);
  const userIdArg = args.find((a) => a.startsWith('--userId='))?.split('=')[1];

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL not set');

  await mongoose.connect(url);
  const Template = mongoose.model('Template', TemplateSchema);
  const User = mongoose.model('User', UserSchema);

  const userId: string | null =
    userIdArg ?? ((await User.findOne().lean()) as any)?._id ?? null;

  if (!userId) {
    console.error('No user found in the database. Pass --userId=<id> explicitly.');
    await mongoose.disconnect();
    process.exit(1);
  }

  // Remove any previous version so we can re-seed cleanly.
  const existing = await Template.findOne({ name: TEMPLATE_NAME, createdBy: userId });
  if (existing) {
    await Template.deleteOne({ _id: existing._id });
    console.log(`Removed old "${TEMPLATE_NAME}" (${existing._id})`);
  }

  const templateId = uuidv4();
  const yjsSnapshot = buildYjsSnapshot(DELTA_OPS);

  await Template.create({
    _id: templateId,
    name: TEMPLATE_NAME,
    data: { ops: DELTA_OPS },
    yjsSnapshot,
    createdBy: userId,
    createAt: new Date(),
    modifiedAt: new Date(),
  });

  console.log(`✓ Created "${TEMPLATE_NAME}"`);
  console.log(`  _id       : ${templateId}`);
  console.log(`  createdBy : ${userId}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
