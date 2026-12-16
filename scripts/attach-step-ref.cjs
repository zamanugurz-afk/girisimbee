const fs = require('fs');
const filePath = 'components/girisimco/home/HomeBusinessSetupAssistantSection.tsx';
let content = fs.readFileSync(filePath, 'utf8');

const target = '/* ADIM 2..7: DETAYLI HESAPLAMA VE GİRDİ FORMLARI */\r\n                <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">';
const targetLF = '/* ADIM 2..7: DETAYLI HESAPLAMA VE GİRDİ FORMLARI */\n                <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">';

if (content.includes(target)) {
  content = content.replace(target, '/* ADIM 2..7: DETAYLI HESAPLAMA VE GİRDİ FORMLARI */\r\n                <div ref={stepContentRef} className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">');
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Replaced with CRLF');
} else if (content.includes(targetLF)) {
  content = content.replace(targetLF, '/* ADIM 2..7: DETAYLI HESAPLAMA VE GİRDİ FORMLARI */\n                <div ref={stepContentRef} className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">');
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Replaced with LF');
} else {
  console.error('Target not found');
}
