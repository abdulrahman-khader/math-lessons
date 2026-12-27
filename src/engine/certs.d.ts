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
