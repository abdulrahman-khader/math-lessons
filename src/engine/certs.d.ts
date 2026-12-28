export interface CertText {
  name: string;
  /** «الخامس عشر» */
  week: string;
  /** «رابع أ» */
  cls: string;
  teacher: string;
  sign?: string;
}
/** grade: الصف الذي رُسم له الشكل، أو '' إن ناسب الجميع */
export const DESIGNS: { id: string; grade: string; name: string }[];
/** محتوى SVG بمقاس 1123×793 */
export function drawCert(id: string, text: CertText): string;

/** أشكال المستويات الأربعة */
export const FINALS: { id: string; grade: string; name: string }[];
/** الشهادة النهائية: level ٠–٣ (تفوّق، تميّز، تألّق، اجتهاد)، وlook شكل من FINALS أو DESIGNS (بلا شكل: شكل المستوى)، وkid للصفوف الأولى */
export function drawFinal(o: { level: 0 | 1 | 2 | 3; look?: string; kid: boolean; title: string; term: string; name: string; cls: string; words: [string, string]; teacher: string; sign?: string }): string;
