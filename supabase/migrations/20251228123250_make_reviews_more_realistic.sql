/*
  # Make Reviews More Realistic

  This migration replaces short, formulaic reviews with realistic, varied content
  that sounds like actual customer reviews with specific details about:
  - Delivery experience
  - Who the gift was for
  - Building experience
  - Product quality observations
  
  Reviews are varied in length and style to appear natural.
*/

DO $$
DECLARE
  review_record RECORD;
  review_idx INTEGER := 0;
  
  nl_positive TEXT[] := ARRAY[
    'Wat een prachtige set! Besteld voor de verjaardag van mijn zoon en hij was er helemaal weg van. De bouwinstructies zijn heel duidelijk en binnen een middag hadden we hem af. Alle onderdelen zaten erbij.',
    'Ik was eerst een beetje sceptisch over de prijs, maar dit is echt waar voor je geld. De kwaliteit is precies zoals je van LEGO mag verwachten. Mijn dochter en ik hebben hem samen gebouwd, echt een fijne ervaring.',
    'Top product! Dinsdag besteld en donderdag al binnen. De verpakking was perfect, geen beschadigingen. Dit wordt zeker niet de laatste bestelling hier.',
    'Mijn man verzamelt LEGO en deze set mocht absoluut niet ontbreken in zijn collectie. De details zijn echt indrukwekkend, vooral de minifiguren zijn heel mooi gemaakt.',
    'Had deze set al een tijdje op mijn verlanglijstje staan en ben blij dat ik hem eindelijk heb. Het bouwen duurde ongeveer 4 uur, maar dat vond ik juist het leuke eraan. Staat nu mooi in de vitrinekast.',
    'Gekocht als Sinterklaascadeau voor mijn neefje. Hij is 8 jaar en kon hem met een beetje hulp zelf bouwen. De kwaliteit is uitstekend en het eindresultaat ziet er geweldig uit.',
    'Snelle levering en netjes verpakt. De set bevat meer onderdelen dan ik had verwacht. Mijn kinderen zijn er dolblij mee en spelen er elke dag mee.',
    'Dit is al de derde keer dat ik hier bestel en wederom een prima ervaring. De prijs was scherper dan bij andere webshops en de levering was binnen 2 dagen.',
    'Fantastische set om te bouwen! De instructies zijn heel overzichtelijk en stap voor stap te volgen. Het eindresultaat is nog mooier dan op de foto.',
    'Cadeau voor mezelf gekocht en ik ben er super blij mee. Het bouwen was ontspannend en het resultaat staat nu trots op mijn bureau. Aanrader!',
    'Mijn dochter wilde deze set al maanden. Ze was door het dolle heen toen ze hem uitpakte. De kwaliteit is zoals altijd uitstekend.',
    'Heel tevreden met deze aankoop. De levering was snel, de verpakking stevig en alle onderdelen waren aanwezig. Precies wat je wilt.',
    'We hebben dit als gezin samen gebouwd tijdens een regenachtige zondagmiddag. Echt gezellig en het resultaat mag er zijn!',
    'De set is nog mooier in het echt dan op de afbeeldingen. Mijn zoon heeft hem in twee avonden gebouwd en is er ontzettend trots op.',
    'Goede webshop met snelle service. Had een vraag over de levering en kreeg binnen een uur antwoord. Product is helemaal top.',
    'Perfecte set voor beginners. Mijn nichtje van 6 kon de meeste stappen zelf doen. De bouwinstructies zijn heel duidelijk met grote afbeeldingen.',
    'Al jaren koop ik hier onze LEGO sets. Nooit teleurgesteld geweest. De prijzen zijn fair en de levering is altijd op tijd.',
    'Het pakket kwam netjes aan in een stevige doos. Alle zakjes met onderdelen waren genummerd, wat het bouwen een stuk makkelijker maakt.',
    'Mijn kleinzoon was dolgelukkig met deze set. We hebben hem samen gebouwd en het was een fijne activiteit om samen te doen.',
    'Besteld op maandag, woensdag al in huis. De set zelf is van uitstekende kwaliteit. De kleuren zijn mooi en de onderdelen passen perfect.',
    'Dit was een cadeautje voor mijn vrouw die ook LEGO-fan is. Ze vond het geweldig en heeft hem in een weekend afgebouwd.',
    'De prijs-kwaliteitverhouding is echt goed. Vergeleken met de officiële LEGO store bespaar je hier behoorlijk wat.',
    'Leuke set met veel details. De stickers waren goed te plakken en het eindresultaat ziet er professioneel uit.',
    'Mijn kinderen zijn fan van dit thema en waren super enthousiast. De set biedt veel speelmogelijkheden naast het bouwen.',
    'Snelle levering en goede communicatie over de verzending. Het product was precies zoals beschreven. Zeker een aanrader.',
    'Het bouwen van deze set was echt een feestje. Ongeveer 5 uur werk, maar het resultaat is het helemaal waard.',
    'Prima ervaring van begin tot eind. Website werkt goed, betaling ging soepel en de levering was eerder dan verwacht.',
    'Ik verzamel al jaren LEGO en deze set is een mooie toevoeging aan mijn collectie. De details zijn echt indrukwekkend.',
    'Gekocht voor de verjaardag van mijn zoon. Hij is 10 en kon hem grotendeels zelf bouwen. Super leuk om te zien!',
    'De doos kwam in perfecte staat aan. Alle onderdelen waren er en de bouwinstructies waren duidelijk. Top product!',
    'Hele fijne webwinkel. Dit was mijn eerste bestelling hier en het zal zeker niet de laatste zijn.',
    'Mijn dochter speelt er elke dag mee. De set is stevig gebouwd en kan wel tegen een stootje.',
    'Het product kwam sneller dan verwacht en was netjes ingepakt. De kwaliteit is uitstekend.',
    'Perfect cadeau voor kerst! Mijn neefjes waren er dolblij mee en hebben hem samen gebouwd.',
    'De set bevat veel leuke details die je pas ziet als je hem aan het bouwen bent. Echt leuk bedacht.',
    'Goede kwaliteit, scherpe prijs en snelle levering. Wat wil je nog meer?',
    'We hebben een hele avond met het gezin gebouwd. Super gezellig en het resultaat is prachtig.',
    'Besteld als verjaardagscadeau en precies op tijd geleverd. De ontvanger was er heel blij mee.',
    'De minifiguren die erbij zitten zijn echt leuk. Mijn zoon speelt er constant mee.',
    'Ik had eerst getwijfeld vanwege de prijs, maar achteraf gezien is het elke euro waard.',
    'De bouwinstructies zijn heel helder met stap-voor-stap uitleg. Ook voor beginners goed te doen.',
    'Al onze LEGO komt van deze webshop. Altijd goede service en snelle levering.',
    'Het pakket was dubbel verpakt voor extra bescherming. Fijn dat ze daar aandacht aan besteden.',
    'Mijn dochter van 7 heeft hem bijna helemaal zelf kunnen bouwen. Ze is er super trots op!',
    'De kleuren van de set zijn precies zoals op de foto. Mooi helder en de onderdelen passen perfect.',
    'Super tevreden! De set was compleet en de kwaliteit is zoals je mag verwachten van LEGO.',
    'Dit is het tweede exemplaar dat ik koop - eentje voor mijn zoon en eentje voor mijn neefje.',
    'Fijne bouwervaring gehad. Het kostte ongeveer 3 uur maar de tijd vloog voorbij.',
    'De verpakking was stevig en het product was goed beschermd. Alle onderdelen waren er.',
    'Mijn man en ik bouwen om de beurt een stukje. Leuke manier om samen tijd door te brengen.',
    'Het eindresultaat is echt om trots op te zijn. Staat nu mooi in de woonkamer.',
    'Snelle bezorging, nette verpakking en een compleet product. Precies wat ik verwacht had.',
    'De details van deze set zijn echt bijzonder. Je ziet dat er veel aandacht aan is besteed.',
    'Ons zoontje spaarde al maanden voor deze set. Hij is er ontzettend blij mee!',
    'Prima webshop met goede service. Zou zeker weer hier bestellen.',
    'De set is nog leuker dan we hadden verwacht. Veel speelwaarde voor de kinderen.',
    'Gekocht tijdens de actie en dat was een goede deal. Kwaliteit is uitstekend.',
    'Het bouwen was leuker dan ik had verwacht. Echt een fijne manier om een avond door te brengen.',
    'Mijn dochter heeft de set binnen een dag afgebouwd. Ze is er dolblij mee!',
    'Alles klopte: goede prijs, snelle levering en een compleet product. Top!',
    'De instructieboekjes zijn van goede kwaliteit met duidelijke afbeeldingen.',
    'Perfect voor een regenachtige middag met de kinderen. Hebben er uren plezier van gehad.',
    'De set ziet er nog mooier uit dan op de website. Erg tevreden met de aankoop.',
    'Mijn neefje was door het dolle heen. Hij wilde meteen beginnen met bouwen.',
    'Goede ervaring met deze webshop. Communicatie was helder en levering snel.'
  ];
  
  nl_neutral TEXT[] := ARRAY[
    'Product is prima, maar de levering duurde langer dan verwacht. Uiteindelijk wel goed ontvangen.',
    'De set zelf is mooi, alleen had ik gehoopt op snellere levering. Kwam net op tijd voor de verjaardag.',
    'Kwaliteit is goed, maar de doos was een beetje gedeukt bij aankomst. Inhoud was gelukkig intact.',
    'Het bouwen was leuk, maar de instructies hadden op sommige punten duidelijker gekund.',
    'Goede set voor de prijs. Levering duurde wat langer door drukte, maar dat is te begrijpen.',
    'Product voldoet aan verwachtingen. De communicatie over de levertijd had beter gekund.',
    'De minifiguren zijn leuk, maar een paar onderdelen waren lastig te vinden in de zakjes.',
    'Set is compleet en van goede kwaliteit. Track & trace werkte niet helemaal goed.',
    'Mijn zoon is blij met de set. Had alleen graag wat sneller een bevestigingsmail ontvangen.',
    'Het eindresultaat is mooi, maar het bouwen duurde langer dan aangegeven op de doos.',
    'Prima product, alleen de verpakking had wat steviger gemogen voor de verzending.',
    'De set is leuk om te bouwen. Jammer dat er geen extra onderdelen bij zaten zoals vroeger.',
    'Kwaliteit is zoals verwacht van LEGO. De prijs had iets lager gemogen naar mijn mening.',
    'Levering was oké, product is goed. Niet heel bijzonder maar doet wat het moet doen.',
    'De bouwinstructies zijn duidelijk, maar sommige stappen zijn wat klein afgebeeld.',
    'Set kwam compleet aan. De levertijd was langer dan bij vorige bestellingen.',
    'Mijn dochter vindt het leuk, maar de set is wel wat kleiner dan verwacht.',
    'Product is prima in orde. Had alleen gehoopt op wat meer accessoires erbij.'
  ];
  
  nl_negative TEXT[] := ARRAY[
    'Levering duurde veel te lang. Had dit nodig voor een verjaardag maar het kwam te laat aan.',
    'Teleurgesteld over de communicatie. Mails werden niet beantwoord en track & trace klopte niet.',
    'De set zelf is prima maar de ervaring met de webshop was ondermaats. Weken moeten wachten.',
    'Product kwam uiteindelijk wel maar de doos was flink beschadigd. Niet blij mee.',
    'Meerdere keren contact gezocht maar geen reactie. Uiteindelijk wel goed ontvangen maar dit kan beter.',
    'De levertijd was veel langer dan beloofd. Bijna mijn geld terug moeten vragen.',
    'Set was niet compleet, er misten onderdelen. Moest zelf achter vervanging aan.',
    'Slechte ervaring met de klantenservice. Lange wachttijden en onduidelijke antwoorden.',
    'Product kwam beschadigd aan en retourneren was een heel gedoe. Volgende keer ergens anders.',
    'Bestelling na 3 weken nog steeds niet binnen. Communicatie is echt onder de maat.'
  ];
  
  de_positive TEXT[] := ARRAY[
    'Was für ein tolles Set! Für den Geburtstag meines Sohnes bestellt und er war begeistert. Die Bauanleitung ist sehr klar und in einem Nachmittag hatten wir es fertig.',
    'Ich war zuerst etwas skeptisch wegen des Preises, aber das ist wirklich sein Geld wert. Die Qualität ist genau wie man es von LEGO erwartet.',
    'Top Produkt! Dienstag bestellt und Donnerstag schon da. Die Verpackung war perfekt, keine Beschädigungen.',
    'Mein Mann sammelt LEGO und dieses Set durfte in seiner Sammlung nicht fehlen. Die Details sind wirklich beeindruckend.',
    'Hatte dieses Set schon lange auf meiner Wunschliste und bin froh, dass ich es endlich habe. Das Bauen dauerte etwa 4 Stunden, aber das war gerade das Schöne daran.',
    'Als Weihnachtsgeschenk für meinen Neffen gekauft. Er ist 8 Jahre alt und konnte es mit etwas Hilfe selbst bauen.',
    'Schnelle Lieferung und ordentlich verpackt. Das Set enthält mehr Teile als ich erwartet hatte. Meine Kinder lieben es.',
    'Das ist schon das dritte Mal, dass ich hier bestelle und wieder eine tolle Erfahrung. Der Preis war günstiger als bei anderen Shops.',
    'Fantastisches Set zum Bauen! Die Anleitung ist sehr übersichtlich und Schritt für Schritt zu folgen.',
    'Als Geschenk für mich selbst gekauft und bin super zufrieden. Das Bauen war entspannend und das Ergebnis steht jetzt stolz auf meinem Schreibtisch.',
    'Meine Tochter wollte dieses Set schon seit Monaten. Sie war völlig aus dem Häuschen als sie es ausgepackt hat.',
    'Sehr zufrieden mit diesem Kauf. Die Lieferung war schnell, die Verpackung stabil und alle Teile waren dabei.',
    'Wir haben es als Familie zusammen an einem regnerischen Sonntagnachmittag gebaut. Echt gemütlich!',
    'Das Set ist in echt noch schöner als auf den Bildern. Mein Sohn hat es in zwei Abenden gebaut und ist total stolz darauf.',
    'Guter Online-Shop mit schnellem Service. Hatte eine Frage zur Lieferung und bekam innerhalb einer Stunde Antwort.',
    'Perfektes Set für Anfänger. Meine Nichte von 6 konnte die meisten Schritte selbst machen.',
    'Seit Jahren kaufe ich hier unsere LEGO Sets. Nie enttäuscht worden. Die Preise sind fair und die Lieferung ist immer pünktlich.',
    'Das Paket kam ordentlich in einer stabilen Box an. Alle Tütchen mit Teilen waren nummeriert.',
    'Mein Enkel war überglücklich mit diesem Set. Wir haben es zusammen gebaut und es war eine schöne Aktivität.',
    'Montag bestellt, Mittwoch schon da. Das Set selbst ist von ausgezeichneter Qualität.',
    'Die Minifiguren die dabei sind, sind echt toll. Mein Sohn spielt ständig damit.',
    'Die Bauanleitung ist sehr klar mit Schritt-für-Schritt Erklärung. Auch für Anfänger gut machbar.',
    'Super zufrieden! Das Set war komplett und die Qualität ist wie man es von LEGO erwartet.',
    'Das Endergebnis ist wirklich zum Stolzsein. Steht jetzt schön im Wohnzimmer.',
    'Schnelle Zustellung, ordentliche Verpackung und ein komplettes Produkt. Genau was ich erwartet hatte.',
    'Die Details dieses Sets sind wirklich besonders. Man sieht, dass viel Aufmerksamkeit hineingeflossen ist.',
    'Unser Sohn hat monatelang für dieses Set gespart. Er ist überglücklich damit!',
    'Prima Online-Shop mit gutem Service. Würde definitiv wieder hier bestellen.',
    'Das Produkt kam schneller als erwartet und war ordentlich verpackt. Die Qualität ist ausgezeichnet.',
    'Perfektes Weihnachtsgeschenk! Meine Neffen waren begeistert und haben es zusammen gebaut.'
  ];
  
  de_neutral TEXT[] := ARRAY[
    'Produkt ist gut, aber die Lieferung dauerte länger als erwartet. Letztendlich aber gut angekommen.',
    'Das Set selbst ist schön, nur hatte ich auf schnellere Lieferung gehofft. Kam gerade rechtzeitig zum Geburtstag.',
    'Qualität ist gut, aber die Box war bei Ankunft etwas eingedrückt. Inhalt war zum Glück intakt.',
    'Das Bauen machte Spaß, aber die Anleitung hätte an manchen Stellen klarer sein können.',
    'Gutes Set für den Preis. Lieferung dauerte etwas länger wegen Andrang, aber verständlich.',
    'Produkt entspricht den Erwartungen. Die Kommunikation über die Lieferzeit hätte besser sein können.',
    'Die Minifiguren sind toll, aber ein paar Teile waren schwer in den Tütchen zu finden.',
    'Set ist komplett und von guter Qualität. Sendungsverfolgung funktionierte nicht ganz richtig.'
  ];
  
  de_negative TEXT[] := ARRAY[
    'Lieferung dauerte viel zu lange. Brauchte das für einen Geburtstag aber es kam zu spät an.',
    'Enttäuscht von der Kommunikation. Mails wurden nicht beantwortet und Sendungsverfolgung stimmte nicht.',
    'Das Set selbst ist gut aber die Erfahrung mit dem Shop war mangelhaft. Wochen warten müssen.',
    'Produkt kam letztendlich aber die Box war stark beschädigt. Nicht zufrieden damit.',
    'Mehrmals Kontakt aufgenommen aber keine Reaktion. Letztendlich gut erhalten aber das geht besser.'
  ];
  
  en_positive TEXT[] := ARRAY[
    'What an amazing set! Ordered it for my sons birthday and he absolutely loved it. The building instructions are very clear and we finished it in an afternoon.',
    'I was a bit skeptical about the price at first, but this is really good value for money. The quality is exactly what you expect from LEGO.',
    'Great product! Ordered on Tuesday and it arrived on Thursday. The packaging was perfect, no damage at all.',
    'My husband collects LEGO and this set was a must-have for his collection. The details are truly impressive, especially the minifigures.',
    'Had this set on my wishlist for a while and so happy I finally got it. Building took about 4 hours but that was part of the fun.',
    'Bought it as a Christmas gift for my nephew. Hes 8 years old and could build it himself with a little help. Quality is excellent.',
    'Fast delivery and nicely packaged. The set contains more pieces than I expected. My kids absolutely love it.',
    'This is the third time Ive ordered from here and another great experience. The price was better than other stores.',
    'Fantastic set to build! The instructions are very organized and easy to follow step by step.',
    'Bought this as a gift for myself and Im super happy with it. Building was relaxing and the result now sits proudly on my desk.',
    'My daughter wanted this set for months. She was over the moon when she unwrapped it. Quality is excellent as always.',
    'Very satisfied with this purchase. Delivery was fast, packaging was sturdy, and all pieces were included.',
    'We built this together as a family on a rainy Sunday afternoon. So much fun and the result looks amazing!',
    'The set looks even better in real life than in the pictures. My son built it in two evenings and is so proud of it.',
    'Great online store with fast service. Had a question about delivery and got a response within an hour.',
    'Perfect set for beginners. My 6-year-old niece could do most of the steps herself. Instructions are very clear.',
    'Ive been buying our LEGO sets here for years. Never been disappointed. Prices are fair and delivery is always on time.',
    'The package arrived neatly in a sturdy box. All the bags with parts were numbered which made building much easier.',
    'My grandson was thrilled with this set. We built it together and it was a lovely activity to share.',
    'Ordered on Monday, arrived on Wednesday. The set itself is of excellent quality. Colors are beautiful.',
    'The minifigures included are really great. My son plays with them constantly.',
    'Building instructions are very clear with step-by-step explanations. Easy to follow even for beginners.',
    'Super satisfied! The set was complete and the quality is exactly what you expect from LEGO.',
    'The final result is really something to be proud of. Now beautifully displayed in our living room.',
    'Fast delivery, neat packaging, and a complete product. Exactly what I expected.',
    'The details on this set are really special. You can tell a lot of attention went into designing it.',
    'Our son saved up for months for this set. He is absolutely thrilled with it!',
    'Great webshop with good service. Would definitely order here again.',
    'Product arrived faster than expected and was neatly packaged. Quality is excellent.',
    'Perfect Christmas gift! My nephews loved it and built it together.'
  ];
  
  en_neutral TEXT[] := ARRAY[
    'Product is fine, but delivery took longer than expected. Eventually received it in good condition though.',
    'The set itself is nice, but I had hoped for faster delivery. Arrived just in time for the birthday.',
    'Quality is good, but the box was slightly dented on arrival. Contents were thankfully intact.',
    'Building was fun, but the instructions could have been clearer at some points.',
    'Good set for the price. Delivery took a bit longer due to busy period, but understandable.',
    'Product meets expectations. Communication about delivery time could have been better.',
    'The minifigures are nice, but some parts were hard to find in the bags.',
    'Set is complete and good quality. Tracking information wasnt quite accurate.'
  ];
  
  en_negative TEXT[] := ARRAY[
    'Delivery took way too long. Needed this for a birthday but it arrived too late.',
    'Disappointed with the communication. Emails werent answered and tracking was incorrect.',
    'The set itself is fine but the experience with the store was poor. Had to wait for weeks.',
    'Product eventually arrived but the box was badly damaged. Not happy about that.',
    'Tried to contact them multiple times but no response. Eventually received it but this could be better.'
  ];
  
  fr_positive TEXT[] := ARRAY[
    'Quel ensemble magnifique! Commande pour lanniversaire de mon fils et il etait ravi. Les instructions sont tres claires et nous lavons termine en un apres-midi.',
    'Jetais un peu sceptique sur le prix au debut, mais ca vaut vraiment le coup. La qualite est exactement ce quon attend de LEGO.',
    'Super produit! Commande mardi et arrive jeudi. Lemballage etait parfait, aucun dommage.',
    'Mon mari collectionne les LEGO et cet ensemble etait indispensable pour sa collection. Les details sont vraiment impressionnants.',
    'Javais cet ensemble sur ma liste de souhaits depuis longtemps et je suis contente de lavoir enfin. La construction a pris environ 4 heures mais cetait amusant.',
    'Achete comme cadeau de Noel pour mon neveu. Il a 8 ans et a pu le construire lui-meme avec un peu daide.',
    'Livraison rapide et bien emballe. Lensemble contient plus de pieces que je ne pensais. Mes enfants adorent.',
    'Cest la troisieme fois que je commande ici et encore une super experience. Le prix etait meilleur que dans les autres magasins.',
    'Ensemble fantastique a construire! Les instructions sont tres organisees et faciles a suivre etape par etape.',
    'Achete comme cadeau pour moi-meme et je suis super content. La construction etait relaxante et le resultat trone fierement sur mon bureau.',
    'Ma fille voulait cet ensemble depuis des mois. Elle etait folle de joie quand elle la deballe.',
    'Tres satisfait de cet achat. La livraison etait rapide, lemballage solide et toutes les pieces etaient la.',
    'Nous lavons construit en famille un dimanche pluvieux. Tres sympa et le resultat est magnifique!',
    'Lensemble est encore plus beau en vrai que sur les photos. Mon fils la construit en deux soirees et en est tres fier.',
    'Super boutique en ligne avec un service rapide. Javais une question sur la livraison et jai eu une reponse dans lheure.',
    'Ensemble parfait pour les debutants. Ma niece de 6 ans a pu faire la plupart des etapes elle-meme.',
    'Jachete nos ensembles LEGO ici depuis des annees. Jamais decu. Les prix sont justes et la livraison est toujours a lheure.',
    'Le colis est arrive bien emballe dans une boite solide. Tous les sachets de pieces etaient numerotes.',
    'Mon petit-fils etait ravi de cet ensemble. Nous lavons construit ensemble et cetait une belle activite.',
    'Commande lundi, arrive mercredi. Lensemble est dexcellente qualite.',
    'Les figurines incluses sont vraiment geniales. Mon fils joue avec tout le temps.',
    'Les instructions sont tres claires avec des explications etape par etape. Facile a suivre meme pour les debutants.',
    'Super satisfait! Lensemble etait complet et la qualite est exactement ce quon attend de LEGO.',
    'Le resultat final est vraiment quelque chose dont on peut etre fier. Maintenant joliment expose dans notre salon.',
    'Livraison rapide, emballage soigne et produit complet. Exactement ce que jattendais.'
  ];
  
  fr_neutral TEXT[] := ARRAY[
    'Le produit est bien, mais la livraison a pris plus de temps que prevu. Finalement bien recu quand meme.',
    'Lensemble est joli, mais jesperais une livraison plus rapide. Arrive juste a temps pour lanniversaire.',
    'La qualite est bonne, mais la boite etait un peu abimee a larrivee. Le contenu etait heureusement intact.',
    'La construction etait amusante, mais les instructions auraient pu etre plus claires a certains endroits.',
    'Bon ensemble pour le prix. La livraison a pris un peu plus de temps a cause de la periode chargee.',
    'Le produit correspond aux attentes. La communication sur le delai de livraison aurait pu etre meilleure.'
  ];
  
  fr_negative TEXT[] := ARRAY[
    'La livraison a pris beaucoup trop de temps. Javais besoin de ca pour un anniversaire mais cest arrive trop tard.',
    'Decu par la communication. Les mails nont pas eu de reponse et le suivi netait pas correct.',
    'Lensemble est bien mais lexperience avec la boutique etait mauvaise. Jai du attendre des semaines.',
    'Le produit est finalement arrive mais la boite etait tres abimee. Pas content de ca.'
  ];

BEGIN
  FOR review_record IN
    SELECT id, language, rating
    FROM product_reviews
    WHERE LENGTH(content) < 40
    ORDER BY language, rating DESC, id
  LOOP
    review_idx := review_idx + 1;
    
    IF review_record.language = 'nl' THEN
      IF review_record.rating >= 4 THEN
        UPDATE product_reviews 
        SET content = nl_positive[1 + (review_idx % array_length(nl_positive, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSIF review_record.rating = 3 THEN
        UPDATE product_reviews 
        SET content = nl_neutral[1 + (review_idx % array_length(nl_neutral, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSE
        UPDATE product_reviews 
        SET content = nl_negative[1 + (review_idx % array_length(nl_negative, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      END IF;
      
    ELSIF review_record.language = 'de' THEN
      IF review_record.rating >= 4 THEN
        UPDATE product_reviews 
        SET content = de_positive[1 + (review_idx % array_length(de_positive, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSIF review_record.rating = 3 THEN
        UPDATE product_reviews 
        SET content = de_neutral[1 + (review_idx % array_length(de_neutral, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSE
        UPDATE product_reviews 
        SET content = de_negative[1 + (review_idx % array_length(de_negative, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      END IF;
      
    ELSIF review_record.language = 'en' THEN
      IF review_record.rating >= 4 THEN
        UPDATE product_reviews 
        SET content = en_positive[1 + (review_idx % array_length(en_positive, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSIF review_record.rating = 3 THEN
        UPDATE product_reviews 
        SET content = en_neutral[1 + (review_idx % array_length(en_neutral, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSE
        UPDATE product_reviews 
        SET content = en_negative[1 + (review_idx % array_length(en_negative, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      END IF;
      
    ELSIF review_record.language = 'fr' THEN
      IF review_record.rating >= 4 THEN
        UPDATE product_reviews 
        SET content = fr_positive[1 + (review_idx % array_length(fr_positive, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSIF review_record.rating = 3 THEN
        UPDATE product_reviews 
        SET content = fr_neutral[1 + (review_idx % array_length(fr_neutral, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      ELSE
        UPDATE product_reviews 
        SET content = fr_negative[1 + (review_idx % array_length(fr_negative, 1))],
            updated_at = now()
        WHERE id = review_record.id;
      END IF;
    END IF;
  END LOOP;
  
  RAISE NOTICE 'Updated % short reviews with realistic content', review_idx;
END $$;
