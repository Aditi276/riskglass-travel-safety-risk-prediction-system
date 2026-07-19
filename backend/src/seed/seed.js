require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Destination = require('../models/Destination');
const User = require('../models/User');

const DESTINATIONS = [
  { slug: 'paris', name: 'Paris', country: 'France', weather: 1, health: 1, political: 1, disaster: 1,
    wDesc: 'Seasonal storms possible; no severe systems tracked.', hDesc: 'Routine advisories only; no active outbreaks.', pDesc: 'Stable; isolated protest activity in central districts.', dDesc: 'No significant natural hazard activity detected in this region.' },
  { slug: 'tokyo', name: 'Tokyo', country: 'Japan', weather: 2, health: 1, political: 1, disaster: 3,
    wDesc: 'Typhoon season approach; monitor coastal advisories.', hDesc: 'Standard vaccination guidance; no outbreak alerts.', pDesc: 'Stable governance; low civil unrest risk.', dDesc: 'Active seismic monitoring; region sits on a major fault system.' },
  { slug: 'bangkok', name: 'Bangkok', country: 'Thailand', weather: 2, health: 2, political: 2, disaster: 2,
    wDesc: 'Monsoon flooding possible in low-lying districts.', hDesc: 'Dengue activity elevated this season.', pDesc: 'Occasional demonstrations; monitor local guidance.', dDesc: 'Elevated flood-hazard monitoring during monsoon season.' },
  { slug: 'cairo', name: 'Cairo', country: 'Egypt', weather: 1, health: 2, political: 2, disaster: 1,
    wDesc: 'Extreme heat advisories in summer months.', hDesc: 'Water-borne illness precautions recommended.', pDesc: 'Enhanced security presence in tourist zones.', dDesc: 'No significant natural hazard activity detected in this region.' },
  { slug: 'rio', name: 'Rio de Janeiro', country: 'Brazil', weather: 2, health: 2, political: 2, disaster: 2,
    wDesc: 'Heavy rain season increases landslide risk in hillside areas.', hDesc: 'Mosquito-borne illness precautions advised.', pDesc: 'Elevated petty crime; avoid isolated areas after dark.', dDesc: 'Landslide-hazard monitoring active in hillside communities.' },
  { slug: 'nyc', name: 'New York City', country: 'United States', weather: 2, health: 1, political: 1, disaster: 2,
    wDesc: 'Hurricane season monitoring for coastal areas.', hDesc: 'No active health advisories.', pDesc: 'Stable; standard urban precautions apply.', dDesc: 'Coastal storm-surge monitoring active during hurricane season.' },
  { slug: 'london', name: 'London', country: 'United Kingdom', weather: 1, health: 1, political: 1, disaster: 1,
    wDesc: 'Mild conditions; occasional wind advisories.', hDesc: 'No active health advisories.', pDesc: 'Stable; low unrest risk.', dDesc: 'No significant natural hazard activity detected in this region.' },
  { slug: 'nairobi', name: 'Nairobi', country: 'Kenya', weather: 1, health: 2, political: 2, disaster: 1,
    wDesc: 'Seasonal rains may affect regional travel routes.', hDesc: 'Malaria precautions recommended for surrounding regions.', pDesc: 'Monitor localized demonstrations near government buildings.', dDesc: 'No significant natural hazard activity detected in this region.' },
  { slug: 'manila', name: 'Manila', country: 'Philippines', weather: 3, health: 2, political: 2, disaster: 3,
    wDesc: 'Active typhoon system tracked; flooding likely.', hDesc: 'Seasonal dengue and flu activity elevated.', pDesc: 'Isolated regional security concerns outside metro area.', dDesc: 'Active typhoon and seismic-hazard monitoring in effect.' },
  { slug: 'istanbul', name: 'Istanbul', country: 'Türkiye', weather: 1, health: 1, political: 2, disaster: 3,
    wDesc: 'Stable seasonal conditions.', hDesc: 'No active health advisories.', pDesc: 'Periodic large gatherings; plan around scheduled events.', dDesc: 'Active seismic monitoring; region sits on a major fault system.' },
  { slug: 'mexicocity', name: 'Mexico City', country: 'Mexico', weather: 1, health: 2, political: 2, disaster: 3,
    wDesc: 'Air quality alerts possible in dry season.', hDesc: 'Altitude-related precautions for new arrivals.', pDesc: 'Exercise increased caution in specific districts.', dDesc: 'Active seismic monitoring; region sits on a major fault system.' },
  { slug: 'bali', name: 'Bali', country: 'Indonesia', weather: 2, health: 2, political: 1, disaster: 3,
    wDesc: 'Seasonal storms possible; no severe systems tracked.', hDesc: 'Mosquito-borne illness precautions advised.', pDesc: 'Stable; low unrest risk.', dDesc: 'Active volcanic and seismic monitoring, including tsunami-hazard zones.' },
  { slug: 'dubai', name: 'Dubai', country: 'UAE', weather: 1, health: 1, political: 1, disaster: 1,
    wDesc: 'Extreme summer heat; sandstorm advisories possible.', hDesc: 'No active health advisories.', pDesc: 'Stable; strict local regulations apply.', dDesc: 'No significant natural hazard activity detected in this region.' },
  { slug: 'moscow', name: 'Moscow', country: 'Russia', weather: 1, health: 1, political: 3, disaster: 1,
    wDesc: 'Severe winter cold advisories in season.', hDesc: 'No active health advisories.', pDesc: 'Elevated travel restrictions and reporting requirements in effect.', dDesc: 'No significant natural hazard activity detected in this region.' },
  { slug: 'kyiv', name: 'Kyiv', country: 'Ukraine', weather: 1, health: 2, political: 3, disaster: 1,
    wDesc: 'Standard seasonal conditions.', hDesc: 'Healthcare infrastructure strain reported in some regions.', pDesc: 'Active conflict-related travel restrictions in effect.', dDesc: 'No significant natural hazard activity detected in this region.' },
  { slug: 'beijing', name: 'Beijing', country: 'China', weather: 2, health: 1, political: 2, disaster: 2,
    wDesc: 'Seasonal air quality and sandstorm advisories.', hDesc: 'No active outbreak alerts.', pDesc: 'Enhanced monitoring of foreign travelers in some regions.', dDesc: 'Moderate seismic-hazard monitoring active in surrounding region.' },
  { slug: 'sydney', name: 'Sydney', country: 'Australia', weather: 2, health: 1, political: 1, disaster: 2,
    wDesc: 'Bushfire season monitoring in surrounding regions.', hDesc: 'No active health advisories.', pDesc: 'Stable; low unrest risk.', dDesc: 'Bushfire-hazard monitoring active in surrounding regions.' },
  { slug: 'capetown', name: 'Cape Town', country: 'South Africa', weather: 1, health: 1, political: 2, disaster: 2,
    wDesc: 'Seasonal drought monitoring in effect.', hDesc: 'No active health advisories.', pDesc: 'Localized petty crime; avoid isolated areas after dark.', dDesc: 'Drought and wildfire-hazard monitoring active in surrounding region.' },
  { slug: 'mumbai', name: 'Mumbai', country: 'India', weather: 2, health: 2, political: 1, disaster: 2,
    wDesc: 'Monsoon flooding likely in low-lying areas.', hDesc: 'Seasonal water-borne illness precautions advised.', pDesc: 'Stable; standard urban precautions apply.', dDesc: 'Elevated flood and cyclone-hazard monitoring during monsoon season.' },
  { slug: 'reykjavik', name: 'Reykjavik', country: 'Iceland', weather: 2, health: 1, political: 1, disaster: 3,
    wDesc: 'Standard seasonal conditions; occasional wind advisories.', hDesc: 'No active health advisories.', pDesc: 'Stable; very low unrest risk.', dDesc: 'Active volcanic and seismic monitoring near populated areas.' },
];

async function seed() {
  await connectDB();

  await Destination.deleteMany({});
  await Destination.insertMany(DESTINATIONS);
  console.log(`[seed] inserted ${DESTINATIONS.length} destinations`);

  const adminExists = await User.findOne({ email: 'admin@riskglass.app' });
  if (!adminExists) {
    await User.create({ name: 'Site Administrator', email: 'admin@riskglass.app', password: 'admin123', role: 'admin' });
    console.log('[seed] created admin account -> admin@riskglass.app / admin123');
  }

  const demoExists = await User.findOne({ email: 'demo@riskglass.app' });
  if (!demoExists) {
    await User.create({ name: 'Demo Traveler', email: 'demo@riskglass.app', password: 'demo123', role: 'traveler' });
    console.log('[seed] created demo account -> demo@riskglass.app / demo123');
  }

  console.log('[seed] done.');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
