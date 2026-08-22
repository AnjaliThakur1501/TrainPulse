const translations = {
  English: {
    // Notification types
    TRAIN_DEPARTURE_TITLE: 'Train Departed',
    TRAIN_DEPARTURE_MSG: 'Train {trainNumber} ({trainName}) has departed from {station}.',
    APPROACHING_STATION_TITLE: 'Approaching Station',
    APPROACHING_STATION_MSG: 'Train {trainNumber} ({trainName}) is approaching {station}. Expected arrival: {time}.',
    ETA_CHANGED_TITLE: 'ETA Changed',
    ETA_CHANGED_MSG: 'ETA for Train {trainNumber} ({trainName}) has changed. New ETA: {time}.',
    DELAY_INCREASED_TITLE: 'Delay Increased',
    DELAY_INCREASED_MSG: 'Delay for Train {trainNumber} ({trainName}) has increased to {delay} minutes.',
    MAJOR_DELAY_TITLE: 'Major Delay Warning',
    MAJOR_DELAY_MSG: 'Train {trainNumber} ({trainName}) has a major predicted delay of {delay} minutes.',
    TRAIN_ARRIVED_TITLE: 'Train Arrived',
    TRAIN_ARRIVED_MSG: 'Train {trainNumber} ({trainName}) has arrived at {station}.',
    DESTINATION_APPROACHING_TITLE: 'Destination Approaching',
    DESTINATION_APPROACHING_MSG: 'Train {trainNumber} ({trainName}) is approaching its final destination {station}. Expected arrival: {time}.',

    // Advisories / statuses
    ON_TIME: 'On Time',
    DELAYED: 'Delayed',
    EARLY: 'Early',
    CANCELLED: 'Cancelled',
    RUNNING: 'Running',
    AT_STATION: 'At Station',
    APPROACHING: 'Approaching',
    ARRIVED: 'Arrived',

    // Explainable clauses
    SPEED_BELOW_AVG: 'current speed is below the historical average',
    CARRIED_DELAY: 'the train is carrying a delay from the previous station',
    LONG_HALTS: 'longer station halts are expected',
    ROUTE_CONGESTION: 'historical performance shows potential route congestion',
    WEATHER_IMPACT: '{severity} weather conditions may increase travel time',
    CLEAR_WEATHER: 'Weather conditions are clear, so no additional weather-related delay has been applied.',
    OPERATIONAL_DELAY: 'operational delay is affecting the current run.',
    DELAY_RECOVERY: 'the train is showing signs of recovery from previous delay.'
  },
  Hindi: {
    // Notification types
    TRAIN_DEPARTURE_TITLE: 'ट्रेन रवाना हुई',
    TRAIN_DEPARTURE_MSG: 'ट्रेन {trainNumber} ({trainName}) {station} से रवाना हो चुकी है।',
    APPROACHING_STATION_TITLE: 'स्टेशन के पास',
    APPROACHING_STATION_MSG: 'ट्रेन {trainNumber} ({trainName}) {station} के पास आ रही है। अनुमानित आगमन: {time}।',
    ETA_CHANGED_TITLE: 'अनुमानित समय बदला',
    ETA_CHANGED_MSG: 'ट्रेन {trainNumber} ({trainName}) का आगमन समय बदल गया है। नया समय: {time}।',
    DELAY_INCREASED_TITLE: 'देरी बढ़ी',
    DELAY_INCREASED_MSG: 'ट्रेन {trainNumber} ({trainName}) की देरी बढ़कर {delay} मिनट हो गई है।',
    MAJOR_DELAY_TITLE: 'बड़ी देरी की चेतावनी',
    MAJOR_DELAY_MSG: 'ट्रेन {trainNumber} ({trainName}) के लिए {delay} मिनट की बड़ी देरी का अनुमान है।',
    TRAIN_ARRIVED_TITLE: 'ट्रेन पहुँची',
    TRAIN_ARRIVED_MSG: 'ट्रेन {trainNumber} ({trainName}) {station} पर पहुँच चुकी है।',
    DESTINATION_APPROACHING_TITLE: 'गंतव्य निकट है',
    DESTINATION_APPROACHING_MSG: 'ट्रेन {trainNumber} ({trainName}) अपने अंतिम स्टेशन {station} के निकट है। अनुमानित आगमन: {time}।',

    // Advisories / statuses
    ON_TIME: 'समय पर',
    DELAYED: 'देरी से',
    EARLY: 'समय से पहले',
    CANCELLED: 'रद्द',
    RUNNING: 'चल रही है',
    AT_STATION: 'स्टेशन पर',
    APPROACHING: 'निकट आ रही है',
    ARRIVED: 'पहुँच गई है',

    // Explainable clauses
    SPEED_BELOW_AVG: 'वर्तमान गति ऐतिहासिक औसत से कम है',
    CARRIED_DELAY: 'ट्रेन पिछले स्टेशन से देरी से चल रही है',
    LONG_HALTS: 'लंबे स्टेशन ठहराव की संभावना है',
    ROUTE_CONGESTION: 'ऐतिहासिक प्रदर्शन संभावित मार्ग भीड़ को दर्शाता है',
    WEATHER_IMPACT: '{severity} मौसम की स्थिति यात्रा के समय को बढ़ा सकती है',
    CLEAR_WEATHER: 'मौसम साफ है, इसलिए मौसम से संबंधित कोई अतिरिक्त देरी लागू नहीं की गई है।',
    OPERATIONAL_DELAY: 'परिचालन देरी वर्तमान यात्रा को प्रभावित कर रही है।',
    DELAY_RECOVERY: 'ट्रेन पिछले विलंब से उबरने के संकेत दे रही है।'
  },
  Punjabi: {
    // Notification types
    TRAIN_DEPARTURE_TITLE: 'ਰੇਲਗੱਡੀ ਰਵਾਨਾ ਹੋਈ',
    TRAIN_DEPARTURE_MSG: 'ਰੇਲਗੱਡੀ {trainNumber} ({trainName}) {station} ਤੋਂ ਰਵਾਨਾ ਹੋ ਚੁੱਕੀ ਹੈ।',
    APPROACHING_STATION_TITLE: 'ਸਟੇਸ਼ਨ ਦੇ ਨੇੜੇ',
    APPROACHING_STATION_MSG: 'ਰੇਲਗੱਡੀ {trainNumber} ({trainName}) {station} ਦੇ ਨੇੜੇ ਆ ਰਹੀ ਹੈ। ਸੰਭਾਵਿਤ ਆਗਮਨ: {time}।',
    ETA_CHANGED_TITLE: 'ETA ਬਦਲ ਗਿਆ',
    ETA_CHANGED_MSG: 'ਰੇਲਗੱਡੀ {trainNumber} ({trainName}) ਦਾ ਆਗਮਨ ਸਮਾਂ ਬਦਲ ਗਿਆ ਹੈ। ਨਵਾਂ ETA: {time}।',
    DELAY_INCREASED_TITLE: 'ਦੇਰੀ ਵਧ ਗਈ',
    DELAY_INCREASED_MSG: 'ਰੇਲਗੱਡੀ {trainNumber} ({trainName}) ਦੀ ਦੇਰੀ ਵਧ ਕੇ {delay} ਮਿੰਟ ਹੋ ਗਈ ਹੈ।',
    MAJOR_DELAY_TITLE: 'ਵੱਡੀ ਦੇਰੀ ਦੀ ਚੇਤਾਵਨੀ',
    MAJOR_DELAY_MSG: 'ਰੇਲਗੱਡੀ {trainNumber} ({trainName}) ਲਈ {delay} ਮਿੰਟ ਦੀ ਵੱਡੀ ਦੇਰੀ ਦਾ ਅਨੁਮਾਨ ਹੈ।',
    TRAIN_ARRIVED_TITLE: 'ਰੇਲਗੱਡੀ ਪਹੁੰਚੀ',
    TRAIN_ARRIVED_MSG: 'ਰੇਲਗੱਡੀ {trainNumber} ({trainName}) {station} ਤੇ ਪਹੁੰਚ ਚੁੱਕੀ ਹੈ।',
    DESTINATION_APPROACHING_TITLE: 'ਆਖਰੀ ਸਟੇਸ਼ਨ ਨੇੜੇ ਹੈ',
    DESTINATION_APPROACHING_MSG: 'ਰੇਲਗੱਡੀ {trainNumber} ({trainName}) ਆਪਣੇ ਆਖਰੀ ਸਟੇਸ਼ਨ {station} ਦੇ ਨੇੜੇ ਹੈ। ਸੰਭਾਵਿਤ ਆਗਮਨ: {time}।',

    // Advisories / statuses
    ON_TIME: 'ਸਮੇਂ ਸਿਰ',
    DELAYED: 'ਦੇਰੀ ਨਾਲ',
    EARLY: 'ਸਮੇਂ ਤੋਂ ਪਹਿਲਾਂ',
    CANCELLED: 'ਰੱਦ',
    RUNNING: 'ਚੱਲ ਰਹੀ ਹੈ',
    AT_STATION: 'ਸਟੇਸ਼ਨ ਤੇ',
    APPROACHING: 'ਨੇੜੇ ਆ ਰਹੀ ਹੈ',
    ARRIVED: 'ਪਹੁੰਚ ਗਈ ਹੈ',

    // Explainable clauses
    SPEED_BELOW_AVG: 'ਮੌਜੂਦਾ ਗਤੀ ਇਤਿਹਾਸਕ ਔਸਤ ਨਾਲੋਂ ਘੱਟ ਹੈ',
    CARRIED_DELAY: 'ਰੇਲਗੱਡੀ ਪਿਛਲੇ ਸਟੇਸ਼ਨ ਤੋਂ ਦੇਰੀ ਲੈ ਕੇ ਆ ਰਹੀ ਹੈ',
    LONG_HALTS: 'ਸਟੇਸ਼ਨ ਤੇ ਲੰਬੇ ਸਮੇਂ ਲਈ ਰੁਕਣ ਦੀ ਉਮੀਦ ਹੈ',
    ROUTE_CONGESTION: 'ਇਤਿਹਾਸਕ ਪ੍ਰਦਰਸ਼ਨ ਸੰਭਾਵਿਤ ਮਾਰਗ ਭੀੜ ਨੂੰ ਦਰਸਾਉਂਦਾ ਹੈ',
    WEATHER_IMPACT: '{severity} ਮੌਸਮ ਦੇ ਕਾਰਨ ਯਾਤਰਾ ਦਾ ਸਮਾਂ ਵਧ ਸਕਦਾ ਹੈ',
    CLEAR_WEATHER: 'ਮੌਸਮ ਸਾਫ਼ ਹੈ, ਇਸ ਲਈ ਮੌਸਮ ਸੰਬੰਧੀ ਕੋਈ ਵਾਧੂ ਦੇਰੀ ਲਾਗੂ ਨਹੀਂ ਕੀਤੀ ਗਈ ਹੈ।',
    OPERATIONAL_DELAY: 'ਕਾਰਜਸ਼ੀਲ ਦੇਰੀ ਮੌਜੂਦਾ ਦੌੜ ਨੂੰ ਪ੍ਰਭਾਵਤ ਕਰ ਰਹੀ ਹੈ।',
    DELAY_RECOVERY: 'ਰੇਲਗੱਡੀ ਪਿਛਲੇ ਦੇਰੀ ਤੋਂ ਸੁਧਾਰ ਦੇ ਸੰਕੇਤ ਦਿਖਾ ਰਹੀ ਹੈ।'
  }
};

const translate = (key, lang = 'English', placeholders = {}) => {
  const selectedLang = translations[lang] ? lang : 'English';
  let message = translations[selectedLang][key] || translations['English'][key] || key;

  Object.keys(placeholders).forEach(pKey => {
    message = message.replace(new RegExp(`{${pKey}}`, 'g'), placeholders[pKey]);
  });

  return message;
};

module.exports = {
  translate,
  translations
};
