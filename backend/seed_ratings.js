// seed_ratings.js
// Her ürüne ve kafeye birden fazla kullanıcıdan gerçekçi puanlar ekler
// Ürünler: kahve, tatlı, sandviç kategorilerine göre farklı puan dağılımları
// Kafeler: konumlarına ve markalarına göre farklı ortalamalar

import pool from './config/db.js';

// Gerçekçi puan üretici: ortalama etrafında Gaussian dağılıma benzer sapma
function realisticRating(avg, stddev = 0.5) {
  // Box-Muller transform ile Gaussian
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  let r = Math.round(avg + z * stddev);
  return Math.min(5, Math.max(1, r));
}

// Her kafe için hedef ortalama puan (gerçekçi marka algıları)
const CAFE_AVG_RATINGS = {
  1:  4.2,  // Urban Cafe - Beyoğlu, iyi bilinen
  2:  4.5,  // Latte Art Cafe - Kadıköy, latte art community favorisi
  3:  4.3,  // The Bean Roast Co. - Beyoğlu, specialty coffee
  4:  4.6,  // Espressolab - İstanbul'un en iyi third-wave kafelerinden biri
  5:  4.1,  // Mocha & More - Teşvikiye, orta-üst seviye
  6:  3.9,  // Aroma Coffee House - Beşiktaş, yerel kafe
  7:  4.4,  // Coffee Brothers - Beyoğlu, barista community
  8:  3.8,  // The Daily Grind - Şişli, sıradan ama iyi
  9:  4.5,  // District Coffee - Kadıköy, çok popüler
  10: 4.7,  // Petra Roasting Co. - Beşiktaş, İstanbul'un en prestiijli roastery'si
  11: 4.2,  // Velvet Cafe - Balat, nostaljik ve güzel
  12: 4.6,  // Kronotrop - Beyoğlu, legendary specialty cafe
};

// Ürün kategorisine göre ortalama puan offset'leri
// Bazı ürünler doğası gereği daha yüksek/düşük puan alır
const CATEGORY_OFFSETS = {
  1: 0.0,   // Espresso bazlı — standart
  2: 0.1,   // Soğuk kahveler — hafifçe daha popüler
  3: 0.2,   // Filtre kahve — specialty müşteriler daha memnun
  4: 0.3,   // Cheesecake — herkesin favorisi
  5: 0.0,   // Tatlılar — karışık
  6: -0.2,  // Vegan — niş, bazıları beğenmez
  7: -0.1,  // Sandviçler — daha değişken beklentiler
  8: 0.1,   // Özel içecekler — genelde beğenilir
};

async function seedRatings() {
  try {
    console.log('Mevcut puanlar temizleniyor...');
    await pool.query('DELETE FROM ratings');
    console.log('Tüm puanlar silindi.');

    // Tüm ürünleri çek
    const productsResult = await pool.query(
      'SELECT pro_id, cafe_id, cat_id, pro_name FROM products ORDER BY pro_id'
    );
    const products = productsResult.rows;
    console.log(`${products.length} ürün bulundu.`);

    // Tüm kullanıcıları çek
    const usersResult = await pool.query('SELECT users_id FROM users ORDER BY users_id');
    const users = usersResult.rows.map(u => u.users_id);
    console.log(`${users.length} kullanıcı bulundu.`);

    let ratingCount = 0;

    // --- ÜRÜN PUANLARI ---
    // Her ürün için 6-18 arası rastgele kullanıcı puanı ver
    for (const product of products) {
      const cafeAvg = CAFE_AVG_RATINGS[product.cafe_id] || 4.0;
      const catOffset = CATEGORY_OFFSETS[product.cat_id] || 0;
      const productAvg = Math.min(5, Math.max(1, cafeAvg + catOffset));

      // Bu ürünü kaç kişi puan versin? (6-18 arası)
      const numRaters = 6 + Math.floor(Math.random() * 13);
      const shuffledUsers = [...users].sort(() => Math.random() - 0.5).slice(0, numRaters);

      for (const userId of shuffledUsers) {
        const rating = realisticRating(productAvg, 0.55);
        try {
          await pool.query(
            `INSERT INTO ratings (users_id, pro_id, rating) VALUES ($1, $2, $3)
             ON CONFLICT DO NOTHING`,
            [userId, product.pro_id, rating]
          );
          ratingCount++;
        } catch (e) {
          // çakışma varsa atla
        }
      }
    }
    console.log(`${ratingCount} ürün puanı eklendi.`);

    // --- KAFE PUANLARI ---
    // Her kafe için 10-25 arası kullanıcı puanı ver
    let cafeRatingCount = 0;
    for (let cafeId = 1; cafeId <= 12; cafeId++) {
      const cafeAvg = CAFE_AVG_RATINGS[cafeId] || 4.0;
      const numRaters = 10 + Math.floor(Math.random() * 16);
      const shuffledUsers = [...users].sort(() => Math.random() - 0.5).slice(0, numRaters);

      for (const userId of shuffledUsers) {
        const rating = realisticRating(cafeAvg, 0.6);
        try {
          await pool.query(
            `INSERT INTO ratings (users_id, cafe_id, rating) VALUES ($1, $2, $3)
             ON CONFLICT DO NOTHING`,
            [userId, cafeId, rating]
          );
          cafeRatingCount++;
        } catch (e) {
          // çakışma varsa atla
        }
      }
    }
    console.log(`${cafeRatingCount} kafe puanı eklendi.`);

    // Özet istatistikler
    console.log('\n--- ÖZET ---');
    const summary = await pool.query(`
      SELECT 
        c.cafe_name,
        ROUND(AVG(r.rating)::numeric, 2) AS avg_product_rating,
        COUNT(DISTINCT r.pro_id) AS rated_products
      FROM ratings r
      JOIN products p ON r.pro_id = p.pro_id
      JOIN cafes c ON p.cafe_id = c.cafe_id
      WHERE r.pro_id IS NOT NULL
      GROUP BY c.cafe_name
      ORDER BY avg_product_rating DESC
    `);
    console.log('Kafe bazlı ürün ortalamaları:');
    for (const row of summary.rows) {
      console.log(`  ${row.cafe_name}: ${row.avg_product_rating} (${row.rated_products} ürün)`);
    }

    const cafeSummary = await pool.query(`
      SELECT c.cafe_name, ROUND(AVG(r.rating)::numeric, 2) AS cafe_rating, COUNT(*) AS votes
      FROM ratings r
      JOIN cafes c ON r.cafe_id = c.cafe_id
      WHERE r.cafe_id IS NOT NULL
      GROUP BY c.cafe_name
      ORDER BY cafe_rating DESC
    `);
    console.log('\nKafe direkt puanları:');
    for (const row of cafeSummary.rows) {
      console.log(`  ${row.cafe_name}: ${row.cafe_rating} (${row.votes} oy)`);
    }

    console.log('\n✅ Tüm puanlar başarıyla eklendi!');
    process.exit(0);
  } catch (err) {
    console.error('Hata:', err);
    process.exit(1);
  }
}

seedRatings();
