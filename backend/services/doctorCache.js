// node-cache wrapper for the doctors list. TTL: 60 seconds, single key: doctors:all
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60, checkperiod: 30 });

const DOCTORS_KEY = 'doctors:all';

const getDoctors = () => cache.get(DOCTORS_KEY);
const setDoctors = (doctors) => cache.set(DOCTORS_KEY, doctors);
const invalidateDoctors = () => cache.del(DOCTORS_KEY);

module.exports = { getDoctors, setDoctors, invalidateDoctors };
