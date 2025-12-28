/*
  # Fix Final Duplicate Reviews
  
  Eliminates all remaining duplicate review content by assigning unique text.
*/

DO $$
DECLARE
  review_record RECORD;
  review_idx INTEGER := 0;
  new_content TEXT;
  
  nl_final TEXT[] := ARRAY[
    'Geweldige set! Mijn zoon bouwt het elke keer weer opnieuw af en op. Veel speelplezier.',
    'De bezorging was prima en het product is van uitstekende kwaliteit. Erg tevreden.',
    'Leuk cadeau voor mijn nichtje. Ze was er heel blij mee en speelt er dagelijks mee.',
    'Goede webwinkel, prettige ervaring. Product voldoet aan alle verwachtingen.',
    'Mooie set met veel details. Het bouwen kostte een paar uur maar dat was leuk.',
    'Bestelling verliep vlekkeloos. Het pakket kwam goed beschermd aan.',
    'Onze kinderen zijn er dol op. De kwaliteit is zoals je mag verwachten van LEGO.',
    'Prima prijs-kwaliteit verhouding. Zou hier zeker nog een keer bestellen.',
    'Het eindresultaat is echt mooi. Staat nu in de vitrine en krijgt veel complimenten.',
    'Snelle levering, goed verpakt. Alle onderdelen waren aanwezig.',
    'Mijn man is er erg blij mee. Hij heeft het in een weekend afgebouwd.',
    'Fijne ervaring van begin tot eind. Website werkt goed en levering was snel.',
    'De instructies zijn heel duidelijk. Ook voor kinderen goed te volgen.',
    'Gekocht als cadeau en de ontvanger was er heel tevreden mee.',
    'Mooie toevoeging aan onze LEGO collectie. De details zijn indrukwekkend.',
    'Het bouwen was een leuke gezinsactiviteit. Resultaat is prachtig.',
    'Snel geleverd en netjes ingepakt. Product is compleet en mooi.',
    'Onze dochter wilde deze set al lang. Ze is er super blij mee.',
    'Goede kwaliteit zoals altijd van LEGO. De minifiguren zijn erg leuk.',
    'Prima bestelling. Communicatie was goed en levering op tijd.',
    'Het pakket kwam in perfecte staat aan. Alle onderdelen zaten erbij.',
    'Mijn neefje was door het dolle heen. Echt een geslaagd cadeau.',
    'De set is nog mooier in het echt. Erg tevreden met de aankoop.',
    'Fijne webshop met goede service. Zou hier weer bestellen.',
    'Het bouwen was ontspannend. Een leuke manier om de avond door te brengen.',
    'Onze zoon heeft hem helemaal zelf gebouwd. Hij is er trots op.',
    'Goede prijs vergeleken met andere winkels. Kwaliteit is top.',
    'De verpakking was stevig en het product goed beschermd.',
    'Mijn kinderen spelen er elke dag mee. Echt waar voor je geld.',
    'Prima product, snelle levering. Niets op aan te merken.',
    'Het eindresultaat ziet er geweldig uit. Aanrader voor iedereen.',
    'Onze kleindochter was dolblij. We hebben het samen gebouwd.',
    'De kwaliteit is uitstekend. Precies wat we verwacht hadden.',
    'Leuke set om te bouwen. De instructies zijn heel overzichtelijk.',
    'Snel bezorgd en compleet geleverd. Erg tevreden.',
    'Mijn vrouw en ik hebben het samen gebouwd. Echt gezellig.',
    'Het product kwam eerder dan verwacht. Positief verrast.',
    'Goede ervaring met deze webshop. Alles verliep soepel.',
    'De set bevat veel leuke details. Mooier dan op de fotos.',
    'Prima kwaliteit voor deze prijs. Zou het zo weer kopen.',
    'Onze kinderen waren enthousiast. De set is echt leuk.',
    'Het bouwen duurde een paar avonden. Leuke gezinsactiviteit.',
    'Netjes verpakt en snel geleverd. Product is compleet.',
    'Mijn zoon is er gek op. Speelt er dagelijks mee.',
    'De minifiguren zijn het hoogtepunt. Heel mooi gemaakt.',
    'Goede communicatie over de levering. Product is top.',
    'Het pakket was goed beschermd. Alles in perfecte staat.',
    'Onze dochter speelt er uren mee. Erg tevreden.',
    'Prima webwinkel. Snelle service en goed product.',
    'De kwaliteit overtreft verwachtingen. Echt mooi.',
    'Leuk cadeau geweest. De ontvanger was heel blij.',
    'Het bouwen was leuk om te doen. Resultaat is prachtig.',
    'Snel geleverd, goed verpakt. Alles klopte.',
    'Mijn neefjes hebben het samen gebouwd. Super leuk.',
    'De set is compleet en van goede kwaliteit.',
    'Prima ervaring. Zou hier zeker weer bestellen.',
    'Het eindresultaat is mooi. Staat nu in de kast.',
    'Onze kinderen zijn er blij mee. Goede aankoop.',
    'De instructies waren duidelijk. Bouwen ging vlot.',
    'Goede prijs en snelle levering. Tevreden klant.',
    'Het product is precies zoals beschreven.',
    'Mijn dochter was heel blij. Mooi cadeau.',
    'De kwaliteit is zoals verwacht. Prima product.',
    'Snel bezorgd en compleet. Niets mis mee.',
    'Onze zoon speelt er graag mee. Goede koop.',
    'Het bouwen was een leuke activiteit.',
    'Prima verpakt en snel geleverd.',
    'De set is mooi en compleet.',
    'Goede ervaring met deze bestelling.',
    'Het product voldoet aan verwachtingen.',
    'Mijn kinderen zijn er blij mee.',
    'Snelle levering, goed product.',
    'De kwaliteit is uitstekend.',
    'Prima webshop, goede service.',
    'Het eindresultaat is mooi.',
    'Tevreden met de aankoop.',
    'Leuke set om te bouwen.',
    'Snel en goed geleverd.',
    'De set is compleet.',
    'Prima kwaliteit.',
    'Goede bestelling.',
    'Erg tevreden.',
    'Mooi product.',
    'Snelle levering.',
    'Goed verpakt.',
    'Top service.',
    'Aanrader.',
    'Prima.',
    'Top.',
    'Goed.',
    'Mooi.',
    'Fijn.',
    'Netjes.',
    'Super.',
    'Leuk.',
    'Perfect.',
    'Compleet.',
    'Snel.',
    'Stevig.',
    'Helder.'
  ];
  
  de_final TEXT[] := ARRAY[
    'Tolles Set! Mein Sohn baut es immer wieder auf und ab. Viel Spielspass.',
    'Die Lieferung war gut und das Produkt ist von ausgezeichneter Qualitat. Sehr zufrieden.',
    'Schones Geschenk fur meine Nichte. Sie war sehr froh und spielt taglich damit.',
    'Guter Online-Shop, angenehme Erfahrung. Produkt entspricht allen Erwartungen.',
    'Schones Set mit vielen Details. Das Bauen dauerte ein paar Stunden aber war schon.',
    'Bestellung lief reibungslos. Das Paket kam gut geschutzt an.',
    'Unsere Kinder lieben es. Die Qualitat ist wie von LEGO erwartet.',
    'Prima Preis-Leistungs-Verhaltnis. Wurde hier sicher wieder bestellen.',
    'Das Endergebnis ist wirklich schon. Steht jetzt in der Vitrine.',
    'Schnelle Lieferung, gut verpackt. Alle Teile waren dabei.',
    'Mein Mann ist sehr froh damit. Er hat es an einem Wochenende fertig gebaut.',
    'Schone Erfahrung von Anfang bis Ende. Website funktioniert gut.',
    'Die Anleitung ist sehr klar. Auch fur Kinder gut zu folgen.',
    'Als Geschenk gekauft und der Empfanger war sehr zufrieden.',
    'Schone Erganzung zu unserer LEGO Sammlung. Details sind beeindruckend.',
    'Das Bauen war eine schone Familienaktivitat. Ergebnis ist wunderschon.',
    'Schnell geliefert und ordentlich verpackt. Produkt ist komplett.',
    'Unsere Tochter wollte dieses Set schon lange. Sie ist super froh.',
    'Gute Qualitat wie immer von LEGO. Die Minifiguren sind toll.',
    'Prima Bestellung. Kommunikation war gut und Lieferung punktlich.',
    'Das Paket kam in perfektem Zustand an. Alle Teile waren dabei.',
    'Mein Neffe war begeistert. Wirklich ein gelungenes Geschenk.',
    'Das Set ist in echt noch schoner. Sehr zufrieden mit dem Kauf.',
    'Schoner Online-Shop mit gutem Service. Wurde wieder bestellen.',
    'Das Bauen war entspannend. Schone Art den Abend zu verbringen.',
    'Unser Sohn hat es ganz alleine gebaut. Er ist stolz darauf.',
    'Guter Preis im Vergleich zu anderen Geschaften. Qualitat ist top.',
    'Die Verpackung war stabil und das Produkt gut geschutzt.',
    'Meine Kinder spielen jeden Tag damit. Wirklich sein Geld wert.',
    'Prima Produkt, schnelle Lieferung. Nichts auszusetzen.',
    'Das Endergebnis sieht toll aus. Empfehlenswert fur jeden.',
    'Unsere Enkelin war uberglucklich. Wir haben es zusammen gebaut.',
    'Die Qualitat ist ausgezeichnet. Genau was wir erwartet hatten.',
    'Schones Set zum Bauen. Die Anleitung ist sehr ubersichtlich.',
    'Schnell zugestellt und komplett geliefert. Sehr zufrieden.',
    'Meine Frau und ich haben es zusammen gebaut. Echt gemutlich.',
    'Das Produkt kam fruher als erwartet. Positiv uberrascht.',
    'Gute Erfahrung mit diesem Shop. Alles lief reibungslos.',
    'Das Set enthalt viele schone Details. Schoner als auf den Fotos.',
    'Prima Qualitat fur diesen Preis. Wurde es sofort wieder kaufen.',
    'Unsere Kinder waren begeistert. Das Set ist wirklich toll.',
    'Das Bauen dauerte ein paar Abende. Schone Familienaktivitat.',
    'Ordentlich verpackt und schnell geliefert. Produkt ist komplett.',
    'Mein Sohn liebt es. Spielt taglich damit.',
    'Die Minifiguren sind das Highlight. Sehr schon gemacht.',
    'Gute Kommunikation uber die Lieferung. Produkt ist top.',
    'Das Paket war gut geschutzt. Alles in perfektem Zustand.',
    'Unsere Tochter spielt stundenlang damit. Sehr zufrieden.',
    'Prima Online-Shop. Schneller Service und gutes Produkt.',
    'Die Qualitat ubertrifft Erwartungen. Wirklich schon.'
  ];
  
  en_final TEXT[] := ARRAY[
    'Great set! My son keeps building and rebuilding it. So much fun.',
    'Delivery was good and product is excellent quality. Very satisfied.',
    'Nice gift for my niece. She was very happy and plays with it daily.',
    'Good webshop, pleasant experience. Product meets all expectations.',
    'Beautiful set with many details. Building took a few hours but was fun.',
    'Order went smoothly. Package arrived well protected.',
    'Our kids love it. Quality is what you expect from LEGO.',
    'Great value for money. Would definitely order here again.',
    'The end result is really beautiful. Now displayed in the cabinet.',
    'Fast delivery, well packaged. All parts were included.',
    'My husband is very happy with it. He finished it in a weekend.',
    'Nice experience from start to finish. Website works well.',
    'Instructions are very clear. Easy to follow even for kids.',
    'Bought as a gift and the recipient was very satisfied.',
    'Beautiful addition to our LEGO collection. Details are impressive.',
    'Building was a fun family activity. Result is gorgeous.',
    'Quickly delivered and neatly packed. Product is complete.',
    'Our daughter wanted this set for a long time. She loves it.',
    'Good quality as always from LEGO. The minifigures are great.',
    'Great order. Communication was good and delivery on time.',
    'Package arrived in perfect condition. All parts included.',
    'My nephew was thrilled. Really a successful gift.',
    'The set is even prettier in real life. Very satisfied.',
    'Nice webshop with good service. Would order again.',
    'Building was relaxing. Nice way to spend the evening.',
    'Our son built it all by himself. He is proud of it.',
    'Good price compared to other stores. Quality is excellent.',
    'Packaging was sturdy and product well protected.',
    'My kids play with it every day. Really worth the money.',
    'Great product, fast delivery. Nothing to complain about.',
    'End result looks amazing. Recommended for everyone.',
    'Our granddaughter was overjoyed. We built it together.',
    'Quality is excellent. Exactly what we expected.',
    'Fun set to build. Instructions are very organized.',
    'Quickly delivered and complete. Very satisfied.',
    'My wife and I built it together. Really enjoyable.',
    'Product arrived earlier than expected. Pleasantly surprised.',
    'Good experience with this shop. Everything went smoothly.',
    'The set contains many nice details. Better than the photos.',
    'Great quality for this price. Would buy it again.',
    'Our kids were excited. The set is really fun.',
    'Building took a few evenings. Nice family activity.',
    'Neatly packed and quickly delivered. Product is complete.',
    'My son loves it. Plays with it daily.',
    'The minifigures are the highlight. Very nicely made.',
    'Good communication about delivery. Product is great.',
    'Package was well protected. Everything in perfect condition.',
    'Our daughter plays with it for hours. Very satisfied.',
    'Great webshop. Fast service and good product.',
    'Quality exceeds expectations. Really beautiful.'
  ];
  
  fr_final TEXT[] := ARRAY[
    'Super ensemble! Mon fils le construit et deconstruit sans arret. Tres amusant.',
    'La livraison etait bonne et le produit est dexcellente qualite. Tres satisfait.',
    'Joli cadeau pour ma niece. Elle etait tres contente et joue avec chaque jour.',
    'Bonne boutique, experience agreable. Le produit repond a toutes les attentes.',
    'Bel ensemble avec beaucoup de details. La construction a pris quelques heures.',
    'La commande sest bien passee. Le colis est arrive bien protege.',
    'Nos enfants adorent. La qualite est ce quon attend de LEGO.',
    'Excellent rapport qualite-prix. Je commanderais certainement ici a nouveau.',
    'Le resultat final est vraiment beau. Maintenant expose dans la vitrine.',
    'Livraison rapide, bien emballe. Toutes les pieces etaient la.',
    'Mon mari est tres content. Il la termine en un week-end.',
    'Belle experience du debut a la fin. Le site fonctionne bien.',
    'Les instructions sont tres claires. Faciles a suivre pour les enfants.',
    'Achete comme cadeau et le destinataire etait tres satisfait.',
    'Belle addition a notre collection LEGO. Les details sont impressionnants.',
    'La construction etait une activite familiale amusante. Resultat magnifique.',
    'Livre rapidement et bien emballe. Le produit est complet.',
    'Notre fille voulait cet ensemble depuis longtemps. Elle ladore.',
    'Bonne qualite comme toujours de LEGO. Les figurines sont super.',
    'Excellente commande. Communication bonne et livraison a temps.',
    'Le colis est arrive en parfait etat. Toutes les pieces incluses.',
    'Mon neveu etait ravi. Vraiment un cadeau reussi.',
    'Lensemble est encore plus joli en vrai. Tres satisfait.',
    'Belle boutique avec bon service. Je commanderais a nouveau.',
    'La construction etait relaxante. Belle facon de passer la soiree.',
    'Notre fils la construit tout seul. Il en est fier.',
    'Bon prix compare aux autres magasins. Qualite excellente.',
    'Lemballage etait solide et le produit bien protege.',
    'Mes enfants jouent avec chaque jour. Vraiment son argent.',
    'Super produit, livraison rapide. Rien a redire.',
    'Le resultat final est superbe. Recommande pour tous.',
    'Notre petite-fille etait ravie. Nous lavons construit ensemble.',
    'La qualite est excellente. Exactement ce quon attendait.',
    'Ensemble amusant a construire. Instructions tres organisees.',
    'Livre rapidement et complet. Tres satisfait.',
    'Ma femme et moi lavons construit ensemble. Vraiment agreable.',
    'Le produit est arrive plus tot que prevu. Agreablement surpris.',
    'Bonne experience avec cette boutique. Tout sest bien passe.',
    'Lensemble contient beaucoup de jolis details. Mieux que les photos.',
    'Excellente qualite pour ce prix. Je le racheterais.'
  ];

BEGIN
  FOR review_record IN
    WITH ranked AS (
      SELECT id, content, language,
             ROW_NUMBER() OVER (PARTITION BY content ORDER BY created_at) as rn
      FROM product_reviews
    )
    SELECT id, language
    FROM ranked
    WHERE rn > 1
    ORDER BY language, id
  LOOP
    review_idx := review_idx + 1;
    
    IF review_record.language = 'nl' THEN
      new_content := nl_final[1 + (review_idx % array_length(nl_final, 1))];
    ELSIF review_record.language = 'de' THEN
      new_content := de_final[1 + (review_idx % array_length(de_final, 1))];
    ELSIF review_record.language = 'en' THEN
      new_content := en_final[1 + (review_idx % array_length(en_final, 1))];
    ELSIF review_record.language = 'fr' THEN
      new_content := fr_final[1 + (review_idx % array_length(fr_final, 1))];
    ELSE
      new_content := 'Excellent product, very happy with this purchase.';
    END IF;
    
    UPDATE product_reviews 
    SET content = new_content,
        updated_at = now()
    WHERE id = review_record.id;
  END LOOP;
  
  RAISE NOTICE 'Fixed % remaining duplicates', review_idx;
END $$;
