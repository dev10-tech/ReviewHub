export const REVIEWS = [
  { name: "Scott Santos",    stars: 1, company: "1-800Accountant",  domain: "1800accountant.com",   title: "Disappointed with service delays", body: "Strong start on business filing, but significant failures in communication and follow-through on the personal tax preparation side.", date: "Apr 15, 2026" },
  { name: "Derek Wilson",    stars: 1, company: "Take5 Car Washes", domain: "take5carwashes.com",   title: "They charged my card without consent", body: "We were sold a membership and explicitly told it included 2 cars. Instead, they charged my card for a second vehicle without authorization.", date: "Apr 15, 2026" },
  { name: "Michael Brannon", stars: 5, company: "Soundbrenner",     domain: "soundbrenner.com",     title: "Awesome customer support!", body: "Giving 5 stars due to the awesome customer support. It took a bit longer than expected to receive but support stayed in contact with me.", date: "Apr 15, 2026" },
  { name: "Joseph Notarian", stars: 1, company: "KFC",              domain: "kfc.com",              title: "Old dried up chicken", body: "When I got home and opened the box of chicken it was old and dried up. So dry that the wings were nothing but dried skin.", date: "Apr 15, 2026" },
  { name: "Simran Randhawa", stars: 5, company: "Allstar Fuel Card", domain: "fuelcards.co.uk",     title: "Great fuel card experience", body: "The card is widely accepted and pricing has been competitive. Customer service stands out — Harriet Callender has been especially helpful.", date: "Apr 15, 2026" },
  { name: "Ahmed Musa",      stars: 1, company: "Coinpayu",         domain: "coinpayu.com",         title: "Site was good at first", body: "The site was good initially but now I don't recommend it. Payment delays and customer support are the worst I've ever encountered.", date: "Apr 14, 2026" },
  { name: "Jess Martinez",   stars: 5, company: "Renovita",         domain: "renovitaresearch.com", title: "Immediately charmed by them", body: "Everything shipped extremely fast and included gifts and a handwritten thank you — such a sweet touch. They go above and beyond.", date: "Apr 14, 2026" },
  { name: "Teresa Zeigler",  stars: 5, company: "Leather Creations", domain: "leathercreationsfurniture.com", title: "Excellent sofa cushion replacement", body: "Robert and Greg both assisted me. The team at the factory did a great job. It's a pleasure to do business with a company that has great customer service.", date: "Apr 14, 2026" },
  { name: "Theresa Adams",   stars: 1, company: "Pair Eyewear",     domain: "paireyewear.com",      title: "Haven't received my glasses in a month", body: "It will be a month in 2 days. Multiple emails sent with no explanation, only 'we are still processing your order.'", date: "Apr 14, 2026" },
];

export const COLORS = ["#00b67a","#3b82f6","#7c3aed","#b45309","#dc2626","#0891b2","#059669","#d97706","#6366f1"];

export function getInitials(name) {
  if (!name) return '??';
  return name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase();
}

export function starsHTML(n) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}
