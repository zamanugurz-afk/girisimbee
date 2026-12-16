const fs = require('fs');
const path = require('path');

const archetypes = [
  'cafe', 'restaurant', 'clinic_health', 'salon_care',
  'pharmacy_optic', 'retail_boutique', 'auto_wash',
  'auto_workshop', 'laundry_craft', 'education_kids',
  'office_agency', 'fitness_studio'
];

const tiers = ['butik', 'standart', 'genis', 'flagship'];

const getPrompt = (archetype, tier) => {
    const base = "Photorealistic 3D isometric architectural floor plan render, cutaway view, clean white background, highly detailed, realistic lighting.";
    let sizeDesc = "";

    if (tier === 'butik') {
        sizeDesc = "Very small tiny space. Narrow layout. STRICT RULE: NO toilet, NO restroom. Extremely minimalist. Exactly 2 small tables or 2 small stations.";
    } else if (tier === 'standart') {
        sizeDesc = "Medium standard space. Has exactly 1 small single toilet room with a door. Moderate capacity, exactly 4 to 5 tables or stations. Standard counter.";
    } else if (tier === 'genis') {
        sizeDesc = "Large space. Separate male and female toilet rooms. Large service area, exactly 8 to 10 tables or stations. Spacious pathways. Employee backroom.";
    } else if (tier === 'flagship') {
        sizeDesc = "Huge flagship space. Premium luxury layout. Multiple restrooms, waiting lounge area, massive capacity 15 plus tables or stations. Complex multi-room layout.";
    }

    return `${base} Theme: modern ${archetype}. ${sizeDesc}`;
};

async function generateImage(prompt, filename) {
    const encodedPrompt = encodeURIComponent(prompt);
    const url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=600`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        
        const buffer = await res.arrayBuffer();
        fs.writeFileSync(filename, Buffer.from(buffer));
        console.log(`[OK] Saved: ${path.basename(filename)}`);
        return true;
    } catch (err) {
        console.error(`[ERROR] Failed to save: ${path.basename(filename)} - `, err.message);
        return false;
    }
}

async function run() {
    const outDir = path.join(__dirname, '../public/spaces');
    if (!fs.existsSync(outDir)) {
        fs.mkdirSync(outDir, { recursive: true });
    }

    console.log("Starting Pollinations AI generation...\n");

    for (const arch of archetypes) {
        for (const tier of tiers) {
            const filename = path.join(outDir, `${arch}-${tier}.jpg`);
            
            if (fs.existsSync(filename)) {
                console.log(`Skipping (already exists): ${arch}-${tier}.jpg`);
                continue;
            }
            
            console.log(`Generating: ${arch} - ${tier}...`);
            await generateImage(getPrompt(arch, tier), filename);
            
            // Wait 2.5 seconds between requests
            await new Promise(r => setTimeout(r, 2500));
        }
    }
    console.log("\nAll images generated successfully!");
}

run();