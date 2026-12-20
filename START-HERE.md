# Start here — one purchase page / ابدأ من هنا — صفحة الشراء الواحدة

**One workflow can duplicate an order or fail silently. We check it before your client sees it.**
**تدفق واحد قد يكرر الطلب نفسه أو يفشل بصمت. نفحصه قبل أن يصل إلى عميلك.**

JisrFlow Support (دعم JisrFlow) is an independent automation-rescue practice, not represented as a registered company, working AI-assisted with personal responsibility for review, testing, and delivery, in Arabic and English.

دعم JisrFlow ممارسة مستقلة لإنقاذ الأتمتة، لا تُقدَّم كشركة مسجلة، وتعمل بمساعدة الذكاء الاصطناعي وبمسؤولية شخصية عن المراجعة والاختبار والتسليم، بالعربية والإنجليزية.

## The check — الفحص: 49 USDT, one-time / مرة واحدة

"One workflow" means one path from one trigger to one outcome with one named step; it excludes other workflows, production access, load testing, and security audit.

«تدفق واحد» يعني مساراً واحداً من مشغّل واحد إلى نتيجة واحدة وخطوة مسماة واحدة؛ لا يشمل تدفقات أخرى ولا وصولاً إنتاجياً ولا اختبار حمل ولا تدقيقاً أمنياً.

- Three tests on test data only, outputs disabled: a duplicate event during processing and after completion, a deliberately failed step, and one edge case chosen in advance with its correct result and forbidden effect written down before we start, never swapped after seeing results.
- The two-working-day clock starts only when inputs are complete: intake form, sandbox acknowledgement with outputs disabled, identity/payment schedule, and escrow funded. Then a one-page report: each test result, three ranked risks, an acceptance test per risk, and attached evidence as inputs, steps, timestamps, and logs/JSON rerunnable with the same inputs.
- If something fails, the report carries a fixed-price repair plan for the same workflow and tests within 30 days. The **249 USDT cap is total and includes the 49 check fee**, so the net after credit never exceeds 200. If in-scope repair cannot be quoted within the cap, amounts paid toward the check are refunded and you keep the report.
- Payment sits in **Kleros Escrow V2 on Arbitrum** (no platform fee; each party pays its Arbitrum gas) and reaches us only on your explicit written acceptance, a settlement, or a Kleros ruling; silence is not acceptance. A dispute may require an arbitration deposit (estimated about 0.015 ETH / roughly 23 USDT on 2026-12-20, variable, re-disclosed exactly before any dispute deposit, refunded to the winner under Kleros rules); your out-of-pocket deposit is capped at 25 USDT equivalent and JisrFlow bears any excess. Before any funding you receive the full agreement, the confidential identity/payment schedule, and one package with file fingerprints; if anything is missing or unconvincing, you pay nothing.
- One-time scoped work only — no retainer, no open-ended hourly billing. Every engagement is scoped, priced, and finished once.

- ثلاثة اختبارات على بيانات تجريبية فقط والمخارج معطّلة: حدث مكرر أثناء المعالجة وبعد اكتمالها، وخطوة فاشلة عمداً، وحالة حدّية واحدة تُختار وتُكتب نتيجتها الصحيحة وأثرها الممنوع قبل البدء ولا تُستبدل بعد رؤية النتيجة.
- لا تبدأ مهلة يومي العمل إلا باكتمال المدخلات: نموذج intake وإقرار sandbox بتعطيل المخارج وجدول الهوية والدفع وتمويل الضمان. عندها تقرير صفحة واحدة: نتيجة كل اختبار وثلاث مخاطر مرتّبة واختبار قبول لكل خطر ودليل مرفق يمكن إعادة تشغيله بالمدخلات نفسها.
- إن وُجد خلل، يحمل التقرير خطة إصلاح بسعر ثابت لنفس التدفق والاختبارات خلال 30 يوماً. **سقف 249 USDT إجمالي يشمل مبلغ الفحص 49**، فالصافي بعد الخصم لا يتجاوز 200. وإن تعذّر اقتباس إصلاح داخل النطاق ضمن السقف، رُدّ ما دُفع نحو الفحص وبقي التقرير لك.
- الدفع في **ضمان Kleros على Arbitrum** ولا يصلنا إلا بقبولك الصريح كتابة أو تسوية أو قرار تحكيم؛ السكوت ليس قبولاً. قبل أي تمويل تتلقى الاتفاق الكامل وجدول الهوية والدفع السري وحزمة واحدة ببصمات ملفاتها؛ إن نقص بند أو لم تقتنع، لا تدفع شيئاً.
- لا اشتراك ولا التزام مستمر ولا فوترة مفتوحة؛ كل عمل محدد النطاق والسعر وينتهي مرة واحدة.

## Proof before you pay — إثبات قبل أن تدفع

[Demo 04 — Duplicate & Silent-Failure Check](04-duplicate-silent-failure-check/README.md): runnable public proof on synthetic data — seven passing logic checks (including an in-flight duplicate) and a documented **FAIL** when the CRM-write step is forced to fail. That defect is the finding, not a pass. Honest limits are stated on that page: logic on test data, not a live production connection, not a load test, not a security audit.

Try the failure yourself first: **[Break the Flow — اكسر التدفق](https://jisrflow.github.io/jisrflow-portfolio/break-the-flow/)** lets you inject a duplicate and a silent failure into a simulated flow, without and with a guard, in your browser — no signup, no data upload, no secrets.

جرّب الخلل بنفسك أولاً: **[اكسر التدفق](https://jisrflow.github.io/jisrflow-portfolio/break-the-flow/)** تحقن فيها تكراراً وفشلاً صامتاً في تدفق محاكى، بلا حارس ثم بالحارس، في متصفحك — بلا تسجيل ولا رفع بيانات ولا أسرار.

## How to start — كيف تبدأ

Reply with only the workflow type — no secrets, no data, no access links: which workflow worries you most for duplicates or silent failure, WhatsApp, CRM, orders, or something else? We reply with the intake questions and the full agreement package before any funding.

ردّ بنوع التدفق فقط، بلا أسرار ولا بيانات ولا روابط وصول: ما نوع التدفق الذي يخيفكم تكراره أو فشله الصامت أكثر، واتساب أم CRM أم طلبات أم غيرها؟ نرد بأسئلة intake وحزمة الاتفاق الكاملة قبل أي تمويل.

## Channels — القنوات

- **Start here / ابدأ من هنا:** [One purchase page — صفحة الشراء الواحدة](https://github.com/jisrflow/jisrflow-portfolio/blob/main/START-HERE.md)
- **Proof / الإثبات:** [Demo 04 — Duplicate & Silent-Failure Check](https://github.com/jisrflow/jisrflow-portfolio/tree/main/04-duplicate-silent-failure-check)
- **Portfolio:** [github.com/jisrflow/jisrflow-portfolio](https://github.com/jisrflow/jisrflow-portfolio)
- **Email:** [hust1331t@gmail.com](mailto:hust1331t@gmail.com)
- **Facebook:** [facebook.com/jisrflow](https://www.facebook.com/jisrflow/)
- **YouTube:** [youtube.com/@jisrflow](https://www.youtube.com/@jisrflow)
- **dev.to:** [dev.to/jisrflow](https://dev.to/jisrflow)
- **Hashnode:** [hashnode.com/@jisrflow](https://hashnode.com/@jisrflow)
- **n8n Community:** [community.n8n.io/u/jisrflow](https://community.n8n.io/u/jisrflow)
- **Reddit:** [reddit.com/user/jisrflow](https://www.reddit.com/user/jisrflow)
