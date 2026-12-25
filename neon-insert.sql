INSERT INTO public.referral (
  company,
  title,
  amount,
  description,
  instructions,
  offer_url
)
SELECT seed.company, seed.title, seed.amount, seed.description, seed.instructions, seed.offer_url
FROM (
  VALUES
    ('Example Company', 'Welcome offer', 10, 'A discount for first-time customers', 'Use code WELCOME10 at checkout.', 'https://example.com/offers/welcome'),
    ('Example Company', 'Friend referral', 15, 'A reward for referring a friend', 'Share your referral code with a friend.', 'https://example.com/offers/friend'),
    ('Example Company', 'Community offer', 20, 'A special offer for community members', 'Use code COMMUNITY20 at checkout.', 'https://example.com/offers/community')
) AS seed(company, title, amount, description, instructions, offer_url)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.referral AS r
  WHERE r.company = seed.company
    AND r.title = seed.title
);

INSERT INTO public.referral_code (referral_id, user_id, code)
SELECT r.referral_id, '3461851a-af73-4b2f-91a4-bec7b7208cd4', 'PAUL-WELCOME10'
FROM public.referral AS r
WHERE r.company = 'Example Company'
  AND r.title = 'Welcome offer'
ON CONFLICT (code) DO NOTHING;
