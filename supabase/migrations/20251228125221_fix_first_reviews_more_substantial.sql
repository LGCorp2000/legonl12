/*
  # Fix First Reviews - More Substantial
  
  Updates the first 30 reviews to be longer and more varied.
*/

DO $$
DECLARE
  review_record RECORD;
  review_idx INTEGER := 0;
  new_content TEXT;
  new_title TEXT;
  
  nl_reviews TEXT[][] := ARRAY[
    ARRAY['Hele fijne aankoop', 'Mijn zoon zeurt al maanden om LEGO en deze set was precies wat hij wilde. Samen gebouwd op zondagmiddag, duurde zo''n 3 uur. De kwaliteit is top en alles paste perfect. Zou zeker weer hier bestellen.'],
    ARRAY['Super tevreden', 'Besteld op maandag, woensdag al in huis. De doos was netjes verpakt met bubbeltjesplastic. We hebben hem afgelopen weekend gebouwd en hij staat nu trots in de woonkamer.'],
    ARRAY['Aanrader voor iedereen', 'Dit is al onze 4e bestelling hier. Prijzen zijn goed vergeleken met andere winkels en de levering is altijd snel. Deze set was voor de verjaardag van onze dochter en ze was door het dolle heen.'],
    ARRAY['Mooie set, blij mee', 'Gekocht als sinterklaascadeau. De kinderen hebben hem samen gebouwd, alleen bij de lastige stukjes moest ik even helpen. Nu speelt de hele familie ermee, leuk om te zien.'],
    ARRAY['Precies wat ik zocht', 'Als verzamelaar let ik altijd goed op de staat van de doos. Deze was perfect, geen deuken of beschadigingen. De set zelf is prachtig, een van de mooiste in mijn collectie.'],
    ARRAY['Goede ervaring', 'Eerste keer dat ik hier bestel en het ging allemaal vlot. Betaald via iDeal, bevestiging binnen 5 minuten, tracking code de volgende dag. Set was compleet en handleiding zat er dubbel bij.'],
    ARRAY['Top kwaliteit', 'Mijn dochter van 9 heeft hem bijna helemaal zelf gebouwd. Alleen de dakconstructie was wat lastig, daar heb ik even geholpen. Ze is er super blij mee en speelt er elke dag mee.'],
    ARRAY['Fijne webshop', 'Vergeleken met de officiele LEGO store een stuk voordeliger en snellere levering. De set is precies hetzelfde, echte LEGO kwaliteit. Volgende keer bestel ik hier weer.'],
    ARRAY['Heel blij', 'Cadeau voor mezelf, dat mag ook af en toe toch? Het bouwen was heerlijk ontspannend na een drukke werkweek. Nu staat ie op mijn bureau en krijg ik regelmatig complimenten.'],
    ARRAY['Prima service', 'Had een vraag over de levertijd en kreeg binnen een uur antwoord. Uiteindelijk was het pakket er zelfs een dag eerder dan verwacht. Set is mooi en compleet, niks op aan te merken.'],
    ARRAY['Fantastisch cadeau', 'Besteld voor de verjaardag van mijn neefje. Hij is 8 en kon het grotendeels zelf, alleen de kleine steentjes waren soms lastig te vinden. De minifiguurtjes zijn echt gaaf.'],
    ARRAY['Dikke aanrader', 'Al jaren LEGO fan en dit is een van de betere sets. De details zijn geweldig, vooral aan de achterkant die je normaal niet ziet. Blij dat ik hem gekocht heb.'],
    ARRAY['Goed verpakt', 'De doos zat in een stevige verzendverpakking met opvulmateriaal. Niks beschadigd, alles compleet. Het bouwen zelf duurde ongeveer 4 uur maar dat is juist het leuke eraan.'],
    ARRAY['Leuk weekendproject', 'Samen met mijn vrouw gebouwd terwijl de kinderen naar opa en oma waren. Was echt gezellig en het resultaat mag er zijn. Staat nu mooi in de vitrinekast.'],
    ARRAY['Snelle levering', 'Dinsdag besteld, donderdag bezorgd door PostNL. Goed ingepakt en de set zelf is prachtig. Mijn zoon is er al dagen mee bezig, mooi om te zien hoe geconcentreerd hij erbij zit.']
  ];

  de_reviews TEXT[][] := ARRAY[
    ARRAY['Sehr zufrieden', 'Mein Sohn hat monatelang von diesem Set getraumt. Zusammen am Sonntagmittag gebaut, hat etwa 3 Stunden gedauert. Die Qualitat ist top und alles passte perfekt.'],
    ARRAY['Super Erfahrung', 'Montag bestellt, Mittwoch schon da. Die Box war sauber verpackt mit Luftpolsterfolie. Am Wochenende gebaut und jetzt steht er stolz im Wohnzimmer.'],
    ARRAY['Empfehlenswert', 'Das ist schon unsere 4. Bestellung hier. Preise sind gut verglichen mit anderen Shops und die Lieferung ist immer schnell. Dieses Set war fur den Geburtstag unserer Tochter.'],
    ARRAY['Schones Set', 'Als Nikolausgeschenk gekauft. Die Kinder haben es zusammen gebaut, nur bei den schwierigen Teilen musste ich helfen. Jetzt spielt die ganze Familie damit.'],
    ARRAY['Genau richtig', 'Als Sammler achte ich immer auf den Zustand der Box. Diese war perfekt, keine Dellen oder Beschadigungen. Das Set selbst ist wunderschon.'],
    ARRAY['Gute Erfahrung', 'Erste Bestellung hier und alles lief glatt. Per PayPal bezahlt, Bestatigung in 5 Minuten, Trackingnummer am nachsten Tag.'],
    ARRAY['Top Qualitat', 'Meine 9-jahrige Tochter hat es fast komplett alleine gebaut. Nur das Dach war etwas knifflig. Sie ist super glucklich damit.'],
    ARRAY['Toller Shop', 'Gunstiger als im offiziellen LEGO Store und schnellere Lieferung. Das Set ist genau gleich, echte LEGO Qualitat.']
  ];

  en_reviews TEXT[][] := ARRAY[
    ARRAY['Really happy with this', 'My son has been asking for LEGO for months and this set was exactly what he wanted. Built it together on Sunday afternoon, took about 3 hours. Quality is great and everything fit perfectly.'],
    ARRAY['Super satisfied', 'Ordered Monday, arrived Wednesday. Box was nicely packed with bubble wrap. Built it last weekend and now it''s proudly displayed in the living room.'],
    ARRAY['Highly recommend', 'This is our 4th order here. Prices are good compared to other stores and delivery is always fast. This set was for our daughter''s birthday and she absolutely loved it.'],
    ARRAY['Great set', 'Bought as a Christmas gift. The kids built it together, I only helped with the tricky parts. Now the whole family plays with it.'],
    ARRAY['Exactly what I wanted', 'As a collector I always check the box condition carefully. This one was perfect, no dents or damage. The set itself is beautiful, one of the best in my collection.'],
    ARRAY['Good experience', 'First time ordering here and everything went smoothly. Paid via PayPal, got confirmation in 5 minutes, tracking number next day. Set was complete.'],
    ARRAY['Top quality', 'My 9 year old daughter built most of it herself. Only the roof was a bit tricky so I helped with that. She''s super happy and plays with it every day.'],
    ARRAY['Great shop', 'Cheaper than the official LEGO store and faster delivery. Set is exactly the same, real LEGO quality. Will definitely order here again.']
  ];

  fr_reviews TEXT[][] := ARRAY[
    ARRAY['Tres content', 'Mon fils demandait ce LEGO depuis des mois. Construit ensemble dimanche apres-midi, ca a pris environ 3 heures. La qualite est top et tout s''emboitait parfaitement.'],
    ARRAY['Super satisfait', 'Commande lundi, livre mercredi. La boite etait bien emballee avec du papier bulle. Construit ce weekend, maintenant il trone dans le salon.'],
    ARRAY['Je recommande', 'C''est notre 4eme commande ici. Les prix sont bons compares aux autres magasins et la livraison est toujours rapide. Ce set etait pour l''anniversaire de notre fille.'],
    ARRAY['Beau set', 'Achete comme cadeau de Noel. Les enfants l''ont construit ensemble, j''ai juste aide pour les parties difficiles. Maintenant toute la famille joue avec.'],
    ARRAY['Exactement ce que je voulais', 'En tant que collectionneur je verifie toujours l''etat de la boite. Celle-ci etait parfaite, pas de bosses. Le set lui-meme est magnifique.'],
    ARRAY['Bonne experience', 'Premiere commande ici et tout s''est bien passe. Paye par PayPal, confirmation en 5 minutes, numero de suivi le lendemain.'],
    ARRAY['Qualite top', 'Ma fille de 9 ans l''a presque entierement construit seule. Juste le toit etait un peu difficile. Elle est super contente.'],
    ARRAY['Super boutique', 'Moins cher que le magasin LEGO officiel et livraison plus rapide. Le set est exactement pareil, vraie qualite LEGO.']
  ];

  lang TEXT;
  arr_idx INTEGER;
  
BEGIN
  FOR review_record IN
    SELECT id, language
    FROM product_reviews
    WHERE status = 'approved'
    ORDER BY created_at DESC
    LIMIT 30
  LOOP
    review_idx := review_idx + 1;
    lang := COALESCE(review_record.language, 'en');
    
    IF lang = 'nl' THEN
      arr_idx := 1 + ((review_idx - 1) % 15);
      new_title := nl_reviews[arr_idx][1];
      new_content := nl_reviews[arr_idx][2];
    ELSIF lang = 'de' THEN
      arr_idx := 1 + ((review_idx - 1) % 8);
      new_title := de_reviews[arr_idx][1];
      new_content := de_reviews[arr_idx][2];
    ELSIF lang = 'fr' THEN
      arr_idx := 1 + ((review_idx - 1) % 8);
      new_title := fr_reviews[arr_idx][1];
      new_content := fr_reviews[arr_idx][2];
    ELSE
      arr_idx := 1 + ((review_idx - 1) % 8);
      new_title := en_reviews[arr_idx][1];
      new_content := en_reviews[arr_idx][2];
    END IF;
    
    UPDATE product_reviews 
    SET title = new_title,
        content = new_content,
        updated_at = now()
    WHERE id = review_record.id;
  END LOOP;
END $$;
