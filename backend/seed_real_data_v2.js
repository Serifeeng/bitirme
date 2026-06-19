import pool from './config/db.js';

async function seed() {
  try {
    console.log("Starting database seeding (v2) with multi-city support...");

    console.log("Clearing old data...");
    // Clear all tables using CASCADE to prevent foreign key errors
    await pool.query(`
      TRUNCATE TABLE likes, comments, ratings, products, cafes, categories CASCADE;
    `);
    console.log("Old data cleared!");

    console.log("Inserting categories...");
    await pool.query(`
      INSERT INTO categories (cat_id, cat_name) VALUES
      (1, 'Espresso Bazlı'),
      (2, 'Soğuk Kahveler'),
      (3, 'Filtre Kahve'),
      (4, 'Cheesecake'),
      (5, 'Tatlılar'),
      (6, 'Vegan Ürünler'),
      (7, 'Sandviçler'),
      (8, 'Özel İçecekler');
    `);
    console.log("Categories inserted!");

    console.log("Inserting cafes for İstanbul, Ankara, and İzmir...");
    const cafes = [
      // İstanbul (IDs 1-4)
      { id: 1, name: 'Kronotrop', logo: 'espresso.png', address: 'Kuloğlu, Kılıç Ali Paşa Mescidi Sk. No:5, Beyoğlu/İstanbul', phone: '+90 212 249 9071', hours: '08:00 - 23:00', city: 'İstanbul', website: 'https://www.kronotrop.com.tr' },
      { id: 2, name: 'Petra Roasting Co.', logo: 'roastery.png', address: 'Gayrettepe, Hoşsohbet Sokak, Selenium Residence, Beşiktaş/İstanbul', phone: '+90 212 356 1010', hours: '08:00 - 20:00', city: 'İstanbul', website: 'https://www.petra.co' },
      { id: 3, name: 'Espressolab', logo: 'lab.png', address: 'Tozkoparan, Haldun Taner Sk. No:27, Merter, Güngören/İstanbul', phone: '+90 212 481 8181', hours: '07:30 - 00:00', city: 'İstanbul', website: 'https://www.espressolab.com' },
      { id: 4, name: 'Federal Coffee Co.', logo: 'brothers.png', address: 'Şahkulu, Küçük Hendek Cd. No:7, Beyoğlu/İstanbul', phone: '+90 212 245 0303', hours: '08:00 - 00:00', city: 'İstanbul', website: 'https://federal.coffee' },

      // Ankara (IDs 5-8)
      { id: 5, name: 'Crop Coffee Shop', logo: 'bean.png', address: 'Remzi Oğuz Arık, Şimşek Sk. No:19, Çankaya/Ankara', phone: '+90 312 426 0005', hours: '08:30 - 23:30', city: 'Ankara', website: 'https://cropcoffee.co' },
      { id: 6, name: 'Prod Coffee & Roastery', logo: 'grind.png', address: 'Bahçelievler, Aşkabat Cd. No:32, Çankaya/Ankara', phone: '+90 312 223 3030', hours: '08:00 - 00:00', city: 'Ankara', website: 'https://prod.com.tr' },
      { id: 7, name: 'F451 Brew Co.', logo: 'urban.png', address: 'Remzi Oğuz Arık, Tunalı Hilmi Cd. No:108, Çankaya/Ankara', phone: '+90 312 467 4510', hours: '09:00 - 23:00', city: 'Ankara', website: 'https://f451brew.com' },
      { id: 8, name: 'Paper Roasting Co.', logo: 'mocha.png', address: 'Gaziosmanpaşa, Arjantin Cd. No:28, Çankaya/Ankara', phone: '+90 312 427 7273', hours: '08:00 - 23:00', city: 'Ankara', website: 'https://paperroasting.com' },

      // İzmir (IDs 9-12)
      { id: 9, name: 'Baristocrat 3rd Wave', logo: 'district.png', address: 'Kültür, Şehit Nevres Bey Blv. No:1, Konak/İzmir', phone: '+90 232 464 1222', hours: '08:00 - 22:30', city: 'İzmir', website: 'https://baristocrat.com' },
      { id: 10, name: 'Two Cups Coffee Bar', logo: 'latte.png', address: 'Kültür, 1393. Sk. No:16A, Konak/İzmir', phone: '+90 232 404 3535', hours: '08:30 - 23:00', city: 'İzmir', website: 'https://twocupscoffee.com' },
      { id: 11, name: 'Poka Coffee Roasters', logo: 'aroma.png', address: 'Bostanlı, 1807. Sk. No:8, Karşıyaka/İzmir', phone: '+90 232 336 9090', hours: '08:00 - 23:30', city: 'İzmir', website: 'https://pokacoffee.com' },
      { id: 12, name: 'Miko Cafe', logo: 'velvet.png', address: 'Alsancak, Atatürk Cd. No:386, Konak/İzmir', phone: '+90 232 422 1010', hours: '09:00 - 22:00', city: 'İzmir', website: 'https://mikocafe.com' },

      // Zincir Kafeler - İstanbul (IDs 13-15)
      { id: 13, name: 'Starbucks', logo: 'starbucks.png', address: 'Bebek, Cevdet Paşa Cd. No:30, Beşiktaş/İstanbul', phone: '+90 212 263 2182', hours: '07:00 - 01:00', city: 'İstanbul', website: 'https://www.starbucks.com.tr' },
      { id: 14, name: 'Kahve Dünyası', logo: 'kahve_dunyasi.png', address: 'Ömer Avni, Meclis-i Mebusan Cd. No:85, Beyoğlu/İstanbul', phone: '+90 212 244 0700', hours: '07:30 - 23:00', city: 'İstanbul', website: 'https://www.kahvedunyasi.com' },
      { id: 15, name: 'Caffè Nero', logo: 'caffe_nero.png', address: 'Caferağa, Muvakkıthane Cd. No:7, Kadıköy/İstanbul', phone: '+90 216 414 4243', hours: '07:00 - 00:00', city: 'İstanbul', website: 'https://caffenero.com.tr' },

      // Zincir Kafeler - Ankara (IDs 16-18)
      { id: 16, name: 'Starbucks', logo: 'starbucks.png', address: 'Remzi Oğuz Arık, Tunalı Hilmi Cd. No:84, Çankaya/Ankara', phone: '+90 312 428 1414', hours: '07:00 - 00:00', city: 'Ankara', website: 'https://www.starbucks.com.tr' },
      { id: 17, name: 'Kahve Dünyası', logo: 'kahve_dunyasi.png', address: 'Eskişehir Yolu No:6, Armada AVM, Yenimahalle/Ankara', phone: '+90 312 219 1313', hours: '09:00 - 22:30', city: 'Ankara', website: 'https://www.kahvedunyasi.com' },
      { id: 18, name: 'Caffè Nero', logo: 'caffe_nero.png', address: 'Eskişehir Yolu 7. Km, Kentpark AVM, Çankaya/Ankara', phone: '+90 312 219 9292', hours: '08:00 - 22:00', city: 'Ankara', website: 'https://caffenero.com.tr' },

      // Zincir Kafeler - İzmir (IDs 19-21)
      { id: 19, name: 'Starbucks', logo: 'starbucks.png', address: 'Kültür, Atatürk Cd. No:374, Konak/İzmir', phone: '+90 232 464 9292', hours: '07:00 - 01:00', city: 'İzmir', website: 'https://www.starbucks.com.tr' },
      { id: 20, name: 'Kahve Dünyası', logo: 'kahve_dunyasi.png', address: 'Bostanlı, Cemal Gürsel Cd. No:99, Karşıyaka/İzmir', phone: '+90 232 362 6161', hours: '08:00 - 00:00', city: 'İzmir', website: 'https://www.kahvedunyasi.com' },
      { id: 21, name: 'Caffè Nero', logo: 'caffe_nero.png', address: 'Mavişehir, 2040. Sk., Hilltown AVM, Karşıyaka/İzmir', phone: '+90 232 502 1212', hours: '08:00 - 22:30', city: 'İzmir', website: 'https://caffenero.com.tr' }
    ];

    const insertCafeQuery = `
      INSERT INTO cafes (cafe_id, cafe_name, cafe_logo, cafe_address, cafe_telephone, working_hours, cafe_city, cafe_website)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `;

    for (let c of cafes) {
      await pool.query(insertCafeQuery, [c.id, c.name, c.logo, c.address, c.phone, c.hours, c.city, c.website]);
    }
    console.log("Cafes inserted!");

    console.log("Inserting products...");
    // Realistic menus for each of the 12 cafes
    const products = [
      // 1. Kronotrop (İstanbul)
      { cafe_id: 1, cat_id: 1, name: 'Espresso Single', price: 75.00, img: 'espresso.jpg' },
      { cafe_id: 1, cat_id: 1, name: 'Cortado', price: 95.00, img: 'cortado.jpg' },
      { cafe_id: 1, cat_id: 1, name: 'Caffe Latte', price: 105.00, img: 'latte.jpg' },
      { cafe_id: 1, cat_id: 2, name: 'Cold Brew', price: 115.00, img: 'coldbrew.jpg' },
      { cafe_id: 1, cat_id: 2, name: 'Iced Latte', price: 110.00, img: 'icedlatte.jpg' },
      { cafe_id: 1, cat_id: 3, name: 'V60 (Honduras)', price: 130.00, img: 'v60.jpg' },
      { cafe_id: 1, cat_id: 4, name: 'San Sebastian Cheesecake', price: 165.00, img: 'cheesecake.jpg' },
      { cafe_id: 1, cat_id: 5, name: 'Çikolatalı Cookie', price: 85.00, img: 'vegancookie.jpg' },
      { cafe_id: 1, cat_id: 7, name: 'Ezine Peynirli Kruvasan Sandviç', price: 140.00, img: 'croissantsandwich.jpg' },

      // 2. Petra Roasting Co. (İstanbul)
      { cafe_id: 2, cat_id: 1, name: 'Espresso Macchiato', price: 85.00, img: 'espresso.jpg' },
      { cafe_id: 2, cat_id: 1, name: 'Flat White', price: 120.00, img: 'flatwhite.jpg' },
      { cafe_id: 2, cat_id: 1, name: 'Latte', price: 115.00, img: 'latte.jpg' },
      { cafe_id: 2, cat_id: 2, name: 'Iced Flat White', price: 125.00, img: 'icedlatte.jpg' },
      { cafe_id: 2, cat_id: 3, name: 'Batch Brew Filtre', price: 100.00, img: 'filtre.jpg' },
      { cafe_id: 2, cat_id: 4, name: 'Limonlu Merengli Tart', price: 175.00, img: 'tart.jpg' },
      { cafe_id: 2, cat_id: 5, name: 'Artisan Kruvasan', price: 105.00, img: 'croissant.jpg' },
      { cafe_id: 2, cat_id: 7, name: 'Ekşi Mayalı Hindi Füme Sandviç', price: 185.00, img: 'sandwich.jpg' },

      // 3. Espressolab (İstanbul)
      { cafe_id: 3, cat_id: 1, name: 'Caffe Latte', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 3, cat_id: 1, name: 'Cappuccino', price: 90.00, img: 'cappuccino.jpg' },
      { cafe_id: 3, cat_id: 1, name: 'Caramel Macchiato', price: 115.00, img: 'caramel.jpg' },
      { cafe_id: 3, cat_id: 2, name: 'Iced Americano', price: 85.00, img: 'icedamericano.jpg' },
      { cafe_id: 3, cat_id: 3, name: 'Filtre Kahve', price: 80.00, img: 'filtre.jpg' },
      { cafe_id: 3, cat_id: 4, name: 'Frambuazlı Cheesecake', price: 145.00, img: 'cheesecake.jpg' },
      { cafe_id: 3, cat_id: 5, name: 'Mozaik Pasta', price: 95.00, img: 'mozaik.jpg' },
      { cafe_id: 3, cat_id: 6, name: 'Vegan Chia Puding', price: 110.00, img: 'veganpuding.jpg' },
      { cafe_id: 3, cat_id: 7, name: 'Mozzarellalı Domatesli Tost', price: 130.00, img: 'toast.jpg' },

      // 4. Federal Coffee Co. (İstanbul)
      { cafe_id: 4, cat_id: 1, name: 'Espresso', price: 80.00, img: 'espresso.jpg' },
      { cafe_id: 4, cat_id: 1, name: 'Tonal Latte (Baharatlı)', price: 125.00, img: 'latte.jpg' },
      { cafe_id: 4, cat_id: 2, name: 'Iced Mocha', price: 130.00, img: 'icedmocha.jpg' },
      { cafe_id: 4, cat_id: 3, name: 'Syphon Filtre Kahve', price: 140.00, img: 'syphon.jpg' },
      { cafe_id: 4, cat_id: 4, name: 'Çikolatalı Cheesecake', price: 155.00, img: 'cheesecake.jpg' },
      { cafe_id: 4, cat_id: 5, name: 'Fıstıklı Brownie', price: 120.00, img: 'brownie.jpg' },
      { cafe_id: 4, cat_id: 7, name: 'Jambonlu Cheddarlı Kruvasan', price: 150.00, img: 'croissantsandwich.jpg' },
      { cafe_id: 4, cat_id: 8, name: 'Irish Cream Cold Brew (Alkolsüz)', price: 125.00, img: 'coldbrew.jpg' },

      // 5. Crop Coffee Shop (Ankara)
      { cafe_id: 5, cat_id: 1, name: 'Espresso', price: 80.00, img: 'espresso.jpg' },
      { cafe_id: 5, cat_id: 1, name: 'Latte', price: 100.00, img: 'latte.jpg' },
      { cafe_id: 5, cat_id: 1, name: 'Flat White', price: 110.00, img: 'flatwhite.jpg' },
      { cafe_id: 5, cat_id: 2, name: 'Cold Brew', price: 115.00, img: 'coldbrew.jpg' },
      { cafe_id: 5, cat_id: 3, name: 'V60 (Ethiopia Yirgacheffe)', price: 125.00, img: 'v60.jpg' },
      { cafe_id: 5, cat_id: 4, name: 'San Sebastian Cheesecake', price: 155.00, img: 'cheesecake.jpg' },
      { cafe_id: 5, cat_id: 5, name: 'Çikolatalı Sufle', price: 120.00, img: 'sufle.jpg' },
      { cafe_id: 5, cat_id: 7, name: 'Avokadolu Hindi Füme Sandviç', price: 165.00, img: 'sandwich.jpg' },

      // 6. Prod Coffee & Roastery (Ankara)
      { cafe_id: 6, cat_id: 1, name: 'Cortado', price: 90.00, img: 'cortado.jpg' },
      { cafe_id: 6, cat_id: 1, name: 'Latte', price: 100.00, img: 'latte.jpg' },
      { cafe_id: 6, cat_id: 2, name: 'Iced Spanish Latte', price: 120.00, img: 'spanishlatte.jpg' },
      { cafe_id: 6, cat_id: 3, name: 'Aeropress Demleme', price: 120.00, img: 'aeropress.jpg' },
      { cafe_id: 6, cat_id: 4, name: 'Klasik New York Cheesecake', price: 150.00, img: 'cheesecake.jpg' },
      { cafe_id: 6, cat_id: 5, name: 'Tiramisu', price: 125.00, img: 'tiramisu.jpg' },
      { cafe_id: 6, cat_id: 6, name: 'Glutensiz Vegan Bar', price: 80.00, img: 'veganbar.jpg' },
      { cafe_id: 6, cat_id: 7, name: 'Kurutulmuş Domatesli Baget Tost', price: 135.00, img: 'toast.jpg' },

      // 7. F451 Brew Co. (Ankara)
      { cafe_id: 7, cat_id: 1, name: 'Espresso', price: 80.00, img: 'espresso.jpg' },
      { cafe_id: 7, cat_id: 1, name: 'Cappuccino', price: 95.00, img: 'cappuccino.jpg' },
      { cafe_id: 7, cat_id: 1, name: 'Flat White', price: 110.00, img: 'flatwhite.jpg' },
      { cafe_id: 7, cat_id: 2, name: 'Nitro Cold Brew', price: 130.00, img: 'coldbrew.jpg' },
      { cafe_id: 7, cat_id: 3, name: 'V60 (Kenya Nyeri)', price: 130.00, img: 'v60.jpg' },
      { cafe_id: 7, cat_id: 4, name: 'Lotus Cheesecake', price: 160.00, img: 'cheesecake.jpg' },
      { cafe_id: 7, cat_id: 5, name: 'Havuçlu Tarçınlı Kek', price: 110.00, img: 'carrotcake.jpg' },
      { cafe_id: 7, cat_id: 7, name: 'Mozzarella & Pesto Sandviç', price: 145.00, img: 'sandwich.jpg' },

      // 8. Paper Roasting Co. (Ankara)
      { cafe_id: 8, cat_id: 1, name: 'Americano', price: 90.00, img: 'americano.jpg' },
      { cafe_id: 8, cat_id: 1, name: 'Caffe Latte', price: 105.00, img: 'latte.jpg' },
      { cafe_id: 8, cat_id: 2, name: 'Iced White Chocolate Mocha', price: 135.00, img: 'icedmocha.jpg' },
      { cafe_id: 8, cat_id: 3, name: 'Filtre Kahve (Colombia)', price: 95.00, img: 'filtre.jpg' },
      { cafe_id: 8, cat_id: 4, name: 'Balkabaklı Cheesecake', price: 165.00, img: 'cheesecake.jpg' },
      { cafe_id: 8, cat_id: 5, name: 'Magnolia (Çilekli)', price: 115.00, img: 'magnolia.jpg' },
      { cafe_id: 8, cat_id: 6, name: 'Vegan Yulaf Sütlü Iced Latte', price: 125.00, img: 'veganlatte.jpg' },
      { cafe_id: 8, cat_id: 7, name: 'Kuru Etli Kaşarlı Tost', price: 140.00, img: 'toast.jpg' },

      // 9. Baristocrat 3rd Wave (İzmir)
      { cafe_id: 9, cat_id: 1, name: 'Espresso', price: 85.00, img: 'espresso.jpg' },
      { cafe_id: 9, cat_id: 1, name: 'Caffe Latte', price: 110.00, img: 'latte.jpg' },
      { cafe_id: 9, cat_id: 1, name: 'Flat White', price: 120.00, img: 'flatwhite.jpg' },
      { cafe_id: 9, cat_id: 2, name: 'Cold Brew Citrus', price: 130.00, img: 'coldbrew.jpg' },
      { cafe_id: 9, cat_id: 3, name: 'V60 (Costa Rica)', price: 135.00, img: 'v60.jpg' },
      { cafe_id: 9, cat_id: 4, name: 'Frambuazlı Cheesecake', price: 160.00, img: 'cheesecake.jpg' },
      { cafe_id: 9, cat_id: 5, name: 'Limonlu Kek', price: 105.00, img: 'carrotcake.jpg' },
      { cafe_id: 9, cat_id: 7, name: 'Ekşi Mayalı Klasik Tost', price: 145.00, img: 'toast.jpg' },

      // 10. Two Cups Coffee Bar (İzmir)
      { cafe_id: 10, cat_id: 1, name: 'Cortado', price: 95.00, img: 'cortado.jpg' },
      { cafe_id: 10, cat_id: 1, name: 'Caffe Latte', price: 105.00, img: 'latte.jpg' },
      { cafe_id: 10, cat_id: 2, name: 'Iced Caramel Latte', price: 120.00, img: 'caramel.jpg' },
      { cafe_id: 10, cat_id: 3, name: 'Filtre Kahve', price: 90.00, img: 'filtre.jpg' },
      { cafe_id: 10, cat_id: 4, name: 'San Sebastian (Çikolata Soslu)', price: 170.00, img: 'cheesecake.jpg' },
      { cafe_id: 10, cat_id: 5, name: 'Lotuslu Brownie', price: 125.00, img: 'brownie.jpg' },
      { cafe_id: 10, cat_id: 6, name: 'Vegan Avokado Tost', price: 150.00, img: 'vegantoast.jpg' },
      { cafe_id: 10, cat_id: 7, name: 'Hindi Fümeli Sandviç', price: 140.00, img: 'sandwich.jpg' },

      // 11. Poka Coffee Roasters (İzmir)
      { cafe_id: 11, cat_id: 1, name: 'Espresso', price: 80.00, img: 'espresso.jpg' },
      { cafe_id: 11, cat_id: 1, name: 'Cappuccino', price: 95.00, img: 'cappuccino.jpg' },
      { cafe_id: 11, cat_id: 1, name: 'Flat White', price: 110.00, img: 'flatwhite.jpg' },
      { cafe_id: 11, cat_id: 2, name: 'Poka Cold Brew', price: 120.00, img: 'coldbrew.jpg' },
      { cafe_id: 11, cat_id: 3, name: 'V60 (Ethiopia Kochere)', price: 130.00, img: 'v60.jpg' },
      { cafe_id: 11, cat_id: 4, name: 'Çikolatalı Cheesecake', price: 150.00, img: 'cheesecake.jpg' },
      { cafe_id: 11, cat_id: 5, name: 'Fıstıklı Tart', price: 130.00, img: 'tart.jpg' },
      { cafe_id: 11, cat_id: 7, name: 'Kuru Domates Pesto Sandviç', price: 135.00, img: 'sandwich.jpg' },

      // 12. Miko Cafe (İzmir)
      { cafe_id: 12, cat_id: 1, name: 'Espresso Macchiato', price: 85.00, img: 'espresso.jpg' },
      { cafe_id: 12, cat_id: 1, name: 'Caffe Latte', price: 105.00, img: 'latte.jpg' },
      { cafe_id: 12, cat_id: 2, name: 'Iced Flat White', price: 120.00, img: 'icedlatte.jpg' },
      { cafe_id: 12, cat_id: 3, name: 'Batch Brew Filtre', price: 95.00, img: 'filtre.jpg' },
      { cafe_id: 12, cat_id: 4, name: 'Limonlu Cheesecake', price: 155.00, img: 'cheesecake.jpg' },
      { cafe_id: 12, cat_id: 5, name: 'Bademli Kruvasan', price: 110.00, img: 'croissant.jpg' },
      { cafe_id: 12, cat_id: 7, name: 'Cheddarlı Jambonlu Sıcak Sandviç', price: 150.00, img: 'sandwich.jpg' },
      { cafe_id: 12, cat_id: 8, name: 'Türk Kahvesi', price: 80.00, img: 'turk.jpg' },

      // 13. Starbucks (İstanbul)
      { cafe_id: 13, cat_id: 1, name: 'Caffe Latte (Tall)', price: 92.00, img: 'latte.jpg' },
      { cafe_id: 13, cat_id: 1, name: 'Caramel Macchiato (Tall)', price: 110.00, img: 'caramel.jpg' },
      { cafe_id: 13, cat_id: 2, name: 'Iced Caffe Latte (Tall)', price: 97.00, img: 'icedlatte.jpg' },
      { cafe_id: 13, cat_id: 3, name: 'Filtre Kahve (Tall)', price: 78.00, img: 'filtre.jpg' },
      { cafe_id: 13, cat_id: 4, name: 'Frambuazlı Cheesecake', price: 135.00, img: 'cheesecake.jpg' },
      { cafe_id: 13, cat_id: 7, name: 'Hindi Füme & Kaşarlı Tost', price: 125.00, img: 'toast.jpg' },
      { cafe_id: 13, cat_id: 8, name: 'Cool Lime Refresha (Tall)', price: 115.00, img: 'coollime.jpg' },

      // 14. Kahve Dünyası (İstanbul)
      { cafe_id: 14, cat_id: 8, name: 'Türk Kahvesi', price: 70.00, img: 'turk.jpg' },
      { cafe_id: 14, cat_id: 1, name: 'Caffe Latte', price: 88.00, img: 'latte.jpg' },
      { cafe_id: 14, cat_id: 2, name: 'Buzlu Latte', price: 92.00, img: 'icedlatte.jpg' },
      { cafe_id: 14, cat_id: 3, name: 'Filtre Kahve', price: 74.00, img: 'filtre.jpg' },
      { cafe_id: 14, cat_id: 5, name: 'Mozaik Pasta', price: 90.00, img: 'mozaik.jpg' },
      { cafe_id: 14, cat_id: 7, name: 'Kaşarlı Croissant Tost', price: 110.00, img: 'croissantsandwich.jpg' },

      // 15. Caffè Nero (İstanbul)
      { cafe_id: 15, cat_id: 1, name: 'Espresso Single', price: 72.00, img: 'espresso.jpg' },
      { cafe_id: 15, cat_id: 1, name: 'Caffe Latte (Grande)', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 15, cat_id: 1, name: 'Cortado', price: 88.00, img: 'cortado.jpg' },
      { cafe_id: 15, cat_id: 2, name: 'Iced Americano', price: 85.00, img: 'icedamericano.jpg' },
      { cafe_id: 15, cat_id: 3, name: 'Filtre Kahve (Grande)', price: 80.00, img: 'filtre.jpg' },
      { cafe_id: 15, cat_id: 4, name: 'Limonlu Cheesecake', price: 130.00, img: 'cheesecake.jpg' },
      { cafe_id: 15, cat_id: 7, name: 'Mozzarella Domates Focaccia', price: 135.00, img: 'sandwich.jpg' },

      // 16. Starbucks (Ankara)
      { cafe_id: 16, cat_id: 1, name: 'Caffe Latte (Tall)', price: 92.00, img: 'latte.jpg' },
      { cafe_id: 16, cat_id: 1, name: 'Caramel Macchiato (Tall)', price: 110.00, img: 'caramel.jpg' },
      { cafe_id: 16, cat_id: 2, name: 'Iced Caffe Latte (Tall)', price: 97.00, img: 'icedlatte.jpg' },
      { cafe_id: 16, cat_id: 3, name: 'Filtre Kahve (Tall)', price: 78.00, img: 'filtre.jpg' },
      { cafe_id: 16, cat_id: 4, name: 'Frambuazlı Cheesecake', price: 135.00, img: 'cheesecake.jpg' },
      { cafe_id: 16, cat_id: 7, name: 'Hindi Füme & Kaşarlı Tost', price: 125.00, img: 'toast.jpg' },
      { cafe_id: 16, cat_id: 8, name: 'Cool Lime Refresha (Tall)', price: 115.00, img: 'coollime.jpg' },

      // 17. Kahve Dünyası (Ankara)
      { cafe_id: 17, cat_id: 8, name: 'Türk Kahvesi', price: 70.00, img: 'turk.jpg' },
      { cafe_id: 17, cat_id: 1, name: 'Caffe Latte', price: 88.00, img: 'latte.jpg' },
      { cafe_id: 17, cat_id: 2, name: 'Buzlu Latte', price: 92.00, img: 'icedlatte.jpg' },
      { cafe_id: 17, cat_id: 3, name: 'Filtre Kahve', price: 74.00, img: 'filtre.jpg' },
      { cafe_id: 17, cat_id: 5, name: 'Mozaik Pasta', price: 90.00, img: 'mozaik.jpg' },
      { cafe_id: 17, cat_id: 7, name: 'Kaşarlı Croissant Tost', price: 110.00, img: 'croissantsandwich.jpg' },

      // 18. Caffè Nero (Ankara)
      { cafe_id: 18, cat_id: 1, name: 'Espresso Single', price: 72.00, img: 'espresso.jpg' },
      { cafe_id: 18, cat_id: 1, name: 'Caffe Latte (Grande)', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 18, cat_id: 1, name: 'Cortado', price: 88.00, img: 'cortado.jpg' },
      { cafe_id: 18, cat_id: 2, name: 'Iced Americano', price: 85.00, img: 'icedamericano.jpg' },
      { cafe_id: 18, cat_id: 3, name: 'Filtre Kahve (Grande)', price: 80.00, img: 'filtre.jpg' },
      { cafe_id: 18, cat_id: 4, name: 'Limonlu Cheesecake', price: 130.00, img: 'cheesecake.jpg' },
      { cafe_id: 18, cat_id: 7, name: 'Mozzarella Domates Focaccia', price: 135.00, img: 'sandwich.jpg' },

      // 19. Starbucks (İzmir)
      { cafe_id: 19, cat_id: 1, name: 'Caffe Latte (Tall)', price: 92.00, img: 'latte.jpg' },
      { cafe_id: 19, cat_id: 1, name: 'Caramel Macchiato (Tall)', price: 110.00, img: 'caramel.jpg' },
      { cafe_id: 19, cat_id: 2, name: 'Iced Caffe Latte (Tall)', price: 97.00, img: 'icedlatte.jpg' },
      { cafe_id: 19, cat_id: 3, name: 'Filtre Kahve (Tall)', price: 78.00, img: 'filtre.jpg' },
      { cafe_id: 19, cat_id: 4, name: 'Frambuazlı Cheesecake', price: 135.00, img: 'cheesecake.jpg' },
      { cafe_id: 19, cat_id: 7, name: 'Hindi Füme & Kaşarlı Tost', price: 125.00, img: 'toast.jpg' },
      { cafe_id: 19, cat_id: 8, name: 'Cool Lime Refresha (Tall)', price: 115.00, img: 'coollime.jpg' },

      // 20. Kahve Dünyası (İzmir)
      { cafe_id: 20, cat_id: 8, name: 'Türk Kahvesi', price: 70.00, img: 'turk.jpg' },
      { cafe_id: 20, cat_id: 1, name: 'Caffe Latte', price: 88.00, img: 'latte.jpg' },
      { cafe_id: 20, cat_id: 2, name: 'Buzlu Latte', price: 92.00, img: 'icedlatte.jpg' },
      { cafe_id: 20, cat_id: 3, name: 'Filtre Kahve', price: 74.00, img: 'filtre.jpg' },
      { cafe_id: 20, cat_id: 5, name: 'Mozaik Pasta', price: 90.00, img: 'mozaik.jpg' },
      { cafe_id: 20, cat_id: 7, name: 'Kaşarlı Croissant Tost', price: 110.00, img: 'croissantsandwich.jpg' },

      // 21. Caffè Nero (İzmir)
      { cafe_id: 21, cat_id: 1, name: 'Espresso Single', price: 72.00, img: 'espresso.jpg' },
      { cafe_id: 21, cat_id: 1, name: 'Caffe Latte (Grande)', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 21, cat_id: 1, name: 'Cortado', price: 88.00, img: 'cortado.jpg' },
      { cafe_id: 21, cat_id: 2, name: 'Iced Americano', price: 85.00, img: 'icedamericano.jpg' },
      { cafe_id: 21, cat_id: 3, name: 'Filtre Kahve (Grande)', price: 80.00, img: 'filtre.jpg' },
      { cafe_id: 21, cat_id: 4, name: 'Limonlu Cheesecake', price: 130.00, img: 'cheesecake.jpg' },
      { cafe_id: 21, cat_id: 7, name: 'Mozzarella Domates Focaccia', price: 135.00, img: 'sandwich.jpg' }
    ];

    const insertProductQuery = `
      INSERT INTO products (cafe_id, cat_id, pro_name, pro_price, pro_img, pro_created_date) 
      VALUES ($1, $2, $3, $4, $5, NOW())
      RETURNING pro_id, cafe_id
    `;

    const seededProducts = [];
    for (let p of products) {
      const pRes = await pool.query(insertProductQuery, [p.cafe_id, p.cat_id, p.name, p.price, p.img]);
      seededProducts.push(pRes.rows[0]);
    }
    console.log("Products inserted!");

    console.log("Fetching existing users to link comments/ratings...");
    const usersRes = await pool.query("SELECT users_id FROM users");
    const userIds = usersRes.rows.map(u => u.users_id);

    if (userIds.length === 0) {
      console.log("No users found in database! Creating seed users first...");
      // Let's seed a few standard users
      const usersToInsert = [
        ['Ahmet Yilmaz', 'ahmet@gmail.com', '$2b$10$O0r8kS0wW2c6H8m9qQkCeOw0.0h.wZg2Y6H9K2/G78Ue12V8n8vPe'], // bcrypt hash for '123456'
        ['Zeynep Kaya', 'zeynep@gmail.com', '$2b$10$O0r8kS0wW2c6H8m9qQkCeOw0.0h.wZg2Y6H9K2/G78Ue12V8n8vPe'],
        ['Mehmet Demir', 'mehmet@gmail.com', '$2b$10$O0r8kS0wW2c6H8m9qQkCeOw0.0h.wZg2Y6H9K2/G78Ue12V8n8vPe'],
        ['Ece Yildiz', 'ece@gmail.com', '$2b$10$O0r8kS0wW2c6H8m9qQkCeOw0.0h.wZg2Y6H9K2/G78Ue12V8n8vPe']
      ];
      for (let user of usersToInsert) {
        const uRes = await pool.query(
          "INSERT INTO users (users_name, users_email, users_password, created_date) VALUES ($1, $2, $3, NOW()) RETURNING users_id",
          user
        );
        userIds.push(uRes.rows[0].users_id);
      }
      console.log(`Seeded ${userIds.length} base users.`);
    }

    console.log("Inserting realistic Google reviews and ratings...");
    // 3 Google Reviews for each cafe
    const googleReviews = {
      // İstanbul
      1: [ // Kronotrop
        { text: "Kahveleri gerçekten çok lezzetli, özellikle V60 demlemeleri Ankara ve İstanbul standardının üzerinde. Fiyatlar bir tık pahalı ama kaliteye değer.", rating: 5 },
        { text: "Tunalı şubesini de çok seviyordum burası da harika. San Sebastian cheesecake çok başarılı. Web sitelerindeki güncel fiyatlar ile menü fiyatları birebir tutuyor.", rating: 4 },
        { text: "Gürültülü ama kahvesi mükemmel. Ders çalışmak için sabah saatleri daha uygun.", rating: 4 }
      ],
      2: [ // Petra Roasting Co.
        { text: "Gayrettepe şubesinin endüstriyel tasarımı çok güzel. Kendi kavurdukları çekirdekler çok başarılı. Kruvasanları taze ve çıtır.", rating: 5 },
        { text: "İstanbul'un en iyi nitelikli kahvecilerinden. Fiyatlar yüksek ama sundukları ortam ve lezzet bu açığı kapatıyor.", rating: 5 },
        { text: "Kahveler güzel fakat servis biraz yavaş kalıyor kalabalık saatlerde. Ama yine de uğranır.", rating: 4 }
      ],
      3: [ // Espressolab
        { text: "Çalışmak için mükemmel bir ortam. Fiyat performans olarak diğer zincirlere göre çok daha iyi. Ürün çeşitliliği de harika.", rating: 5 },
        { text: "Soğuk kahve seçenekleri çok geniş, özellikle Iced Americano lezzetli. Fiyatlar makul ve web sitelerinde de menüleri açık.", rating: 4 },
        { text: "Çok kalabalık oluyor yer bulmak zor ama kahvesi gayet standart ve güzel.", rating: 4 }
      ],
      4: [ // Federal Coffee Co.
        { text: "Galata civarında en sevdiğim kahveci. Baharatlı şuruplu Tonal Latte efsane! Ambiyans harika.", rating: 5 },
        { text: "Kahveler lezzetli, kruvasan sandviçleri de taze. Fiyatlar Beyoğlu ortalamasında.", rating: 4 },
        { text: "Servis güler yüzlü, tatlılar da güzel. Tekrar geleceğim.", rating: 5 }
      ],
      // Ankara
      5: [ // Crop Coffee Shop
        { text: "Ankara'da içtiğim en iyi filtre kahve burada olabilir. Çekirdeklerin orijini ve kavrum kalitesi harika. Şimşek Sokak şubesi çok sakin.", rating: 5 },
        { text: "Sıcak bir atmosferi var. San Sebastian oldukça hafif ve lezzetli. Web sitesindeki detaylı menüyü görünce gelmek istedim.", rating: 5 },
        { text: "Baristalar kahveler konusunda çok bilgili. Flat white denemenizi öneririm.", rating: 4 }
      ],
      6: [ // Prod Coffee & Roastery
        { text: "Bahçelievler'de gürültüden uzak, kahve odaklı harika bir mekan. Espresso tabanlı kahveleri çok başarılı.", rating: 5 },
        { text: "Tiramisuları harika. Vegan seçeneklerin olması çok ince bir detay. Fiyatlar makul seviyede.", rating: 4 },
        { text: "Nitelikli kahve sevenlerin Ankara'daki ilk adreslerinden olmalı. Çekirdek satışları da var.", rating: 5 }
      ],
      7: [ // F451 Brew Co.
        { text: "Tunalı'nın ara sokağında çok şık bir yer. Nitro cold brew inanılmaz ferahlatıcı. Fiyatlar normal.", rating: 5 },
        { text: "V60 demlemelerinde çok başarılılar. Cheesecake de taze ve lezzetliydi.", rating: 4 },
        { text: "Çalışanlar çok kibar. Tasarımı ve çalınan müzikler çok keyifli.", rating: 5 }
      ],
      8: [ // Paper Roasting Co.
        { text: "Arjantin Caddesi'nde keyifli bir mola yeri. Magnolia ve White Chocolate Mocha favorim. Fiyatlar semte göre makul.", rating: 4 },
        { text: "Çalışmak için de uygun sessiz köşeleri var. Kahveleri aromatik ve lezzetli.", rating: 4 },
        { text: "Mekan çok şık, tatlıları taze. İnternet hızları da ders çalışmak için gayet iyi.", rating: 5 }
      ],
      // İzmir
      9: [ // Baristocrat 3rd Wave
        { text: "İzmir'de nitelikli kahvenin öncülerinden. Şehit Nevres şubesi çok merkezi ve keyifli. Flat white mükemmel.", rating: 5 },
        { text: "Kahve kavrum kalitesi üst düzey. Çekirdek kahve de satın aldım, evde de aynı lezzeti alabiliyorum.", rating: 5 },
        { text: "Fiyatlar ortalamanın hafif üstünde ama sundukları nitelikli kahve deneyimi bunu hak ediyor.", rating: 4 }
      ],
      10: [ // Two Cups Coffee Bar
        { text: "Alsancak'ta çok popüler bir kahve barı. San Sebastian çikolata sosuyla harika gidiyor. Soğuk kahveleri yazın kurtarıcı.", rating: 5 },
        { text: "Küçük ama samimi bir mekan. Fiyatları Alsancak'taki diğer yerlere göre gayet makul.", rating: 4 },
        { text: "Tatlılar çok başarılı, kahve sunumları da estetik. Kesinlikle tavsiye ederim.", rating: 5 }
      ],
      11: [ // Poka Coffee Roasters
        { text: "Bostanlı'da harika bir mekan. V60 Etiyopya demlemesi çok lezzetliydi, meyvemsi notaları harika hissettirdi.", rating: 5 },
        { text: "Çok samimi bir ekip var. Fıstıklı tartı taze ve lezzetliydi. Fiyatlar normal.", rating: 4 },
        { text: "Hem kahvesi güzel hem de ortamı çok keyifli. Akşamları oldukça canlı oluyor.", rating: 5 }
      ],
      12: [ // Miko Cafe
        { text: "Kordon yakınlarında harika bir durak. Bademli kruvasanları İzmir'de yediğim en iyisi. Kahveleri de çok kaliteli.", price: 100, rating: 5 },
        { text: "Artisan fırın ürünleri harika, kahvaltı veya kahve molası için mükemmel. Web sitesindeki menü fiyatlarıyla burası tam eşleşiyor.", rating: 5 },
        { text: "Limonlu cheesecake ve latte uyumu çok başarılıydı. Mekanın enerjisi çok güzel.", rating: 4 }
      ],
      13: [ // Starbucks İstanbul
        { text: "Bebek şubesi deniz kenarında harika bir manzaraya sahip. Sabah erken saatlerde sakin ve çok keyifli. Kahveleri standart Starbucks lezzeti.", rating: 4 },
        { text: "Manzarası için gidilir ama her zaman aşırı kalabalık. Yer bulmak şans işi. Servis hızı yoğunluğa göre fena değil.", rating: 3 },
        { text: "Kahveler her zamanki gibi güzel. White Chocolate Mocha ve frambuazlı cheesecake ikilisi harika.", rating: 4 }
      ],
      14: [ // Kahve Dünyası İstanbul
        { text: "Kabataş şubesi konum olarak çok iyi. Türk kahvesi sipariş edince yanında ikram ettikleri çikolatalar harika. Fiyatları makul.", rating: 5 },
        { text: "Kahve Dünyası'nın çikolatalı ürünlerini çok seviyorum. Mozaik pasta taze ve lezzetliydi. Filtre kahvesi ortalama.", rating: 4 },
        { text: "Geniş bir oturma alanı var, garsonlar ilgili. Arkadaşlarla sohbet etmek için uygun bir mekan.", rating: 4 }
      ],
      15: [ // Caffè Nero İstanbul
        { text: "Kadıköy şubesi tam çalışmalık, üst katları oldukça geniş ve sessiz. Cortado çok başarılı, kahve çekirdekleri kaliteli.", rating: 5 },
        { text: "Nero'nun yoğun aromalı kahvelerini seviyorum. Kruvasanları her zaman taze. Kadıköy'deki en rahat mekanlardan biri.", rating: 4 },
        { text: "Filtre kahvesi oldukça sert ve güzel. Cheesecake de fena sayılmaz. Çalışanlar kibar.", rating: 4 }
      ],
      16: [ // Starbucks Ankara
        { text: "Tunalı Hilmi Caddesi'nin en eski ve popüler mekanlarından biri. Caddenin nabzını tutmak için harika bir yer. Kahve kalitesi standart.", rating: 4 },
        { text: "Bahçesi çok keyifli ama cidden çok kalabalık oluyor. Akşam saatlerinde sıra beklemek kaçınılmaz. Cool Lime yaz aylarında harika gidiyor.", rating: 3 },
        { text: "Her zamanki Starbucks kalitesi ve güler yüzlü çalışanlar. Filtre kahvesi taze.", rating: 4 }
      ],
      17: [ // Kahve Dünyası Ankara
        { text: "Armada AVM içindeki bu şube alışveriş sonrası mola için birebir. Türk kahvesini çok güzel yapıyorlar, çikolatasıyla mükemmel uyum.", rating: 5 },
        { text: "Tostları ve tatlıları çok başarılı. Fiyat/performans oranı diğer zincirlere kıyasla gayet iyi. Tavsiye ederim.", rating: 4 },
        { text: "Servis bazen yavaş olabiliyor ama çalışanlar ellerinden geleni yapıyor. Mozaik pasta enfesti.", rating: 4 }
      ],
      18: [ // Caffè Nero Ankara
        { text: "Kentpark şubesi oldukça geniş ve konforlu koltukları var. Kahveleri diğer zincirlere göre daha gövdeli ve lezzetli.", rating: 5 },
        { text: "Çalışmak için Kentpark'taki en iyi yer. Sessiz, interneti hızlı ve kahveleri çok güzel. Cortado favorim.", rating: 5 },
        { text: "Milano usulü tostları lezzetli, latte de oldukça başarılı. Fiyatlar ortalama seviyede.", rating: 4 }
      ],
      19: [ // Starbucks İzmir
        { text: "Kordon'da denize sıfır harika konumda bir şube. Dışarıdaki masalarda oturup gün batımını izlemek paha biçilemez. Kahveler standart.", rating: 5 },
        { text: "Konumu harika ama hafta sonları iğne atsan yere düşmez. Sipariş sırası çok uzun olabiliyor. Yine de manzarası için değer.", rating: 4 },
        { text: "Soğuk kahveleri yazın Kordon sıcağında çok iyi gidiyor. Personel yoğunluğa rağmen güler yüzlü.", rating: 4 }
      ],
      20: [ // Kahve Dünyası İzmir
        { text: "Karşıyaka sahilinde çok güzel bir şube. Dondurmaları ve Türk kahvesi harika. Fiyatları da piyasaya göre uygun.", rating: 5 },
        { text: "Bostanlı civarında en sık uğradığım yerlerden. Çikolatalı kruvasan tostunu kesinlikle denemelisiniz. Personel çok samimi.", rating: 5 },
        { text: "Deniz havası eşliğinde kahve içmek keyifli. Temizlik ve düzen gayet iyi.", rating: 4 }
      ],
      21: [ // Caffè Nero İzmir
        { text: "Hilltown şubesi tasarım olarak çok başarılı. Kahve aroması çok dolgun, espresso bazlı içecekleri harika hazırlıyorlar.", rating: 5 },
        { text: "AVM içinde ama dışarıda çok keyifli bir oturma alanı var. Limonlu cheesecake taze ve lezzetliydi. Latte harika.", rating: 4 },
        { text: "Nitelikli kahve tadı alabileceğiniz zincir mağazalardan biri. Çalışanlar kibar ve profesyonel.", rating: 4 }
      ]
    };

    let ratingCount = 0;
    let commentCount = 0;

    for (let cafeId = 1; cafeId <= 21; cafeId++) {
      const reviews = googleReviews[cafeId];
      if (!reviews) continue;

      for (let i = 0; i < reviews.length; i++) {
        const review = reviews[i];
        // Pick a random user from existing users
        const userId = userIds[i % userIds.length];

        // 1. Insert comment as Google review
        await pool.query(
          `INSERT INTO comments (user_id, cafe_id, com_text, com_created_date, is_google)
           VALUES ($1, $2, $3, NOW() - interval '${i} days', TRUE)`,
          [userId, cafeId, review.text]
        );
        commentCount++;

        // 2. Insert rating for the cafe
        await pool.query(
          `INSERT INTO ratings (users_id, cafe_id, rating, rate_created_date)
           VALUES ($1, $2, $3, NOW() - interval '${i} days')
           ON CONFLICT DO NOTHING`,
          [userId, cafeId, review.rating]
        );
        ratingCount++;
      }
    }

    // Also add some product-specific ratings to make the system more realistic
    console.log("Adding product specific ratings...");
    for (let product of seededProducts) {
      // Give each product 3-6 realistic ratings
      const baseRating = 4 + Math.random(); // Avg 4.0 - 5.0
      const ratingNums = 3 + Math.floor(Math.random() * 4); // 3 to 6
      const shuffledUsers = [...userIds].sort(() => Math.random() - 0.5);

      for (let j = 0; j < Math.min(ratingNums, shuffledUsers.length); j++) {
        const uId = shuffledUsers[j];
        const rating = Math.min(5, Math.max(1, Math.round(baseRating + (Math.random() - 0.5) * 1.5)));
        await pool.query(
          `INSERT INTO ratings (users_id, pro_id, rating, rate_created_date)
           VALUES ($1, $2, $3, NOW() - interval '${j} hours')
           ON CONFLICT DO NOTHING`,
          [uId, product.pro_id, rating]
        );
        ratingCount++;
      }
    }

    console.log(`Seeded ${commentCount} Google comments.`);
    console.log(`Seeded ${ratingCount} total ratings.`);

    console.log("Resetting database sequences...");
    await pool.query(`
      SELECT setval('cafes_cafe_id_seq', (SELECT MAX(cafe_id) FROM cafes));
      SELECT setval('categories_cat_id_seq', (SELECT MAX(cat_id) FROM categories));
      SELECT setval('products_pro_id_seq', (SELECT MAX(pro_id) FROM products));
    `);
    console.log("Sequences reset!");

    console.log("✅ Database successfully seeded with Istanbul, Ankara, and Izmir real cafe and menu data!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
