/*
# LocalLift AI — Fix demo data foreign key violation

1. Schema changes (non-destructive)
- `businesses.user_id` and `catalog_items.user_id` become NULLABLE. Real users
  still get user_id automatically via the existing `DEFAULT auth.uid()`, and
  RLS still scopes every write. Demo rows (is_demo = true) now store NULL
  instead of a fake uuid, which was breaking the foreign key to auth.users.

2. Function changes
- `seed_demo_data()` updated to insert demo businesses and catalog items with
  user_id = NULL. Still idempotent.
*/
ALTER TABLE public.businesses ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.catalog_items ALTER COLUMN user_id DROP NOT NULL;

CREATE OR REPLACE FUNCTION public.seed_demo_data()
RETURNS void
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  b_food uuid;
  b_tailor uuid;
  b_veg uuid;
  b_elec uuid;
  d int;
BEGIN
  IF (SELECT count(*) FROM public.businesses WHERE is_demo = true) > 0 THEN
    RETURN;
  END IF;

  INSERT INTO public.businesses (user_id, name, category, description_en, description_te,
    products_text, services_text, prices_text, opening_hours, address, city, pincode,
    phone, whatsapp, highlights, is_published, is_demo)
  VALUES (NULL, 'Sri Lakshmi Tiffins', 'Food & Tiffin',
    'Family-run tiffin stall serving hot South Indian breakfast and evening snacks near the bus stand. Fresh food made daily with homemade batters.',
    'బస్సు స్టాండ్ సమీపంలో ఉదయం భోజనం మరియు సాయంత్రం స్నాక్స్ అందించే కుటుంబ టిఫిన్ స్టాల్. ప్రతిరోజూ తాజా పిండితో ఇంటి రుచి.',
    'Idli (2 pc), Dosa, Poori, Upma, Filter coffee',
    '', 'Idli ₹20, Dosa ₹30, Poori ₹25, Coffee ₹15', '6:00 AM to 11:00 AM, 4:00 PM to 8:00 PM',
    'Shop 4, Bus Stand Road', 'Vijayawada', '520001', '+919876543210', '+919876543210',
    '["Homemade batters daily","Family-run since 2015","Pure veg"]'::jsonb, true, true)
  RETURNING id INTO b_food;

  INSERT INTO public.businesses (user_id, name, category, description_en, description_te,
    products_text, services_text, prices_text, opening_hours, address, city, pincode,
    phone, whatsapp, highlights, is_published, is_demo)
  VALUES (NULL, 'Local Tailoring Services', 'Tailoring',
    'Blouse, shirt and pant stitching with same-day alteration service. Over 10 years of handwork experience.',
    'బ్లౌజ్, షర్ట్ మరియు ప్యాంటు కుట్టు పనులు, అదే రోజు మార్పులు. 10 సంవత్సరాల అనుభవం.',
    '', 'Blouse stitching, Shirt stitching, Pant stitching, Alterations',
    'Blouse ₹250, Shirt ₹350, Pant ₹400, Alterations from ₹80', '9:00 AM to 8:00 PM, closed Sundays',
    '12, Gandhi Bazaar Lane', 'Warangal', '506002', '+919812345678', '+919812345678',
    '["Same-day alteration","10+ years experience"]'::jsonb, true, true)
  RETURNING id INTO b_tailor;

  INSERT INTO public.businesses (user_id, name, category, description_en, description_te,
    products_text, services_text, prices_text, opening_hours, address, city, pincode,
    phone, whatsapp, highlights, is_published, is_demo)
  VALUES (NULL, 'Fresh Vegetable Stall', 'Vegetables',
    'Daily farm-fresh vegetables and leafy greens at the morning market. Honest prices, seasonal produce.',
    'ఉదయం మార్కెట్‌లో రోజువారీ పంటకోసం తాజా కూరగాయలు మరియు ఆకుకూరలు. న్యాయమైన ధరలు.',
    'Tomato, Onion, Potato, Leafy greens, Seasonal vegetables',
    '', 'From ₹20 per kg', '5:30 AM to 12:00 PM',
    'Rythu Bazaar, Stall 22', 'Guntur', '522004', '+919701234567', '+919701234567',
    '["Farm fresh daily","Honest weighing"]'::jsonb, true, true)
  RETURNING id INTO b_veg;

  INSERT INTO public.businesses (user_id, name, category, description_en, description_te,
    products_text, services_text, prices_text, opening_hours, address, city, pincode,
    phone, whatsapp, highlights, is_published, is_demo)
  VALUES (NULL, 'Home Electrical Services', 'Electrical & Repair',
    'Certified electrician for home wiring, fan and light repairs, inverter installation. Same-day visits.',
    'ఇంటి వైరింగ్, ఫ్యాన్ మరియు లైట్ రిపేర్లు, ఇన్వర్టర్ ఇన్‌స్టాలేషన్ కోసం ధృవీకరించబడిన ఎలక్ట్రీషియన్.',
    '', 'House wiring, Fan repair, Light fitting, Inverter installation',
    'Visit ₹150 + parts, Wiring per point ₹350', '8:00 AM to 7:00 PM, all days',
    'Mobile service — Kukatpally area', 'Hyderabad', '500072', '+919847123456', '+919847123456',
    '["Certified electrician","Same-day visits"]'::jsonb, true, true)
  RETURNING id INTO b_elec;

  INSERT INTO public.catalog_items (business_id, user_id, name, description, price, category, item_type, sort_order, is_demo) VALUES
    (b_food, NULL, 'Idli (2 pieces)', 'Steamed rice cakes with chutney and sambar', '₹20', 'Breakfast', 'product', 1, true),
    (b_food, NULL, 'Plain Dosa', 'Crisp rice-and-lentil crepe, ghee optional', '₹30', 'Breakfast', 'product', 2, true),
    (b_food, NULL, 'Poori (3 pc)', 'Puffed wheat bread with potato masala', '₹25', 'Breakfast', 'product', 3, true),
    (b_food, NULL, 'Filter Coffee', 'Traditional South Indian filter coffee', '₹15', 'Drinks', 'product', 4, true),
    (b_tailor, NULL, 'Blouse stitching', 'Custom-fit blouse, lining included', '₹250', 'Stitching', 'service', 1, true),
    (b_tailor, NULL, 'Shirt stitching', 'Formal and casual shirts from your fabric', '₹350', 'Stitching', 'service', 2, true),
    (b_veg, NULL, 'Tomato', 'Firm ripe tomatoes, 1 kg', '₹30 / kg', 'Vegetables', 'product', 1, true),
    (b_veg, NULL, 'Leafy greens bundle', 'Palak, methi or amaranth, cleaned', '₹15', 'Greens', 'product', 2, true),
    (b_elec, NULL, 'House wiring visit', 'Inspection and minor fixes during one visit', '₹150 + parts', 'Visits', 'service', 1, true),
    (b_elec, NULL, 'Inverter installation', 'Safe mounting and connection for home inverters', '₹500', 'Installation', 'service', 2, true);

  FOR d IN 1..90 LOOP
    INSERT INTO public.analytics_events (business_id, event_type, is_demo, created_at)
    SELECT b_food, 'profile_view', true, now() - (d || ' days')::interval
    WHERE random() < 0.8;
    INSERT INTO public.analytics_events (business_id, event_type, is_demo, created_at)
    SELECT b_food, x.etype, true, now() - (d || ' days')::interval
    FROM (VALUES ('qr_scan'), ('whatsapp_click'), ('call_click')) AS x(etype)
    WHERE random() < 0.25;
    INSERT INTO public.analytics_events (business_id, event_type, is_demo, created_at)
    SELECT b_tailor, 'profile_view', true, now() - (d || ' days')::interval
    WHERE random() < 0.5;
    INSERT INTO public.analytics_events (business_id, event_type, is_demo, created_at)
    SELECT b_veg, 'profile_view', true, now() - (d || ' days')::interval
    WHERE random() < 0.5;
    INSERT INTO public.analytics_events (business_id, event_type, is_demo, created_at)
    SELECT b_elec, 'profile_view', true, now() - (d || ' days')::interval
    WHERE random() < 0.4;
  END LOOP;
END;
$$;
