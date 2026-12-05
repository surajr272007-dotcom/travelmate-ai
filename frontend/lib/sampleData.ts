import {
  BudgetCategory,
  ConversationPreview,
  Destination,
  ItineraryDay,
  MonthRecommendation,
  SavedTrip,
  TransportOption,
} from "@/types/travel";

const buildCalendar = (
  best: string[],
  crowded: string[],
  offseason: string[]
): MonthRecommendation[] => {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return months.map((month) => {
    if (best.includes(month)) {
      return { month, rating: "best", note: "Ideal weather & value" };
    }
    if (crowded.includes(month)) {
      return { month, rating: "crowded", note: "Peak tourist rush" };
    }
    if (offseason.includes(month)) {
      return { month, rating: "offseason", note: "Low fares, heavy weather" };
    }
    return { month, rating: "good", note: "Balanced shoulder season" };
  });
};

export const SAMPLE_DESTINATIONS: Destination[] = [
  {
    id: "munnar",
    name: "Munnar",
    state: "Kerala",
    region: "South",
    tagline: "Misty tea estates, shola forests, and budget homestays",
    imageUrl:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=80",
        caption: "Rolling tea plantations at dawn",
      },
      {
        url: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=1000&q=80",
        caption: "Western Ghats mist & winding roads",
      },
      {
        url: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1000&q=80",
        caption: "Hillside valleys & viewpoints",
      },
    ],
    illustrativeDailyBudgetInr: 1450,
    illustrativeWeekendBudgetInr: 4400,
    crowdLevel: "Moderate",
    bestMonths: ["Sep", "Oct", "Feb", "Mar"],
    monthlyCalendar: buildCalendar(
      ["Sep", "Oct", "Feb", "Mar"],
      ["Dec", "Jan", "May"],
      ["Jun", "Jul", "Aug"]
    ),
    highlights: ["Eravikulam National Park", "Kolukkumalai Sunrise", "Tea Museum"],
  },
  {
    id: "ooty",
    name: "Ooty",
    state: "Tamil Nadu",
    region: "South",
    tagline: "Nilgiri Mountain Railway & serene pine-lined trails",
    imageUrl:
      "https://images.unsplash.com/photo-1588416936097-41850ab3d86d?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1588416936097-41850ab3d86d?auto=format&fit=crop&w=1000&q=80",
        caption: "Nilgiri hills and eucalyptus slopes",
      },
      {
        url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80",
        caption: "Emerald Lake morning calm",
      },
    ],
    illustrativeDailyBudgetInr: 1550,
    illustrativeWeekendBudgetInr: 4700,
    crowdLevel: "High",
    bestMonths: ["Oct", "Nov", "Feb", "Mar"],
    monthlyCalendar: buildCalendar(
      ["Oct", "Nov", "Feb", "Mar"],
      ["Apr", "May", "Dec"],
      ["Jul", "Aug"]
    ),
    highlights: ["Nilgiri Toy Train", "Avalanche Lake", "Doddabetta Peak"],
  },
  {
    id: "coorg",
    name: "Coorg",
    state: "Karnataka",
    region: "South",
    tagline: "Coffee-scented hills, waterfalls, and Kodava hospitality",
    imageUrl:
      "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?auto=format&fit=crop&w=1000&q=80",
        caption: "Coffee estate trails in Kodagu",
      },
      {
        url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80",
        caption: "Dense rainforest canopy",
      },
    ],
    illustrativeDailyBudgetInr: 1600,
    illustrativeWeekendBudgetInr: 4900,
    crowdLevel: "Moderate",
    bestMonths: ["Oct", "Nov", "Feb", "Mar"],
    monthlyCalendar: buildCalendar(
      ["Oct", "Nov", "Feb", "Mar"],
      ["Dec", "Jan", "May"],
      ["Jul", "Aug"]
    ),
    highlights: ["Abbey Falls", "Mandalpatti Viewpoint", "Namdroling Monastery"],
  },
  {
    id: "jaipur",
    name: "Jaipur",
    state: "Rajasthan",
    region: "North",
    tagline: "Pink sandstone forts, stepwells, and vibrant street food",
    imageUrl:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=80",
        caption: "Hawa Mahal facade in morning light",
      },
      {
        url: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80",
        caption: "Amer Fort ramparts",
      },
    ],
    illustrativeDailyBudgetInr: 1350,
    illustrativeWeekendBudgetInr: 4100,
    crowdLevel: "High",
    bestMonths: ["Oct", "Nov", "Feb", "Mar"],
    monthlyCalendar: buildCalendar(
      ["Oct", "Nov", "Feb", "Mar"],
      ["Dec", "Jan"],
      ["May", "Jun", "Jul"]
    ),
    highlights: ["Amer Fort", "Nahargarh Sunset", "Panna Meena ka Kund"],
  },
  {
    id: "manali",
    name: "Manali",
    state: "Himachal Pradesh",
    region: "North",
    tagline: "Backpackers' haven in Old Manali with Himalayan trails",
    imageUrl:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80",
        caption: "Snow-dusted Pir Panjal peaks",
      },
      {
        url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80",
        caption: "Alpine ridge above Solang",
      },
    ],
    illustrativeDailyBudgetInr: 1650,
    illustrativeWeekendBudgetInr: 5200,
    crowdLevel: "Peak",
    bestMonths: ["Mar", "Apr", "Oct", "Nov"],
    monthlyCalendar: buildCalendar(
      ["Mar", "Apr", "Oct", "Nov"],
      ["May", "Jun", "Dec", "Jan"],
      ["Jul", "Aug"]
    ),
    highlights: ["Old Manali Cafes", "Jogini Waterfall", "Atal Tunnel & Sissu"],
  },
  {
    id: "varanasi",
    name: "Varanasi",
    state: "Uttar Pradesh",
    region: "North",
    tagline: "Ancient riverfront ghats, dawn boat rides & timeless alleys",
    imageUrl:
      "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1000&q=80",
        caption: "Ganga ghats at sunrise",
      },
    ],
    illustrativeDailyBudgetInr: 1100,
    illustrativeWeekendBudgetInr: 3400,
    crowdLevel: "High",
    bestMonths: ["Oct", "Nov", "Feb", "Mar"],
    monthlyCalendar: buildCalendar(
      ["Oct", "Nov", "Feb", "Mar"],
      ["Dec", "Jan"],
      ["May", "Jun", "Aug"]
    ),
    highlights: ["Assi Ghat Subah-e-Banaras", "Sarnath", "Kashi Street Food"],
  },
  {
    id: "goa",
    name: "Goa",
    state: "Goa",
    region: "West",
    tagline: "Off-season coastal serenity, Portuguese quarters & hostels",
    imageUrl:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=80",
        caption: "Palm-fringed South Goa coast",
      },
    ],
    illustrativeDailyBudgetInr: 1750,
    illustrativeWeekendBudgetInr: 5400,
    crowdLevel: "Peak",
    bestMonths: ["Oct", "Nov", "Feb", "Mar"],
    monthlyCalendar: buildCalendar(
      ["Oct", "Nov", "Feb", "Mar"],
      ["Dec", "Jan"],
      ["Jun", "Jul", "Aug"]
    ),
    highlights: ["Fontainhas Walk", "Palolem Beach", "Chapora Fort"],
  },
  {
    id: "meghalaya",
    name: "Meghalaya",
    state: "Meghalaya",
    region: "Northeast",
    tagline: "Living root bridges, canyon trails, and crystal-clear rivers",
    imageUrl:
      "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80",
    gallery: [
      {
        url: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1000&q=80",
        caption: "Lush Khasi hills and waterfalls",
      },
    ],
    illustrativeDailyBudgetInr: 1850,
    illustrativeWeekendBudgetInr: 5800,
    crowdLevel: "Low",
    bestMonths: ["Oct", "Nov", "Feb", "Mar", "Apr"],
    monthlyCalendar: buildCalendar(
      ["Oct", "Nov", "Feb", "Mar", "Apr"],
      ["Dec"],
      ["Jun", "Jul", "Aug"]
    ),
    highlights: ["Nongriat Double Decker Bridge", "Laitlum Canyons", "Dawki"],
  },
];

export const SUGGESTED_PROMPTS: string[] = [
  "Plan a 3-day trip under ₹5,000.",
  "Find less-crowded hill stations in South India.",
  "Compare train vs flight for a trip to Jaipur.",
  "Which is the cheapest month to visit Goa?",
];

export const SAMPLE_CONVERSATIONS: ConversationPreview[] = [
  {
    id: "conv-1",
    title: "3-day Munnar trip under ₹5,000",
    destination: "Munnar, Kerala",
    updatedAt: "Sample preview",
    budgetTagInr: 4400,
  },
  {
    id: "conv-2",
    title: "Jaipur train vs flight comparison",
    destination: "Jaipur, Rajasthan",
    updatedAt: "Sample preview",
    budgetTagInr: 4100,
  },
  {
    id: "conv-3",
    title: "Offbeat Meghalaya group split",
    destination: "Meghalaya",
    updatedAt: "Sample preview",
    budgetTagInr: 5800,
  },
];

export const SAMPLE_SAVED_TRIPS: SavedTrip[] = [
  {
    id: "trip-munnar",
    title: "Munnar Tea Trail Weekend",
    destination: "Munnar",
    state: "Kerala",
    days: 3,
    travelers: 2,
    illustrativeTotalInr: 8800,
    bestMonth: "October",
    crowdLevel: "Moderate",
  },
  {
    id: "trip-varanasi",
    title: "Varanasi Heritage & Ghats",
    destination: "Varanasi",
    state: "Uttar Pradesh",
    days: 3,
    travelers: 1,
    illustrativeTotalInr: 3400,
    bestMonth: "November",
    crowdLevel: "High",
  },
  {
    id: "trip-meghalaya",
    title: "Shillong & Cherrapunji Backpack",
    destination: "Meghalaya",
    state: "Meghalaya",
    days: 4,
    travelers: 4,
    illustrativeTotalInr: 23200,
    bestMonth: "November",
    crowdLevel: "Low",
  },
];

export const SAMPLE_BUDGET_BREAKDOWN: BudgetCategory[] = [
  { label: "Hostel / Homestay (2 nights)", amountInr: 1600, colorClass: "bg-saffron-500" },
  { label: "Intercity Sleeper & Local Bus", amountInr: 1200, colorClass: "bg-emerald-500" },
  { label: "Local Meals & Chai", amountInr: 950, colorClass: "bg-sky-500" },
  { label: "Entry Tickets & Activities", amountInr: 450, colorClass: "bg-amber-300" },
  { label: "Contingency Buffer", amountInr: 200, colorClass: "bg-zinc-500" },
];

export const SAMPLE_ITINERARY: ItineraryDay[] = [
  {
    day: 1,
    title: "Arrival & Tea Estate Walk",
    activities: [
      {
        timeOfDay: "Morning",
        title: "Overnight KSRTC Bus Arrival & Hostel Check-in",
        description: "Arrive at Munnar town stand, freshen up at a budget dorm near Chithirapuram.",
        illustrativeCostInr: 800,
      },
      {
        timeOfDay: "Afternoon",
        title: "KDHP Tea Museum & Estate Trail",
        description: "Explore tea processing history and walk through public plantation paths.",
        illustrativeCostInr: 350,
      },
      {
        timeOfDay: "Evening",
        title: "Local Mess Dinner & Market Stroll",
        description: "Try Kerala parotta, vegetable stew, and freshly brewed cardamom tea.",
        illustrativeCostInr: 250,
      },
    ],
  },
  {
    day: 2,
    title: "Shola Peaks & Echo Point",
    activities: [
      {
        timeOfDay: "Morning",
        title: "Eravikulam National Park (Early Slot)",
        description: "Take the state bus early to avoid peak queues and spot Nilgiri tahr.",
        illustrativeCostInr: 400,
      },
      {
        timeOfDay: "Afternoon",
        title: "Mattupetty Dam & Kundala Lake",
        description: "Shared auto loop covering viewpoints without private cab markups.",
        illustrativeCostInr: 450,
      },
      {
        timeOfDay: "Evening",
        title: "Pothamedu Sunset Viewpoint",
        description: "Panoramic valley views followed by budget South Indian thali.",
        illustrativeCostInr: 300,
      },
    ],
  },
  {
    day: 3,
    title: "Sunrise Ridge & Return",
    activities: [
      {
        timeOfDay: "Morning",
        title: "Lockhart Gap Morning Mist",
        description: "Quiet morning viewpoint before checking out and catching the return bus.",
        illustrativeCostInr: 450,
      },
      {
        timeOfDay: "Afternoon",
        title: "Return Journey to Kochi / Coimbatore",
        description: "Board afternoon state transport bus back to railway junction.",
        illustrativeCostInr: 600,
      },
    ],
  },
];

export const SAMPLE_TRANSPORT_OPTIONS: TransportOption[] = [
  {
    mode: "Train",
    routeExample: "Delhi → Jaipur (Sleeper / 3A)",
    duration: "4h 30m",
    illustrativeCostInr: 480,
    comfortScore: 4,
    bestFor: "Best overall balance of cost, legroom & punctuality",
  },
  {
    mode: "Bus",
    routeExample: "Delhi → Jaipur (RSRTC Volvo)",
    duration: "5h 45m",
    illustrativeCostInr: 750,
    comfortScore: 3,
    bestFor: "Flexible departure times & last-mile drop points",
  },
  {
    mode: "Flight",
    routeExample: "DEL → JAI (Economy Advance)",
    duration: "1h 05m",
    illustrativeCostInr: 3200,
    comfortScore: 5,
    bestFor: "Time-critical trips when booked 3+ weeks ahead",
  },
];
