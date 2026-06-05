const fs = require('fs');
let code = fs.readFileSync('d:/nexus cursor/frontend/src/AuralithBitNexus.jsx', 'utf8');

// 1. Add import
if (!code.includes('import NEPAL_GEO from')) {
  code = code.replace(
    'import { useState, useMemo, useEffect } from "react"',
    'import { useState, useMemo, useEffect } from "react"\nimport NEPAL_GEO from "./nepalGeo.json"'
  );
}

// 2. Remove the old NEPAL_GEO declaration
const startStr = 'const NEPAL_GEO = {';
const endStr = '\n}\n\nconst d = (n) => {';
const startIndex = code.indexOf(startStr);
const endIndex = code.indexOf(endStr);
if (startIndex !== -1 && endIndex !== -1) {
  code = code.substring(0, startIndex) + '// NEPAL_GEO imported from nepalGeo.json' + code.substring(endIndex);
}

// 3. Update Municipality options
code = code.replace(
  'options={[...(form.province && form.district ? (NEPAL_GEO[form.province][form.district] || []) : []), "Other"]}',
  'options={[...(form.province && form.district && NEPAL_GEO[form.province][form.district] ? Object.keys(NEPAL_GEO[form.province][form.district]) : []), "Other"]}'
);

// 4. Update Ward options
code = code.replace(
  'options={Array.from({length: 35}, (_, i) => String(i + 1))} required />',
  'options={Array.from({length: form.province && form.district && form.municipality && form.municipality !== "Other" && NEPAL_GEO[form.province]?.[form.district]?.[form.municipality] ? NEPAL_GEO[form.province][form.district][form.municipality] : 35}, (_, i) => String(i + 1))} required />'
);

fs.writeFileSync('d:/nexus cursor/frontend/src/AuralithBitNexus.jsx', code);
console.log('Modifications applied successfully.');
