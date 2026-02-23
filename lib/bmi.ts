export type BMICategory = {
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textBg: string;
  range: string;
  emoji: string;
  min: number;
  max: number;
};

export const BMI_CATEGORIES: BMICategory[] = [
  {
    label: "ผอมเกินไป",
    color: "text-blue-700",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    textBg: "bg-blue-100",
    range: "< 18.5",
    emoji: "🔵",
    min: 0,
    max: 18.5,
  },
  {
    label: "น้ำหนักปกติ",
    color: "text-emerald-700",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    textBg: "bg-emerald-100",
    range: "18.5 – 22.9",
    emoji: "🟢",
    min: 18.5,
    max: 23,
  },
  {
    label: "น้ำหนักเกิน",
    color: "text-yellow-700",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    textBg: "bg-yellow-100",
    range: "23.0 – 24.9",
    emoji: "🟡",
    min: 23,
    max: 25,
  },
  {
    label: "อ้วน (ระดับ 1)",
    color: "text-orange-700",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    textBg: "bg-orange-100",
    range: "25.0 – 29.9",
    emoji: "🟠",
    min: 25,
    max: 30,
  },
  {
    label: "อ้วน (ระดับ 2)",
    color: "text-red-700",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    textBg: "bg-red-100",
    range: "≥ 30.0",
    emoji: "🔴",
    min: 30,
    max: Infinity,
  },
];

export function calcBMI(weightKg: number, heightCm: number): number {
  const h = heightCm / 100;
  return Math.round((weightKg / (h * h)) * 10) / 10;
}

export function getBMICategory(bmi: number): BMICategory {
  return (
    BMI_CATEGORIES.find((c) => bmi >= c.min && bmi < c.max) ??
    BMI_CATEGORIES[BMI_CATEGORIES.length - 1]
  );
}

export function getIdealWeightRange(heightCm: number): {
  min: number;
  max: number;
} {
  const h = heightCm / 100;
  return {
    min: Math.round(18.5 * h * h * 10) / 10,
    max: Math.round(22.9 * h * h * 10) / 10,
  };
}
