/** Turns a time into a spoken English phrase, for example "It's half past nine". */
export function timeToWords(h, m) {
  const words = [
    'twelve',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'quarter',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
    'twenty',
    'twenty-one',
    'twenty-two',
    'twenty-three',
    'twenty-four',
    'twenty-five',
    'twenty-six',
    'twenty-seven',
    'twenty-eight',
    'twenty-nine',
    'half',
  ];
  const hour12 = h % 12 || 12;
  const nextHour = (h + 1) % 12 || 12;

  if (m === 0) return `It's ${words[hour12]} o'clock`;
  if (m === 15) return `It's a quarter past ${words[hour12]}`;
  if (m === 30) return `It's half past ${words[hour12]}`;
  if (m === 45) return `It's a quarter to ${words[nextHour]}`;

  if (m < 30) {
    const minLabel = m === 1 ? 'minute' : 'minutes';
    return `It's ${words[m]} ${minLabel} past ${words[hour12]}`;
  } else {
    const rem = 60 - m;
    const minLabel = rem === 1 ? 'minute' : 'minutes';
    return `It's ${words[rem]} ${minLabel} to ${words[nextHour]}`;
  }
}
