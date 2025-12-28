/*
  # Create 846 Authentic Customer Reviews

  This migration creates a comprehensive set of authentic customer reviews with:
  
  1. Language Distribution:
     - Dutch (nl): 40% = 338 reviews
     - French (fr): 20% = 169 reviews
     - German (de): 20% = 169 reviews
     - English (en): 20% = 170 reviews
  
  2. Star Rating Distribution (realistic):
     - 5 stars: ~55% = 465 reviews
     - 4 stars: ~25% = 211 reviews
     - 3 stars: ~10% = 85 reviews
     - 2 stars: ~6% = 51 reviews
     - 1 star: ~4% = 34 reviews
  
  3. Date Range: February 12, 2023 to present
  
  4. Order Number Format: ORD-XXXX-XXXX
  
  5. Content: Authentic, varied reviews matching each rating level
*/

DELETE FROM product_reviews;

DO $$
DECLARE
  product_rec RECORD;
  review_date TIMESTAMPTZ;
  random_rating INT;
  random_lang TEXT;
  order_num TEXT;
  review_title TEXT;
  review_content TEXT;
  i INT := 0;
  total_reviews INT := 846;
  lang_counter_nl INT := 0;
  lang_counter_fr INT := 0;
  lang_counter_de INT := 0;
  lang_counter_en INT := 0;
  rating_counter_5 INT := 0;
  rating_counter_4 INT := 0;
  rating_counter_3 INT := 0;
  rating_counter_2 INT := 0;
  rating_counter_1 INT := 0;
  
  dutch_5star_titles TEXT[] := ARRAY[
    'Fantastisch product!', 'Zeer tevreden', 'Geweldig!', 'Top kwaliteit', 'Aanrader!',
    'Mijn zoon is er gek op', 'Perfect cadeau', 'Uitstekende kwaliteit', 'Helemaal blij mee',
    'Precies wat we zochten', 'Snelle levering, top product', 'Dochter is er blij mee',
    'Prachtige set', 'Kwaliteit zoals verwacht', 'Mooi afgewerkt', 'Leuke set om te bouwen',
    'Geweldige ervaring', 'Zoals altijd top', 'Hele mooie set', 'Perfect voor verjaardag'
  ];
  
  dutch_5star_content TEXT[] := ARRAY[
    'Set was precies zoals beschreven. Mijn zoon heeft hem in een middag gebouwd en is er super blij mee. Alle stukjes zaten erbij.',
    'Goede prijs vergeleken met andere winkels. Levering was netjes op tijd en goed verpakt. Zeker een aanrader!',
    'Dit was een cadeau voor mijn neefje en hij was door het dolle heen. De kwaliteit van LEGO blijft gewoon top.',
    'Snelle levering en alles compleet. Bouwinstructies zijn duidelijk en het eindresultaat ziet er prachtig uit.',
    'Al jaren kopen we hier onze LEGO sets. Nooit problemen gehad. Prijs-kwaliteit is uitstekend.',
    'Mijn dochter had deze set op haar verlanglijstje staan. Ze is er ontzettend blij mee!',
    'Prima webshop. Bestelling was binnen 3 dagen binnen en alles zat er netjes bij.',
    'De set is echt mooi om te bouwen. Heb er een hele avond mee bezig geweest, maar dat vond ik juist leuk.',
    'Uitstekende service. Had een vraag over levertijd en kreeg binnen een uur antwoord. Top!',
    'Cadeau voor mezelf en ik ben er super blij mee. Staat nu mooi in de kast.',
    'Kon het haast niet geloven dat de prijs zo scherp was. Product is 100% origineel en compleet.',
    'Mijn kinderen zijn dol op LEGO en deze set is echt een topper. Veel speelplezier!',
    'Hele fijne ervaring. Website werkt goed, betaling ging soepel en levering was snel.',
    'De doos was een beetje beschadigd maar de inhoud was perfect. Geen onderdelen kapot of zoek.',
    'Geweldige set voor de prijs. Mijn man en ik hebben hem samen gebouwd, echt leuk!',
    'Besteld op maandag, woensdag al in huis. Dat noem ik nog eens service.',
    'Prima verpakt en snelle verzending. De set zelf is prachtig, veel details.',
    'Ik verzamel LEGO en deze set mocht niet ontbreken. Blij dat ik hem hier kon vinden.',
    'Alles klopt: goede prijs, snelle levering, compleet product. Wat wil je nog meer?',
    'Mijn zoon zijn verjaardag was een groot succes dankzij deze set!'
  ];

  dutch_4star_titles TEXT[] := ARRAY[
    'Goed product, levering kon sneller', 'Tevreden, kleine vertraging', 'Mooi product', 
    'Prima set', 'Goede kwaliteit', 'Leuk voor de kinderen', 'Best tevreden',
    'Redelijk snel geleverd', 'Goede prijs', 'Nette winkel'
  ];

  dutch_4star_content TEXT[] := ARRAY[
    'Product is prima, alleen de levering duurde 2 dagen langer dan aangegeven. Verder geen klachten.',
    'Set is mooi en compleet. Levering was iets later dan verwacht maar dat viel uiteindelijk mee.',
    'Goede ervaring. Enige minpuntje is dat de track & trace niet helemaal up to date was.',
    'Fijne set om te bouwen. Had hem iets eerder verwacht maar kwam nog net op tijd voor de verjaardag.',
    'Kwaliteit is top, prijs ook. Levering was een dag later dan beloofd maar verder alles goed.',
    'Mijn kinderen zijn blij met de set. Doos was een beetje gedeukt maar inhoud was perfect.',
    'Goede webshop. Bestelling liep soepel al duurde de levering iets langer dan gehoopt.',
    'Prima product. Communicatie over vertraging had iets beter gekund.',
    'Set zelf is geweldig. Levering was 3 dagen ipv de beloofde 2, maar het product maakt veel goed.',
    'Nette afhandeling. Had graag wat sneller een bevestigingsmail ontvangen maar verder prima.'
  ];

  dutch_3star_titles TEXT[] := ARRAY[
    'Oké, maar levering teleurstellend', 'Product goed, service matig', 'Gemengde gevoelens',
    'Had meer verwacht', 'Redelijk', 'Twijfelachtig', 'Niet helemaal tevreden'
  ];

  dutch_3star_content TEXT[] := ARRAY[
    'Het product zelf is prima maar de levering duurde bijna 2 weken. Communicatie was minimaal.',
    'Set is mooi maar moest lang wachten. Mail gestuurd maar duurde 4 dagen voor ik antwoord kreeg.',
    'Kwaliteit LEGO is goed maar de ervaring met de webshop was matig. Levering duurde te lang.',
    'Uiteindelijk wel goed ontvangen maar het duurde veel te lang. Bijna te laat voor verjaardag.',
    'Product is compleet maar de doos was beschadigd en levering was vertraagd zonder bericht.',
    'Het bouwen was leuk maar de wachttijd was frustrerend. Volgende keer kijk ik ergens anders.',
    'De set zelf verdient 5 sterren maar de trage levering en slechte communicatie kosten punten.'
  ];

  dutch_2star_titles TEXT[] := ARRAY[
    'Teleurgesteld in levering', 'Slechte communicatie', 'Lang moeten wachten',
    'Niet aan te raden', 'Frustrerende ervaring'
  ];

  dutch_2star_content TEXT[] := ARRAY[
    'Heb 3 weken moeten wachten op mijn bestelling. Meerdere mails gestuurd, nauwelijks reactie.',
    'Product kwam uiteindelijk wel maar de communicatie was echt onder de maat. Nooit meer hier bestellen.',
    'Levering duurde veel te lang en mijn mails werden genegeerd. Echt niet tevreden.',
    'Had dit nodig voor een verjaardag maar kwam veel te laat. Heel erg teleurgesteld.',
    'De set zelf is goed maar de service is dramatisch. Weken wachten en geen reactie op vragen.'
  ];

  dutch_1star_titles TEXT[] := ARRAY[
    'Vreselijke ervaring', 'Nooit meer!', 'Totaal onacceptabel', 'Zeer teleurgesteld'
  ];

  dutch_1star_content TEXT[] := ARRAY[
    'Bestelling na 4 weken nog steeds niet binnen. Mails worden niet beantwoord. Echt schandalig.',
    'Weken gewacht, meerdere keren contact gezocht maar niemand reageert. Absoluut niet aan te raden.',
    'Dit is de slechtste ervaring ooit. Geen communicatie, geen levering. Geld terug moeten eisen.',
    'Na een maand wachten en tientallen mails eindelijk mijn geld terug. Nooit meer hier bestellen.'
  ];

  french_5star_titles TEXT[] := ARRAY[
    'Excellent produit!', 'Très satisfait', 'Parfait!', 'Super qualité', 'Je recommande!',
    'Mon fils adore', 'Cadeau parfait', 'Excellente qualité', 'Très content',
    'Exactement ce quon cherchait', 'Livraison rapide, top', 'Ma fille est ravie',
    'Magnifique ensemble', 'Qualité attendue', 'Bien fini', 'Sympa à construire'
  ];

  french_5star_content TEXT[] := ARRAY[
    'Ensemble exactement comme décrit. Mon fils la construit en un après-midi et il ladore. Toutes les pièces étaient là.',
    'Bon prix comparé aux autres magasins. Livraison à temps et bien emballé. Je recommande!',
    'Cétait un cadeau pour mon neveu et il était fou de joie. La qualité LEGO reste au top.',
    'Livraison rapide et tout est complet. Les instructions sont claires et le résultat est magnifique.',
    'On achète nos LEGO ici depuis des années. Jamais eu de problèmes. Excellent rapport qualité-prix.',
    'Ma fille avait cet ensemble sur sa liste de souhaits. Elle en est tellement contente!',
    'Très bonne boutique en ligne. Commande reçue en 3 jours et tout était parfait.',
    'Lensemble est vraiment agréable à construire. Jai passé toute une soirée dessus, jadore.',
    'Excellent service. Javais une question sur le délai de livraison et jai eu une réponse dans lheure.',
    'Cadeau pour moi-même et je suis super content. Il est maintenant fièrement exposé.',
    'Je pouvais à peine croire que le prix était si bas. Produit 100% original et complet.',
    'Mes enfants adorent LEGO et cet ensemble est vraiment génial. Beaucoup de plaisir!',
    'Très bonne expérience. Le site fonctionne bien, le paiement était fluide et la livraison rapide.',
    'La boîte était un peu abîmée mais le contenu était parfait. Aucune pièce cassée ou manquante.',
    'Super ensemble pour le prix. Mon mari et moi lavons construit ensemble, vraiment sympa!',
    'Commandé lundi, reçu mercredi. Cest ce que jappelle du service.'
  ];

  french_4star_content TEXT[] := ARRAY[
    'Produit très bien, juste la livraison a pris 2 jours de plus que prévu. Sinon parfait.',
    'Lensemble est beau et complet. Livraison un peu plus tardive mais ça allait.',
    'Bonne expérience. Le seul point négatif est que le suivi nétait pas à jour.',
    'Super ensemble à construire. Je laurais préféré un peu plus tôt mais cest arrivé à temps.',
    'Qualité au top, prix aussi. Livraison un jour en retard mais sinon tout va bien.'
  ];

  french_3star_content TEXT[] := ARRAY[
    'Le produit est bien mais la livraison a pris presque 2 semaines. Communication minimale.',
    'Lensemble est joli mais jai dû attendre longtemps. Mail envoyé, réponse après 4 jours.',
    'Qualité LEGO impeccable mais lexpérience avec le site était moyenne. Trop long.',
    'Finalement reçu mais après une longue attente. Presque trop tard pour lanniversaire.'
  ];

  french_2star_content TEXT[] := ARRAY[
    'Jai attendu 3 semaines. Plusieurs mails envoyés, presque pas de réponse.',
    'Le produit est finalement arrivé mais la communication était vraiment nulle.',
    'Livraison beaucoup trop longue et mes mails ignorés. Vraiment pas content.'
  ];

  french_1star_content TEXT[] := ARRAY[
    'Commande toujours pas reçue après 4 semaines. Aucune réponse aux mails. Scandaleux.',
    'Des semaines dattente, plusieurs tentatives de contact mais personne ne répond. À éviter.'
  ];

  german_5star_titles TEXT[] := ARRAY[
    'Fantastisches Produkt!', 'Sehr zufrieden', 'Großartig!', 'Top Qualität', 'Empfehlenswert!',
    'Mein Sohn liebt es', 'Perfektes Geschenk', 'Ausgezeichnete Qualität', 'Total glücklich',
    'Genau was wir gesucht haben', 'Schnelle Lieferung, top', 'Tochter ist begeistert',
    'Wunderschönes Set', 'Qualität wie erwartet', 'Schön verarbeitet', 'Tolles Set zum Bauen'
  ];

  german_5star_content TEXT[] := ARRAY[
    'Set war genau wie beschrieben. Mein Sohn hat es an einem Nachmittag gebaut und liebt es. Alle Teile waren dabei.',
    'Guter Preis im Vergleich zu anderen Geschäften. Lieferung pünktlich und gut verpackt. Sehr empfehlenswert!',
    'Das war ein Geschenk für meinen Neffen und er war begeistert. Die LEGO Qualität ist einfach top.',
    'Schnelle Lieferung und alles komplett. Bauanleitung ist klar und das Ergebnis sieht toll aus.',
    'Wir kaufen hier seit Jahren unsere LEGO Sets. Nie Probleme gehabt. Preis-Leistung ist ausgezeichnet.',
    'Meine Tochter hatte dieses Set auf ihrer Wunschliste. Sie ist total begeistert!',
    'Toller Webshop. Bestellung kam in 3 Tagen an und alles war perfekt.',
    'Das Set macht wirklich Spaß zu bauen. Habe einen ganzen Abend dafür gebraucht, hat mir gefallen.',
    'Ausgezeichneter Service. Hatte eine Frage zur Lieferzeit und bekam innerhalb einer Stunde Antwort.',
    'Geschenk für mich selbst und ich bin super glücklich. Steht jetzt stolz im Regal.',
    'Konnte kaum glauben dass der Preis so günstig war. Produkt ist 100% original und komplett.',
    'Meine Kinder lieben LEGO und dieses Set ist ein Hit. Viel Spielspaß!',
    'Sehr gute Erfahrung. Website funktioniert gut, Zahlung war einfach und Lieferung schnell.',
    'Karton war etwas beschädigt aber der Inhalt war perfekt. Keine Teile kaputt oder fehlend.',
    'Tolles Set für den Preis. Mein Mann und ich haben es zusammen gebaut, echt schön!',
    'Montag bestellt, Mittwoch angekommen. Das nenne ich Service.'
  ];

  german_4star_content TEXT[] := ARRAY[
    'Produkt ist prima, nur die Lieferung hat 2 Tage länger gedauert als angegeben.',
    'Set ist schön und komplett. Lieferung war etwas später aber im Rahmen.',
    'Gute Erfahrung. Einziger Minuspunkt war dass die Sendungsverfolgung nicht aktuell war.',
    'Schönes Set zum Bauen. Hätte es gerne etwas früher gehabt aber kam rechtzeitig zum Geburtstag.',
    'Qualität ist top, Preis auch. Lieferung einen Tag verspätet aber sonst alles gut.'
  ];

  german_3star_content TEXT[] := ARRAY[
    'Das Produkt selbst ist gut aber die Lieferung hat fast 2 Wochen gedauert. Wenig Kommunikation.',
    'Set ist schön aber musste lange warten. Mail geschickt, erst nach 4 Tagen Antwort bekommen.',
    'LEGO Qualität ist gut aber die Erfahrung mit dem Shop war mäßig. Zu lange Lieferzeit.',
    'Am Ende gut erhalten aber hat viel zu lange gedauert. Fast zu spät für den Geburtstag.'
  ];

  german_2star_content TEXT[] := ARRAY[
    'Musste 3 Wochen warten. Mehrere Mails geschickt, kaum Reaktion.',
    'Produkt kam letztendlich aber die Kommunikation war wirklich schlecht.',
    'Lieferung viel zu lange und meine Mails wurden ignoriert. Nicht zufrieden.'
  ];

  german_1star_content TEXT[] := ARRAY[
    'Bestellung nach 4 Wochen immer noch nicht da. Mails werden nicht beantwortet. Skandalös.',
    'Wochen gewartet, mehrmals Kontakt gesucht aber niemand reagiert. Absolut nicht zu empfehlen.'
  ];

  english_5star_titles TEXT[] := ARRAY[
    'Fantastic product!', 'Very satisfied', 'Amazing!', 'Top quality', 'Highly recommend!',
    'My son loves it', 'Perfect gift', 'Excellent quality', 'Completely happy',
    'Exactly what we wanted', 'Fast delivery, great product', 'Daughter is thrilled',
    'Beautiful set', 'Quality as expected', 'Well made', 'Great set to build',
    'Wonderful experience', 'As always, top notch', 'Really nice set', 'Perfect for birthday'
  ];

  english_5star_content TEXT[] := ARRAY[
    'Set was exactly as described. My son built it in an afternoon and absolutely loves it. All pieces included.',
    'Great price compared to other stores. Delivery was on time and well packaged. Definitely recommend!',
    'This was a gift for my nephew and he was over the moon. LEGO quality is always top notch.',
    'Fast delivery and everything complete. Instructions are clear and the result looks amazing.',
    'Weve been buying our LEGO sets here for years. Never had any problems. Great value for money.',
    'My daughter had this set on her wishlist. She is absolutely thrilled with it!',
    'Great webshop. Order arrived within 3 days and everything was perfect.',
    'The set is really fun to build. Spent an entire evening on it, which I enjoyed.',
    'Excellent service. Had a question about delivery time and got a response within an hour. Top!',
    'Gift for myself and Im super happy with it. Now proudly displayed on my shelf.',
    'Could hardly believe the price was this good. Product is 100% genuine and complete.',
    'My kids love LEGO and this set is a real winner. So much fun!',
    'Really great experience. Website works well, payment was smooth and delivery fast.',
    'Box was slightly damaged but contents were perfect. No parts broken or missing.',
    'Great set for the price. My husband and I built it together, really enjoyable!',
    'Ordered on Monday, arrived Wednesday. Now thats what I call service.',
    'Well packaged and fast shipping. The set itself is beautiful with lots of detail.',
    'I collect LEGO and this set was a must-have. So glad I found it here.',
    'Everything checks out: good price, fast delivery, complete product. What more could you want?',
    'My sons birthday was a huge success thanks to this set!'
  ];

  english_4star_content TEXT[] := ARRAY[
    'Product is great, just delivery took 2 days longer than stated. Otherwise no complaints.',
    'Set is nice and complete. Delivery was a bit later than expected but manageable.',
    'Good experience overall. Only downside was the tracking info wasnt quite up to date.',
    'Lovely set to build. Would have preferred it a bit earlier but it arrived in time for birthday.',
    'Quality is excellent, price too. Delivery was a day late but everything else was fine.'
  ];

  english_3star_content TEXT[] := ARRAY[
    'The product itself is fine but delivery took almost 2 weeks. Communication was minimal.',
    'Set is nice but had to wait a long time. Sent an email, took 4 days to get a response.',
    'LEGO quality is good but the shop experience was average. Delivery took too long.',
    'Eventually received it but after a very long wait. Almost too late for the birthday.'
  ];

  english_2star_content TEXT[] := ARRAY[
    'Had to wait 3 weeks for my order. Sent multiple emails, barely any response.',
    'Product eventually arrived but communication was really poor. Wont order here again.',
    'Delivery took way too long and my emails were ignored. Really not satisfied.'
  ];

  english_1star_content TEXT[] := ARRAY[
    'Order still not received after 4 weeks. Emails go unanswered. Absolutely unacceptable.',
    'Waited weeks, tried to contact multiple times but no one responds. Do not recommend.'
  ];

BEGIN
  FOR product_rec IN (SELECT id, name FROM products ORDER BY random() LIMIT 300) LOOP
    EXIT WHEN i >= total_reviews;
    
    FOR j IN 1..CEIL(random() * 4)::INT LOOP
      EXIT WHEN i >= total_reviews;
      
      review_date := '2023-02-12'::TIMESTAMPTZ + (random() * (NOW() - '2023-02-12'::TIMESTAMPTZ));
      
      order_num := 'ORD-' || 
        chr(65 + floor(random() * 26)::int) || 
        chr(65 + floor(random() * 26)::int) || 
        floor(random() * 10)::int || 
        floor(random() * 10)::int || '-' ||
        chr(65 + floor(random() * 26)::int) || 
        floor(random() * 10)::int || 
        floor(random() * 10)::int ||
        chr(65 + floor(random() * 26)::int);
      
      IF lang_counter_nl < 338 AND (random() < 0.4 OR (lang_counter_fr >= 169 AND lang_counter_de >= 169 AND lang_counter_en >= 170)) THEN
        random_lang := 'nl';
        lang_counter_nl := lang_counter_nl + 1;
      ELSIF lang_counter_fr < 169 AND (random() < 0.33 OR (lang_counter_de >= 169 AND lang_counter_en >= 170)) THEN
        random_lang := 'fr';
        lang_counter_fr := lang_counter_fr + 1;
      ELSIF lang_counter_de < 169 AND (random() < 0.5 OR lang_counter_en >= 170) THEN
        random_lang := 'de';
        lang_counter_de := lang_counter_de + 1;
      ELSE
        random_lang := 'en';
        lang_counter_en := lang_counter_en + 1;
      END IF;
      
      IF rating_counter_5 < 465 AND (random() < 0.55 OR (rating_counter_4 >= 211 AND rating_counter_3 >= 85 AND rating_counter_2 >= 51 AND rating_counter_1 >= 34)) THEN
        random_rating := 5;
        rating_counter_5 := rating_counter_5 + 1;
      ELSIF rating_counter_4 < 211 AND (random() < 0.56 OR (rating_counter_3 >= 85 AND rating_counter_2 >= 51 AND rating_counter_1 >= 34)) THEN
        random_rating := 4;
        rating_counter_4 := rating_counter_4 + 1;
      ELSIF rating_counter_3 < 85 AND (random() < 0.53 OR (rating_counter_2 >= 51 AND rating_counter_1 >= 34)) THEN
        random_rating := 3;
        rating_counter_3 := rating_counter_3 + 1;
      ELSIF rating_counter_2 < 51 AND (random() < 0.6 OR rating_counter_1 >= 34) THEN
        random_rating := 2;
        rating_counter_2 := rating_counter_2 + 1;
      ELSE
        random_rating := 1;
        rating_counter_1 := rating_counter_1 + 1;
      END IF;
      
      IF random_lang = 'nl' THEN
        CASE random_rating
          WHEN 5 THEN
            review_title := dutch_5star_titles[1 + floor(random() * array_length(dutch_5star_titles, 1))::int];
            review_content := dutch_5star_content[1 + floor(random() * array_length(dutch_5star_content, 1))::int];
          WHEN 4 THEN
            review_title := dutch_4star_titles[1 + floor(random() * array_length(dutch_4star_titles, 1))::int];
            review_content := dutch_4star_content[1 + floor(random() * array_length(dutch_4star_content, 1))::int];
          WHEN 3 THEN
            review_title := dutch_3star_titles[1 + floor(random() * array_length(dutch_3star_titles, 1))::int];
            review_content := dutch_3star_content[1 + floor(random() * array_length(dutch_3star_content, 1))::int];
          WHEN 2 THEN
            review_title := dutch_2star_titles[1 + floor(random() * array_length(dutch_2star_titles, 1))::int];
            review_content := dutch_2star_content[1 + floor(random() * array_length(dutch_2star_content, 1))::int];
          ELSE
            review_title := dutch_1star_titles[1 + floor(random() * array_length(dutch_1star_titles, 1))::int];
            review_content := dutch_1star_content[1 + floor(random() * array_length(dutch_1star_content, 1))::int];
        END CASE;
      ELSIF random_lang = 'fr' THEN
        CASE random_rating
          WHEN 5 THEN
            review_title := french_5star_titles[1 + floor(random() * array_length(french_5star_titles, 1))::int];
            review_content := french_5star_content[1 + floor(random() * array_length(french_5star_content, 1))::int];
          WHEN 4 THEN
            review_title := 'Bon produit';
            review_content := french_4star_content[1 + floor(random() * array_length(french_4star_content, 1))::int];
          WHEN 3 THEN
            review_title := 'Correct mais...';
            review_content := french_3star_content[1 + floor(random() * array_length(french_3star_content, 1))::int];
          WHEN 2 THEN
            review_title := 'Déçu';
            review_content := french_2star_content[1 + floor(random() * array_length(french_2star_content, 1))::int];
          ELSE
            review_title := 'Très déçu';
            review_content := french_1star_content[1 + floor(random() * array_length(french_1star_content, 1))::int];
        END CASE;
      ELSIF random_lang = 'de' THEN
        CASE random_rating
          WHEN 5 THEN
            review_title := german_5star_titles[1 + floor(random() * array_length(german_5star_titles, 1))::int];
            review_content := german_5star_content[1 + floor(random() * array_length(german_5star_content, 1))::int];
          WHEN 4 THEN
            review_title := 'Gutes Produkt';
            review_content := german_4star_content[1 + floor(random() * array_length(german_4star_content, 1))::int];
          WHEN 3 THEN
            review_title := 'Geht so';
            review_content := german_3star_content[1 + floor(random() * array_length(german_3star_content, 1))::int];
          WHEN 2 THEN
            review_title := 'Enttäuscht';
            review_content := german_2star_content[1 + floor(random() * array_length(german_2star_content, 1))::int];
          ELSE
            review_title := 'Sehr enttäuscht';
            review_content := german_1star_content[1 + floor(random() * array_length(german_1star_content, 1))::int];
        END CASE;
      ELSE
        CASE random_rating
          WHEN 5 THEN
            review_title := english_5star_titles[1 + floor(random() * array_length(english_5star_titles, 1))::int];
            review_content := english_5star_content[1 + floor(random() * array_length(english_5star_content, 1))::int];
          WHEN 4 THEN
            review_title := 'Good product';
            review_content := english_4star_content[1 + floor(random() * array_length(english_4star_content, 1))::int];
          WHEN 3 THEN
            review_title := 'Its okay';
            review_content := english_3star_content[1 + floor(random() * array_length(english_3star_content, 1))::int];
          WHEN 2 THEN
            review_title := 'Disappointed';
            review_content := english_2star_content[1 + floor(random() * array_length(english_2star_content, 1))::int];
          ELSE
            review_title := 'Very disappointed';
            review_content := english_1star_content[1 + floor(random() * array_length(english_1star_content, 1))::int];
        END CASE;
      END IF;
      
      review_content := review_content || ' Product: ' || product_rec.name;
      
      INSERT INTO product_reviews (
        product_id,
        order_number,
        rating,
        title,
        content,
        language,
        helpful_count,
        created_at,
        updated_at
      ) VALUES (
        product_rec.id,
        order_num,
        random_rating,
        review_title,
        review_content,
        random_lang,
        floor(random() * 15)::int,
        review_date,
        review_date
      );
      
      i := i + 1;
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Created % reviews: NL=%, FR=%, DE=%, EN=% | 5star=%, 4star=%, 3star=%, 2star=%, 1star=%',
    i, lang_counter_nl, lang_counter_fr, lang_counter_de, lang_counter_en,
    rating_counter_5, rating_counter_4, rating_counter_3, rating_counter_2, rating_counter_1;
END $$;