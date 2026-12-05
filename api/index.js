// api/index.js — серверless-функция для IP Widget
module.exports = async (req, res) => {
  const fwd = (req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = fwd || '';

  const result = { name: '', ip: ip, city: '', city2: '', country: '', iso: '' };
  delete result.city2;

  // Источник 1: ipapi.co
  try {
    const r = await fetch('https://ipapi.co/' + ip + '/json/');
    if (r.ok) {
      const d = await r.json();
      if (d && d.ip) {
        result.ip = d.ip;
        result.city = d.city || '';
        result.country = d.country_name || '';
        result.iso = (d.country_code || '').toLowerCase();
        result.name = d.org || '';
      }
    }
  } catch (e) {}

  // Источник 2: ip-api.com (если первый не сработал)
  if (!result.country) {
    try {
      const r = await fetch('http://ip-api.com/json/' + ip + '?fields=status,query,reverse,city,country,countryCode');
      if (r.ok) {
        const d = await r.json();
        if (d && d.status === 'success') {
          result.ip = d.query || result.ip;
          result.city = d.city || result.city;
          result.country = d.country || result.country;
          result.iso = (d.countryCode || result.iso).toLowerCase();
          result.name = d.reverse || result.name;
        }
      }
    } catch (e) {}
  }

  if (!result.country) result.country = result.iso.toUpperCase();
  result.iso = (result.iso || '').trim().toLowerCase().slice(0, 2);

  res.setHeader('Content-Type', 'application/json');
  res.status(200).send(JSON.stringify(result));
};
