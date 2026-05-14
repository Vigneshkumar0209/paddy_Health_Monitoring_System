// agriRules.js
// 50 Human-Readable Action Rules for Paddy Farmers

import React from "react";
import { 
  ThermometerSun, CloudRain, Wind, AlertTriangle, 
  ShieldAlert, CheckCircle, Droplets, Bug, Sprout, Waves, 
  Leaf, Activity, Sun, CloudLightning, Tornado
} from "lucide-react";

export const ADVISORY_RULES = [
  // 1-10: PEST & INSECT MANAGEMENT
  {
    id: "r1", condition: (data) => Number(data.humidity) > 85 && Number(data.max_temp_c) >= 28 && Number(data.unhealthy_pct) > 20,
    type: "danger", icon: <Bug size={18} />, text: "Look for Brown Plant Hopper (Pugaiyan) insects at the base of the rice stems. If found, drain the water from the field for two days."
  },
  {
    id: "r2", condition: (data) => Number(data.max_temp_c) > 32 && Number(data.rainfall_mm) === 0 && Number(data.moderate_pct) > 25,
    type: "warning", icon: <Bug size={18} />, text: "Check for 'dead hearts' in the field. This indicates Stem Borer attack. If more than 2 in 10 plants are affected, use recommended medicine."
  },
  {
    id: "r3", condition: (data) => Number(data.humidity) > 80 && Number(data.rainfall_mm) < 5 && Number(data.max_temp_c) < 30,
    type: "warning", icon: <Leaf size={18} />, text: "Inspect for folded leaves with white webbing. This is a sign of Leaf Folder. Avoid using too much Urea fertilizer right now."
  },
  {
    id: "r4", condition: (data) => Number(data.humidity) > 90 && Number(data.rainfall_mm) > 5,
    type: "danger", icon: <Bug size={18} />, text: "Overcast and wet weather increases Gall Midge risk. Look for silver-colored shoots. Ensure the field edges are clear of weeds."
  },
  {
    id: "r5", condition: (data) => Number(data.max_temp_c) > 34 && Number(data.rainfall_mm) === 0 && Number(data.unhealthy_pct) > 20,
    type: "danger", icon: <Bug size={18} />, text: "Severe dry heat is causing Thrips. If leaf tips are rolling and drying up, flood the field immediately to save the crop."
  },
  {
    id: "r6", condition: (data) => Number(data.max_temp_c) >= 27 && Number(data.max_temp_c) <= 30 && Number(data.rainfall_mm) > 2,
    type: "warning", icon: <Bug size={18} />, text: "If the crop is in the milking stage, check for Gundhi Bugs in the early morning. They suck the milk from the grains."
  },
  {
    id: "r7", condition: (data) => Number(data.humidity) > 85 && Number(data.rainfall_mm) < 2 && Number(data.moderate_pct) > 30,
    type: "warning", icon: <Bug size={18} />, text: "Check for white streaks on leaf surfaces. This indicates Rice Hispa. Hand-pick the insects if the area is small."
  },
  {
    id: "r8", condition: (data) => Number(data.max_temp_c) > 35 && Number(data.rainfall_mm) === 0,
    type: "danger", icon: <Bug size={18} />, text: "Drought promotes Mealybugs. Look for stunted patches with white waxy masses. Remove affected plants to stop the spread."
  },
  {
    id: "r9", condition: (data) => Number(data.rainfall_mm) > 15 && Number(data.moderate_pct) > 10,
    type: "info", icon: <Bug size={18} />, text: "Stagnant water attracts Whorl Maggots. Check for damage on the margins of new leaves."
  },
  {
    id: "r10", condition: (data) => Number(data.unhealthy_pct) > 40,
    type: "danger", icon: <ShieldAlert size={18} />, text: "Large patches of the field look weak. Walk through the field today to check for insect clusters or root rot."
  },

  // 11-20: DISEASE MANAGEMENT
  {
    id: "r11", condition: (data) => Number(data.rainfall_mm) > 20 && Number(data.wind_speed_kmh) > 15,
    type: "danger", icon: <CloudLightning size={18} />, text: "Heavy rain and wind can spread Bacterial Leaf Blight. If leaf edges turn yellow/white, drain the field water immediately."
  },
  {
    id: "r12", condition: (data) => Number(data.humidity) > 90 && Number(data.max_temp_c) >= 24 && Number(data.max_temp_c) <= 28,
    type: "danger", icon: <Droplets size={18} />, text: "Cool mornings and heavy dew favor Rice Blast fungus. Look for diamond-shaped spots on leaves and spray if needed."
  },
  {
    id: "r13", condition: (data) => Number(data.humidity) > 95 && Number(data.max_temp_c) >= 28 && Number(data.healthy_pct) > 70,
    type: "warning", icon: <Leaf size={18} />, text: "Thick green growth traps moisture. Check the bottom of the plants for gray water-soaked spots (Sheath Blight)."
  },
  {
    id: "r14", condition: (data) => Number(data.rainfall_mm) > 5 && Number(data.humidity) > 90 && Number(data.max_temp_c) < 30,
    type: "warning", icon: <Sprout size={18} />, text: "Rain during the flowering stage can cause False Smut. Look for yellow or green velvety balls on the grains."
  },
  {
    id: "r15", condition: (data) => Number(data.moderate_pct) > 40 && Number(data.max_temp_c) > 28,
    type: "danger", icon: <Activity size={18} />, text: "If plants look yellow and stunted during a dry spell, check for Tungro virus spread by green insects."
  },
  {
    id: "r16", condition: (data) => Number(data.unhealthy_pct) > 20 && Number(data.humidity) > 85,
    type: "warning", icon: <ShieldAlert size={18} />, text: "High humidity is causing weak patches. Check for brown oval spots on leaves (Brown Spot disease)."
  },
  {
    id: "r17", condition: (data) => Number(data.humidity) > 90 && Number(data.wind_speed_kmh) < 10,
    type: "warning", icon: <Leaf size={18} />, text: "Still, humid air promotes Sheath Rot. Check the leaves wrapping the young grains for brown discolorations."
  },
  {
    id: "r18", condition: (data) => Number(data.unhealthy_pct) > 10 && Number(data.max_temp_c) > 30 && Number(data.rainfall_mm) > 10,
    type: "info", icon: <Sprout size={18} />, text: "Watch for unusually tall and thin pale plants. This is Foot Rot. Pull them out and destroy them immediately."
  },
  {
    id: "r19", condition: (data) => Number(data.unhealthy_pct) > 30 && Number(data.max_temp_c) > 28,
    type: "warning", icon: <Activity size={18} />, text: "Severe stunting with too many tiny tillers may be Grassy Stunt. Remove the infected plants to save the rest of the field."
  },
  {
    id: "r20", condition: (data) => Number(data.max_temp_c) > 33 && Number(data.humidity) > 80,
    type: "danger", icon: <AlertTriangle size={18} />, text: "Extreme heat and humidity during grain formation cause Blight. Grains may turn gray and empty. Ensure proper water."
  },

  // 21-30: WATER & CLAY SOIL MANAGEMENT
  {
    id: "r21", condition: (data) => Number(data.rainfall_mm) > 35,
    type: "danger", icon: <Waves size={18} />, text: "Heavy rain has flooded the field. Open the drainage channels (Vadikals) immediately to prevent the plants from drowning."
  },
  {
    id: "r22", condition: (data) => Number(data.max_temp_c) >= 38 && Number(data.rainfall_mm) === 0,
    type: "danger", icon: <ThermometerSun size={18} />, text: "Extreme heat will crack the clay soil and tear the roots. Flood the field to at least 5cm depth today."
  },
  {
    id: "r23", condition: (data) => Number(data.rainfall_mm) > 10 && Number(data.rainfall_mm) <= 25,
    type: "info", icon: <Waves size={18} />, text: "Moderate rain is falling. Close the field water outlets to collect this rainwater and save on pumping costs."
  },
  {
    id: "r24", condition: (data) => Number(data.max_temp_c) > 33 && Number(data.rainfall_mm) === 0 && Number(data.healthy_pct) > 60,
    type: "info", icon: <Droplets size={18} />, text: "The healthy crop is drinking a lot of water in this heat. Make sure the water level does not drop too low."
  },
  {
    id: "r25", condition: (data) => Number(data.wind_speed_kmh) > 25 && Number(data.rainfall_mm) < 2,
    type: "danger", icon: <Waves size={18} />, text: "Strong dry winds can increase salt levels on leaves. If possible, flush the field with fresh water."
  },
  {
    id: "r26", condition: (data) => Number(data.max_temp_c) < 22,
    type: "warning", icon: <Leaf size={18} />, text: "Cool weather is slowing down grain growth. If leaves turn purplish, the plants are struggling with the cold."
  },
  {
    id: "r27", condition: (data) => Number(data.rainfall_mm) > 50,
    type: "danger", icon: <Waves size={18} />, text: "Emergency drainage required. The current heavy rain can submerge the crop for too long."
  },
  {
    id: "r28", condition: (data) => Number(data.max_temp_c) > 32 && Number(data.rainfall_mm) > 10,
    type: "info", icon: <Activity size={18} />, text: "Warm and wet weather is good for soil health. Natural fertilizers in the soil are breaking down well for the plants."
  },
  {
    id: "r29", condition: (data) => Number(data.unhealthy_pct) > 25 && Number(data.rainfall_mm) < 5,
    type: "warning", icon: <Leaf size={18} />, text: "The field is showing stress patches. Check if the water is reaching all corners of the field evenly."
  },
  {
    id: "r30", condition: (data) => Number(data.humidity) > 95 && Number(data.max_temp_c) < 25,
    type: "info", icon: <Droplets size={18} />, text: "Very high humidity and cool air. Expect heavy morning dew. Wait for the sun to dry the leaves before doing any work."
  },

  // 31-40: WEATHER & OPERATION EXTREMES
  {
    id: "r31", condition: (data) => Number(data.max_temp_c) >= 40,
    type: "danger", icon: <Sun size={18} />, text: "Dangerous heat wave. Keep the water deep (8-10cm) to cool the plants, or the grains will not form properly."
  },
  {
    id: "r32", condition: (data) => Number(data.wind_speed_kmh) > 35,
    type: "danger", icon: <Tornado size={18} />, text: "Strong winds/Cyclone alert. The crop might fall over (lodging). Do not go into the field during high winds."
  },
  {
    id: "r33", condition: (data) => Number(data.max_temp_c) < 20,
    type: "warning", icon: <ThermometerSun size={18} />, text: "Cold weather alert. This will slow down the growth. Keep water in the field to act as a blanket for the roots."
  },
  {
    id: "r34", condition: (data) => Number(data.wind_speed_kmh) >= 15,
    type: "warning", icon: <Wind size={18} />, text: "It is too windy to spray any medicine or fertilizer today. The wind will blow it away to other fields."
  },
  {
    id: "r35", condition: (data) => Number(data.rainfall_mm) > 15,
    type: "warning", icon: <CloudRain size={18} />, text: "Rain is falling. Do not apply any fertilizers or sprays today, as the rain will wash them away instantly."
  },
  {
    id: "r36", condition: (data) => Number(data.wind_speed_kmh) < 12 && Number(data.rainfall_mm) === 0 && Number(data.max_temp_c) < 32,
    type: "success", icon: <CheckCircle size={18} />, text: "Weather is perfect for spraying medicine or fertilizers right now. It is calm, dry, and not too hot."
  },
  {
    id: "r37", condition: (data) => Number(data.healthy_pct) > 50 && Number(data.rainfall_mm) === 0 && Number(data.max_temp_c) > 30,
    type: "success", icon: <Sun size={18} />, text: "Dry and sunny weather. If your crop is ready, this is the best time to harvest and dry the grains."
  },
  {
    id: "r38", condition: (data) => Number(data.max_temp_c) >= 28 && Number(data.max_temp_c) <= 32 && Number(data.rainfall_mm) >= 2 && Number(data.wind_speed_kmh) < 15,
    type: "success", icon: <Sun size={18} />, text: "The weather is ideal today. The combination of sun, light rain, and low wind is perfect for crop growth."
  },
  {
    id: "r39", condition: (data) => Number(data.unhealthy_pct) > 70,
    type: "danger", icon: <AlertTriangle size={18} />, text: "The field is in very poor condition. Please consult a local agriculture officer immediately to save the season."
  },
  {
    id: "r40", condition: (data) => Number(data.moderate_pct) > 50,
    type: "warning", icon: <Activity size={18} />, text: "More than half the field is struggling. Check the water supply and look for any hidden pests today."
  },

  // 41-50: OPTIMAL GROWTH & SAVINGS
  {
    id: "r41", condition: (data) => Number(data.healthy_pct) >= 85 && Number(data.humidity) < 80,
    type: "success", icon: <CheckCircle size={18} />, text: "The crop looks very healthy. You do not need to spray any medicine today. Save your money and protect the good insects."
  },
  {
    id: "r42", condition: (data) => Number(data.healthy_pct) >= 95,
    type: "success", icon: <CheckCircle size={18} />, text: "Excellent field management! Your crop is in perfect condition. No changes needed."
  },
  {
    id: "r43", condition: (data) => Number(data.healthy_pct) > 75 && Number(data.rainfall_mm) > 2 && Number(data.max_temp_c) <= 32,
    type: "success", icon: <Sprout size={18} />, text: "Perfect growing conditions. The plants are branching out (tillering) very well. Keep doing what you are doing."
  },
  {
    id: "r44", condition: (data) => Number(data.healthy_pct) > 30 && Number(data.moderate_pct) > 30 && Number(data.unhealthy_pct) > 20,
    type: "warning", icon: <AlertTriangle size={18} />, text: "The growth is very uneven. Some parts are good, some are bad. Check if your land is leveled properly."
  },
  {
    id: "r45", condition: (data) => Number(data.humidity) > 85 && Number(data.unhealthy_pct) > 5 && Number(data.unhealthy_pct) <= 20,
    type: "warning", icon: <Activity size={18} />, text: "There are a few small weak spots. Check those specific areas on your map for early signs of fungus."
  },
  {
    id: "r46", condition: (data) => Number(data.max_temp_c) > 34 && Number(data.rainfall_mm) === 0 && Number(data.humidity) < 60,
    type: "danger", icon: <Sun size={18} />, text: "The air is very dry and hot. The crop will wilt quickly. Irrigate the field as soon as possible."
  },
  {
    id: "r47", condition: (data) => Number(data.rainfall_mm) > 5 && Number(data.wind_speed_kmh) < 10,
    type: "info", icon: <CloudRain size={18} />, text: "Fresh rainwater is entering the field. This is very good for the plants. Ensure the outlets are closed to keep the water."
  },
  {
    id: "r48", condition: (data) => Number(data.healthy_pct) > 60 && Number(data.rainfall_mm) < 15 && Number(data.max_temp_c) < 35,
    type: "success", icon: <CheckCircle size={18} />, text: "All conditions are stable. The crop is growing normally. No special actions required today."
  },
  {
    id: "r49", condition: (data) => Number(data.humidity) > 90 && Number(data.max_temp_c) > 30,
    type: "warning", icon: <Droplets size={18} />, text: "Sticky heat today. This weather brings pests. Walk through your field this evening to check for any bugs."
  },
  {
    id: "r50", condition: (data) => Number(data.wind_speed_kmh) > 20 && Number(data.rainfall_mm) > 0,
    type: "warning", icon: <Wind size={18} />, text: "Windy and rainy. Check the field bunds (borders) for any leaks or damage from the water flow."
  }
];