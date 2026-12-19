/* ADAM — تصحيحات أسماء التمارين.
 * بتتطبّق وقت التحميل فوق أي مصدر للأسماء، فتصحيح الاسم بيفضل ثابت
 * حتى لو الكتالوج المولّد اتولّد من جديد.
 *
 * الخريطة دي هي الوحيدة. بتجمع:
 *   • 9 أسماء اعتمدها آدم (الأسماء المصقولة هي الرسمية).
 *   • 82 تصحيح إملائي/لغوي من وكيل المكتبة (برس ← بريس، الراس ← الرأس، إلخ).
 *   • التعارض بينهم اتحلّ لصالح اسم آدم، وقاعدة الإملاء اتطبّقت عليه.
 *   • 90 مدخل بعد قرار آدم بتفريق المكرر السادس: (ضغط) و(رفع).
 *   • تثبيت 3 أسماء بالنطق الجيمي (بوش بريس، بنش بريس دمبل، ميليتري بريس) عشان محدش "يصقلها" بعدين.
 *   • تفريق الخمس مجموعات المكررة بقوس وصفّي، كل تمرين باسمه، من غير دمج.
 */
(function () {
  var OVERRIDES = {
    "rt_overhead_hold": { "ar": "حمل فوق الرأس (ثبات)" },
    "rt_overhead_carry_hold": { "ar": "حمل فوق الرأس (مع المشي)" },
    "rt_partial_squat": { "ar": "سكوات جزئي (نصف المدى)" },
    "rt_mini_squat": { "ar": "سكوات جزئي (مدى صغير)" },
    "ex_single_leg_squat": { "ar": "سكوات على رجل واحدة (سينجل ليج)" },
    "dr_pistol_squat": { "ar": "سكوات على رجل واحدة (بستول)" },
    "wg_bicycle_crunch": { "ar": "بايسكل كرانش (المرفق نحو الركبة)" },
    "ek_air_bike": { "ar": "بايسكل كرانش (الساقان في الهواء)" },
    "rt_stationary_bike": { "ar": "دراجة ثابتة (تأهيل الركبة)" },
    "ex_stationary_bike": { "ar": "دراجة ثابتة (كارديو)" },
    "wg_push_press": { "ar": "بوش بريس" },
    "ad_alternating_cable_shoulder_press": { "ar": "بريس كتف كابل بالتبادل" },
    "ad_alternating_floor_press": { "ar": "فلور بريس بالتبادل" },
    "ad_alternating_kettlebell_press": { "ar": "بريس كيتل بيل بالتبادل" },
    "ad_anti_gravity_press": { "ar": "أنتي جرافيتي بريس" },
    "ad_band_pass_through": { "ar": "تمرير الأستك فوق الرأس" },
    "ad_barbell_guillotine_bench_press": { "ar": "بريس جيوتين بالبار" },
    "ad_bench_press_with_chains": { "ar": "بنش بريس بالسلاسل" },
    "ad_bent_press": { "ar": "بنت بريس" },
    "ad_body_tricep_press": { "ar": "بريس تراي بوزن الجسم" },
    "ad_bradford_rocky_presses": { "ar": "برادفورد بريس" },
    "ad_cable_shoulder_press": { "ar": "بريس كتف بالكابل" },
    "ad_calf_press": { "ar": "كالف بريس بالجهاز" },
    "ad_calf_press_on_the_leg_press_machine": { "ar": "كالف بريس على جهاز الليج بريس" },
    "ad_clean_and_press": { "ar": "كلين آند بريس" },
    "ad_close_grip_barbell_bench_press": { "ar": "بنش بريس بقبضة ضيقة بالبار" },
    "ad_close_grip_dumbbell_press": { "ar": "بريس دمبل بقبضة ضيقة" },
    "ad_close_grip_ez_bar_press": { "ar": "بريس قبضة ضيقة بالإيزي بار" },
    "ad_crunch_hands_overhead": { "ar": "كرانش واليدين فوق الرأس" },
    "ad_decline_smith_press": { "ar": "بريس صدر سفلي بالسميث" },
    "ad_deep_neck_flexor_head_lift": { "ar": "رفع الرأس لعضلات الرقبة العميقة" },
    "ad_double_kettlebell_push_press": { "ar": "بوش بريس بكيتل بيلين" },
    "ad_dumbbell_bench_press_with_neutral_grip": { "ar": "بريس دمبل بقبضة محايدة" },
    "ad_dumbbell_floor_press": { "ar": "فلور بريس بالدمبل" },
    "ad_floor_press": { "ar": "فلور بريس" },
    "ad_incline_cable_press": { "ar": "بريس كابل مائل" },
    "ad_kettlebell_arnold_press": { "ar": "أرنولد بريس بالكيتل بيل" },
    "ad_kettlebell_halo_with_overhead_extension": { "ar": "هالو مع تمديد فوق الرأس بالكيتل بيل" },
    "ad_kettlebell_overhead_triceps_extension": { "ar": "تمديد تراي فوق الرأس بالكيتل بيل" },
    "ad_kettlebell_seated_press": { "ar": "بريس كيتل بيل جلوس" },
    "ad_leg_over_floor_press": { "ar": "ليج أوفر فلور بريس" },
    "ad_leverage_shoulder_press": { "ar": "بريس كتف ليفريدج" },
    "ad_medicine_ball_overhead_backward_throw": { "ar": "رمية خلفية فوق الرأس بالكرة الطبية" },
    "ad_one_arm_kettlebell_floor_press": { "ar": "فلور بريس كيتل بيل بذراع واحدة" },
    "ad_one_arm_kettlebell_military_press_to_the_side": { "ar": "ميليتري بريس كيتل بيل للجنب بذراع واحدة" },
    "ad_one_arm_kettlebell_para_press": { "ar": "بارا بريس كيتل بيل بذراع واحدة" },
    "ad_one_arm_kettlebell_push_press": { "ar": "بوش بريس كيتل بيل بذراع واحدة" },
    "ad_overhead_carry": { "ar": "مشي بالوزن فوق الرأس" },
    "ad_pallof_press_with_overhead_reach": { "ar": "بالوف بريس مع رفع فوق الرأس" },
    "ad_pallof_press_with_rotation": { "ar": "بالوف بريس مع لف" },
    "ad_pin_presses": { "ar": "بن بريس" },
    "ad_press_sit_up": { "ar": "سيت أب مع بريس" },
    "ad_reverse_band_bench_press": { "ar": "بنش بريس بباند عكسي" },
    "ad_seated_cable_shoulder_press": { "ar": "بريس كتف كابل جلوس" },
    "ad_shoulder_press_with_bands": { "ar": "بريس كتف بالباند" },
    "ad_single_arm_cable_press": { "ar": "بريس كابل بذراع واحدة" },
    "ad_sled_overhead_backward_walk": { "ar": "مشي خلفي بالزلاجة والوزن فوق الرأس" },
    "ad_smith_machine_leg_press": { "ar": "ليج بريس بالسميث" },
    "ad_smith_machine_one_arm_upright_row": { "ar": "سحب عالي على السميث بذراع واحدة" },
    "ad_smith_machine_overhead_shoulder_press": { "ar": "بريس كتف بالسميث" },
    "ad_speed_band_overhead_triceps": { "ar": "تراي فوق الرأس بباند السرعة" },
    "ad_standing_alternating_dumbbell_press": { "ar": "بريس دمبل واقف بالتبادل" },
    "ad_standing_military_press": { "ar": "ميليتري بريس واقف" },
    "ad_svend_press": { "ar": "سفند بريس" },
    "ad_triceps_overhead_extension_with_rope": { "ar": "تمديد تراي فوق الرأس بالحبل" },
    "ad_two_arm_kettlebell_military_press": { "ar": "ميليتري بريس كيتل بيل بالذراعين" },
    "ek_barbell_front_raise_and_pullover": { "ar": "رفع البار من الفخذ خلف الرأس نائم" },
    "ek_barbell_neck_press": { "ar": "بنش بريس ناحية الرقبة (جيليتين)" },
    "ek_bent_over_rear_deltoid_raise_with_head_on_bench": { "ar": "رفرفة خلفية بالدمبل مع سند الرأس على البنش" },
    "ek_biceps_curl_with_overhead_extension_using_dumbbells_on_stability_ball": { "ar": "بايسبس وترايسبس فوق الرأس راكع على الكرة السويسرية" },
    "ek_calves_press_on_leg_machine": { "ar": "سمانة على جهاز الليج بريس (ضغط)" },
    "ek_cuban_dumbbell_press": { "ar": "كوبان بريس بالدمبل" },
    "ek_narrow_stance_leg_press": { "ar": "ليج بريس بوقفة ضيقة" },
    "ek_one_arm_barbell_floor_press": { "ar": "فلور بريس بالبار بيد واحدة" },
    "ek_one_arm_bench_press": { "ar": "بنش بريس بالدمبل بيد واحدة" },
    "ex_walking_lunge": { "ar": "لانج مشي" },
    "ek_rear_lunges_with_barbell": { "ar": "لانج عكسي بالبار" },
    "ek_reverse_triceps_bench_press_with_barbell": { "ar": "بنش بريس بمسكة عكسية" },
    "ek_seated_military_press": { "ar": "ميليتري بريس بالبار جالس" },
    "ek_seated_overhead_triceps_extension_with_barbell": { "ar": "فرنش بريس بالبار جالس" },
    "ek_smith_machine_bench_press": { "ar": "بنش بريس على السميث" },
    "ek_tate_press": { "ar": "تيت بريس بالدمبل" },
    "ek_triceps_pushdown_with_cable": { "ar": "ترايسبس بوش داون بالكابل" },
    "ek_wide_grip_bench_press": { "ar": "بنش بريس بالبار قبضة واسعة" },
    "ex_barbell_bench_press": { "ar": "بنش بريس بالبار" },
    "ex_board_press": { "ar": "بنش بريس بألواح" },
    "ex_close_grip_bench_press": { "ar": "بنش بريس مسكة ضيقة" },
    "ex_dumbbell_bench_press": { "ar": "بنش بريس دمبل" },
    "ex_dumbbell_shoulder_press": { "ar": "ضغط كتف بالدمبل" },
    "ex_incline_barbell_bench_press": { "ar": "بنش بريس مائل بار" },
    "ex_incline_dumbbell_press": { "ar": "بنش مائل بالدمبل" },
    "ex_leg_press": { "ar": "ضغط أرجل (ليج بريس)" },
    "ex_one_arm_floor_press": { "ar": "فلور بريس بالدمبل بيد واحدة" },
    "ex_romanian_deadlift": { "ar": "الديدلفت الروماني" },
    "rt_light_leg_pres": { "ar": "ليج بريس خفيف" },
    "rt_light_to_moderate_dumbbell_overhead_pres": { "ar": "ضغط دمبل فوق الرأس بحمل خفيف لمتوسط" },
    "rt_slow_leg_pres": { "ar": "ليج بريس بطيء" },
    "wg_banded_pallof_press": { "ar": "بالوف بريس بالباند" },
    "wg_cable_lateral_raise": { "ar": "رفرفة جانبية بالكابل" },
    "wg_calf_raise": { "ar": "رفع السمانة واقفًا" },
    "wg_hack_squat": { "ar": "سكوات الهاك" },
    "wg_leg_press_calf_raise": { "ar": "سمانة على جهاز الليج بريس (رفع)" }
  };

  function apply(list) {
    if (!list || !list.length) return list;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (!row || !row.id) continue;
      var o = OVERRIDES[row.id];
      if (!o) continue;
      if (o.ar) row.ar = o.ar;
      if (o.en) row.en = o.en;
    }
    return list;
  }

  function arabicName(id, fallback) {
    var o = OVERRIDES[id];
    return (o && o.ar) || fallback;
  }

  window.ADAM_NAME_OVERRIDES = { map: OVERRIDES, apply: apply, arabicName: arabicName };
})();
