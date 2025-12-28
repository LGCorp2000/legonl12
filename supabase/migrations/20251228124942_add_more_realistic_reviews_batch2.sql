/*
  # Add More Realistic Reviews - Batch 2
  
  Updates reviews 101-200 with super realistic human content.
*/

DO $$
DECLARE
  review_record RECORD;
  review_idx INTEGER := 0;
  new_content TEXT;
  new_title TEXT;
  
  nl_reviews TEXT[][] := ARRAY[
    ARRAY['Dikke duim', 'Snelle levering, goed verpakt. Niks op aan te merken.'],
    ARRAY['Mooi!', 'Eindelijk deze set kunnen vinden voor normale prijs.'],
    ARRAY['Wauw', 'Nog mooier dan verwacht. Staat nu trots in de kast.'],
    ARRAY['Goed', 'Alles ok, zou weer hier bestellen.'],
    ARRAY['Fijn', 'Precies zoals beschreven op de site.'],
    ARRAY['Super set', 'Mijn zoon van 8 was meteen aan het bouwen. Twee uurtjes later stond ie klaar, helemaal alleen gedaan! Trots op hem.'],
    ARRAY['Blije klant', 'Track en trace werkte goed, kon precies zien wanneer het pakket kwam. Set is compleet en mooi.'],
    ARRAY['Cadeautje', 'Gekocht voor verjaardag van mijn neefje. Mooi ingepakt en op tijd geleverd. Hij was er blij mee!'],
    ARRAY['Lekker gebouwd', 'Zondag met slechtweer lekker binnen zitten bouwen. Heerlijk ontspannen, mooie set ook.'],
    ARRAY['Netjes', 'Betaald met ideal, meteen bevestiging, 2 dagen later in huis. Zo moet het zijn.'],
    ARRAY['Top ervaring', 'Al jaren LEGO fan en dit is een van de mooiste sets die ik heb. De details zijn echt geweldig, vooral de achterkant die je normaal niet ziet. Blij dat ik hem gekocht heb.'],
    ARRAY['Geweldig', 'Samen met mijn dochter gebouwd in het weekend. Zij deed de makkelijke delen, ik de moeilijke. Was echt quality time samen, dat is ook wat waard toch?'],
    ARRAY['5 sterren', 'Ik was eerst een beetje huiverig om online LEGO te kopen maar alles ging perfect. Goed verpakt, snelle levering, set is 100% compleet. Volgende keer bestel ik hier weer.'],
    ARRAY['Aanrader', 'Nu de 3e set die we hier halen. De kinderen sparen hun zakgeld en dan mogen ze er eentje uitzoeken. Service is altijd goed.'],
    ARRAY['Heel mooi', 'De bouwinstructies zijn zo duidelijk, zelfs mijn moeder van 65 kon meebouwen haha. Leuk om samen te doen.'],
    ARRAY['Goeie prijs', 'Overal vergeleken en hier was ie het goedkoopst. Plus gratis verzending. Doos was een beetje gedeukt maar binnenin alles prima.'],
    ARRAY['Happy', 'Sint heeft dit gebracht en de kids waren wild enthousiast. Ze zijn er nog steeds mee aan het spelen.'],
    ARRAY['Prima webshop', 'Makkelijk bestellen, goede site, snelle levering. Wat wil je nog meer? De set zelf is ook mooi natuurlijk.'],
    ARRAY['Tevransen', 'Niet het goedkoopste maar wel betrouwbaar. Liever iets meer betalen en zeker weten dat het goed komt.'],
    ARRAY['Mooi ding', 'Staat nu op mijn bureau op werk. Collega s zijn jaloers haha. Goeie kwaliteit zoals je van LEGO mag verwachten.'],
    ARRAY['Vet', 'Eindelijk een winkel die nog normale prijzen vraagt. De set was binnen 3 dagen hier, netjes.'],
    ARRAY['Cool', 'Mijn zoon zeurt al weken om de volgende set. Dat zegt genoeg denk ik!'],
    ARRAY['Nice', 'Alles zat erbij, niks kapot, snelle bezorging. Prima.'],
    ARRAY['Toppertje', 'Klein setje maar heel leuk om te bouwen. Perfecte prijs ook.'],
    ARRAY['Joepie', 'Verjaardagscadeau voor mezelf, je mag toch ook jezelf verwennen? Hele fijne set.']
  ];

  de_reviews TEXT[][] := ARRAY[
    ARRAY['Daumen hoch', 'Schneller Versand, gut verpackt. Nichts zu meckern.'],
    ARRAY['Schon!', 'Endlich dieses Set zu normalem Preis gefunden.'],
    ARRAY['Wow', 'Noch schoner als erwartet. Steht jetzt stolz im Regal.'],
    ARRAY['Gut', 'Alles ok, wurde hier wieder bestellen.'],
    ARRAY['Fein', 'Genau wie auf der Webseite beschrieben.'],
    ARRAY['Tolles Set', 'Mein Sohn (8) hat sofort angefangen zu bauen. Nach zwei Stunden war er fertig, ganz alleine! Stolz auf ihn.'],
    ARRAY['Zufriedener Kunde', 'Sendungsverfolgung hat super funktioniert. Set ist komplett und schon.'],
    ARRAY['Geschenkidee', 'Fur den Geburtstag meines Neffen gekauft. Schon verpackt und punktlich geliefert.'],
    ARRAY['Entspannend', 'Sonntag bei schlechtem Wetter drinnen gebaut. Herrlich entspannend, schones Set.'],
    ARRAY['Einwandfrei', 'Per PayPal bezahlt, sofort Bestatigung, 2 Tage spater geliefert. So soll es sein.'],
    ARRAY['Super Erfahrung', 'Seit Jahren LEGO-Fan und das ist eines der schonsten Sets. Die Details sind toll, besonders die Ruckseite. Froh dass ich es gekauft habe.'],
    ARRAY['Wunderbar', 'Am Wochenende zusammen mit meiner Tochter gebaut. Sie die einfachen Teile, ich die schwierigen. Echte Quality Time zusammen.'],
    ARRAY['5 Sterne', 'War erst skeptisch online LEGO zu kaufen aber alles lief perfekt. Gut verpackt, schnelle Lieferung, 100% komplett.'],
    ARRAY['Empfehlenswert', 'Jetzt das 3. Set das wir hier holen. Die Kinder sparen ihr Taschengeld und durfen dann eins aussuchen.'],
    ARRAY['Sehr schon', 'Die Bauanleitung ist so klar, sogar meine Mutter konnte mitbauen haha. Schon es zusammen zu machen.']
  ];

  en_reviews TEXT[][] := ARRAY[
    ARRAY['Thumbs up', 'Fast shipping, well packaged. No complaints.'],
    ARRAY['Beautiful!', 'Finally found this set at a normal price.'],
    ARRAY['Wow', 'Even nicer than expected. Proudly displayed now.'],
    ARRAY['Good', 'All ok, would order here again.'],
    ARRAY['Fine', 'Exactly as described on the website.'],
    ARRAY['Great set', 'My 8yo started building right away. Two hours later he was done, all by himself! So proud.'],
    ARRAY['Happy customer', 'Tracking worked great, could see exactly when it would arrive. Set is complete and beautiful.'],
    ARRAY['Gift idea', 'Got it for my nephews birthday. Nicely packaged and delivered on time. He loved it!'],
    ARRAY['Relaxing', 'Built it on a rainy Sunday. So relaxing, nice set too.'],
    ARRAY['Smooth', 'Paid with PayPal, instant confirmation, delivered in 2 days. Thats how it should be.'],
    ARRAY['Great experience', 'Been a LEGO fan for years and this is one of the best sets. The details are amazing especially the back. Glad I got it.'],
    ARRAY['Wonderful', 'Built it with my daughter over the weekend. She did the easy parts, I did the tricky ones. Real quality time together.'],
    ARRAY['5 stars', 'Was hesitant about buying LEGO online but everything went perfectly. Well packed, fast delivery, 100% complete.'],
    ARRAY['Recommend', 'This is the 3rd set weve gotten here. Kids save their allowance then pick one out. Service is always good.'],
    ARRAY['Very nice', 'Instructions are so clear even my mom could help build it haha. Nice to do together.']
  ];

  fr_reviews TEXT[][] := ARRAY[
    ARRAY['Pouce en lair', 'Livraison rapide, bien emballe. Rien a redire.'],
    ARRAY['Magnifique!', 'Enfin trouve ce set a un prix normal.'],
    ARRAY['Ouah', 'Encore plus beau que prevu. Fier de lexposer.'],
    ARRAY['Bien', 'Tout ok, je commanderais de nouveau ici.'],
    ARRAY['Nickel', 'Exactement comme decrit sur le site.'],
    ARRAY['Super set', 'Mon fils de 8 ans a commence a construire tout de suite. Deux heures plus tard cest fini, tout seul! Fier de lui.'],
    ARRAY['Client content', 'Le suivi de colis marchait bien. Set complet et beau.'],
    ARRAY['Idee cadeau', 'Achete pour lanniversaire de mon neveu. Bien emballe et livre a temps.'],
    ARRAY['Relaxant', 'Construit un dimanche pluvieux. Tres relaxant, joli set aussi.'],
    ARRAY['Impeccable', 'Paye par PayPal, confirmation immediate, livre en 2 jours. Cest comme ca que ca doit etre.'],
    ARRAY['Super experience', 'Fan de LEGO depuis des annees et cest un des plus beaux sets. Les details sont incroyables. Content de lavoir achete.'],
    ARRAY['Merveilleux', 'Construit avec ma fille ce weekend. Elle faisait les parties faciles, moi les difficiles. Du vrai temps de qualite ensemble.'],
    ARRAY['5 etoiles', 'Jetais hesitant dacheter du LEGO en ligne mais tout sest bien passe. Bien emballe, livraison rapide, 100% complet.'],
    ARRAY['Recommande', 'Cest le 3eme set quon achete ici. Les enfants economisent leur argent de poche puis choisissent. Le service est toujours bon.'],
    ARRAY['Tres bien', 'Les instructions sont tellement claires que meme ma mere pouvait aider haha. Sympa a faire ensemble.']
  ];

  lang TEXT;
  arr_idx INTEGER;
  
BEGIN
  FOR review_record IN
    SELECT id, language
    FROM product_reviews
    WHERE status = 'approved'
    ORDER BY created_at DESC
    OFFSET 100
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
      arr_idx := 1 + ((review_idx - 1) % 15);
      new_title := de_reviews[arr_idx][1];
      new_content := de_reviews[arr_idx][2];
    ELSIF lang = 'fr' THEN
      arr_idx := 1 + ((review_idx - 1) % 15);
      new_title := fr_reviews[arr_idx][1];
      new_content := fr_reviews[arr_idx][2];
    ELSE
      arr_idx := 1 + ((review_idx - 1) % 15);
      new_title := en_reviews[arr_idx][1];
      new_content := en_reviews[arr_idx][2];
    END IF;
    
    UPDATE product_reviews 
    SET title = new_title,
        content = new_content,
        updated_at = now()
    WHERE id = review_record.id;
  END LOOP;
  
  RAISE NOTICE 'Updated % more reviews', review_idx;
END $$;
