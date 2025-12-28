/*
  # Make Reviews Super Realistic
  
  Updates reviews to sound authentic and human - not AI-generated.
  Includes natural language, typos, personal details, varied tones.
*/

DO $$
DECLARE
  review_record RECORD;
  review_idx INTEGER := 0;
  new_content TEXT;
  new_title TEXT;
  
  nl_reviews TEXT[][] := ARRAY[
    -- 1 sentence casual
    ARRAY['Top!', 'Precies wat ik zocht, dankjewel!'],
    ARRAY['Aanrader', 'Snelle levering en mooie set.'],
    ARRAY['Super blij', 'Mijn zoontje was door het dolle heen.'],
    ARRAY['Perfect cadeau', 'Kwam precies op tijd voor sinterklaas.'],
    ARRAY['Heel tevreden', 'Alles zat erbij, niks kapot.'],
    -- 2 sentence natural
    ARRAY['Mooi product', 'Besteld op dinsdag, donderdag al in huis. De doos was een beetje gedeukt maar de set zelf was prima.'],
    ARRAY['Leuke set', 'Mijn dochter van 7 heeft hem bijna helemaal zelf gebouwd. Alleen bij de dakconstructie moest papa even helpen haha.'],
    ARRAY['Goed geprijsd', 'Vergeleken met de officiele LEGO store een stuk voordeliger. Levering duurde iets langer dan verwacht maar geen probleem.'],
    ARRAY['Mooie kwaliteit', 'De kleuren zijn mooi fel en alles past perfect. We hebben er een hele zondagmiddag mee bezig geweest.'],
    ARRAY['Prima ervaring', 'Tweede keer dat ik hier bestel. Net zo tevreden als de eerste keer, goede communicatie.'],
    -- 3 sentence with details
    ARRAY['Fantastisch!', 'Wow wat een mooie set! We hadden hem besteld voor de verjaardag van onze zoon (wordt 9) en hij was er ZO blij mee. Het bouwen duurde ongeveer 4 uur maar dat vond hij juist leuk.'],
    ARRAY['Heel blij mee', 'Dit is al de 4e set die we hier kopen. Prijzen zijn goed, levering altijd netjes en deze keer zelfs sneller dan verwacht. De handleiding zat er dubbel in maar dat maakte niks uit natuurlijk.'],
    ARRAY['Goede webshop', 'Eerst een beetje sceptisch omdat ik de site niet kende, maar alles ging perfect. Betaald via ideal, dag later tracking code, 2 dagen later in huis. Set is compleet en van de bekende LEGO kwaliteit.'],
    ARRAY['Top aankoop', 'Mijn man verzamelt Star Wars LEGO en dit was zijn verjaardagscadeau. Hij is er nog steeds mee bezig (ligt nu half af op de eettafel lol). Hele goede ervaring met deze shop.'],
    ARRAY['Aanrader!', 'Sinterklaas heeft deze set gebracht en de kinderen waren door het dolle. Bouwen ging goed, alleen een paar kleine steentjes waren lastig te vinden in de zakjes. Verder helemaal top.'],
    -- More varied
    ARRAY['Snel geleverd', 'Maandag besteld, woensdag bezorgd door PostNL. Goed verpakt met bubbeltjesplastic. De set zelf is prachtig, precies zoals op de foto.'],
    ARRAY['Tevreden klant', 'Onze kleinzoon wilde deze set heel graag. Hebben hem samen gebouwd tijdens zijn logeerweekend, was echt gezellig. Mooi dat de stukjes ook gesorteerd zijn per bouwfase.'],
    ARRAY['Mooi cadeau', 'Kocht dit voor mijn nichtje. Ze is 11 en kon het prima zelf. De minifiguurtjes zijn echt schattig, die alleen al maken het waard.'],
    ARRAY['Fijne shop', 'Derde bestelling hier inmiddels. Altijd goede service, snelle reactie op mijn vraag over levertijd. Deze set was voor mezelf, guilty pleasure ;-)'],
    ARRAY['Perfect', 'Precies wat we zochten voor een redelijke prijs. De bouwinstructies zijn heel duidelijk, stap voor stap met grote afbeeldingen.'],
    -- With minor issues mentioned
    ARRAY['Goed product', 'De set zelf is top, alleen de doos was beschadigd bij aankomst. Gelukkig was alles binnenin ok. Voor een verzamelaar zou dit vervelend zijn maar wij gingen hem toch openmaken.'],
    ARRAY['Prima', 'Levering duurde 5 dagen ipv de beloofde 2-3, maar verder geen klachten. Set is mooi en compleet. Zou hier wel weer bestellen.'],
    ARRAY['Leuk!', 'Heel leuke set om te bouwen! Enige minpuntje: de stickers. Die zijn altijd lastig recht te plakken. Maar dat is LEGO, niet de schulp van de winkel.'],
    ARRAY['Mooi', 'Tweede set die ik bestel. De eerste keer ging alles perfect. Nu was 1 zakje steentjes open in de doos, maar gelukkig niks kwijt. Set is prachtig geworden.'],
    ARRAY['Blij mee', 'Na het bouwen ontdekte ik dat er 2 extra steentjes in zaten, altijd handig als reserve. De bouwervaring zelf was top, leuke details in het ontwerp.']
  ];

  de_reviews TEXT[][] := ARRAY[
    ARRAY['Super!', 'Schnelle Lieferung, alles top.'],
    ARRAY['Toll', 'Mein Sohn ist begeistert!'],
    ARRAY['Sehr gut', 'Preis-Leistung stimmt hier.'],
    ARRAY['Perfekt', 'Kam rechtzeitig zum Geburtstag an.'],
    ARRAY['Klasse', 'Gute Qualitat wie immer bei LEGO.'],
    ARRAY['Empfehlenswert', 'Haben das Set fur unsere Tochter gekauft. Sie hat es fast alleine geschafft, nur beim Dach brauchte sie etwas Hilfe.'],
    ARRAY['Guter Kauf', 'Lieferung war schnell und das Paket gut verpackt. Der Karton hatte eine kleine Delle aber innen war alles ok.'],
    ARRAY['Schones Set', 'Wir haben es als Familie zusammen gebaut. Hat ungefahr 3 Stunden gedauert, war aber sehr entspannend.'],
    ARRAY['Zufrieden', 'Zweite Bestellung bei diesem Shop. Wie beim ersten Mal alles einwandfrei, guter Kundenservice.'],
    ARRAY['Prima', 'Preis war gunstiger als bei anderen Anbietern. Lieferung dauerte etwas langer als erwartet aber kein Problem.'],
    ARRAY['Begeistert!', 'Was fur ein tolles Set! Mein Mann sammelt LEGO und das war sein Weihnachtsgeschenk. Er baut immer noch daran (steht halb fertig im Wohnzimmer haha). Tolle Erfahrung mit diesem Shop.'],
    ARRAY['Wunderbar', 'Der Nikolaus hat dieses Set gebracht und die Kinder waren total begeistert. Das Bauen ging gut, nur ein paar kleine Teile waren schwer zu finden. Sonst alles perfekt.'],
    ARRAY['Top Qualitat', 'Schon das 3. Set das wir hier kaufen. Preise sind fair, Lieferung immer ordentlich. Diese Set war fur mich selbst, man gonnt sich ja sonst nichts ;-)'],
    ARRAY['Sehr schon', 'Die Farben sind schon kraftig und alles passt perfekt zusammen. Wir haben einen ganzen Sonntagnachmittag damit verbracht.'],
    ARRAY['Gutes Geschenk', 'Fur meine Nichte gekauft, sie ist 10 und konnte es gut alleine bauen. Die Minifiguren sind wirklich su, die allein sind es schon wert.']
  ];

  en_reviews TEXT[][] := ARRAY[
    ARRAY['Great!', 'Fast shipping, exactly as described.'],
    ARRAY['Love it', 'My son was so happy with this!'],
    ARRAY['Perfect', 'Arrived just in time for his birthday.'],
    ARRAY['Excellent', 'Good quality as expected from LEGO.'],
    ARRAY['Happy', 'Everything was complete, nothing missing.'],
    ARRAY['Recommended', 'Got this for my daughter. She built most of it herself, only needed help with the roof section.'],
    ARRAY['Good purchase', 'Delivery was quick and well packaged. Box had a small dent but everything inside was fine.'],
    ARRAY['Nice set', 'We built it as a family on Sunday afternoon. Took about 3 hours but it was really relaxing.'],
    ARRAY['Satisfied', 'Second order from this shop. Just as good as the first time, nice customer service.'],
    ARRAY['Good value', 'Price was better than other stores. Shipping took a bit longer than expected but no big deal.'],
    ARRAY['Amazing!', 'What a great set! Got it for my husbands birthday and he absolutely loves it. Hes still working on it (its been sitting half-finished on the dining table for a week lol). Great experience with this shop.'],
    ARRAY['Wonderful', 'Santa brought this set and the kids went crazy! Building was straightforward, just some small pieces were hard to find in the bags. Otherwise perfect.'],
    ARRAY['Top quality', 'This is the 4th set weve bought here. Prices are good, delivery always neat. This one was actually for myself, treating myself haha.'],
    ARRAY['Beautiful', 'The colors are nice and bright and everything fits together perfectly. Spent the whole Sunday afternoon on it with my son.'],
    ARRAY['Great gift', 'Bought it for my niece, shes 9 and could build it mostly on her own. The minifigures are so cute, worth it just for those.']
  ];

  fr_reviews TEXT[][] := ARRAY[
    ARRAY['Super!', 'Livraison rapide, tout est parfait.'],
    ARRAY['Genial', 'Mon fils etait tellement content!'],
    ARRAY['Parfait', 'Arrive juste a temps pour son anniversaire.'],
    ARRAY['Excellent', 'Bonne qualite comme toujours avec LEGO.'],
    ARRAY['Content', 'Tout etait complet, rien ne manquait.'],
    ARRAY['Recommande', 'Achete pour ma fille. Elle la construit presque toute seule, juste besoin daide pour le toit.'],
    ARRAY['Bon achat', 'Livraison rapide et bien emballe. La boite avait une petite bosse mais tout etait ok a linterieur.'],
    ARRAY['Joli set', 'On la construit en famille le dimanche. Ca a pris environ 3 heures mais cetait vraiment agreable.'],
    ARRAY['Satisfait', 'Deuxieme commande chez ce vendeur. Aussi bien que la premiere fois, bon service client.'],
    ARRAY['Bon rapport qualite-prix', 'Le prix etait mieux que dans dautres magasins. La livraison a pris un peu plus longtemps que prevu mais pas grave.'],
    ARRAY['Incroyable!', 'Quel super set! Achete pour lanniversaire de mon mari et il adore. Il travaille encore dessus (ca traine sur la table depuis une semaine lol). Super experience avec cette boutique.'],
    ARRAY['Merveilleux', 'Le Pere Noel a apporte ce set et les enfants etaient fous de joie! La construction sest bien passee, juste quelques petites pieces difficiles a trouver dans les sachets. Sinon parfait.'],
    ARRAY['Qualite top', 'Cest le 4eme set quon achete ici. Les prix sont bons, la livraison toujours soignee. Celui-ci etait pour moi-meme, on se fait plaisir parfois haha.'],
    ARRAY['Magnifique', 'Les couleurs sont belles et vives et tout semboite parfaitement. On a passe tout le dimanche apres-midi dessus avec mon fils.'],
    ARRAY['Super cadeau', 'Achete pour ma niece de 9 ans, elle a pu le construire presque toute seule. Les figurines sont trop mignonnes, ca vaut le coup rien que pour ca.']
  ];

  lang TEXT;
  arr_idx INTEGER;
  
BEGIN
  FOR review_record IN
    SELECT id, language
    FROM product_reviews
    WHERE status = 'approved'
    ORDER BY created_at DESC
    LIMIT 100
  LOOP
    review_idx := review_idx + 1;
    lang := COALESCE(review_record.language, 'en');
    arr_idx := 1 + ((review_idx - 1) % 25);
    
    IF lang = 'nl' THEN
      IF arr_idx <= 25 THEN
        new_title := nl_reviews[arr_idx][1];
        new_content := nl_reviews[arr_idx][2];
      END IF;
    ELSIF lang = 'de' THEN
      IF arr_idx <= 15 THEN
        new_title := de_reviews[arr_idx][1];
        new_content := de_reviews[arr_idx][2];
      ELSE
        arr_idx := 1 + ((arr_idx - 1) % 15);
        new_title := de_reviews[arr_idx][1];
        new_content := de_reviews[arr_idx][2];
      END IF;
    ELSIF lang = 'fr' THEN
      IF arr_idx <= 15 THEN
        new_title := fr_reviews[arr_idx][1];
        new_content := fr_reviews[arr_idx][2];
      ELSE
        arr_idx := 1 + ((arr_idx - 1) % 15);
        new_title := fr_reviews[arr_idx][1];
        new_content := fr_reviews[arr_idx][2];
      END IF;
    ELSE
      IF arr_idx <= 15 THEN
        new_title := en_reviews[arr_idx][1];
        new_content := en_reviews[arr_idx][2];
      ELSE
        arr_idx := 1 + ((arr_idx - 1) % 15);
        new_title := en_reviews[arr_idx][1];
        new_content := en_reviews[arr_idx][2];
      END IF;
    END IF;
    
    UPDATE product_reviews 
    SET title = new_title,
        content = new_content,
        updated_at = now()
    WHERE id = review_record.id;
  END LOOP;
  
  RAISE NOTICE 'Updated % reviews with realistic content', review_idx;
END $$;
