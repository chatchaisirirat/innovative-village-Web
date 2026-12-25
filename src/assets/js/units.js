/* Digital Twin data — the one place to edit units. x,y = position on the map (%).
   Leave a field out when it is not known yet; the panel then says "สอบถามทีมงาน".
   type: tenant | cowork | facility | villager | common
   optional: use, size, status ('ว่าง' | 'มีผู้เช่า'), sizeSqm, price, seats, equipment, checkIn, rules, photo */
window.IV_UNITS = [
  { id: 'A1', type: 'villager', x: 51.37, y: 66.61 }, { id: 'A2', type: 'tenant', x: 55.93, y: 66.61 },
  { id: 'A3A4', code: 'A3–A4', type: 'cowork', x: 69.7, y: 65.4, use: 'Camping', wide: true },
  { id: 'B1', type: 'villager', x: 44.95, y: 66.61 }, { id: 'B2', type: 'tenant', x: 40.34, y: 66.53 }, { id: 'B3', type: 'villager', x: 34.36, y: 65.88 },
  { id: 'B4', type: 'villager', x: 23.92, y: 64.74 }, { id: 'B5', type: 'villager', x: 11.32, y: 63.84 }, { id: 'B6', type: 'villager', x: 36.13, y: 54.4 }, { id: 'B7', type: 'villager', x: 24.02, y: 48.62 },
  { id: 'C1', type: 'cowork', x: 44.95, y: 44.14, size: 'XL', use: 'Karaoke' }, { id: 'C2', type: 'tenant', x: 47.16, y: 34.69 }, { id: 'C3', type: 'facility', x: 48.82, y: 25.98, use: 'Minimart' },
  { id: 'C4', type: 'cowork', x: 40, y: 23.94, size: 'M' }, { id: 'C5', type: 'tenant', x: 39.36, y: 31.6 }, { id: 'C6', type: 'cowork', x: 35.54, y: 39.33, size: 'L', use: 'Sound Lab', equipment: 'Monitor + Sound' },
  { id: 'C7', type: 'facility', x: 34.02, y: 28.91, use: 'Massage' }, { id: 'C8', type: 'cowork', x: 35.1, y: 21.17, size: 'S', use: 'Bitcoin' }, { id: 'C9', type: 'cowork', x: 28.58, y: 18.24, size: 'XL' },
  { id: 'C10', type: 'tenant', x: 26.08, y: 26.38 }, { id: 'C11', type: 'tenant', x: 23.77, y: 35.67 }, { id: 'C12', type: 'facility', x: 17.06, y: 34.45, use: 'Pilates' }, { id: 'C13', type: 'villager', x: 19.02, y: 15.31 },
  { id: 'D1', type: 'cowork', x: 65.69, y: 46.99 }, { id: 'D2', type: 'common', x: 77.16, y: 51.14 }, { id: 'D3', type: 'common', x: 84.8, y: 57 }, { id: 'D4', type: 'common', x: 92.84, y: 62.95 },
  { id: 'WC', code: 'ห้องน้ำ', type: 'common', x: 54.66, y: 38.76, use: 'ห้องน้ำ', icon: 'wc', price: 'ใช้ร่วมกัน' }, { id: 'P', code: 'P', type: 'common', x: 44.12, y: 91.69, use: 'ที่จอดรถ', icon: 'p', price: 'ใช้ร่วมกัน' }
];
