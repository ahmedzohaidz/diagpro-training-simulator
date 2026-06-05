import type { QuizQuestion } from "../types";
import { trainingCases } from "./trainingCases";

export const quizzesByCategory: Record<string, QuizQuestion[]> = {
  كهرباء: [
    {
      id: "elec-1",
      question: "سيارة لا تعمل والمروحة لا تشتغل. ما الخطوة الأولى الأكثر أمانًا؟",
      options: ["فحص الفيوز والتغذية", "تغيير الكمبيوتر", "تغيير المروحة مباشرة"],
      correctIndex: 0,
      explanation: "ابدأ بالفيوز والتغذية والأرضي قبل تغيير المكونات.",
    },
    {
      id: "elec-2",
      question: "متى تستخدم Voltage Drop؟",
      options: ["لاكتشاف ضعف الأرضي أو التغذية تحت الحمل", "لمسح الأكواد", "لتغيير حساس"],
      correctIndex: 0,
      explanation: "Voltage Drop يكشف المقاومة الزائدة أثناء مرور التيار.",
    },
    {
      id: "elec-3",
      question: "عند فحص CAN Bus، ما القاعدة الفنية؟",
      options: ["استخدم مخطط رسمي وقيم المصنع", "اعتمد على لون السلك فقط", "افصل كل الوحدات فورًا"],
      correctIndex: 0,
      explanation: "الشبكات تحتاج مخططًا رسميًا حتى لا تسبب تلفًا أو تشخيصًا خاطئًا.",
    },
  ],
  Autel: [
    {
      id: "autel-1",
      question: "متى تستخدم Active Test؟",
      options: [
        "لتغيير القطعة مباشرة",
        "لتشغيل مكوّن كهربائي بأمر من جهاز الفحص وفحص استجابته",
        "لمسح الأكواد فقط",
      ],
      correctIndex: 1,
      explanation: "Active Test يرسل أمر تشغيل للمكون حتى تقارن الأمر بالاستجابة.",
    },
    {
      id: "autel-2",
      question: "قبل Reset أو Calibration ماذا تفعل؟",
      options: ["تقرأ شروط المصنع والتحذيرات", "تجرب مباشرة", "تفصل البطارية دائمًا"],
      correctIndex: 0,
      explanation: "الوظائف الخاصة قد تسبب مشاكل إذا لم تتحقق شروطها.",
    },
    {
      id: "autel-3",
      question: "ما فائدة Freeze Frame؟",
      options: ["يعرض ظروف ظهور الكود", "يزيد ضغط الوقود", "يغير برمجة TCM"],
      correctIndex: 0,
      explanation: "Freeze Frame يحفظ ظروف العطل عند تسجيله.",
    },
  ],
  DTC: trainingCases.slice(0, 5).map((item) => item.quiz),
  "ناقل حركة": [
    {
      id: "trans-1",
      question: "مع P0700 ما الخطوة الصحيحة؟",
      options: ["قراءة أكواد TCM التفصيلية", "تغيير القير", "تجاهل الكود"],
      correctIndex: 0,
      explanation: "P0700 إشعار بوجود كود داخل TCM.",
    },
    {
      id: "trans-2",
      question: "مع ضغط زيت قير منخفض ماذا تفحص أولًا؟",
      options: ["مستوى وحالة الزيت", "تغيير TCM", "حساس O2"],
      correctIndex: 0,
      explanation: "الزيت والضغط أساس التشخيص الهيدروليكي.",
    },
    {
      id: "trans-3",
      question: "ما القراءة المهمة مع P0741؟",
      options: ["TCC Slip", "STFT", "Coolant Fan Command"],
      correctIndex: 0,
      explanation: "TCC Slip يوضح استجابة قفل محول العزم.",
    },
  ],
  "Live Data": [
    {
      id: "live-1",
      question: "ارتفاع STFT وLTFT غالبًا يعني أن الكمبيوتر:",
      options: ["يضيف وقودًا لتعويض خليط فقير", "يخفض حرارة القير", "يشغل ABS"],
      correctIndex: 0,
      explanation: "Fuel Trim المرتفع يدل على تعويض نقص وقود أو زيادة هواء.",
    },
    {
      id: "live-2",
      question: "عدم تطابق Gear Commanded وGear Actual يوجهك إلى:",
      options: ["فحص التعشيق والسولونويدات والهيدروليك", "تغيير حساس O2", "فحص لمبات الإنارة"],
      correctIndex: 0,
      explanation: "الفرق بين الأمر والغيار الفعلي مؤشر مهم في تشخيص القير.",
    },
    {
      id: "live-3",
      question: "TCC Slip مرتفع عند طلب القفل يعني:",
      options: ["انزلاق يحتاج فحص TCC والزيت والضغط", "قراءة طبيعية دائمًا", "عطل Airbag"],
      correctIndex: 0,
      explanation: "لا تحكم على المحول قبل فحص الأمر والاستجابة والضغط.",
    },
  ],
};

export const quizCategories = Object.keys(quizzesByCategory);
