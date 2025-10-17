/*
 Created on 4/16/2025
 Project: frontend
 Author: Donis Abraham
*/
export default function getDayMonth() {
    const malayalamDays = [
        "ഞായർ",
        "തിങ്കൾ",
        "ചൊവ്വ",
        "ബുധൻ",
        "വ്യാഴം",
        "വെള്ളി",
        "ശനി"
    ];

    const malayalamMonths = [
        "ജനുവരി",
        "ഫെബ്രുവരി",
        "മാർച്ച്",
        "ഏപ്രിൽ",
        "മേയ്",
        "ജൂൺ",
        "ജൂലൈ",
        "ഓഗസ്റ്റ്",
        "സെപ്റ്റംബർ",
        "ഒക്‌ടോബർ",
        "നവംബർ",
        "ഡിസംബർ"
    ];

    const now = new Date();
    const currentHour = now.getHours();

    let targetDate = new Date(now);
    if (currentHour < 4) {
        targetDate.setDate(targetDate.getDate());
    } else {
        targetDate.setDate(targetDate.getDate() + 1);
    }

    const dayIndex = targetDate.getDay();
    const monthIndex = targetDate.getMonth();
    const year = targetDate.getFullYear();

    const malayalamDay = malayalamDays[dayIndex];
    const malayalamMonth = malayalamMonths[monthIndex];

    return {
        day: malayalamDay,
        month: malayalamMonth,
        date: targetDate.getDate(),
        year: year
    };
}
