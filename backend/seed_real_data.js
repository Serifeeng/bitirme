import pool from './config/db.js';

async function seed() {
  try {
    console.log("Database schema updates starting...");
    
    // 1. Alter cafes table to add address, telephone, and working hours
    await pool.query(`
      ALTER TABLE cafes ADD COLUMN IF NOT EXISTS cafe_address TEXT;
      ALTER TABLE cafes ADD COLUMN IF NOT EXISTS cafe_telephone VARCHAR(20);
      ALTER TABLE cafes ADD COLUMN IF NOT EXISTS working_hours VARCHAR(50);
    `);
    console.log("Schema updated successfully!");

    console.log("Clearing old mock data...");
    // 2. Clear all tables using CASCADE to prevent foreign key errors
    await pool.query(`
      TRUNCATE TABLE likes, comments, ratings, products, cafes, categories CASCADE;
    `);
    console.log("Old data cleared!");

    console.log("Inserting categories...");
    // 3. Insert categories with exact matching IDs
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

    console.log("Inserting cafes...");
    // 4. Insert 12 real cafes in İstanbul matching our images
    await pool.query(`
      INSERT INTO cafes (cafe_id, cafe_name, cafe_logo, cafe_address, cafe_telephone, working_hours) VALUES
      (1, 'Urban Cafe', 'urban.png', 'Kuloğlu, Kartal Sk. No:6, 34433 Beyoğlu/İstanbul', '+90 212 252 1325', '08:30 - 23:00'),
      (2, 'Latte Art Cafe', 'latte.png', 'Caferağa, Bademaltı Sk. No:17, 34710 Kadıköy/İstanbul', '+90 216 345 6789', '09:00 - 22:30'),
      (3, 'The Bean Roast Co.', 'bean.png', 'Kemankeş Karamustafa Paşa, Kılıç Ali Paşa Mescidi Sk. No:8, 34425 Beyoğlu/İstanbul', '+90 212 243 4567', '08:00 - 22:00'),
      (4, 'Espressolab', 'lab.png', 'Tozkoparan, Haldun Taner Sk. No:27, Merter, 34173 Güngören/İstanbul', '+90 212 481 8181', '07:30 - 00:00'),
      (5, 'Mocha & More', 'mocha.png', 'Harbiye, Teşvikiye Cd. No:41, 34367 Şişli/İstanbul', '+90 212 234 5678', '08:00 - 23:00'),
      (6, 'Aroma Coffee House', 'aroma.png', 'Sinanpaşa, Mumcu Bakkal Sk. No:12, 34353 Beşiktaş/İstanbul', '+90 212 327 8990', '09:00 - 23:30'),
      (7, 'Coffee Brothers', 'brothers.png', 'Bereketzade, Camekan Sk. No:10, 34421 Beyoğlu/İstanbul', '+90 212 292 2010', '08:00 - 22:30'),
      (8, 'The Daily Grind', 'grind.png', 'Teşvikiye, Ahmet Fetgari Sk. No:38, 34365 Şişli/İstanbul', '+90 212 219 9090', '08:00 - 22:00'),
      (9, 'District Coffee', 'district.png', 'Caferağa, Şair Nefi Sk. No:19, 34710 Kadıköy/İstanbul', '+90 216 418 0505', '08:30 - 23:00'),
      (10, 'Petra Roasting Co.', 'roastery.png', 'Gayrettepe, Hoşsohbet Sokak, Selenium Residence Mağaza 1, 34349 Beşiktaş/İstanbul', '+90 212 356 1010', '08:00 - 20:00'),
      (11, 'Velvet Cafe', 'velvet.png', 'Balat, Çimen Sk. No:11, 34087 Fatih/İstanbul', '+90 532 254 3669', '09:30 - 18:30'),
      (12, 'Kronotrop', 'espresso.png', 'Kuloğlu, Kılıç Ali Paşa Mescidi Sk. No:5, 34433 Beyoğlu/İstanbul', '+90 212 249 9071', '08:00 - 23:00');
    `);
    console.log("Cafes inserted!");

    console.log("Inserting products...");
    // 5. Insert menus for each cafe with realistic pricing (Turkish Liras)
    // We will generate different menus for each cafe to make it highly authentic
    const products = [
      // Cafe 1: Urban Cafe (Beyoğlu)
      { cafe_id: 1, cat_id: 1, name: 'Latte', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 1, cat_id: 1, name: 'Cappuccino', price: 90.00, img: 'cappuccino.jpg' },
      { cafe_id: 1, cat_id: 1, name: 'Americano', price: 80.00, img: 'americano.jpg' },
      { cafe_id: 1, cat_id: 2, name: 'Cold Brew', price: 105.00, img: 'coldbrew.jpg' },
      { cafe_id: 1, cat_id: 2, name: 'Iced Latte', price: 100.00, img: 'icedlatte.jpg' },
      { cafe_id: 1, cat_id: 3, name: 'Filtre Kahve', price: 85.00, img: 'filtre.jpg' },
      { cafe_id: 1, cat_id: 4, name: 'Limonlu Cheesecake', price: 145.00, img: 'cheesecake.jpg' },
      { cafe_id: 1, cat_id: 5, name: 'Isıltılı Brownie', price: 110.00, img: 'brownie.jpg' },
      { cafe_id: 1, cat_id: 7, name: 'Kuru Domatesli Sandviç', price: 130.00, img: 'sandwich.jpg' },
      { cafe_id: 1, cat_id: 8, name: 'Caramel Macchiato', price: 115.00, img: 'caramel.jpg' },

      // Cafe 2: Latte Art Cafe (Kadıköy)
      { cafe_id: 2, cat_id: 1, name: 'Latte Art Special', price: 110.00, img: 'latte.jpg' },
      { cafe_id: 2, cat_id: 1, name: 'Cappuccino', price: 95.00, img: 'cappuccino.jpg' },
      { cafe_id: 2, cat_id: 1, name: 'Flat White', price: 105.00, img: 'flatwhite.jpg' },
      { cafe_id: 2, cat_id: 2, name: 'Iced Latte Art', price: 115.00, img: 'icedlatte.jpg' },
      { cafe_id: 2, cat_id: 2, name: 'Iced Americano', price: 90.00, img: 'icedamericano.jpg' },
      { cafe_id: 2, cat_id: 3, name: 'Filtre Kahve (Guatemala)', price: 90.00, img: 'filtre.jpg' },
      { cafe_id: 2, cat_id: 4, name: 'Frambuazlı Cheesecake', price: 150.00, img: 'cheesecake.jpg' },
      { cafe_id: 2, cat_id: 5, name: 'Çikolatalı Sufle', price: 120.00, img: 'sufle.jpg' },
      { cafe_id: 2, cat_id: 7, name: 'Mozzarellalı Sandviç', price: 145.00, img: 'sandwich.jpg' },
      { cafe_id: 2, cat_id: 8, name: 'Salted Caramel Latte', price: 120.00, img: 'caramel.jpg' },

      // Cafe 3: The Bean Roast Co. (Beyoğlu)
      { cafe_id: 3, cat_id: 1, name: 'Cortado', price: 85.00, img: 'cortado.jpg' },
      { cafe_id: 3, cat_id: 1, name: 'Latte', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 3, cat_id: 1, name: 'Americano', price: 80.00, img: 'americano.jpg' },
      { cafe_id: 3, cat_id: 2, name: 'Cold Brew Nitro', price: 120.00, img: 'coldbrew.jpg' },
      { cafe_id: 3, cat_id: 3, name: 'V60 Hario Demleme', price: 110.00, img: 'v60.jpg' },
      { cafe_id: 3, cat_id: 4, name: 'Çikolatalı Cheesecake', price: 145.00, img: 'cheesecake.jpg' },
      { cafe_id: 3, cat_id: 5, name: 'Tiramisu', price: 130.00, img: 'tiramisu.jpg' },
      { cafe_id: 3, cat_id: 6, name: 'Vegan Çikolatalı Kurabiye', price: 80.00, img: 'vegancookie.jpg' },
      { cafe_id: 3, cat_id: 7, name: 'Ton Balıklı Sandviç', price: 140.00, img: 'sandwich.jpg' },
      { cafe_id: 3, cat_id: 8, name: 'Spanish Latte', price: 115.00, img: 'spanishlatte.jpg' },

      // Cafe 4: Espressolab (Merter Roastery)
      { cafe_id: 4, cat_id: 1, name: 'Espresso', price: 70.00, img: 'espresso.jpg' },
      { cafe_id: 4, cat_id: 1, name: 'Latte', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 4, cat_id: 1, name: 'Cappuccino', price: 90.00, img: 'cappuccino.jpg' },
      { cafe_id: 4, cat_id: 2, name: 'Cold Brew', price: 105.00, img: 'coldbrew.jpg' },
      { cafe_id: 4, cat_id: 2, name: 'Iced Latte', price: 100.00, img: 'icedlatte.jpg' },
      { cafe_id: 4, cat_id: 3, name: 'Filtre Kahve', price: 85.00, img: 'filtre.jpg' },
      { cafe_id: 4, cat_id: 4, name: 'San Sebastian Cheesecake', price: 150.00, img: 'cheesecake.jpg' },
      { cafe_id: 4, cat_id: 5, name: 'Havuçlu Kek', price: 110.00, img: 'carrotcake.jpg' },
      { cafe_id: 4, cat_id: 6, name: 'Vegan Chia Puding', price: 105.00, img: 'veganpuding.jpg' },
      { cafe_id: 4, cat_id: 7, name: 'Hindi Füme Kruvasan', price: 135.00, img: 'croissantsandwich.jpg' },

      // Cafe 5: Mocha & More (Teşvikiye)
      { cafe_id: 5, cat_id: 1, name: 'White Chocolate Mocha', price: 120.00, img: 'mocha.jpg' },
      { cafe_id: 5, cat_id: 1, name: 'Caffe Mocha', price: 115.00, img: 'mocha.jpg' },
      { cafe_id: 5, cat_id: 1, name: 'Latte', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 5, cat_id: 2, name: 'Iced Mocha', price: 120.00, img: 'icedmocha.jpg' },
      { cafe_id: 5, cat_id: 2, name: 'Iced White Mocha', price: 125.00, img: 'icedmocha.jpg' },
      { cafe_id: 5, cat_id: 3, name: 'Filtre Kahve', price: 85.00, img: 'filtre.jpg' },
      { cafe_id: 5, cat_id: 4, name: 'Balkabaklı Cheesecake', price: 155.00, img: 'cheesecake.jpg' },
      { cafe_id: 5, cat_id: 5, name: 'Lotuslu Brownie', price: 125.00, img: 'brownie.jpg' },
      { cafe_id: 5, cat_id: 7, name: 'Füme Etli Sandviç', price: 160.00, img: 'sandwich.jpg' },
      { cafe_id: 5, cat_id: 8, name: 'Zencefilli Chai Tea Latte', price: 110.00, img: 'chailatte.jpg' },

      // Cafe 6: Aroma Coffee House (Beşiktaş)
      { cafe_id: 6, cat_id: 1, name: 'Latte', price: 90.00, img: 'latte.jpg' },
      { cafe_id: 6, cat_id: 1, name: 'Americano', price: 75.00, img: 'americano.jpg' },
      { cafe_id: 6, cat_id: 1, name: 'Cappuccino', price: 85.00, img: 'cappuccino.jpg' },
      { cafe_id: 6, cat_id: 2, name: 'Iced Latte', price: 95.00, img: 'icedlatte.jpg' },
      { cafe_id: 6, cat_id: 2, name: 'Iced Americano', price: 80.00, img: 'icedamericano.jpg' },
      { cafe_id: 6, cat_id: 3, name: 'Filtre Kahve', price: 80.00, img: 'filtre.jpg' },
      { cafe_id: 6, cat_id: 4, name: 'San Sebastian Cheesecake', price: 140.00, img: 'cheesecake.jpg' },
      { cafe_id: 6, cat_id: 5, name: 'Çikolatalı Kruvasan', price: 95.00, img: 'croissant.jpg' },
      { cafe_id: 6, cat_id: 7, name: 'Ezine Peynirli Sandviç', price: 115.00, img: 'sandwich.jpg' },
      { cafe_id: 6, cat_id: 8, name: 'Vanilla Latte', price: 100.00, img: 'vanilla.jpg' },

      // Cafe 7: Coffee Brothers (Beyoğlu)
      { cafe_id: 7, cat_id: 1, name: 'Flat White', price: 105.00, img: 'flatwhite.jpg' },
      { cafe_id: 7, cat_id: 1, name: 'Cortado', price: 90.00, img: 'cortado.jpg' },
      { cafe_id: 7, cat_id: 1, name: 'Latte', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 7, cat_id: 2, name: 'Cold Brew Citrus', price: 125.00, img: 'coldbrew.jpg' },
      { cafe_id: 7, cat_id: 3, name: 'Syphon Demleme', price: 130.00, img: 'syphon.jpg' },
      { cafe_id: 7, cat_id: 4, name: 'San Sebastian', price: 150.00, img: 'cheesecake.jpg' },
      { cafe_id: 7, cat_id: 5, name: 'Fıstıklı Tart', price: 135.00, img: 'tart.jpg' },
      { cafe_id: 7, cat_id: 6, name: 'Vegan Fıstık Ezmeli Bar', price: 75.00, img: 'veganbar.jpg' },
      { cafe_id: 7, cat_id: 7, name: 'Avokadolu Sandviç', price: 150.00, img: 'sandwich.jpg' },
      { cafe_id: 7, cat_id: 8, name: 'Irish Cream Latte (Alkolsüz)', price: 120.00, img: 'irish.jpg' },

      // Cafe 8: The Daily Grind (Şişli)
      { cafe_id: 8, cat_id: 1, name: 'Americano', price: 85.00, img: 'americano.jpg' },
      { cafe_id: 8, cat_id: 1, name: 'Latte', price: 100.00, img: 'latte.jpg' },
      { cafe_id: 8, cat_id: 1, name: 'Macchiato', price: 80.00, img: 'macchiato.jpg' },
      { cafe_id: 8, cat_id: 2, name: 'Iced Latte', price: 105.00, img: 'icedlatte.jpg' },
      { cafe_id: 8, cat_id: 3, name: 'Filtre Kahve (Ethiopia)', price: 95.00, img: 'filtre.jpg' },
      { cafe_id: 8, cat_id: 4, name: 'Klasik Cheesecake', price: 145.00, img: 'cheesecake.jpg' },
      { cafe_id: 8, cat_id: 5, name: 'Mozaik Pasta', price: 95.00, img: 'mozaik.jpg' },
      { cafe_id: 8, cat_id: 6, name: 'Vegan Avokado Tost', price: 140.00, img: 'vegantoast.jpg' },
      { cafe_id: 8, cat_id: 7, name: 'Jambonlu Tost', price: 130.00, img: 'toast.jpg' },
      { cafe_id: 8, cat_id: 8, name: 'Caramel Latte', price: 110.00, img: 'caramel.jpg' },

      // Cafe 9: District Coffee (Kadıköy)
      { cafe_id: 9, cat_id: 1, name: 'Cortado', price: 95.00, img: 'cortado.jpg' },
      { cafe_id: 9, cat_id: 1, name: 'Flat White', price: 110.00, img: 'flatwhite.jpg' },
      { cafe_id: 9, cat_id: 1, name: 'Latte', price: 100.00, img: 'latte.jpg' },
      { cafe_id: 9, cat_id: 2, name: 'Cold Brew Tonic', price: 130.00, img: 'coldbrew.jpg' },
      { cafe_id: 9, cat_id: 3, name: 'V60 (Costa Rica)', price: 120.00, img: 'v60.jpg' },
      { cafe_id: 9, cat_id: 4, name: 'San Sebastian', price: 155.00, img: 'cheesecake.jpg' },
      { cafe_id: 9, cat_id: 5, name: 'Magnolia', price: 110.00, img: 'magnolia.jpg' },
      { cafe_id: 9, cat_id: 6, name: 'Yulaf Sütlü Latte', price: 120.00, img: 'veganlatte.jpg' },
      { cafe_id: 9, cat_id: 7, name: 'Izgara Tavuklu Sandviç', price: 160.00, img: 'sandwich.jpg' },
      { cafe_id: 9, cat_id: 8, name: 'District Signature Coffee', price: 135.00, img: 'signature.jpg' },

      // Cafe 10: Petra Roasting Co. (Beşiktaş)
      { cafe_id: 10, cat_id: 1, name: 'Espresso (Petra Blend)', price: 85.00, img: 'espresso.jpg' },
      { cafe_id: 10, cat_id: 1, name: 'Flat White', price: 120.00, img: 'flatwhite.jpg' },
      { cafe_id: 10, cat_id: 1, name: 'Latte', price: 110.00, img: 'latte.jpg' },
      { cafe_id: 10, cat_id: 2, name: 'Petra Cold Brew', price: 125.00, img: 'coldbrew.jpg' },
      { cafe_id: 10, cat_id: 3, name: 'Batch Brew Filtre Kahve', price: 100.00, img: 'filtre.jpg' },
      { cafe_id: 10, cat_id: 4, name: 'San Sebastian (Çikolatalı Soslu)', price: 175.00, img: 'cheesecake.jpg' },
      { cafe_id: 10, cat_id: 5, name: 'Havuçlu Tarçınlı Kek', price: 135.00, img: 'carrotcake.jpg' },
      { cafe_id: 10, cat_id: 6, name: 'Vegan Granola Puding', price: 140.00, img: 'vegangranola.jpg' },
      { cafe_id: 10, cat_id: 7, name: 'Ekşi Mayalı Hindi Sandviç', price: 180.00, img: 'sandwich.jpg' },
      { cafe_id: 10, cat_id: 8, name: 'Affogato', price: 130.00, img: 'affogato.jpg' },

      // Cafe 11: Velvet Cafe (Balat)
      { cafe_id: 11, cat_id: 1, name: 'Latte', price: 95.00, img: 'latte.jpg' },
      { cafe_id: 11, cat_id: 1, name: 'Cappuccino', price: 90.00, img: 'cappuccino.jpg' },
      { cafe_id: 11, cat_id: 3, name: 'Filtre Kahve', price: 85.00, img: 'filtre.jpg' },
      { cafe_id: 11, cat_id: 4, name: 'Geleneksel Unsuz Cheesecake', price: 150.00, img: 'cheesecake.jpg' },
      { cafe_id: 11, cat_id: 5, name: 'Velvet Unsuz Islak Kek', price: 120.00, img: 'cake.jpg' },
      { cafe_id: 11, cat_id: 5, name: 'El Yapımı Çilekli Tart', price: 130.00, img: 'tart.jpg' },
      { cafe_id: 11, cat_id: 7, name: 'Balat Böreği', price: 95.00, img: 'borek.jpg' },
      { cafe_id: 11, cat_id: 7, name: 'Peynirli Ev Tostu', price: 110.00, img: 'toast.jpg' },
      { cafe_id: 11, cat_id: 8, name: 'Türk Kahvesi & Lokum', price: 80.00, img: 'turk.jpg' },
      { cafe_id: 11, cat_id: 8, name: 'Damla Sakızlı Türk Kahvesi', price: 90.00, img: 'turk.jpg' },

      // Cafe 12: Kronotrop (Beyoğlu)
      { cafe_id: 12, cat_id: 1, name: 'Espresso', price: 80.00, img: 'espresso.jpg' },
      { cafe_id: 12, cat_id: 1, name: 'Flat White', price: 110.00, img: 'flatwhite.jpg' },
      { cafe_id: 12, cat_id: 1, name: 'Latte', price: 100.00, img: 'latte.jpg' },
      { cafe_id: 12, cat_id: 2, name: 'Iced Flat White', price: 115.00, img: 'icedlatte.jpg' },
      { cafe_id: 12, cat_id: 3, name: 'V60 (Kenyan Single Origin)', price: 125.00, img: 'v60.jpg' },
      { cafe_id: 12, cat_id: 3, name: 'Aeropress Demleme', price: 125.00, img: 'aeropress.jpg' },
      { cafe_id: 12, cat_id: 4, name: 'Klasik New York Cheesecake', price: 160.00, img: 'cheesecake.jpg' },
      { cafe_id: 12, cat_id: 6, name: 'Glutensiz Orman Meyveli Bar', price: 80.00, img: 'veganbar.jpg' },
      { cafe_id: 12, cat_id: 7, name: 'Füme Kaburga Tost', price: 170.00, img: 'toast.jpg' },
      { cafe_id: 12, cat_id: 8, name: 'Kronotrop Nitro Cold Brew', price: 130.00, img: 'coldbrew.jpg' }
    ];

    const insertProductQuery = `
      INSERT INTO products (cafe_id, cat_id, pro_name, pro_price, pro_img, pro_created_date) 
      VALUES ($1, $2, $3, $4, $5, NOW())
    `;

    for (let p of products) {
      await pool.query(insertProductQuery, [p.cafe_id, p.cat_id, p.name, p.price, p.img]);
    }
    console.log("Products inserted!");

    console.log("Resetting database sequences...");
    // 6. Reset postgres serial sequences to prevent errors on future manual inserts
    await pool.query(`
      SELECT setval('cafes_cafe_id_seq', (SELECT MAX(cafe_id) FROM cafes));
      SELECT setval('categories_cat_id_seq', (SELECT MAX(cat_id) FROM categories));
      SELECT setval('products_pro_id_seq', (SELECT MAX(pro_id) FROM products));
    `);
    console.log("Sequences reset!");
    
    console.log("Database seeded successfully with real İstanbul cafés and menu data!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
