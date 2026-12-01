/* Shared sample data for the client page (Client 360 view). Load after component/modals.js.
   Replace each array with an API call later, e.g. GET /api/clients/{id}/campaigns */
(function () {
  const A = window.AdDesk, cr = (t, s) => ({ t, s });
  const P = (id, name, client, type, unit, price, offer, status, updated, creatives = [], recent = false) =>
    ({ id, name, client, type, unit, price, offer, status, updated, creatives, recent, history: [[updated, 'Added at ₹' + (offer || price).toLocaleString('en-IN'), 'Riya Shah']] });
  const C = (id, name, client, platform, objective, budget, spent, leads, start, end, status) => ({ id, name, client, platform, objective, budget, spent, leads, start, end, status });
  const K = (title, client, format, v, campaign, status, days = 0) => ({ title, client, format, v, campaign, status, days });
  const W = 'Waiting for approval', CH = 'Changes requested';
  /* Communication timeline: one row per interaction. type = Meeting | WhatsApp | Email | Feedback | Requirement change | Approval | Commitment.
     via = channel for the non-channel types, dir = in (client to us) | out (us to client), change = "what changed" text, due/done = commitments. */
  const M = (id, client, type, via, date, title, detail, by, dir = '', o = {}) => ({ id, client, type, via, date, title, detail, by, dir, change: '', due: '', done: false, ...o });
  A.data = {
    products: [
      P(1, 'Cold Coffee', 'Urban Brew Café', 'Product', 'per glass', 160, 0, 'Active', '1 hr ago', [cr('Offer banner', 'out'), cr('Menu story', 'ok')], true),
      P(2, 'Iced Latte', 'Urban Brew Café', 'Product', 'per glass', 210, 0, 'Active', '2 Sep', [cr('Menu story', 'ok')]),
      P(3, 'Brownie', 'Urban Brew Café', 'Product', 'per piece', 120, 99, 'Active', '10 Nov'),
      P(4, 'Silk Saree Collection', 'Sharma Garments', 'Product', 'per piece', 4999, 3499, 'Active', '9 Nov', [cr('Diwali carousel', 'ok'), cr('Festive reel', 'ok')]),
      P(5, 'Cotton Kurta Set', 'Sharma Garments', 'Product', 'per set', 1499, 0, 'Active', '12 Mar 2025'),
      P(6, 'Gold Coin 5 g', 'Kapoor Jewellers', 'Product', 'per coin', 38500, 0, 'Active', '15 Nov', [], true),
      P(7, 'Annual Membership', 'FitZone Gym', 'Package', 'per year', 14999, 11999, 'Active', '5 Nov', [cr('Membership reel', 'ok')]),
      P(8, 'Monthly Membership', 'FitZone Gym', 'Package', 'per month', 1499, 0, 'Inactive', '1 Aug'),
      P(9, 'Bridal Makeup Package', 'Glow Salon', 'Package', 'per booking', 24999, 0, 'Active', '1 Nov', [cr('Bridal reel', 'ok')]),
      P(10, 'Board Exam Crash Course', 'EduSpark Classes', 'Service', 'per batch', 10500, 0, 'Active', 'Yesterday', [cr('Batch fee banner', 'out')], true),
      P(11, 'Exchange Bonus', 'Zenith Motors', 'Offer', 'per car', 40000, 0, 'Active', '3 hrs ago', [cr('Exchange offer banner', 'out'), cr('Showroom video', 'wait')], true),
      P(12, '3-Seater Sofa', 'Nest Interiors', 'Product', 'per piece', 32000, 25600, 'Active', '14 Nov', [cr('Sofa offer banner', 'chg')]),
      P(13, 'Fresh Veg Box', 'Green Basket', 'Product', 'per box', 399, 349, 'Active', '10 Nov', [cr('Display banner', 'ok')]),
      P(14, 'Teeth Cleaning', 'Bright Smiles Dental', 'Service', 'per visit', 1200, 999, 'Active', '8 Nov', [cr('Camp poster', 'ok')]),
      P(15, 'City Cycle', 'Pune Pedal Cycles', 'Product', 'per piece', 8999, 0, 'Inactive', '31 Jul'),
    ],
    campaigns: [
      C(1, 'Diwali Sale 2026', 'Sharma Garments', 'Meta + Google', 'Sales', 250000, 198400, 612, '2026-10-20', '2026-11-20', 'Active'),
      C(2, 'Dhanteras Gold Offer', 'Kapoor Jewellers', 'Meta', 'Leads', 180000, 148000, 296, '2026-10-25', '2026-11-10', 'Completed'),
      C(3, 'Cold Coffee Offer', 'Urban Brew Café', 'Meta', 'Traffic', 90000, 61200, 120, '2026-11-01', '2026-11-30', 'Active'),
      C(4, 'Membership Drive', 'FitZone Gym', 'Meta', 'Leads', 120000, 96000, 541, '2026-11-05', '2026-11-30', 'Paused'),
      C(5, 'Bridal Package', 'Glow Salon', 'Meta', 'Leads', 80000, 73600, 377, '2026-11-01', '2026-11-25', 'Active'),
      C(6, 'Fresh Veg Weekend', 'Green Basket', 'Google Ads', 'Traffic', 70000, 40100, 301, '2026-11-10', '2026-12-10', 'Active'),
      C(7, 'Dental Checkup Camp', 'Bright Smiles Dental', 'Meta', 'Leads', 45000, 0, 0, '2026-11-25', '2026-12-15', 'Scheduled'),
      C(8, 'Winter Collection', 'Nest Interiors', 'Meta + Google', 'Sales', 160000, 0, 0, '2026-12-01', '2026-12-31', 'Pending approval'),
      C(9, 'Exam Prep Batch', 'EduSpark Classes', 'Google Ads', 'Leads', 55000, 0, 0, '2026-12-05', '2027-01-05', 'Draft'),
      C(10, 'Year-end Car Fest', 'Zenith Motors', 'Meta + Google', 'Awareness', 200000, 0, 0, '2026-12-10', '2026-12-31', 'Draft'),
      C(11, 'Monsoon Cycle Sale', 'Pune Pedal Cycles', 'Meta', 'Sales', 40000, 40000, 98, '2026-07-01', '2026-07-31', 'Completed'),
      C(12, 'Healthy Tiffin Launch', 'Royal Tiffin', 'Meta', 'Awareness', 30000, 29500, 76, '2026-08-01', '2026-08-20', 'Completed'),
    ],
    creatives: [
      K('Diwali carousel', 'Sharma Garments', 'Carousel', 3, 'Diwali Sale 2026', 'Approved'), K('Festive reel', 'Sharma Garments', 'Video', 2, 'Diwali Sale 2026', 'Approved'),
      K('Offer banner', 'Urban Brew Café', 'Image', 2, 'Cold Coffee Offer', 'Outdated'), K('Menu story', 'Urban Brew Café', 'Image', 1, 'Cold Coffee Offer', 'Approved'),
      K('Winter lookbook', 'Nest Interiors', 'Carousel', 1, 'Winter Collection', W, 3), K('Sofa offer banner', 'Nest Interiors', 'Image', 2, 'Winter Collection', CH, 1),
      K('Showroom video', 'Zenith Motors', 'Video', 1, 'Year-end Car Fest', W, 1), K('Exchange offer banner', 'Zenith Motors', 'Image', 1, 'Year-end Car Fest', 'Outdated'),
      K('Batch fee banner', 'EduSpark Classes', 'Image', 1, 'Exam Prep Batch', 'Outdated'), K('Membership reel', 'FitZone Gym', 'Video', 1, 'Membership Drive', 'Approved'),
      K('Bridal reel', 'Glow Salon', 'Video', 2, 'Bridal Package', 'Approved'), K('Wedding teaser', 'Kapoor Jewellers', 'Image', 1, '', 'Draft'),
      K('Savings scheme post', 'Heritage Patsanstha', 'Image', 2, '', 'Approved'), K('Notice board post', 'Heritage Patsanstha', 'Image', 1, '', W, 2),
    ],
    comms: [
      M(1, 'Sharma Garments', 'Requirement change', 'WhatsApp', '2026-11-15', 'Client wants a higher campaign budget', 'Rakesh Sharma messaged that Diwali sales are strong and asked to increase the budget for the last week of the sale. Agreed to confirm the new daily spend by Monday.', 'Riya Shah', 'in', { change: 'Diwali Sale 2026 budget: ₹2,50,000 → ₹3,00,000' }),
      M(2, 'Sharma Garments', 'Commitment', 'WhatsApp', '2026-11-15', 'Share revised daily spend plan', 'We promised to send the revised daily spend split for Meta and Google before the budget goes live.', 'Riya Shah', 'out', { due: '2026-11-17', done: false }),
      M(3, 'Sharma Garments', 'Meeting', '', '2026-11-12', 'Mid-campaign review call', 'Reviewed 612 leads so far. Client is happy with lead quality from Meta. Asked for more carousel creatives focused on silk sarees.', 'Riya Shah', '', { }),
      M(4, 'Sharma Garments', 'Approval', 'Email', '2026-11-08', 'Festive reel v2 approved', 'Rakesh Sharma approved Festive reel v2 by email. Go-live scheduled for 9 Nov.', 'Priya Menon', 'in'),
      M(5, 'Sharma Garments', 'Feedback', 'Meeting', '2026-11-05', 'Positive feedback on Diwali creatives', 'Client said footfall in the store has gone up since the Diwali carousel started. Wants the same style for the wedding season.', 'Riya Shah', 'in'),
      M(6, 'Sharma Garments', 'Email', '', '2026-10-18', 'Diwali Sale 2026 plan sent', 'Sent the campaign plan, creative calendar and budget split. Client replied with minor changes to the offer text.', 'Riya Shah', 'out'),
      M(7, 'Sharma Garments', 'Meeting', '', '2026-10-10', 'Kick-off for Diwali campaign', 'In-person meeting at the store. Agreed on goals: 500 leads and 40 sales from Meta and Google.', 'Riya Shah', ''),
      M(30, 'Sharma Garments', 'WhatsApp', '', '2026-11-17', 'Asked for latest lead sheet', 'Rakesh Sharma asked for the lead list from the last 3 days so the store team can call them. Shared the sheet on the same chat.', 'Riya Shah', 'in'),
      M(31, 'Sharma Garments', 'WhatsApp', '', '2026-10-28', 'Store timing change for ads', 'Client asked to show "open till 10 pm" in the ad text during Diwali week.', 'Riya Shah', 'in'),
      M(8, 'Urban Brew Café', 'Requirement change', 'Call', '2026-11-14', 'Shift focus from Cold Coffee to Brownie', 'Vikram Nair asked to promote the Brownie offer instead of Cold Coffee for the weekend.', 'Neha Rao', 'in', { change: 'Weekend focus product: Cold Coffee → Brownie (₹99 offer)' }),
      M(9, 'Urban Brew Café', 'Commitment', 'Call', '2026-11-14', 'Replace weekend banner with Brownie offer', 'Designer to prepare a new banner and send it for approval.', 'Neha Rao', 'out', { due: '2026-11-16', done: true }),
      M(10, 'Urban Brew Café', 'WhatsApp', '', '2026-11-10', 'Asked for sales numbers', 'Client asked how many walk-ins came from the Cold Coffee ad. Shared the lead report screenshot.', 'Neha Rao', 'in'),
      M(11, 'Urban Brew Café', 'Feedback', 'WhatsApp', '2026-11-03', 'Menu story needs bigger price text', 'Client felt the price on the menu story is too small to read on mobile.', 'Neha Rao', 'in'),
      M(12, 'Kapoor Jewellers', 'Meeting', '', '2026-11-12', 'Dhanteras campaign wrap-up', 'Reviewed results of Dhanteras Gold Offer: 296 leads, 3 high-value sales. Client wants to plan a wedding season campaign.', 'Kabir Jain', ''),
      M(13, 'Kapoor Jewellers', 'Commitment', 'Meeting', '2026-11-12', 'Send wedding season proposal', 'We committed to share a proposal with budget and creative plan within one week.', 'Kabir Jain', 'out', { due: '2026-11-19', done: false }),
      M(14, 'Kapoor Jewellers', 'Approval', 'WhatsApp', '2026-10-24', 'Gold coin offer creative approved', 'Anita Kapoor approved the Dhanteras creatives on WhatsApp after one text change.', 'Kabir Jain', 'in'),
      M(15, 'FitZone Gym', 'Email', '', '2026-11-16', 'Meta token expired: reconnect request', 'Emailed Sandeep Patil with steps to log in again so ads can resume.', 'Rohan Gupta', 'out'),
      M(16, 'FitZone Gym', 'Commitment', 'Email', '2026-11-16', 'Client to reconnect Meta account', 'Client promised to reconnect the Meta account by Wednesday. Membership Drive stays paused until then.', 'Rohan Gupta', 'in', { due: '2026-11-17', done: false }),
      M(17, 'FitZone Gym', 'Feedback', 'Meeting', '2026-11-06', 'Leads are good but call-backs are slow', 'Client said the front desk is not able to call back all leads on the same day. Asked for a daily lead list on WhatsApp.', 'Riya Shah', 'in'),
      M(18, 'Glow Salon', 'Approval', 'WhatsApp', '2026-11-13', 'Bridal reel v2 approved', 'Pooja Desai approved the reel and asked to keep it live until 25 Nov.', 'Neha Rao', 'in'),
      M(19, 'Glow Salon', 'Requirement change', 'WhatsApp', '2026-11-09', 'Add a free trial look offer', 'Client wants a free bridal trial look included in the package message.', 'Neha Rao', 'in', { change: 'Bridal package offer: added "free trial look"' }),
      M(20, 'Nest Interiors', 'Feedback', 'Email', '2026-11-17', 'Sofa banner: show the offer price larger', 'Karan Malhotra requested changes on the sofa offer banner. Designer has been informed.', 'Kabir Jain', 'in'),
      M(21, 'Nest Interiors', 'Meeting', '', '2026-11-11', 'Winter Collection planning', 'Planned the Dec campaign with a ₹1.6L budget. Waiting for Google Ads access.', 'Kabir Jain', ''),
      M(22, 'Nest Interiors', 'Commitment', 'Meeting', '2026-11-11', 'Client to give Google Ads access', 'Client agreed to link their Google Ads account to our manager account.', 'Kabir Jain', 'in', { due: '2026-11-15', done: false }),
      M(23, 'Zenith Motors', 'Requirement change', 'Meeting', '2026-11-16', 'Exchange bonus changed to ₹40,000', 'Rohit Bhosale informed us that the exchange bonus has been revised. All creatives with the old amount must be updated.', 'Neha Rao', 'in', { change: 'Exchange bonus: ₹30,000 → ₹40,000' }),
      M(24, 'Zenith Motors', 'Approval', 'Email', '2026-11-14', 'Showroom video sent for approval', 'Sent Showroom video v1. Waiting for the client to approve.', 'Priya Menon', 'out'),
      M(25, 'EduSpark Classes', 'Email', '', '2026-11-17', 'Batch fee updated to ₹10,500', 'Priya Kulkarni mailed the new batch fee. Banner needs an update.', 'Riya Shah', 'in'),
      M(26, 'EduSpark Classes', 'Commitment', 'Email', '2026-11-17', 'Share revised banner by Friday', 'We committed to share the revised batch fee banner for approval.', 'Riya Shah', 'out', { due: '2026-11-20', done: false }),
      M(27, 'Green Basket', 'WhatsApp', '', '2026-11-09', 'Weekend delivery slots', 'Client asked to mention the Sunday delivery slot in the Google ad text.', 'Kabir Jain', 'in'),
      M(28, 'Bright Smiles Dental', 'Meeting', '', '2026-11-10', 'Dental camp campaign discussion', 'Agreed on a ₹45,000 budget for the checkup camp. Client will share the doctor photos.', 'Riya Shah', ''),
      M(29, 'Heritage Patsanstha', 'Approval', 'WhatsApp', '2026-11-14', 'Savings scheme post approved', 'Suresh Kale approved the savings scheme post. The notice board post is still waiting for his approval.', 'Kabir Jain', 'in'),
    ],
    leads: [
      ['Aditi Verma', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'New', 'Hot', '', 12000, '2026-11-18'], ['Rahul Deshmukh', 'Sharma Garments', 'Diwali Sale 2026', 'Google Ads', 'Contacted', 'Warm', 'Riya Shah', 8500, '2026-11-16'],
      ['Meena Joshi', 'Sharma Garments', 'Diwali Sale 2026', 'Meta Lead Ad', 'Won', 'Hot', 'Riya Shah', 15000, '2026-11-02'], ['Sunita Rao', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Qualified', 'Hot', 'Neha Rao', 25000, '2026-11-14'],
      ['Divya Iyer', 'Glow Salon', 'Bridal Package', 'Meta Lead Ad', 'Contacted', 'Hot', 'Neha Rao', 24999, '2026-11-17'], ['Mohit Jain', 'FitZone Gym', 'Membership Drive', 'Meta Lead Ad', 'New', 'Warm', '', 11999, '2026-11-18'],
      ['Kavita Patil', 'FitZone Gym', 'Membership Drive', 'Meta Lead Ad', 'Contacted', 'Cold', 'Kabir Jain', 11999, '2026-11-12'], ['Amit Shah', 'Urban Brew Café', 'Cold Coffee Offer', 'Website', 'Won', 'Warm', 'Neha Rao', 4500, '2026-11-05'],
      ['Karan Singh', 'Urban Brew Café', 'Cold Coffee Offer', 'Meta Lead Ad', 'Contacted', 'Cold', 'Riya Shah', 800, '2026-11-15'], ['Neha Kulkarni', 'Nest Interiors', 'Winter Collection', 'Website', 'Qualified', 'Hot', 'Kabir Jain', 32000, '2026-11-15'],
      ['Isha Malhotra', 'Nest Interiors', 'Winter Collection', 'Meta Lead Ad', 'New', 'Cold', '', 25600, '2026-11-18'], ['Rohan Mehta', 'Zenith Motors', 'Year-end Car Fest', 'Google Ads', 'New', 'Hot', '', 600000, '2026-11-18'],
      ['Tushar Bhosale', 'Zenith Motors', 'Year-end Car Fest', 'Manual', 'Qualified', 'Warm', 'Neha Rao', 450000, '2026-11-16'], ['Pooja Nair', 'Bright Smiles Dental', 'Dental Checkup Camp', 'Meta Lead Ad', 'New', 'Warm', 'Riya Shah', 3000, '2026-11-17'],
      ['Sanjay Gupta', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Manual', 'Won', 'Hot', 'Kabir Jain', 76000, '2026-10-28'], ['Arjun Kapoor', 'Kapoor Jewellers', 'Dhanteras Gold Offer', 'Meta Lead Ad', 'Lost', 'Cold', 'Kabir Jain', 38500, '2026-11-01'],
      ['Farah Khan', 'EduSpark Classes', 'Exam Prep Batch', 'Website', 'Contacted', 'Warm', 'Neha Rao', 10500, '2026-11-13'], ['Vikas Pawar', 'Green Basket', 'Fresh Veg Weekend', 'Google Ads', 'Lost', 'Cold', 'Riya Shah', 1200, '2026-11-09'],
    ].map(([name, client, campaign, source, status, rating, owner, value, created]) => ({ name, client, campaign, source, status, rating, owner, value, created })),
  };
})();