// Generate new codes only from initials that can be read back as Vietnamese words.
const vocabulary: Record<string, string[]> = {
  A: ["Ao", "Anh", "Áo", "Ánh"],
  B: ["Bưởi", "Bếp", "Bến", "Bông"],
  C: ["Cò", "Cau", "Cốm", "Cánh"],
  D: ["Dừa", "Dế", "Dâu", "Diều"],
  E: ["Em", "Én", "Ếch", "Êm"],
  G: ["Gió", "Gạo", "Gà", "Gừng"],
  H: ["Hoa", "Hồ", "Hương", "Hạc"],
  K: ["Khế", "Kèn", "Kiến", "Khoai"],
  L: ["Làng", "Lá", "Lúa", "Lụa"],
  M: ["Mây", "Mưa", "Mận", "Mai"],
  N: ["Nắng", "Nón", "Nếp", "Nai"],
  P: ["Phố", "Phở", "Pháo", "Phượng"],
  Q: ["Quạt", "Quê", "Quýt", "Quế"],
  R: ["Rơm", "Rừng", "Rêu", "Rồng"],
  S: ["Sen", "Sông", "Sáo", "Sương"],
  T: ["Trăng", "Trâu", "Trống", "Tre"],
  U: ["Út", "Ủ", "Uống", "Uốn"],
  V: ["Vườn", "Vải", "Võng", "Ve"],
  X: ["Xôi", "Xoài", "Xuân", "Xanh"],
  Y: ["Yến", "Yên", "Yêu", "Ý"],
};
export const roomAlphabet = Object.keys(vocabulary).join("");
// I was never emitted by the Firebase generator.
vocabulary.I = ["Ít", "Im", "In", "Ích"];
export const isSqlRoom = (code: string) => code.startsWith("I");

// The code is already random. Use the next letter to vary each cue without
// storing extra room data or changing it on refresh or between devices.
export function roomWords(code: string): string[] {
  if (code.length !== 4 || [...code].some((letter) => !Object.hasOwn(vocabulary, letter))) return [];
  const words: string[] = [];
  for (let i = 0; i < code.length; i++) {
    const options = vocabulary[code[i]].filter((word) => !words.includes(word));
    words.push(options[code.charCodeAt((i + 1) % code.length) % options.length]);
  }
  return words;
}
