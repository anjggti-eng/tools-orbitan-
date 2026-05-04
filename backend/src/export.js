export function exportToXML(ads) {
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<ads_export>\n';
  xml += `  <metadata>\n`;
  xml += `    <generated_at>${new Date().toISOString()}</generated_at>\n`;
  xml += `    <total_ads>${ads.length}</total_ads>\n`;
  xml += `    <source>Ad Agents Pro</source>\n`;
  xml += `  </metadata>\n`;
  xml += '  <ads>\n';

  for (const ad of ads) {
    xml += '    <ad>\n';
    xml += `      <id>${ad.id}</id>\n`;
    xml += `      <platform>${escapeXml(ad.platform || '')}</platform>\n`;
    xml += `      <product>${escapeXml(ad.product || '')}</product>\n`;
    if (ad.title) xml += `      <title>${escapeXml(ad.title)}</title>\n`;
    if (ad.description) xml += `      <description>${escapeXml(ad.description)}</description>\n`;
    if (ad.script) xml += `      <script>${escapeXml(ad.script)}</script>\n`;
    if (ad.hashtags) xml += `      <hashtags>${escapeXml(ad.hashtags)}</hashtags>\n`;
    if (ad.keywords) xml += `      <keywords>${escapeXml(ad.keywords)}</keywords>\n`;
    if (ad.pricing) xml += `      <pricing>${escapeXml(ad.pricing)}</pricing>\n`;
    if (ad.visual_guide) xml += `      <visual_guide>${escapeXml(ad.visual_guide)}</visual_guide>\n`;
    if (ad.strategy) xml += `      <strategy>${escapeXml(ad.strategy)}</strategy>\n`;
    xml += `      <created_at>${ad.created_at}</created_at>\n`;
    xml += '    </ad>\n';
  }

  xml += '  </ads>\n';
  xml += '</ads_export>';
  return xml;
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function exportToCSV(ads) {
  const headers = ['ID', 'Plataforma', 'Produto', 'Titulo', 'Descricao', 'Script', 'Hashtags', 'Keywords', 'Precos', 'Criado em'];
  let csv = headers.join(',') + '\n';

  for (const ad of ads) {
    const row = [
      ad.id,
      `"${(ad.platform || '').replace(/"/g, '""')}"`,
      `"${(ad.product || '').replace(/"/g, '""')}"`,
      `"${(ad.title || '').replace(/"/g, '""')}"`,
      `"${(ad.description || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${(ad.script || '').replace(/"/g, '""').replace(/\n/g, ' ')}"`,
      `"${(ad.hashtags || '').replace(/"/g, '""')}"`,
      `"${(ad.keywords || '').replace(/"/g, '""')}"`,
      `"${(ad.pricing || '').replace(/"/g, '""')}"`,
      ad.created_at,
    ];
    csv += row.join(',') + '\n';
  }

  return csv;
}

export function exportToJSON(ads) {
  return JSON.stringify({
    metadata: {
      generated_at: new Date().toISOString(),
      total_ads: ads.length,
      source: 'Ad Agents Pro',
    },
    ads: ads,
  }, null, 2);
}

export async function sendEmail(to, subject, content, format) {
  // Email sending requires SMTP configuration
  // For now, we save to a file and provide instructions
  const fs = await import('fs');
  const path = await import('path');
  const { fileURLToPath } = await import('url');
  const __dirname = path.dirname(fileURLToPath(import.meta.url));

  const ext = format === 'xml' ? 'xml' : format === 'csv' ? 'csv' : 'json';
  const filePath = path.join(__dirname, `../../exports/email_export_${Date.now()}.${ext}`);

  // Ensure exports directory exists
  const exportsDir = path.join(__dirname, '../../exports');
  if (!fs.existsSync(exportsDir)) {
    fs.mkdirSync(exportsDir, { recursive: true });
  }

  fs.writeFileSync(filePath, content);

  return {
    success: true,
    message: `Arquivo exportado: ${filePath}`,
    filePath,
    instructions: `Para enviar por email automaticamente, configure:\nSMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS\ncomo variaveis de ambiente.`,
  };
}
