export interface DestinationIntelligenceProfile {
  id: string;
  name: string;
  state: string;
  aliases: string[];
  typicalCrowdLevel: "Low" | "Moderate" | "High" | "Peak";
  peakMonths: string[];
  budgetFriendlyMonths: string[];
  recommendedMonths: string[];
  offSeasonMonths: string[];
  weekendVsWeekday: string;
  festivalImpact: string;
  lessCrowdedAlternatives: string[];
  climateSummary: string;
  temperatureRangeC: string;
  monsoonRisk: "Low" | "Moderate" | "High";
  seasonalActivities: string[];
  stayPerNightInr: {
    budget: number;
    standard: number;
    premium: number;
  };
  foodPerPersonPerDayInr: {
    budget: number;
    standard: number;
    premium: number;
  };
  typicalTransportPerPersonInr: number;
}

export const INDIAN_DESTINATIONS_DATA: DestinationIntelligenceProfile[] = [
  {
    id: "munnar",
    name: "Munnar",
    state: "Kerala",
    aliases: ["munnar", "idukki", "kolukkumalai"],
    typicalCrowdLevel: "Moderate",
    peakMonths: ["Dec", "Jan", "Apr", "May"],
    budgetFriendlyMonths: ["Sep", "Feb", "Mar"],
    recommendedMonths: ["Sep", "Oct", "Feb", "Mar"],
    offSeasonMonths: ["Jun", "Jul", "Aug"],
    weekendVsWeekday:
      "Weekends (Fri–Sun) see 2x–3x traffic along Mattupetty & Top Station roads; weekdays are notably calmer.",
    festivalImpact:
      "Onam (Aug/Sep), Christmas–New Year, and summer school holidays (Apr–May) drive sharp homestay rate spikes.",
    lessCrowdedAlternatives: ["Vagamon", "Kanthalloor", "Idukki", "Valparai"],
    climateSummary:
      "Cool highland climate with misty mornings; heavy southwest monsoon showers from June to August.",
    temperatureRangeC: "12°C – 24°C",
    monsoonRisk: "High",
    seasonalActivities: [
      "Tea estate walks & KDHP Tea Museum",
      "Eravikulam National Park (closed Feb–Mar for calving)",
      "Kolukkumalai sunrise trek",
    ],
    stayPerNightInr: { budget: 750, standard: 2200, premium: 5500 },
    foodPerPersonPerDayInr: { budget: 350, standard: 700, premium: 1500 },
    typicalTransportPerPersonInr: 900,
  },
  {
    id: "ooty",
    name: "Ooty",
    state: "Tamil Nadu",
    aliases: ["ooty", "udhagamandalam", "coonoor", "nilgiris"],
    typicalCrowdLevel: "High",
    peakMonths: ["Apr", "May", "Dec", "Jan"],
    budgetFriendlyMonths: ["Sep", "Oct", "Feb", "Mar"],
    recommendedMonths: ["Oct", "Nov", "Feb", "Mar"],
    offSeasonMonths: ["Jul", "Aug"],
    weekendVsWeekday:
      "Long weekends from Bengaluru/Chennai cause heavy ghat-road congestion; Tue–Thu visits are much smoother.",
    festivalImpact:
      "May Summer Festival & Flower Show and December holidays create peak hotel demand.",
    lessCrowdedAlternatives: ["Kotagiri", "Coonoor", "Yercaud", "Kodaikanal (off-centre)"],
    climateSummary:
      "Crisp Nilgiri hill weather; chilly winter nights and moderate monsoon rains Jun–Aug & Oct–Nov.",
    temperatureRangeC: "10°C – 22°C",
    monsoonRisk: "Moderate",
    seasonalActivities: [
      "Nilgiri Mountain Railway toy train",
      "Avalanche Lake & Doddabetta Peak",
      "Botanical Garden walks",
    ],
    stayPerNightInr: { budget: 850, standard: 2400, premium: 6000 },
    foodPerPersonPerDayInr: { budget: 380, standard: 750, premium: 1600 },
    typicalTransportPerPersonInr: 1000,
  },
  {
    id: "coorg",
    name: "Coorg",
    state: "Karnataka",
    aliases: ["coorg", "kodagu", "madikeri", "kushalnagar"],
    typicalCrowdLevel: "Moderate",
    peakMonths: ["Dec", "Jan", "Apr", "May"],
    budgetFriendlyMonths: ["Sep", "Oct", "Feb", "Mar"],
    recommendedMonths: ["Oct", "Nov", "Feb", "Mar"],
    offSeasonMonths: ["Jun", "Jul", "Aug"],
    weekendVsWeekday:
      "Strong weekend surge from Bengaluru & Mysuru; weekday homestays are often 20–30% more negotiable.",
    festivalImpact:
      "Dasara (Oct), Diwali, and Christmas–New Year bring peak occupancy in Madikeri estates.",
    lessCrowdedAlternatives: ["Sakleshpur", "Chikmagalur (offbeat)", "Kabini outskirts"],
    climateSummary:
      "Humid subtropical highlands with lush post-monsoon greenery and cool winter mornings.",
    temperatureRangeC: "14°C – 27°C",
    monsoonRisk: "High",
    seasonalActivities: [
      "Coffee plantation walks",
      "Abbey Falls & Iruppu Falls (best post-monsoon)",
      "Mandalpatti jeep trail",
    ],
    stayPerNightInr: { budget: 850, standard: 2500, premium: 6200 },
    foodPerPersonPerDayInr: { budget: 400, standard: 800, premium: 1700 },
    typicalTransportPerPersonInr: 950,
  },
  {
    id: "jaipur",
    name: "Jaipur",
    state: "Rajasthan",
    aliases: ["jaipur", "pink city", "amer"],
    typicalCrowdLevel: "High",
    peakMonths: ["Nov", "Dec", "Jan", "Feb"],
    budgetFriendlyMonths: ["Mar", "Sep", "Oct"],
    recommendedMonths: ["Oct", "Nov", "Feb", "Mar"],
    offSeasonMonths: ["May", "Jun"],
    weekendVsWeekday:
      "Forts (Amer, Hawa Mahal) see heavy weekend and tour-bus crowds after 10 AM; early morning weekday visits are quietest.",
    festivalImpact:
      "Jaipur Literature Festival (Jan), Diwali, and winter wedding season sharply raise mid-range hotel tariffs.",
    lessCrowdedAlternatives: ["Bundi", "Alwar", "Pushkar (non-fair)", "Bikaner"],
    climateSummary:
      "Semi-arid climate: pleasant sunny winters, intense dry heat Apr–Jun (40°C+), brief monsoon Jul–Aug.",
    temperatureRangeC: "10°C – 42°C (winter 10–25°C)",
    monsoonRisk: "Low",
    seasonalActivities: [
      "Amer Fort & Nahargarh sunset",
      "Old City heritage walk & stepwells",
      "Street food trail in Johari/Bapu Bazaar",
    ],
    stayPerNightInr: { budget: 650, standard: 2000, premium: 5500 },
    foodPerPersonPerDayInr: { budget: 350, standard: 750, premium: 1600 },
    typicalTransportPerPersonInr: 800,
  },
  {
    id: "manali",
    name: "Manali",
    state: "Himachal Pradesh",
    aliases: ["manali", "old manali", "solang", "kullu"],
    typicalCrowdLevel: "Peak",
    peakMonths: ["May", "Jun", "Dec", "Jan"],
    budgetFriendlyMonths: ["Mar", "Apr", "Oct", "Nov"],
    recommendedMonths: ["Mar", "Apr", "Oct", "Nov"],
    offSeasonMonths: ["Jul", "Aug"],
    weekendVsWeekday:
      "Weekend Volvo arrivals from Delhi pack Mall Road & Solang; mid-week stays in Old Manali or Vashisht are calmer.",
    festivalImpact:
      "Christmas/New Year snow rush and May–June North Indian school vacations create severe traffic jams.",
    lessCrowdedAlternatives: ["Jibhi", "Tirthan Valley", "Sainj Valley", "Barot"],
    climateSummary:
      "Alpine valley: sub-zero winter nights with snow Dec–Feb, pleasant spring/autumn, landslide risk in Jul–Aug monsoon.",
    temperatureRangeC: "-2°C – 25°C",
    monsoonRisk: "High",
    seasonalActivities: [
      "Old Manali & Vashisht village walks",
      "Atal Tunnel & Sissu valley excursion",
      "Jogini Waterfall trek",
    ],
    stayPerNightInr: { budget: 750, standard: 2300, premium: 5800 },
    foodPerPersonPerDayInr: { budget: 400, standard: 800, premium: 1600 },
    typicalTransportPerPersonInr: 1600,
  },
  {
    id: "varanasi",
    name: "Varanasi",
    state: "Uttar Pradesh",
    aliases: ["varanasi", "banaras", "kashi"],
    typicalCrowdLevel: "High",
    peakMonths: ["Nov", "Dec", "Jan", "Feb"],
    budgetFriendlyMonths: ["Mar", "Sep", "Oct"],
    recommendedMonths: ["Oct", "Nov", "Feb", "Mar"],
    offSeasonMonths: ["May", "Jun"],
    weekendVsWeekday:
      "Dashashwamedh Ghat is busy every evening; Assi Ghat & morning boat rides around 5:30 AM are serene.",
    festivalImpact:
      "Dev Deepawali (Nov), Maha Shivaratri, and Shravan month bring massive pilgrim influx and surge pricing.",
    lessCrowdedAlternatives: ["Sarnath (day trip)", "Chunar", "Prayagraj (non-Kumbh)"],
    climateSummary:
      "Gangetic plains climate: cool misty winters, hot summers Apr–Jun, humid monsoon Jul–Sep.",
    temperatureRangeC: "9°C – 43°C (winter 9–24°C)",
    monsoonRisk: "Moderate",
    seasonalActivities: [
      "Sunrise boat ride across southern ghats",
      "Subah-e-Banaras at Assi Ghat",
      "Sarnath Buddhist circuit",
    ],
    stayPerNightInr: { budget: 550, standard: 1800, premium: 4800 },
    foodPerPersonPerDayInr: { budget: 300, standard: 650, premium: 1400 },
    typicalTransportPerPersonInr: 900,
  },
  {
    id: "goa",
    name: "Goa",
    state: "Goa",
    aliases: ["goa", "panaji", "palolem", "anjuna", "baga", "calangute"],
    typicalCrowdLevel: "Peak",
    peakMonths: ["Dec", "Jan"],
    budgetFriendlyMonths: ["Jun", "Jul", "Aug", "Sep", "Oct", "Mar"],
    recommendedMonths: ["Oct", "Nov", "Feb", "Mar"],
    offSeasonMonths: ["Jun", "Jul", "Aug"],
    weekendVsWeekday:
      "North Goa beaches are crowded Fri–Sun; South Goa (Palolem, Agonda, Patnem) remains significantly quieter.",
    festivalImpact:
      "Christmas, New Year, Sunburn/year-end week (Dec 22–Jan 3), and Carnival (Feb) multiply hostel/hotel prices 2x–4x.",
    lessCrowdedAlternatives: ["Gokarna", "South Goa (Agonda/Cola)", "Varkala", "Tarkarli"],
    climateSummary:
      "Tropical coastal climate: dry sunny winters Nov–Mar, humid pre-summer Apr–May, lush heavy monsoon Jun–Sep.",
    temperatureRangeC: "22°C – 34°C",
    monsoonRisk: "High",
    seasonalActivities: [
      "Fontainhas Latin Quarter heritage walk",
      "South Goa quiet beaches & backwaters",
      "Monsoon spice farms & Dudhsagar (seasonal)",
    ],
    stayPerNightInr: { budget: 750, standard: 2400, premium: 6500 },
    foodPerPersonPerDayInr: { budget: 450, standard: 900, premium: 2000 },
    typicalTransportPerPersonInr: 1400,
  },
  {
    id: "meghalaya",
    name: "Meghalaya",
    state: "Meghalaya",
    aliases: ["meghalaya", "shillong", "cherrapunji", "sohra", "dawki", "nongriat"],
    typicalCrowdLevel: "Low",
    peakMonths: ["Nov", "Dec", "Apr"],
    budgetFriendlyMonths: ["Feb", "Mar", "Oct"],
    recommendedMonths: ["Oct", "Nov", "Feb", "Mar", "Apr"],
    offSeasonMonths: ["Jun", "Jul", "Aug"],
    weekendVsWeekday:
      "Shillong & Dawki get busy on weekends from Guwahati; Nongriat & Laitlum stay relatively peaceful on weekdays.",
    festivalImpact:
      "Shillong Cherry Blossom Festival (Nov) & NH7/autumn weekends raise Shillong homestay demand.",
    lessCrowdedAlternatives: ["Mawphanlur", "Kongthong", "Smit", "Jowai"],
    climateSummary:
      "Cool subtropical hills with world-record monsoon rains Jun–Aug; crystal-clear rivers Oct–Feb.",
    temperatureRangeC: "8°C – 24°C",
    monsoonRisk: "High",
    seasonalActivities: [
      "Nongriat Double Decker Living Root Bridge trek",
      "Dawki Umngot River (clearest Nov–Feb)",
      "Laitlum Canyons & Nohkalikai Falls",
    ],
    stayPerNightInr: { budget: 850, standard: 2300, premium: 5500 },
    foodPerPersonPerDayInr: { budget: 400, standard: 800, premium: 1600 },
    typicalTransportPerPersonInr: 1800,
  },
];

const DEFAULT_INDIA_PROFILE: DestinationIntelligenceProfile = {
  id: "india-general",
  name: "India Destination",
  state: "India",
  aliases: [],
  typicalCrowdLevel: "Moderate",
  peakMonths: ["Dec", "Jan", "May"],
  budgetFriendlyMonths: ["Feb", "Mar", "Sep", "Oct"],
  recommendedMonths: ["Oct", "Nov", "Feb", "Mar"],
  offSeasonMonths: ["Jun", "Jul", "Aug"],
  weekendVsWeekday:
    "Weekends and long holidays generally experience higher transit and attraction crowds than mid-week days.",
  festivalImpact:
    "Major national/regional festivals (Diwali, Holi, Dussehra, Christmas–NYE) typically increase transport & stay rates.",
  lessCrowdedAlternatives: ["Nearby offbeat hill towns or heritage villages"],
  climateSummary:
    "Varies by region; October–March is typically the most comfortable window across most Indian circuits.",
  temperatureRangeC: "15°C – 32°C (varies by region)",
  monsoonRisk: "Moderate",
  seasonalActivities: [
    "Local heritage walks",
    "Regional street food exploration",
    "Public viewpoints & nature trails",
  ],
  stayPerNightInr: { budget: 750, standard: 2200, premium: 5500 },
  foodPerPersonPerDayInr: { budget: 350, standard: 750, premium: 1600 },
  typicalTransportPerPersonInr: 1100,
};

export const findDestinationProfile = (
  query?: string
): DestinationIntelligenceProfile => {
  if (!query) return DEFAULT_INDIA_PROFILE;
  const normalized = query.toLowerCase();
  const match = INDIAN_DESTINATIONS_DATA.find((d) =>
    d.aliases.some((alias) => normalized.includes(alias))
  );
  return match || DEFAULT_INDIA_PROFILE;
};
