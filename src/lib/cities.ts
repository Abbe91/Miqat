export type City = { sv: string; ar: string; lat: number; lon: number };
const c = (sv: string, ar: string, lat: number, lon: number): City => ({ sv, ar, lat, lon });
export const CITIES: City[] = [
  c('Göteborg', 'يوتبوري', 57.7089, 11.9746), c('Stockholm', 'ستوكهولم', 59.3293, 18.0686), c('Malmö', 'مالمو', 55.605, 13.0038),
  c('Uppsala', 'أوبسالا', 59.8586, 17.6389), c('Västerås', 'فيستروس', 59.6099, 16.5448), c('Örebro', 'أوربرو', 59.2753, 15.2134),
  c('Linköping', 'لينشوبينغ', 58.4108, 15.6214), c('Helsingborg', 'هلسنبوري', 56.0465, 12.6945), c('Jönköping', 'يونشوبينغ', 57.7826, 14.1618),
  c('Norrköping', 'نورشوبينغ', 58.5877, 16.1924), c('Borås', 'بوروس', 57.721, 12.9401), c('Trollhättan', 'ترولهتان', 58.2837, 12.2886),
  c('Gävle', 'يافله', 60.6749, 17.1413), c('Sundsvall', 'سوندسفال', 62.3908, 17.3069), c('Umeå', 'أوميو', 63.8258, 20.263),
  c('Luleå', 'لوليو', 65.5848, 22.1547), c('Kiruna', 'كيرونا', 67.8558, 20.2253),
];
