const fs = require('fs');

const ambientSnippet = `        {/* Arka Plan Yumuşak Ambiyans Işıması */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl" aria-hidden="true" />\n`;

// 1. HomeBusinessSetupAssistantSection.tsx
{
  const p = 'components/girisimco/home/HomeBusinessSetupAssistantSection.tsx';
  let c = fs.readFileSync(p, 'utf8');
  if (!c.includes('bg-amber-500/10 blur-3xl')) {
    c = c.replace(
      '<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full">',
      ambientSnippet + '        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full">'
    );
    fs.writeFileSync(p, c, 'utf8');
    console.log('Updated HomeBusinessSetupAssistantSection.tsx');
  } else {
    console.log('Already updated HomeBusinessSetupAssistantSection.tsx');
  }
}

// 2. HomeGrantsIncentivesSection.tsx
{
  const p = 'components/girisimco/grants-incentives/HomeGrantsIncentivesSection.tsx';
  let c = fs.readFileSync(p, 'utf8');
  if (!c.includes('bg-amber-500/10 blur-3xl')) {
    c = c.replace(
      '<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full">',
      ambientSnippet + '        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full">'
    );
    fs.writeFileSync(p, c, 'utf8');
    console.log('Updated HomeGrantsIncentivesSection.tsx');
  } else {
    console.log('Already updated HomeGrantsIncentivesSection.tsx');
  }
}

// 3. HomeLegalAssistantSection.tsx
{
  const p = 'components/girisimco/legal-assistant/HomeLegalAssistantSection.tsx';
  let c = fs.readFileSync(p, 'utf8');
  if (!c.includes('bg-amber-500/10 blur-3xl')) {
    c = c.replace(
      '<div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full">',
      ambientSnippet + '        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch lg:h-full">'
    );
    fs.writeFileSync(p, c, 'utf8');
    console.log('Updated HomeLegalAssistantSection.tsx');
  } else {
    console.log('Already updated HomeLegalAssistantSection.tsx');
  }
}
