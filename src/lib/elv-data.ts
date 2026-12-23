/**
 * The ELV Systems page, word for word as ARAK supplied it.
 *
 * The English is ARAK's own copy: wording, capitals, punctuation and section
 * order are theirs and are not to be house-styled. The Arabic is a translation
 * of it. The page has its own component (ElvDetail) because its sections do
 * not follow the order the other service lines share.
 */
export type Text = { en: string; ar: string };
export type TextItem = { title: Text; body: Text };

export const ELV_SLUG = "elv-systems";

export const ELV = {
  image: {
    src: "/generated/elv-systems/01-elv-building-full.jpg",
    w: 1000,
    h: 1254,
    alt: { en: "Transparent view of a modern building showing ELV cabling, devices and a network rack on every floor", ar: "مشهد شفّاف لمبنى حديث تظهر فيه كابلات التيار الخفيف والأجهزة وكبينة الشبكة في كل دور" },
  },
  heading: { en: "ELV systems", ar: "أنظمة التيار الخفيف ELV" },
  facts: [
    { title: { en: "One team", ar: "فريق واحد" }, body: { en: "Design to commissioning", ar: "من التصميم إلى التشغيل" } },
    { title: { en: "Integrated", ar: "تكامل" }, body: { en: "Systems that share data and workflows", ar: "أنظمة تتشارك البيانات وإجراءات العمل" } },
    { title: { en: "One contact", ar: "جهة واحدة" }, body: { en: "Accountable through handover and AMC", ar: "مسؤولة حتى التسليم وعقد الصيانة" } },
  ] as TextItem[],
  detail: [
    { en: "Extra-low-voltage systems are the nervous system of a building. When Structured Cabling, cameras, access doors and audio are specified separately, the gaps between them become the client's problem: a door that does not trigger a camera, a rack with no room to grow, a drawing set that never matches what was installed.", ar: "أنظمة التيار الخفيف هي الجهاز العصبي للمبنى. وحين تُحدَّد الكابلات المنظّمة والكاميرات وأبواب الدخول والصوتيات كلٌّ على حدة، تصبح الفجوات بينها مشكلة العميل: باب لا يستدعي الكاميرا، وكبينة لا مساحة فيها للتوسّع، ومخططات لا تطابق ما رُكِّب فعلًا." },
    { en: "We treat ELV as one scope. The Structured Cabling is sized for the cameras and readers that will use it, the Access Control and CCTV platforms are chosen to talk to each other, and the whole package connects to Lighting Control and the building management system. Documentation is handed over with the building so any qualified team can support it later.", ar: "نتعامل مع التيار الخفيف كنطاق واحد. تُحدَّد سعة الكابلات المنظّمة وفق الكاميرات والقارئات التي ستستخدمها، وتُختار منصّتا التحكّم بالدخول والمراقبة لتعملا معًا، وترتبط المنظومة كلّها بالتحكّم بالإضاءة وبنظام إدارة المبنى. ويُسلَّم التوثيق مع المبنى ليتمكّن أي فريق مؤهَّل من دعمه لاحقًا." },
  ] as Text[],
  capabilities: [
    { title: { en: "Structured Cabling & ICT", ar: "الكابلات المنظّمة وتقنية المعلومات" }, body: { en: "Structured copper and fibre-optic cabling, racks, cabinets, patching and network infrastructure.", ar: "كابلات منظّمة نحاسية وألياف ضوئية، وكبائن وخزائن ولوحات توصيل وبنية تحتية للشبكات." } },
    { title: { en: "IP CCTV & Video Surveillance", ar: "كاميرات المراقبة IP والمراقبة بالفيديو" }, body: { en: "IP camera systems, video management, recording, monitoring stations and analytics-ready infrastructure.", ar: "أنظمة كاميرات IP وإدارة الفيديو والتسجيل ومحطات المراقبة، وبنية تحتية جاهزة للتحليلات." } },
    { title: { en: "Access Control", ar: "التحكّم بالدخول" }, body: { en: "Door access, credential management, readers, controllers, turnstiles and integrated security workflows.", ar: "التحكّم بالأبواب وإدارة بيانات الدخول والقارئات ووحدات التحكّم والبوابات الدوّارة، ضمن إجراءات أمنية متكاملة." } },
    { title: { en: "Public Address & Voice Alarm", ar: "النداء العام والإنذار الصوتي" }, body: { en: "PA/VA, background music, paging, emergency announcements and zoned audio systems.", ar: "أنظمة PA/VA والموسيقى الخلفية والنداء وإعلانات الطوارئ والأنظمة الصوتية المقسَّمة إلى مناطق." } },
    { title: { en: "Audio Visual Systems", ar: "الأنظمة السمعية والبصرية" }, body: { en: "Meeting rooms, video conferencing, displays, digital signage, control systems and collaboration spaces.", ar: "قاعات الاجتماعات ومؤتمرات الفيديو والشاشات واللوحات الرقمية وأنظمة التحكّم ومساحات العمل المشترك." } },
    { title: { en: "SMATV / IPTV & Guest Systems", ar: "أنظمة SMATV وIPTV وأنظمة النزلاء" }, body: { en: "IPTV, satellite distribution, MATV, hospitality television and in-building entertainment networks.", ar: "البثّ التلفزيوني عبر IP وتوزيع الأقمار الصناعية وMATV وتلفزيون الضيافة وشبكات الترفيه داخل المبنى." } },
    { title: { en: "Testing, Commissioning & AMC", ar: "الاختبار والتشغيل وعقود الصيانة" }, body: { en: "System testing, documentation, handover, preventive maintenance and annual support contracts.", ar: "اختبار الأنظمة والتوثيق والتسليم والصيانة الوقائية وعقود الدعم السنوية." } },
  ] as TextItem[],
  outcomes: [
    { title: { en: "Structured Cabling & ICT Backbone", ar: "الكابلات المنظّمة والعمود الفقري للشبكة" }, body: { en: "Copper and fibre routes, racks, patching and labelling planned with room to grow, because every other system rides on this layer.", ar: "مسارات النحاس والألياف والكبائن والتوصيل والترقيم، مخطّطة مع مساحة للتوسّع، لأن كل نظام آخر يقوم على هذه الطبقة." } },
    { title: { en: "Security that works together", ar: "أمن يعمل كمنظومة واحدة" }, body: { en: "CCTV, Access Control and Intrusion Detection specified as one workflow, so an alarm, a door event and a camera view point to the same incident.", ar: "كاميرات المراقبة والتحكّم بالدخول وكشف التسلّل محدَّدة كمسار عمل واحد، فيشير الإنذار وحدث الباب ومشهد الكاميرا إلى الواقعة نفسها." } },
    { title: { en: "Audio, video and announcements", ar: "الصوت والفيديو والإعلانات" }, body: { en: "PA/VA, meeting rooms, displays and signage designed around how each space is used, with controls staff can operate without training.", ar: "أنظمة PA/VA وقاعات الاجتماعات والشاشات واللوحات، مصمَّمة وفق استخدام كل مساحة، وبأدوات تحكّم يشغّلها الموظفون من دون تدريب." } },
    { title: { en: "Integration with the building", ar: "التكامل مع المبنى" }, body: { en: "Interfaces to BMS, HVAC and our own KNX Lighting Controls, so one building runs from one set of agreed rules.", ar: "ربط مع نظام إدارة المبنى BMS والتكييف وأنظمة التحكّم بالإضاءة KNX لدينا، فيعمل المبنى كلّه وفق مجموعة واحدة من القواعد المتّفق عليها." } },
  ] as TextItem[],
  buildings: [
    { title: { en: "Commercial & Corporate", ar: "التجاري والشركات" }, body: { en: "Offices, business parks and headquarters.", ar: "المكاتب ومجمّعات الأعمال والمقرّات الرئيسية." } },
    { title: { en: "Healthcare", ar: "الرعاية الصحية" }, body: { en: "Hospitals, clinics and specialist facilities.", ar: "المستشفيات والعيادات والمنشآت التخصّصية." } },
    { title: { en: "Hospitality & Residential", ar: "الضيافة والسكن" }, body: { en: "Hotels, apartments and mixed-use developments.", ar: "الفنادق والشقق والمشاريع متعدّدة الاستخدامات." } },
    { title: { en: "Education", ar: "التعليم" }, body: { en: "Schools, universities and learning campuses.", ar: "المدارس والجامعات والمجمّعات التعليمية." } },
    { title: { en: "Government", ar: "الجهات الحكومية" }, body: { en: "Public buildings and secure facilities.", ar: "المباني العامة والمنشآت المؤمَّنة." } },
    { title: { en: "Retail & Entertainment", ar: "التجزئة والترفيه" }, body: { en: "Malls, venues and customer-facing spaces.", ar: "المجمّعات التجارية وصالات الفعاليات والمساحات المخصّصة للعملاء." } },
    { title: { en: "Industrial & Logistics", ar: "الصناعة والخدمات اللوجستية" }, body: { en: "Warehouses, factories and logistics hubs.", ar: "المستودعات والمصانع والمراكز اللوجستية." } },
    { title: { en: "Infrastructure", ar: "البنية التحتية" }, body: { en: "Large-scale and multi-site developments.", ar: "المشاريع الكبرى والمشاريع متعدّدة المواقع." } },
  ] as TextItem[],
  why: { en: "ELV stands for extra-low voltage. These are the low-current systems that run through every modern building: Structured Cabling and networks, cameras, Access Control, Public Address, Audio Visual and television distribution. They carry data, video and sound rather than power.", ar: "ELV اختصار للجهد شديد الانخفاض. وهي أنظمة التيار الخفيف التي تمتدّ في كل مبنى حديث: الكابلات المنظّمة والشبكات والكاميرات والتحكّم بالدخول والنداء العام والأنظمة السمعية والبصرية وتوزيع البثّ التلفزيوني. وهي تحمل البيانات والفيديو والصوت لا الطاقة." },
  helps: { en: "When these systems are designed together, they share information instead of working in isolation. A door event can call up the nearest camera, an announcement can reach the right zone, and the network behind it is sized for what it will carry. The building is safer, easier to operate and ready to grow.", ar: "حين تُصمَّم هذه الأنظمة معًا تتبادل المعلومات بدل أن يعمل كلٌّ منها بمعزل. فيستدعي حدث الباب أقرب كاميرا، ويصل الإعلان إلى المنطقة الصحيحة، وتكون الشبكة خلفها بالسعة التي تناسب ما ستحمله. والمبنى أكثر أمانًا وأسهل تشغيلًا وجاهز للتوسّع." },
  division: [
    { en: "Our ELV Division brings together engineering, project execution and technology integration to deliver dependable low-current systems for new-build and retrofit projects across Saudi Arabia.", ar: "يجمع قسم التيار الخفيف لدينا بين الهندسة وتنفيذ المشاريع وتكامل التقنيات، لتقديم أنظمة تيار خفيف يُعتمد عليها في المشاريع الجديدة ومشاريع التحديث في مختلف أنحاء المملكة العربية السعودية." },
    { en: "We focus on practical design, coordinated installation, clear documentation and responsive after-sales support — aligned with project specifications, authority requirements and client operating needs.", ar: "نركّز على التصميم العملي والتركيب المنسَّق والتوثيق الواضح ودعم ما بعد البيع سريع الاستجابة، بما يتوافق مع مواصفات المشروع ومتطلبات الجهات المختصّة واحتياجات التشغيل لدى العميل." },
  ] as Text[],
  divisionPoints: [
    { en: "Consultative system selection and value engineering", ar: "اختيار الأنظمة بالتشاور والهندسة القيمية" },
    { en: "Coordinated shop drawings, submittals and method statements", ar: "مخططات تنفيذية وتقديمات وبيانات أساليب عمل منسَّقة" },
    { en: "Qualified installation, testing and commissioning teams", ar: "فرق مؤهَّلة للتركيب والاختبار والتشغيل" },
    { en: "Integrated handover, training and lifecycle support", ar: "تسليم متكامل وتدريب ودعم طوال عمر النظام" },
  ] as Text[],
  services: [
    { en: "Structured Cabling & ICT", ar: "الكابلات المنظّمة وتقنية المعلومات" },
    { en: "IP CCTV & Video Surveillance", ar: "كاميرات المراقبة IP والمراقبة بالفيديو" },
    { en: "Access Control", ar: "التحكّم بالدخول" },
    { en: "Public Address & Voice Alarm", ar: "النداء العام والإنذار الصوتي" },
    { en: "Audio Visual Systems", ar: "الأنظمة السمعية والبصرية" },
    { en: "SMATV / IPTV & Guest Systems", ar: "أنظمة SMATV وIPTV وأنظمة النزلاء" },
    { en: "Testing, Commissioning & AMC", ar: "الاختبار والتشغيل وعقود الصيانة" },
    { en: "Multiple ELV systems", ar: "عدّة أنظمة تيار خفيف" },
  ] as Text[],
  steps: [
    { title: { en: "Survey & Requirements", ar: "المعاينة والمتطلبات" }, body: { en: "Scope, site conditions and operating needs agreed with the consultant and the people running the building.", ar: "نطاق العمل وظروف الموقع واحتياجات التشغيل، يُتّفق عليها مع الاستشاري ومع القائمين على تشغيل المبنى." } },
    { title: { en: "Design & Submittal", ar: "التصميم والتقديمات" }, body: { en: "System architecture, drawings, device schedules and BOQ, prepared in the consultant's format.", ar: "بنية النظام والمخططات وجداول الأجهزة وجدول الكميات، تُعدّ وفق نموذج الاستشاري." } },
    { title: { en: "Supply & Installation", ar: "التوريد والتركيب" }, body: { en: "Procurement and coordinated installation to the construction programme.", ar: "الشراء والتركيب المنسَّق وفق برنامج البناء." } },
    { title: { en: "AMC & SLA", ar: "عقود الصيانة ومستوى الخدمة" }, body: { en: "Annual maintenance contracts and service level agreements with agreed response times, preventive visits and ongoing technical support.", ar: "عقود صيانة سنوية واتفاقيات مستوى خدمة بأوقات استجابة متّفق عليها وزيارات وقائية ودعم فنّي مستمر." } },
  ] as TextItem[],
  faqs: [
    { title: { en: "What are ELV systems?", ar: "ما هي أنظمة التيار الخفيف ELV؟" }, body: { en: "ELV stands for extra-low voltage, also called low-current systems. It covers Structured Cabling and networks, CCTV, Access Control, Intrusion Detection, Public Address, Audio Visual and television distribution.", ar: "ELV اختصار للجهد شديد الانخفاض، وتُعرف أيضًا بأنظمة التيار الخفيف. وتشمل الكابلات المنظّمة والشبكات وكاميرات المراقبة والتحكّم بالدخول وكشف التسلّل والنداء العام والأنظمة السمعية والبصرية وتوزيع البثّ التلفزيوني." } },
    { title: { en: "Why use one contractor for all ELV systems?", ar: "لماذا مقاول واحد لجميع أنظمة التيار الخفيف؟" }, body: { en: "One scope means one design, one programme and one party responsible when systems interact. It removes the gaps between separate contractors and keeps the documentation consistent.", ar: "النطاق الواحد يعني تصميمًا واحدًا وبرنامجًا واحدًا وجهة واحدة مسؤولة حين تتفاعل الأنظمة. وهو يزيل الفجوات بين المقاولين المنفصلين ويحافظ على اتّساق التوثيق." } },
    { title: { en: "Can ELV connect to Lighting Controls and the BMS?", ar: "هل ترتبط أنظمة التيار الخفيف بالتحكّم بالإضاءة وبنظام إدارة المبنى؟" }, body: { en: "Yes. We design the interfaces from the start, including to our KNX Lighting Control Systems, so occupancy, scenes and alarms can work across systems.", ar: "نعم. نصمّم نقاط الربط من البداية، ومنها الربط مع أنظمة التحكّم بالإضاءة KNX لدينا، فيعمل الإشغال والمشاهد والإنذارات عبر الأنظمة كلّها." } },
    { title: { en: "Can you add ELV systems to an existing building?", ar: "هل يمكن إضافة هذه الأنظمة إلى مبنى قائم؟" }, body: { en: "Yes. We survey existing routes and rooms first, then phase the work so the building stays in use.", ar: "نعم. نعاين المسارات والغرف القائمة أولًا، ثم ننفّذ العمل على مراحل ليبقى المبنى قيد الاستخدام." } },
    { title: { en: "Do you offer maintenance after handover?", ar: "هل تقدّمون الصيانة بعد التسليم؟" }, body: { en: "Yes. We provide preventive maintenance and annual support contracts, along with spares and warranty coordination.", ar: "نعم. نقدّم الصيانة الوقائية وعقود الدعم السنوية، إلى جانب قطع الغيار وتنسيق الضمان." } },
    { title: { en: "What do you need from us to quote?", ar: "ما الذي تحتاجون إليه لتقديم عرض سعر؟" }, body: { en: "Floor plans or a ceiling plan, any consultant specification, and a short note on how each space is used. We reply with a design outline, a device schedule and a quotation.", ar: "مخططات الأدوار أو مخطط السقف، وأي مواصفات من الاستشاري، ونبذة قصيرة عن استخدام كل مساحة. ونردّ بتصوّر للتصميم وجدول أجهزة وعرض سعر." } },
  ] as TextItem[],
};
