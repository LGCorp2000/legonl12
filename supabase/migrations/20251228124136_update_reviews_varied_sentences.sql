/*
  # Update Reviews with Varied Sentence Counts
  
  Updates existing reviews to have 1, 2, or 3 sentences for more realistic variation.
*/

DO $$
DECLARE
  review_record RECORD;
  review_idx INTEGER := 0;
  new_content TEXT;
  sentence_count INTEGER;
  
  nl_one TEXT[] := ARRAY[
    'Top product, precies wat we zochten.',
    'Snel geleverd en goed verpakt.',
    'Onze zoon is er heel blij mee.',
    'Mooi cadeau voor de verjaardag.',
    'De kwaliteit is uitstekend.',
    'Prima webshop met goede service.',
    'Alles was compleet en netjes.',
    'Erg tevreden met deze aankoop.',
    'Het bouwen was erg leuk.',
    'Mooie set met veel details.',
    'Snelle bezorging, top!',
    'De kinderen zijn er gek op.',
    'Goede prijs voor dit product.',
    'Het eindresultaat is prachtig.',
    'Zou hier zeker weer bestellen.'
  ];
  
  nl_two TEXT[] := ARRAY[
    'Geweldige set, precies wat we zochten. Onze zoon is er dolblij mee en speelt er dagelijks mee.',
    'Snelle levering en netjes verpakt aangekomen. De kwaliteit is precies wat je van LEGO mag verwachten.',
    'Mooi cadeau voor de verjaardag van mijn nichtje. Ze was door het dolle heen toen ze het uitpakte.',
    'Het bouwen was een leuke gezinsactiviteit. We hebben er een hele zondag mee bezig geweest.',
    'Prima webshop met duidelijke communicatie. Het pakket kwam eerder dan verwacht.',
    'De set is compleet en van goede kwaliteit. Alle onderdelen passen perfect.',
    'Mijn man verzamelt deze sets en was heel blij. De details zijn echt indrukwekkend.',
    'Goede prijs vergeleken met andere winkels. De levering was ook supersnel.',
    'Het eindresultaat ziet er fantastisch uit. Staat nu trots in de vitrinekast.',
    'De instructies zijn heel duidelijk. Ook voor kinderen goed te volgen.',
    'Erg tevreden met de aankoop. Zou deze webshop zeker aanraden aan anderen.',
    'De minifiguren zijn het hoogtepunt van deze set. Mijn kinderen spelen er graag mee.',
    'Alles verliep vlekkeloos van bestelling tot levering. Top service!',
    'De verpakking was stevig en goed beschermd. Geen beschadigingen aan de doos.',
    'Onze kleinkinderen waren dolblij. We hebben het samen gebouwd en dat was erg gezellig.'
  ];
  
  nl_three TEXT[] := ARRAY[
    'Wat een geweldige set! Besteld voor de verjaardag van mijn zoon en hij was er helemaal weg van. De bouwinstructies zijn heel duidelijk en binnen een middag hadden we hem af.',
    'Prima ervaring met deze webshop. Het pakket kwam sneller dan verwacht en was uitstekend verpakt. De set zelf is van topkwaliteit en alle onderdelen waren aanwezig.',
    'Mijn dochter wilde deze set al maanden hebben. Ze was door het dolle heen toen ze hem kreeg en is meteen gaan bouwen. Het resultaat is echt prachtig en staat nu in haar kamer.',
    'We hebben dit als gezin samen gebouwd tijdens een regenachtige zondagmiddag. Het was echt een leuke activiteit en het eindresultaat mag er zijn. Zou het zo weer doen!',
    'De kwaliteit is precies zoals je van LEGO mag verwachten. De onderdelen passen perfect en de kleuren zijn mooi helder. Een aanrader voor iedereen die van bouwen houdt.',
    'Snelle levering en goede communicatie over de verzending. Het product is compleet en van uitstekende kwaliteit. Dit is al de derde keer dat ik hier bestel en nog nooit teleurgesteld.',
    'Het bouwen duurde wat langer dan verwacht maar dat maakte het juist leuker. Mijn zoon en ik hebben er meerdere avonden aan gewerkt. Het resultaat is echt om trots op te zijn.',
    'Besteld op maandag en woensdag al in huis. De verpakking was perfect, geen beschadigingen. De set zelf is nog mooier dan op de fotos op de website.',
    'Gekocht als Sinterklaascadeau voor mijn neefje en het was een groot succes. Hij is 8 jaar en kon het met een beetje hulp zelf bouwen. De kwaliteit is uitstekend.',
    'Mijn vrouw en ik zijn allebei LEGO-fans en deze set mocht niet ontbreken in onze collectie. De details zijn echt indrukwekkend en het bouwen was een genot. Een absolute aanrader!',
    'De prijs was scherper dan bij andere webshops en de service was uitstekend. Het pakket kwam goed beschermd aan en alle onderdelen waren er. Heel erg tevreden.',
    'Dit was een verrassing voor onze dochter en die is helemaal geslaagd. Ze speelt er elke dag mee en de set is stevig genoeg om tegen een stootje te kunnen. Top product!',
    'Het eindresultaat ziet er geweldig uit in de vitrinekast. Het bouwen was ontspannend en een leuke manier om de avond door te brengen. Zou deze set zeker aanraden.',
    'Prima product voor de prijs. De bouwinstructies zijn heel overzichtelijk met duidelijke afbeeldingen. Mijn kinderen konden het grotendeels zelf en waren super trots.',
    'Alles klopte van begin tot eind. Website werkt goed, betaling ging soepel en de levering was eerder dan verwacht. Het product zelf is van uitstekende kwaliteit.'
  ];
  
  de_one TEXT[] := ARRAY[
    'Top Produkt, genau was wir suchten.',
    'Schnell geliefert und gut verpackt.',
    'Unser Sohn ist sehr glucklich damit.',
    'Schones Geschenk zum Geburtstag.',
    'Die Qualitat ist ausgezeichnet.',
    'Prima Online-Shop mit gutem Service.',
    'Alles war komplett und ordentlich.',
    'Sehr zufrieden mit diesem Kauf.',
    'Das Bauen hat viel Spass gemacht.',
    'Schones Set mit vielen Details.',
    'Schnelle Zustellung, top!',
    'Die Kinder lieben es.',
    'Guter Preis fur dieses Produkt.',
    'Das Endergebnis ist wunderschon.',
    'Wurde hier sicher wieder bestellen.'
  ];
  
  de_two TEXT[] := ARRAY[
    'Tolles Set, genau was wir gesucht haben. Unser Sohn ist uberglucklich und spielt taglich damit.',
    'Schnelle Lieferung und ordentlich verpackt angekommen. Die Qualitat ist genau wie von LEGO erwartet.',
    'Schones Geschenk zum Geburtstag meiner Nichte. Sie war begeistert als sie es ausgepackt hat.',
    'Das Bauen war eine tolle Familienaktivitat. Wir haben einen ganzen Sonntag daran gearbeitet.',
    'Prima Online-Shop mit klarer Kommunikation. Das Paket kam fruher als erwartet.',
    'Das Set ist komplett und von guter Qualitat. Alle Teile passen perfekt zusammen.',
    'Mein Mann sammelt diese Sets und war sehr froh. Die Details sind wirklich beeindruckend.',
    'Guter Preis im Vergleich zu anderen Geschaften. Die Lieferung war auch superschnell.',
    'Das Endergebnis sieht fantastisch aus. Steht jetzt stolz in der Vitrine.',
    'Die Anleitung ist sehr klar. Auch fur Kinder gut zu folgen.',
    'Sehr zufrieden mit dem Kauf. Wurde diesen Shop definitiv weiterempfehlen.',
    'Die Minifiguren sind das Highlight dieses Sets. Meine Kinder spielen gerne damit.',
    'Alles lief reibungslos von der Bestellung bis zur Lieferung. Top Service!',
    'Die Verpackung war stabil und gut geschutzt. Keine Beschadigungen an der Box.',
    'Unsere Enkel waren uberglucklich. Wir haben es zusammen gebaut und das war sehr gemutlich.'
  ];
  
  de_three TEXT[] := ARRAY[
    'Was fur ein tolles Set! Fur den Geburtstag meines Sohnes bestellt und er war begeistert. Die Bauanleitung ist sehr klar und in einem Nachmittag hatten wir es fertig.',
    'Prima Erfahrung mit diesem Online-Shop. Das Paket kam schneller als erwartet und war ausgezeichnet verpackt. Das Set selbst ist von Topqualitat und alle Teile waren dabei.',
    'Meine Tochter wollte dieses Set schon seit Monaten. Sie war vollig aus dem Hauschen als sie es bekam und hat sofort angefangen zu bauen. Das Ergebnis ist wirklich wunderschon.',
    'Wir haben dies als Familie zusammen an einem regnerischen Sonntagnachmittag gebaut. Es war wirklich eine lustige Aktivitat und das Endergebnis kann sich sehen lassen. Wurde es sofort wieder tun!',
    'Die Qualitat ist genau wie von LEGO erwartet. Die Teile passen perfekt und die Farben sind schon leuchtend. Empfehlenswert fur jeden der gerne baut.',
    'Schnelle Lieferung und gute Kommunikation uber den Versand. Das Produkt ist komplett und von ausgezeichneter Qualitat. Dies ist schon das dritte Mal dass ich hier bestelle.',
    'Das Bauen dauerte langer als erwartet aber das machte es gerade schoner. Mein Sohn und ich haben mehrere Abende daran gearbeitet. Das Ergebnis ist wirklich etwas worauf man stolz sein kann.',
    'Montag bestellt und Mittwoch schon da. Die Verpackung war perfekt, keine Beschadigungen. Das Set selbst ist noch schoner als auf den Fotos auf der Website.',
    'Als Weihnachtsgeschenk fur meinen Neffen gekauft und es war ein grosser Erfolg. Er ist 8 Jahre alt und konnte es mit etwas Hilfe selbst bauen. Die Qualitat ist ausgezeichnet.',
    'Meine Frau und ich sind beide LEGO-Fans und dieses Set durfte in unserer Sammlung nicht fehlen. Die Details sind wirklich beeindruckend und das Bauen war ein Genuss. Absolut empfehlenswert!'
  ];
  
  en_one TEXT[] := ARRAY[
    'Great product, exactly what we needed.',
    'Fast delivery and well packaged.',
    'Our son is very happy with it.',
    'Beautiful birthday gift.',
    'The quality is excellent.',
    'Great webshop with good service.',
    'Everything was complete and neat.',
    'Very satisfied with this purchase.',
    'Building was really fun.',
    'Beautiful set with many details.',
    'Quick delivery, awesome!',
    'The kids absolutely love it.',
    'Good price for this product.',
    'The end result is gorgeous.',
    'Would definitely order here again.'
  ];
  
  en_two TEXT[] := ARRAY[
    'Fantastic set, exactly what we were looking for. Our son is thrilled and plays with it every day.',
    'Fast delivery and neatly packaged on arrival. The quality is exactly what you expect from LEGO.',
    'Great birthday gift for my niece. She was over the moon when she unwrapped it.',
    'Building was a fun family activity. We spent an entire Sunday working on it together.',
    'Excellent webshop with clear communication. The package arrived earlier than expected.',
    'The set is complete and of excellent quality. All pieces fit together perfectly.',
    'My husband collects these sets and was very pleased. The details are truly impressive.',
    'Good price compared to other stores. The delivery was super fast as well.',
    'The end result looks fantastic. Now proudly displayed in our cabinet.',
    'The instructions are very clear. Easy to follow even for children.',
    'Very happy with the purchase. Would definitely recommend this shop to others.',
    'The minifigures are the highlight of this set. My kids love playing with them.',
    'Everything went smoothly from ordering to delivery. Top service!',
    'The packaging was sturdy and well protected. No damage to the box at all.',
    'Our grandchildren were overjoyed. We built it together and it was great fun.'
  ];
  
  en_three TEXT[] := ARRAY[
    'What an amazing set! Ordered it for my sons birthday and he absolutely loved it. The building instructions are very clear and we finished it in an afternoon.',
    'Great experience with this webshop. The package arrived faster than expected and was excellently packaged. The set itself is top quality and all pieces were included.',
    'My daughter had wanted this set for months. She was thrilled when she got it and started building immediately. The result is truly beautiful and now sits proudly in her room.',
    'We built this together as a family on a rainy Sunday afternoon. It was really a fun activity and the end result is impressive. Would do it again in a heartbeat!',
    'The quality is exactly what you expect from LEGO. The pieces fit perfectly and the colors are bright and beautiful. Highly recommended for anyone who loves building.',
    'Fast delivery and good communication about the shipping. The product is complete and of excellent quality. This is already the third time I have ordered here.',
    'Building took longer than expected but that actually made it more enjoyable. My son and I worked on it for several evenings. The result is something to be really proud of.',
    'Ordered on Monday and it arrived on Wednesday. The packaging was perfect with no damage at all. The set itself is even more beautiful than the photos on the website.',
    'Bought as a Christmas gift for my nephew and it was a huge success. He is 8 years old and could build it himself with a little help. The quality is excellent.',
    'My wife and I are both LEGO fans and this set was a must-have for our collection. The details are truly impressive and building was a pleasure. Absolutely recommended!'
  ];
  
  fr_one TEXT[] := ARRAY[
    'Super produit, exactement ce quon cherchait.',
    'Livraison rapide et bien emballe.',
    'Notre fils est tres content.',
    'Beau cadeau danniversaire.',
    'La qualite est excellente.',
    'Super boutique avec bon service.',
    'Tout etait complet et propre.',
    'Tres satisfait de cet achat.',
    'La construction etait amusante.',
    'Bel ensemble avec beaucoup de details.',
    'Livraison rapide, top!',
    'Les enfants adorent.',
    'Bon prix pour ce produit.',
    'Le resultat final est magnifique.',
    'Je commanderais ici a nouveau.'
  ];
  
  fr_two TEXT[] := ARRAY[
    'Ensemble fantastique, exactement ce que nous cherchions. Notre fils est ravi et joue avec chaque jour.',
    'Livraison rapide et bien emballe a larrivee. La qualite est exactement ce quon attend de LEGO.',
    'Beau cadeau danniversaire pour ma niece. Elle etait folle de joie quand elle la deballe.',
    'La construction etait une activite familiale amusante. Nous y avons passe tout un dimanche.',
    'Excellente boutique avec une communication claire. Le colis est arrive plus tot que prevu.',
    'Lensemble est complet et de bonne qualite. Toutes les pieces sajustent parfaitement.',
    'Mon mari collectionne ces ensembles et etait tres content. Les details sont vraiment impressionnants.',
    'Bon prix compare aux autres magasins. La livraison etait aussi super rapide.',
    'Le resultat final est fantastique. Maintenant fierement expose dans notre vitrine.',
    'Les instructions sont tres claires. Faciles a suivre meme pour les enfants.',
    'Tres content de lachat. Je recommanderais definitivement cette boutique.',
    'Les figurines sont le point fort de cet ensemble. Mes enfants adorent jouer avec.',
    'Tout sest bien passe de la commande a la livraison. Top service!',
    'Lemballage etait solide et bien protege. Aucun dommage a la boite.',
    'Nos petits-enfants etaient ravis. Nous lavons construit ensemble et cetait tres sympa.'
  ];
  
  fr_three TEXT[] := ARRAY[
    'Quel ensemble incroyable! Commande pour lanniversaire de mon fils et il a adore. Les instructions sont tres claires et nous lavons termine en un apres-midi.',
    'Super experience avec cette boutique. Le colis est arrive plus vite que prevu et etait tres bien emballe. Lensemble est de qualite superieure et toutes les pieces etaient la.',
    'Ma fille voulait cet ensemble depuis des mois. Elle etait ravie quand elle la recu et a commence a construire immediatement. Le resultat est vraiment magnifique.',
    'Nous lavons construit en famille un dimanche pluvieux. Cetait vraiment une activite amusante et le resultat final est impressionnant. Je le referais sans hesiter!',
    'La qualite est exactement ce quon attend de LEGO. Les pieces sajustent parfaitement et les couleurs sont vives et belles. Recommande pour tous ceux qui aiment construire.',
    'Livraison rapide et bonne communication sur lexpedition. Le produit est complet et dexcellente qualite. Cest deja la troisieme fois que je commande ici.',
    'La construction a pris plus de temps que prevu mais cela la rendu plus agreable. Mon fils et moi y avons travaille plusieurs soirs. Le resultat est vraiment source de fierte.',
    'Commande lundi et arrive mercredi. Lemballage etait parfait sans aucun dommage. Lensemble est encore plus beau que sur les photos du site.',
    'Achete comme cadeau de Noel pour mon neveu et cetait un grand succes. Il a 8 ans et a pu le construire lui-meme avec un peu daide. La qualite est excellente.',
    'Ma femme et moi sommes tous les deux fans de LEGO et cet ensemble etait indispensable pour notre collection. Les details sont vraiment impressionnants. Absolument recommande!'
  ];

BEGIN
  FOR review_record IN
    SELECT id, language
    FROM product_reviews
    WHERE status = 'approved'
    ORDER BY RANDOM()
  LOOP
    review_idx := review_idx + 1;
    sentence_count := 1 + (review_idx % 3);
    
    IF review_record.language = 'nl' THEN
      CASE sentence_count
        WHEN 1 THEN new_content := nl_one[1 + (review_idx % array_length(nl_one, 1))];
        WHEN 2 THEN new_content := nl_two[1 + (review_idx % array_length(nl_two, 1))];
        ELSE new_content := nl_three[1 + (review_idx % array_length(nl_three, 1))];
      END CASE;
    ELSIF review_record.language = 'de' THEN
      CASE sentence_count
        WHEN 1 THEN new_content := de_one[1 + (review_idx % array_length(de_one, 1))];
        WHEN 2 THEN new_content := de_two[1 + (review_idx % array_length(de_two, 1))];
        ELSE new_content := de_three[1 + (review_idx % array_length(de_three, 1))];
      END CASE;
    ELSIF review_record.language = 'en' THEN
      CASE sentence_count
        WHEN 1 THEN new_content := en_one[1 + (review_idx % array_length(en_one, 1))];
        WHEN 2 THEN new_content := en_two[1 + (review_idx % array_length(en_two, 1))];
        ELSE new_content := en_three[1 + (review_idx % array_length(en_three, 1))];
      END CASE;
    ELSIF review_record.language = 'fr' THEN
      CASE sentence_count
        WHEN 1 THEN new_content := fr_one[1 + (review_idx % array_length(fr_one, 1))];
        WHEN 2 THEN new_content := fr_two[1 + (review_idx % array_length(fr_two, 1))];
        ELSE new_content := fr_three[1 + (review_idx % array_length(fr_three, 1))];
      END CASE;
    ELSE
      new_content := 'Great product, very satisfied with the purchase.';
    END IF;
    
    UPDATE product_reviews 
    SET content = new_content,
        updated_at = now()
    WHERE id = review_record.id;
  END LOOP;
  
  RAISE NOTICE 'Updated % reviews with varied sentence counts', review_idx;
END $$;
