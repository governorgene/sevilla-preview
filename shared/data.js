/* M.I. Sevilla Resort & Events Place: the facts the page reads from. */
window.SEVILLA = {
  name: 'M.I. Sevilla Resort & Events Place',
  short: 'M.I. Sevilla',
  address: 'Purok Jasmin, Barangay Domoit, Lucena City 4301',
  maps: 'https://www.google.com/maps/search/?api=1&query=M.I.+Sevilla+Resort+Barangay+Domoit+Lucena+City',
  messenger: 'https://m.me/misevillasresort',
  /* To be supplied by the resort. */
  phone: '[Resort mobile number]',
  email: '[Resort email address]',
  checkIn: '2:00 PM',
  checkOut: '12:00 PM',
  catering: { min: 550, max: 650 },
  soundAndScreen: 5000,

  /* dinner = banquet seating, tables = classroom seating, rows = theater seating */
  halls: [
    { id: 'infinity', name: 'Infinity Hall', dinner: 350, tables: 500, rows: 1000, rate: 15000,
      photo: 'hall-infinity', widths: [640, 1280], w: 1280, h: 960,
      alt: 'Infinity Hall dressed for a wedding, with a flowered stage and black and white drapes' },
    { id: 'garden', name: 'Garden Hall', dinner: 100, tables: 80, rows: 120, rate: 20000,
      photo: 'hall-garden', widths: [800], w: 800, h: 1067,
      alt: 'Garden Hall under a gathered fabric ceiling with a chandelier' },
    { id: 'abelardo', name: 'Abelardo Hall', dinner: 70, tables: 70, rows: 120, rate: 15000,
      photo: 'hall-abelardo', widths: [800], w: 800, h: 1067,
      alt: 'Abelardo Hall with a small stage and a striped backdrop' },
    { id: 'stellar', name: 'Stellar Hall', dinner: 70, tables: 80, rows: 100, rate: 15000,
      photo: 'hall-stellar', widths: [800], w: 800, h: 600,
      alt: 'Stellar Hall, a long tiled room with windows down one side' }
  ],

  rooms: [
    { id: 'standard', name: 'Standard Room', sleeps: '2 to 4', max: 4, price: 2500, from: false },
    { id: 'deluxe', name: 'Deluxe Room', sleeps: '2 to 4', max: 4, price: 3500, from: false },
    { id: 'family', name: 'Family Room', sleeps: '5 to 12', max: 12, price: 5000, from: true },
    { id: 'dorm', name: 'Dormitory Room', sleeps: '4 to 16', max: 16, price: 4000, from: true },
    { id: 'vip', name: 'VIP Suite', sleeps: '4', max: 4, price: 7500, from: false }
  ],

  roomPhotos: [
    { photo: 'room-1', alt: 'A room with two rose velvet beds under a coffered ceiling' },
    { photo: 'room-2', alt: 'A white room with two beds and dark tufted headboards' },
    { photo: 'room-3', alt: 'A larger room with a bed, a dining table and a television' }
  ],

  villa: { sleeps: '4 to 6', day: 3500, night: 6500,
    photo: 'villa', alt: 'The white A-frame villa beside its private pool, framed by garden plants' },

  occasions: [
    { id: 'wedding', word: 'wedding', seat: 'dinner', guests: 150 },
    { id: 'debut', word: 'debut', seat: 'dinner', guests: 100 },
    { id: 'birthday', word: 'birthday', seat: 'dinner', guests: 60 },
    { id: 'reunion', word: 'reunion', seat: 'dinner', guests: 80 },
    { id: 'conference', word: 'conference', seat: 'tables', guests: 50 },
    { id: 'stay', word: 'stay', seat: null, guests: 4 }
  ],

  seatWords: { dinner: 'at dinner', tables: 'at classroom tables', rows: 'in rows of chairs' },
  /* the same three layouts as row labels; the second half says why the numbers differ */
  seatLabels: { dinner: 'Seated dinner', tables: 'Classroom tables, facing front', rows: 'Rows of chairs, no tables' },

  peso: function (n) { return '\u20B1' + Number(n).toLocaleString('en-PH'); }
};
