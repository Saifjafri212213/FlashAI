import type { NewsStory } from '../../../shared/types.js';

export const FICTIONAL_NEWSROOM_STORIES: NewsStory[] = [
  {
    id: 'story-ai-regulation',
    clusterId: 'cluster-ai-regulation',
    headline:
      'Global AI Safety Accord Proposes Tiered Compute Thresholds and Mandatory Provenance Watermarking',
    summary:
      'Twenty-eight participating digital ministries released a draft AI regulation framework in Geneva on Monday, proposing tiered transparency audits for foundation models trained above 10^25 floating-point operations. The framework introduces mandatory machine-readable provenance labels for synthetic audio and video, while leaving national enforcement schedules and open-weight research exemptions subject to parliamentary review across member jurisdictions.',
    deepOverview:
      'Delegations representing 28 digital and technology ministries published the 64-page Geneva AI Governance Draft after six months of technical working-group sessions. Rather than imposing blanket bans on general-purpose model architectures, the proposal classifies AI systems by training compute scale and sector risk across healthcare, finance, and public infrastructure. Firms training frontier models would file pre-deployment red-team safety summaries with accredited evaluation institutes. Meanwhile, startup associations and academic labs urged negotiators to clarify carve-outs for open-weight models below commercial revenue thresholds.',
    keyTakeaways: [
      '28 digital ministries backed a two-tier safety audit draft in Geneva.',
      'Mandatory synthetic media provenance watermarks are proposed for major AI platforms.',
      'Open-weight academic exemptions and national penalty schedules remain unfinalized.',
    ],
    category: 'Technology',
    tags: ['AI Regulation', 'Governance', 'Watermarking', 'Open-Weight Models', 'Safety Audits'],
    imageUrl: '/covers/ai-regulation.webp',
    publisher: 'Meridian Tech Chronicle (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-30T02:15:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/ai-regulation-accord',
    isDemoData: true,
    importance: {
      score: 96,
      tier: 'critical',
      criteria: [
        '3 independent newsroom desks reported on the same Geneva policy draft',
        'Direct cross-border impact on developers, platforms, and public media trust',
        'Active regulatory updates and explicit unresolved technical clauses',
      ],
    },
    location: {
      country: 'Switzerland',
      city: 'Geneva',
      lat: 46.2044,
      lng: 6.1432,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 3,
    sources: [
      {
        id: 'src-ai-reg-1',
        publisher: 'Meridian Tech Chronicle',
        publisherType: 'tech',
        headline: 'Geneva AI Accord Targets Frontier Compute Audits and Synthetic Media Watermarks',
        angle: 'Focuses on technical compute thresholds (10^25 FLOPs) and watermarking standards.',
        emphasis: 'Highlights engineering feasibility and C2PA-style provenance metadata.',
        claims: [
          'Models trained above 10^25 FLOPs face mandatory pre-release safety evaluations.',
          'Audio and video generators must embed cryptographic provenance watermarks.',
        ],
        publishedAt: '2026-11-30T02:15:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/meridian-ai-accord',
        isDemoSource: true,
      },
      {
        id: 'src-ai-reg-2',
        publisher: 'Bharat Policy Post',
        publisherType: 'policy',
        headline: 'India Delegation Pushes Startup Sandboxes Inside New Global AI Governance Draft',
        angle: 'Centers on developing-economy startups, compliance costs, and multilingual safety.',
        emphasis: 'Notes push for regulatory sandboxes and non-English bias benchmarks.',
        claims: [
          'Indian delegates requested a 24-month compliance grace period for Series A startups.',
          'Multilingual safety benchmarks are listed as an annex item under discussion.',
        ],
        publishedAt: '2026-11-30T01:40:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/bharat-policy-ai-draft',
        isDemoSource: true,
      },
      {
        id: 'src-ai-reg-3',
        publisher: 'Global Civic Dispatch',
        publisherType: 'wire',
        headline: 'Negotiators Defer Penalty Rules While Advancing Draft AI Safety Accord',
        angle: 'Emphasizes remaining legal gaps, enforcement uncertainty, and parliamentary delays.',
        emphasis: 'Flags missing financial penalty formulas and cross-border audit recognition.',
        claims: [
          'No binding treaty signature date has been set yet.',
          'Enforcement agencies and fine ceilings remain left to domestic legislatures.',
        ],
        publishedAt: '2026-11-30T00:50:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/global-civic-ai-deferral',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      '28 participating digital ministries released a 64-page draft AI safety framework in Geneva.',
      'The draft proposes tiered evaluations anchored at a 10^25 FLOP training compute benchmark.',
      'All three reports confirm machine-readable watermarking for synthetic audio and video is included.',
    ],
    differingPerspectives: [
      'Meridian Tech Chronicle treats the draft as an engineering milestone for provenance tooling.',
      'Bharat Policy Post emphasizes startup compliance relief and multilingual evaluation needs.',
      'Global Civic Dispatch underscores that enforcement penalties and binding timelines are still missing.',
    ],
    unknowns: [
      'Exact statutory fine amounts and national enforcement start dates have not been decided.',
      'Whether open-weight university releases above the compute threshold qualify for full exemption remains unresolved.',
      'Cross-border mutual recognition between national AI safety institutes is still unconfirmed.',
    ],
    timeline: [
      {
        id: 'tl-ai-1',
        timestamp: '2026-05-14T09:00:00Z',
        phase: 'context',
        title: 'Technical Working Groups Convened',
        detail: '28 ministries chartered four working groups on compute reporting and media provenance.',
        sourcePublisher: 'Global Civic Dispatch',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/global-civic-ai-deferral',
      },
      {
        id: 'tl-ai-2',
        timestamp: '2026-11-29T18:30:00Z',
        phase: 'first-report',
        title: 'Leaked Draft Cited 10^24 FLOP Threshold',
        detail: 'Initial commentary suggested a lower compute threshold covering mid-sized models.',
        sourcePublisher: 'Meridian Tech Chronicle',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/meridian-ai-accord',
      },
      {
        id: 'tl-ai-3',
        timestamp: '2026-11-30T00:50:00Z',
        phase: 'correction',
        title: 'Correction: Published Draft Sets Threshold at 10^25 FLOPs',
        detail: 'Official text confirmed 10^25 FLOPs rather than 10^24 FLOPs, narrowing scope to frontier runs.',
        sourcePublisher: 'Global Civic Dispatch',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/global-civic-ai-deferral',
      },
      {
        id: 'tl-ai-4',
        timestamp: '2026-11-30T02:15:00Z',
        phase: 'official',
        title: 'Public Comment Window Opened for 60 Days',
        detail: 'Ministries invited startups, universities, and civil-society groups to file feedback.',
        sourcePublisher: 'Bharat Policy Post',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/bharat-policy-ai-draft',
      },
    ],
    claims: [
      {
        id: 'cl-ai-1',
        claim: 'Draft framework covers 28 participating ministries and proposes synthetic media provenance.',
        sourcePublisher: 'Meridian Tech Chronicle',
        status: 'verified',
        evidenceNote: 'Corroborated across all three newsroom reports and published annex text.',
        updatedAt: '2026-11-30T02:15:00Z',
      },
      {
        id: 'cl-ai-2',
        claim: 'Initial draft threshold was 10^24 FLOPs.',
        sourcePublisher: 'Meridian Tech Chronicle',
        status: 'corrected',
        evidenceNote: 'Corrected in final text to 10^25 FLOPs.',
        updatedAt: '2026-11-30T00:50:00Z',
      },
      {
        id: 'cl-ai-3',
        claim: '24-month startup grace period is already guaranteed across all member nations.',
        sourcePublisher: 'Bharat Policy Post',
        status: 'unverified',
        evidenceNote: 'Proposed by India delegation; final parliamentary adoption is still pending.',
        updatedAt: '2026-11-30T01:40:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: [
          'Universities and student AI clubs have 60 days to submit feedback on open-weight research definitions.',
        ],
        potentialImplications: [
          'Academic AI courses may integrate red-teaming and provenance verification labs into core syllabi.',
          'Students building consumer apps with AI video/voice APIs could need default watermark metadata headers.',
        ],
        reasoning: 'Tiered compute audits spare small student experiments, while distribution rules touch downstream apps.',
        citations: ['src-ai-reg-1', 'src-ai-reg-2'],
      },
      {
        group: 'businesses',
        confirmedConsequences: [
          'Frontier lab compliance teams must prepare standardized safety evaluation templates if adopted.',
        ],
        potentialImplications: [
          'B2B SaaS startups could benefit if the proposed 24-month sandbox exemption passes national legislatures.',
          'Media platforms may face higher verification infrastructure costs for automated watermark checking.',
        ],
        reasoning: 'Compliance overhead concentrates on high-compute providers and large distribution platforms.',
        citations: ['src-ai-reg-2', 'src-ai-reg-3'],
      },
      {
        group: 'society',
        confirmedConsequences: [
          'Public consultation directly includes civil-society review of non-English bias and deepfake safeguards.',
        ],
        potentialImplications: [
          'Mandatory provenance labels may help citizens distinguish synthetic voice clips from genuine broadcasts.',
          'Fragmented domestic enforcement could still leave cross-border misinformation gaps until harmonized.',
        ],
        reasoning: 'Provenance lowers verification friction, though technical watermarks alone cannot solve every misuse.',
        citations: ['src-ai-reg-1', 'src-ai-reg-3'],
      },
    ],
    glossary: [
      {
        term: 'Compute Threshold (10^25 FLOPs)',
        plainExplanation: 'A measure of total mathematical operations used to train an AI model, roughly marking frontier-scale systems.',
        beginnerAnalogy: 'Similar to measuring a ship by engine horsepower so tiny boats are not regulated like cargo tankers.',
        sourceStoryId: 'story-ai-regulation',
      },
      {
        term: 'Provenance Watermarking',
        plainExplanation: 'Cryptographic metadata attached to audio, images, or video showing how and when media was created or edited.',
        beginnerAnalogy: 'A tamper-evident digital passport stamp attached to an AI-generated file.',
        sourceStoryId: 'story-ai-regulation',
      },
      {
        term: 'Open-Weight Model',
        plainExplanation: 'An AI model whose trained numerical parameters are published so researchers can inspect or run it locally.',
        beginnerAnalogy: 'Sharing the complete blueprint and calibrated parts of an engine rather than keeping it behind a locked API.',
        sourceStoryId: 'story-ai-regulation',
      },
    ],
    relatedStoryIds: ['story-india-semiconductor', 'story-civic-camera-consent', 'story-quantum-encryption'],
    translations: {
      hi: {
        headline: 'वैश्विक AI सुरक्षा समझौते ने कंप्यूट सीमा और अनिवार्य वॉटरमार्किंग का प्रस्ताव रखा',
        summary:
          'सोमवार को जिनेवा में 28 डिजिटल मंत्रालयों ने एक मसौदा AI नियमन ढांचा जारी किया। इसमें 10^25 FLOPs से अधिक कंप्यूट पर प्रशिक्षित बड़े मॉडलों के लिए सुरक्षा जांच और सिंथेटिक ऑडियो-वीडियो पर अनिवार्य वॉटरमार्क का प्रस्ताव है। हालांकि, राष्ट्रीय स्तर पर नियम लागू होने की तारीखें, जुर्माने और ओपन-वेट शोध छूट अभी तय नहीं हुई हैं।',
        deepOverview:
          'छह महीने की तकनीकी चर्चा के बाद 28 देशों के मंत्रालयों ने 64 पन्नों का जिनेवा AI गवर्नेंस मसौदा प्रकाशित किया। इसमें सामान्य प्रतिबंध लगाने के बजाय कंप्यूट क्षमता और स्वास्थ्य, वित्त व सार्वजनिक ढांचे जैसे क्षेत्रों के जोखिम के आधार पर जांच प्रस्तावित की गई है। भारतीय प्रतिनिधिमंडल ने स्टार्टअप्स के लिए 24 महीने के सैंडबॉक्स और बहुभाषी सुरक्षा मानकों की मांग की है।',
        keyTakeaways: [
          '28 डिजिटल मंत्रालयों ने जिनेवा में दो-स्तरीय AI सुरक्षा मसौदा जारी किया।',
          'सिंथेटिक ऑडियो और वीडियो के लिए मशीन-पठनीय वॉटरमार्क प्रस्तावित हैं।',
          'ओपन-वेट शोध छूट और जुर्माने के नियम अभी संसद की मंजूरी के इंतजार में हैं।',
        ],
        unknowns: [
          'सटीक जुर्माना राशि और देश-वार लागू होने की अंतिम तारीख अभी तय नहीं हुई है।',
          'विश्वविद्यालयों के ओपन-वेट मॉडलों को पूरी छूट मिलेगी या नहीं, यह अभी अनिश्चित है।',
          'विभिन्न देशों की सुरक्षा एजेंसियां एक-दूसरे के ऑडिट को कैसे मान्यता देंगी, यह स्पष्ट नहीं है।',
        ],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
      'hi-Latn': {
        headline: 'Global AI Safety Accord ne Compute Threshold aur Mandatory Watermarking ka Draft Pesh Kiya',
        summary:
          'Geneva mein Monday ko 28 digital ministries ne ek AI regulation draft release kiya. Ismein 10^25 FLOPs se upar train hone wale frontier models ke liye safety audits aur synthetic audio-video par mandatory provenance watermarks ka proposal hai. Halanki har desh mein enforcement dates, penalties aur open-weight academic exemptions par abhi final faisla hona baaki hai.',
        deepOverview:
          'Chhah mahine ki working-group meetings ke baad 28 ministries ne 64-page ka Geneva AI Governance Draft nikala. Blanket ban ke bajay, model ke training compute aur healthcare ya finance jaise risk sectors ke hisaab se rules rakhe gaye hain. India delegation ne startups ke liye 24-month grace period aur multilingual bias testing par zor diya hai.',
        keyTakeaways: [
          '28 ministries ne Geneva mein two-tier AI safety audit draft release kiya.',
          'Synthetic audio aur video ke liye cryptographic provenance watermark zaroori hoga.',
          'Penalties, enforcement timelines aur open-weight research exemptions abhi confirm nahi hain.',
        ],
        unknowns: [
          'Har desh mein fine ki exact limit aur start date abhi decide nahi hui hai.',
          'Kya open-weight university models ko full exemption milega, yeh abhi unresolved hai.',
          'Alag-alag countries ke safety audits mutually accept honge ya nahi, yeh clear nahi hai.',
        ],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
      ar: {
        headline: 'اتفاقية عالمية لسلامة الذكاء الاصطناعي تقترح حدود الحوسبة والعلامة المائية الإلزامية',
        summary:
          'أصدرت ثمانٍ وعشرون وزارة رقمية في جنيف يوم الاثنين مسودة إطار عمل لتنظيم الذكاء الاصطناعي، تقترح تدقيقات شفافية متدرجة للنماذج المدربة فوق 10^25 عملية حسابية، وعلامات أصل إلزامية للمحتوى الصوتي والمرئي المُولّد. ولا تزال جداول التنفيذ الوطنية وإعفاءات الأبحاث المفتوحة قيد المراجعة البرلمانية.',
        deepOverview:
          'نشر ممثلو 28 وزارة وثيقة حوكمة الذكاء الاصطناعي المكونة من 64 صفحة بعد ستة أشهر من الاجتماعات الفنية. وتعتمد المسودة على تقييم المخاطر وحجم الحوسبة بدلاً من الحظر الشامل، بينما تبقى الغرامات التفصيلية وإعفاءات الجامعات غير محسومة بعد.',
        keyTakeaways: [
          'دعمت 28 وزارة رقمية مسودة تدقيق سلامة من مستويين في جنيف.',
          'اقتراح علامات مائية إلزامية للتحقق من أصل الصوت والفيديو الاصطناعي.',
          'تظل جداول العقوبات وإعفاءات النماذج المفتوحة غير مؤكدة حتى الآن.',
        ],
        unknowns: [
          'لم يتم تحديد قيمة الغرامات القانونية أو مواعيد البدء الوطنية بعد.',
          'لا يزال إعفاء النماذج الجامعية مفتوحة الأوزان قيد النقاش.',
        ],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
      ur: {
        headline: 'عالمی AI سیفٹی معاہدے میں کمپیوٹ حد اور لازمی واٹر مارکنگ کی تجویز',
        summary:
          'جنیوا میں پیر کے روز 28 ڈیجیٹل وزارتوں نے AI ریگولیشن کا مسودہ جاری کیا جس میں 10^25 FLOPs سے زائد کمپیوٹ پر تربیت یافتہ ماڈلز کے لیے حفاظتی آڈٹ اور مصنوعی آڈیو و ویڈیو پر لازمی واٹر مارکنگ کی تجویز دی گئی ہے۔ تاہم قومی نفاذ کی تاریخیں اور اوپن ویٹ تحقیقی استثنیٰ ابھی غیر حتمی ہیں۔',
        deepOverview:
          'چھ ماہ کے تکنیکی اجلاسوں کے بعد 28 ممالک کی وزارتوں نے 64 صفحات پر مشتمل جنیوا AI گورننس ڈرافٹ پیش کیا۔ اس میں عمومی پابندی کے بجائے کمپیوٹ حجم اور شعبہ جاتی خطرات کے مطابق جانچ تجویز کی گئی ہے۔',
        keyTakeaways: [
          '28 وزارتوں نے جنیوا میں دو سطحی AI سیفٹی مسودہ پیش کیا۔',
          'مصنوعی آڈیو اور ویڈیو کے لیے لازمی واٹر مارک تجویز کیے گئے ہیں۔',
          'جرمانے اور اوپن ویٹ تحقیقی استثنیٰ ابھی غیر مصدقہ ہیں۔',
        ],
        unknowns: [
          'قومی نفاذ کی حتمی تاریخیں اور جرمانے کی شرح ابھی طے نہیں ہوئی۔',
          'یونیورسٹی کے اوپن ویٹ ماڈلز کو مکمل استثنیٰ ملے گا یا نہیں، یہ غیر واضح ہے۔',
        ],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
    },
  },
  {
    id: 'story-india-semiconductor',
    clusterId: 'cluster-india-semiconductor',
    headline:
      'India Approves Three Domestic Semiconductor Packaging Hubs Under Digital Infrastructure Expansion',
    summary:
      'Union electronics officials approved three commercial semiconductor OSAT packaging facilities across Gujarat, Karnataka, and Assam on Sunday, committing public-private incentives worth ₹18,400 crore over five years. The hubs target automotive power chips, telecom transceivers, and AI edge controllers, while long-term wafer fabrication timelines and skilled cleanroom staffing pipelines remain under phased review.',
    deepOverview:
      'The Digital Infrastructure Board cleared joint ventures partnering Indian electronics manufacturers with East Asian and European packaging specialists. Rather than waiting solely for leading-edge lithography fabs, planners prioritized Outsourced Semiconductor Assembly and Test (OSAT) plants capable of entering pilot runs within 18 months. State industrial authorities in Dholera, Bengaluru, and Morigaon will supply dedicated grid water-recycling corridors, while engineering universities launch cleanroom metrology fellowships.',
    keyTakeaways: [
      '₹18,400 crore in joint incentives cleared across Gujarat, Karnataka, and Assam.',
      'Focus sits on OSAT chip packaging for EV power electronics, telecom, and edge AI.',
      'Pilot line start dates depend on equipment import lead times and cleanroom hiring.',
    ],
    category: 'India',
    tags: ['India', 'Semiconductors', 'Technology', 'Manufacturing', 'OSAT'],
    imageUrl: '/covers/india-semiconductor.webp',
    publisher: 'Deccan Silicon Wire (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-30T01:20:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/india-semiconductor-hubs',
    isDemoData: true,
    importance: {
      score: 92,
      tier: 'critical',
      criteria: [
        'Multi-state industrial commitment across three Indian manufacturing corridors',
        'Bridges India policy, domestic startups, and global hardware supply chains',
        'Confirmed incentive numbers paired with transparent delivery unknowns',
      ],
    },
    location: {
      country: 'India',
      city: 'Bengaluru',
      lat: 12.9716,
      lng: 77.5946,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 3,
    sources: [
      {
        id: 'src-semi-1',
        publisher: 'Deccan Silicon Wire',
        publisherType: 'tech',
        headline: 'Three OSAT Chip Packaging Hubs Cleared with ₹18,400 Crore Backing',
        angle: 'Details technical packaging nodes for EV power chips and edge AI controllers.',
        emphasis: 'Focuses on 18-month pilot assembly timelines and partner tech transfer.',
        claims: [
          'Combined public-private commitments total ₹18,400 crore over five years.',
          'Assam facility focuses on wire-bond and flip-chip automotive modules.',
        ],
        publishedAt: '2026-11-30T01:20:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/deccan-semi-osat',
        isDemoSource: true,
      },
      {
        id: 'src-semi-2',
        publisher: 'Bharat Policy Post',
        publisherType: 'policy',
        headline: 'Regional Talent and Water Corridors Key to New Chip Packaging Approvals',
        angle: 'Examines state infrastructure subsidies, water recycling, and university training.',
        emphasis: 'Highlights regional balance across Western, Southern, and Northeastern India.',
        claims: [
          'Twelve public engineering institutes signed cleanroom metrology training agreements.',
        ],
        publishedAt: '2026-11-30T00:35:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/bharat-semi-corridors',
        isDemoSource: true,
      },
      {
        id: 'src-semi-3',
        publisher: 'Indus Commerce Daily',
        publisherType: 'wire',
        headline: 'Analysts Watch Equipment Lead Times in India Semiconductor Packaging Push',
        angle: 'Takes a cautious supply-chain view on tooling imports and yield ramp.',
        emphasis: 'Questions whether commercial yields will hit targets before late 2028.',
        claims: [
          'Specialty substrate chemicals still require imports during Phase 1.',
        ],
        publishedAt: '2026-11-29T23:45:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/indus-semi-yields',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'Three OSAT packaging hubs were approved across Gujarat, Karnataka, and Assam.',
      'Total incentive and co-investment envelope stands at ₹18,400 crore over five years.',
      'Primary target sectors include EV power electronics, telecom transceivers, and edge AI modules.',
    ],
    differingPerspectives: [
      'Deccan Silicon Wire highlights rapid 18-month pilot assembly readiness.',
      'Bharat Policy Post stresses balanced regional industrial development and university fellowships.',
      'Indus Commerce Daily cautions that imported substrate chemicals may bottleneck margins.',
    ],
    unknowns: [
      'Exact quarterly volume yield targets for commercial export shipments are undisclosed.',
      'Tooling customs clearance timelines for cleanroom dicing lines remain unconfirmed.',
    ],
    timeline: [
      {
        id: 'tl-semi-1',
        timestamp: '2025-11-10T10:00:00Z',
        phase: 'context',
        title: 'OSAT Feasibility Applications Invited',
        detail: 'Electronics ministry opened revised capital-subsidy window for packaging consortia.',
        sourcePublisher: 'Bharat Policy Post',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/bharat-semi-corridors',
      },
      {
        id: 'tl-semi-2',
        timestamp: '2026-11-29T23:45:00Z',
        phase: 'first-report',
        title: 'Board Cleared Three Packaging Proposals',
        detail: 'Initial brief named Gujarat and Karnataka sites before Assam addendum confirmation.',
        sourcePublisher: 'Indus Commerce Daily',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/indus-semi-yields',
      },
      {
        id: 'tl-semi-3',
        timestamp: '2026-11-30T01:20:00Z',
        phase: 'official',
        title: 'Full Tri-State Allocation Released',
        detail: 'Official release confirmed ₹18,400 crore outlay including the Morigaon hub in Assam.',
        sourcePublisher: 'Deccan Silicon Wire',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/deccan-semi-osat',
      },
    ],
    claims: [
      {
        id: 'cl-semi-1',
        claim: '₹18,400 crore joint outlay covers three OSAT hubs in Gujarat, Karnataka, and Assam.',
        sourcePublisher: 'Deccan Silicon Wire',
        status: 'verified',
        evidenceNote: 'Confirmed in official Electronics Board summary across all sources.',
        updatedAt: '2026-11-30T01:20:00Z',
      },
      {
        id: 'cl-semi-2',
        claim: 'Plants will eliminate all semiconductor substrate imports by 2027.',
        sourcePublisher: 'Indus Commerce Daily',
        status: 'disputed',
        evidenceNote: 'Industry analysts note specialty substrates remain imported during Phase 1.',
        updatedAt: '2026-11-29T23:45:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: [
          'Twelve Indian engineering institutes signed cleanroom metrology fellowship agreements.',
        ],
        potentialImplications: [
          'ECE, VLSI, and materials science graduates may find new domestic packaging and QA roles.',
        ],
        reasoning: 'OSAT testing and reliability labs require trained engineers alongside fab technicians.',
        citations: ['src-semi-2'],
      },
      {
        group: 'businesses',
        confirmedConsequences: [
          'Indian EV and telecom OEMs gain domestic packaging partners for power and RF modules.',
        ],
        potentialImplications: [
          'Hardware startups could shorten prototype-to-batch packaging cycles if local capacity opens on time.',
        ],
        reasoning: 'Local assembly lowers logistics friction once commercial lines pass qualification.',
        citations: ['src-semi-1', 'src-semi-3'],
      },
      {
        group: 'society',
        confirmedConsequences: [
          'Dedicated water-recycling corridors are mandated in Dholera, Bengaluru, and Morigaon.',
        ],
        potentialImplications: [
          'Northeastern industrial diversification in Assam could anchor ancillary logistics employment.',
        ],
        reasoning: 'Spreading plants beyond metro clusters creates regional technical infrastructure.',
        citations: ['src-semi-2'],
      },
    ],
    glossary: [
      {
        term: 'OSAT (Outsourced Semiconductor Assembly and Test)',
        plainExplanation: 'Facilities that take finished silicon wafers, slice them into chips, package them in protective housings, and test performance.',
        beginnerAnalogy: 'Like the precision bottling, sealing, and quality-testing facility after a delicate ingredient is synthesized.',
        sourceStoryId: 'story-india-semiconductor',
      },
      {
        term: 'Flip-Chip Packaging',
        plainExplanation: 'A compact chip mounting method using tiny solder bumps directly under the silicon die for faster signal speed and heat control.',
        beginnerAnalogy: 'Plugging a processor straight down onto a board instead of running long side wires.',
        sourceStoryId: 'story-india-semiconductor',
      },
    ],
    relatedStoryIds: ['story-ai-regulation', 'story-startup-ev', 'story-upi-trade'],
    translations: {
      hi: {
        headline: 'भारत ने डिजिटल बुनियादी ढांचे के तहत तीन घरेलू सेमीकंडक्टर पैकेजिंग हब को मंजूरी दी',
        summary:
          'केंद्रीय इलेक्ट्रॉनिक्स अधिकारियों ने रविवार को गुजरात, कर्नाटक और असम में तीन वाणिज्यिक सेमीकंडक्टर OSAT पैकेजिंग केंद्रों को मंजूरी दी। पांच वर्षों में 18,400 करोड़ रुपये के निवेश से ईवी पावर चिप्स, टेलीकॉम उपकरण और एज AI नियंत्रक तैयार किए जाएंगे, जबकि वेफर निर्माण और स्वच्छ-कक्ष भर्ती समयसीमा की समीक्षा जारी है।',
        deepOverview:
          'डिजिटल इन्फ्रास्ट्रक्चर बोर्ड ने भारतीय निर्माताओं और अंतरराष्ट्रीय पैकेजिंग विशेषज्ञों के संयुक्त उपक्रमों को हरी झंडी दी है। ये संयंत्र 18 महीनों में पायलट परीक्षण शुरू करने का लक्ष्य रखते हैं और 12 इंजीनियरिंग संस्थानों के साथ प्रशिक्षण समझौते किए गए हैं।',
        keyTakeaways: [
          'गुजरात, कर्नाटक और असम में तीन OSAT हब के लिए 18,400 करोड़ रुपये मंजूर।',
          'ईवी पावर इलेक्ट्रॉनिक्स, टेलीकॉम और एज AI मॉड्यूल पर मुख्य ध्यान।',
          'आयातित सब्सट्रेट रसायनों और उपकरणों की समयसीमा अभी अनिश्चित है।',
        ],
        unknowns: [
          'वाणिज्यिक निर्यात के सटीक तिमाही उत्पादन लक्ष्य अभी सार्वजनिक नहीं किए गए हैं।',
          'क्लीनरूम उपकरणों की कस्टम क्लियरेंस समयसीमा की पुष्टि अभी बाकी है।',
        ],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
      'hi-Latn': {
        headline: 'India ne Gujarat, Karnataka aur Assam mein 3 Semiconductor Packaging Hubs Approve Kiye',
        summary:
          'Sunday ko Union electronics officials ne Gujarat, Karnataka aur Assam mein teen commercial semiconductor OSAT packaging hubs approve kiye hain. Paanch saal mein ₹18,400 crore ke public-private incentives ke saath EV power chips, telecom transceivers aur edge AI controllers par focus hoga, jabki equipment lead times aur yield targets abhi phased review mein hain.',
        deepOverview:
          'Digital Infrastructure Board ne Indian manufacturers aur global packaging partners ke joint ventures clear kiye. 18 mahine mein pilot lines shuru karne ka target hai aur 12 engineering colleges ke saath cleanroom metrology fellowships sign hui hain.',
        keyTakeaways: [
          '₹18,400 crore ke outlay se Gujarat, Karnataka aur Assam mein 3 OSAT hubs.',
          'EV power chips, telecom aur edge AI hardware par main focus.',
          'Specialty substrate imports aur exact commercial yield timeline abhi unconfirmed hai.',
        ],
        unknowns: [
          'Commercial export volume targets abhi disclose nahi hue hain.',
          'Cleanroom equipment import timelines par clarity aana baaki hai.',
        ],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
      ar: {
        headline: 'الهند توافق على ثلاثة مراكز محلية لتغليف أشباه الموصلات ضمن توسعة البنية الرقمية',
        summary:
          'وافق مسؤولو الإلكترونيات يوم الأحد على إنشاء ثلاثة مراكز تجارية لتغليف أشباه الموصلات في غوجارات وكارناتاكا وآسام باستثمارات مشتركة تبلغ 18,400 كرور روبية على مدى خمس سنوات، تستهدف رقائق السيارات الكهربائية والاتصالات والذكاء الاصطناعي الطرفي.',
        deepOverview:
          'أقر المجلس مشاريع مشتركة تهدف لبدء خطوط تجريبية خلال 18 شهراً، مع اتفاقيات تدريب في 12 معهداً هندسياً.',
        keyTakeaways: [
          'تخصيص 18,400 كرور روبية لثلاثة مراكز OSAT في ثلاث ولايات.',
          'تركيز على رقائق الطاقة والاتصالات والذكاء الاصطناعي الطرفي.',
        ],
        unknowns: ['أهداف الإنتاج الربعية ومواعيد استيراد المعدات لا تزال غير مؤكدة.'],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
    },
  },
  {
    id: 'story-startup-ev',
    clusterId: 'cluster-startup-ev',
    headline:
      'Bengaluru Battery Startup Unveils Modular Fast-Swap Urban Logistics Fleet Across Five Cities',
    summary:
      'VoltGrid Mobility, a Bengaluru clean-tech startup founded by former power-grid engineers, launched modular LFP battery-swapping stations across five Indian logistics corridors on Saturday. Early fleet trials report 90-second pack exchanges for three-wheeler cargo vans, while independent battery-degradation benchmarks across peak summer temperatures remain pending third-party verification.',
    deepOverview:
      'Backed by climate venture funds, VoltGrid operates 42 automated swap kiosks serving e-commerce and grocery delivery riders in Bengaluru, Pune, Hyderabad, Chennai, and Ahmedabad. The modular lithium-iron-phosphate packs feature passive phase-change cooling plates designed for ambient temperatures above 42°C. Fleet operators pay per kilowatt-hour swapped rather than owning batteries upfront, though long-term cell cycle life beyond 1,800 cycles awaits independent testing.',
    keyTakeaways: [
      '42 modular LFP swap kiosks launched across five Indian logistics cities.',
      'Pay-per-swap model lowers upfront vehicle cost for cargo riders.',
      'Independent summer cycle-life verification beyond 1,800 swaps is still pending.',
    ],
    category: 'Startups',
    tags: ['Startups', 'EV', 'India', 'Clean Mobility', 'Batteries'],
    imageUrl: '/covers/startup-ev.webp',
    publisher: 'Venture Pulse India (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-29T20:10:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/bengaluru-battery-swap-fleet',
    isDemoData: true,
    importance: {
      score: 82,
      tier: 'high',
      criteria: [
        'Covers five Indian urban logistics markets simultaneously',
        'Separates vendor trial claims from pending independent thermal audits',
      ],
    },
    location: {
      country: 'India',
      city: 'Pune',
      lat: 18.5204,
      lng: 73.8567,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-ev-1',
        publisher: 'Venture Pulse India',
        publisherType: 'tech',
        headline: 'VoltGrid Rolls Out 42 Automated LFP Swap Stations for Urban Cargo Fleets',
        angle: 'Highlights unit economics and 90-second swap speed.',
        emphasis: 'Focuses on rider uptime gains.',
        claims: ['Automated kiosks complete mechanical swap and lock checks in 90 seconds.'],
        publishedAt: '2026-11-29T20:10:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/venture-voltgrid',
        isDemoSource: true,
      },
      {
        id: 'src-ev-2',
        publisher: 'Green Horizon Monitor',
        publisherType: 'regional',
        headline: 'Thermal Longevity Questions Remain as Battery-Swap Logistics Expand',
        angle: 'Evaluates grid peak load and battery recycling plans.',
        emphasis: 'Notes absence of independent 42°C summer degradation telemetry.',
        claims: ['Third-party endurance test report is not expected until mid-2027.'],
        publishedAt: '2026-11-29T18:00:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/green-voltgrid-audit',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'VoltGrid deployed 42 swap kiosks across Bengaluru, Pune, Hyderabad, Chennai, and Ahmedabad.',
      'The packs use lithium-iron-phosphate (LFP) chemistry with pay-per-use billing.',
    ],
    differingPerspectives: [
      'Venture Pulse India underscores capital efficiency for gig-logistics startups.',
      'Green Horizon Monitor stresses unverified high-heat degradation metrics.',
    ],
    unknowns: [
      'Independent third-party cycle degradation data above 42°C is not yet published.',
      'End-of-life cell recycling contracts with certified smelters have not been disclosed.',
    ],
    timeline: [
      {
        id: 'tl-ev-1',
        timestamp: '2026-04-12T08:00:00Z',
        phase: 'context',
        title: 'Closed 6-Month Bengaluru Pilot',
        detail: 'Initial 8-station trial tested phase-change thermal plates on 140 cargo vans.',
        sourcePublisher: 'Venture Pulse India',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/venture-voltgrid',
      },
      {
        id: 'tl-ev-2',
        timestamp: '2026-11-29T20:10:00Z',
        phase: 'official',
        title: 'Five-City Network Opened',
        detail: 'Commercial expansion went live across 42 automated swap cabinets.',
        sourcePublisher: 'Venture Pulse India',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/venture-voltgrid',
      },
    ],
    claims: [
      {
        id: 'cl-ev-1',
        claim: '42 kiosks live across 5 cities.',
        sourcePublisher: 'Venture Pulse India',
        status: 'verified',
        evidenceNote: 'Confirmed by both newsroom reports.',
        updatedAt: '2026-11-29T20:10:00Z',
      },
      {
        id: 'cl-ev-2',
        claim: 'Packs sustain 2,500 cycles at peak 45°C Indian summer conditions.',
        sourcePublisher: 'Green Horizon Monitor',
        status: 'unverified',
        evidenceNote: 'Independent third-party test report is pending until mid-2027.',
        updatedAt: '2026-11-29T18:00:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Battery telemetry engineering internships opened in Pune and Bengaluru.'],
        potentialImplications: ['More campus EV clubs may adopt standardized LFP pack safety protocols.'],
        reasoning: 'Swappable battery management increases demand for embedded firmware talent.',
        citations: ['src-ev-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Last-mile logistics fleets can lease charged kWh without buying packs.'],
        potentialImplications: ['Smaller urban couriers may transition away from diesel three-wheelers faster.'],
        reasoning: 'Removing battery capex lowers entry barrier for small delivery fleets.',
        citations: ['src-ev-1', 'src-ev-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Zero tailpipe emissions on converted urban cargo routes.'],
        potentialImplications: ['Off-peak kiosk charging could ease local transformer load if grid-synced.'],
        reasoning: 'Centralized cabinets allow smart overnight charging schedules.',
        citations: ['src-ev-2'],
      },
    ],
    glossary: [
      {
        term: 'LFP (Lithium Iron Phosphate)',
        plainExplanation: 'A rechargeable battery chemistry prized for thermal stability and longer cycle life compared to cobalt-based cells.',
        beginnerAnalogy: 'Built like an endurance marathon runner rather than a lightweight sprinter.',
        sourceStoryId: 'story-startup-ev',
      },
    ],
    relatedStoryIds: ['story-india-semiconductor', 'story-climate-grid'],
    translations: {
      hi: {
        "headline": "बेंगलुरु के स्टार्टअप ने पाँच शहरों में बैटरी बदलने के केंद्र खोले",
        "summary": "बिजली ग्रिड के पूर्व इंजीनियरों की कंपनी वोल्टग्रिड ने शनिवार को पाँच माल ढुलाई मार्गों पर एलएफपी बैटरी स्टेशन शुरू किए। शुरुआती परीक्षण में तिपहिया मालवाहक की बैटरी 90 सेकंड में बदली गई। भीषण गर्मी में बैटरी के क्षरण की स्वतंत्र जाँच बाकी है।",
        "deepOverview": "जलवायु निवेश कोषों की मदद से बेंगलुरु, पुणे, हैदराबाद, चेन्नई और अहमदाबाद में 42 स्वचालित केंद्र चल रहे हैं। बैटरी की शीतलन प्लेटें 42°C से अधिक तापमान के लिए बनी हैं। डिलीवरी संचालक बैटरी खरीदने के बजाय प्रति किलोवाट-घंटा भुगतान करते हैं। 1,800 चक्रों के बाद के प्रदर्शन की स्वतंत्र जाँच बाकी है।",
        "keyTakeaways": [
          "पाँच शहरों में 42 केंद्र खुले।",
          "प्रति उपयोग भुगतान से शुरुआती लागत घटती है।",
          "गर्मी में 1,800 चक्रों के बाद बैटरी की उम्र की पुष्टि बाकी है।"
        ],
        "unknowns": [
          "42°C से ऊपर क्षरण के स्वतंत्र आँकड़े प्रकाशित नहीं हुए हैं।",
          "पुरानी बैटरियों के पुनर्चक्रण के अनुबंध सार्वजनिक नहीं हुए हैं।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
      'hi-Latn': {
        headline: 'Bengaluru Battery Startup ne 5 Cities mein 90-Second Fast-Swap EV Logistics Fleet Launch Kiya',
        summary:
          'VoltGrid Mobility ne Saturday ko Bengaluru, Pune, Hyderabad, Chennai aur Ahmedabad mein 42 modular LFP battery-swapping kiosks launch kiye. Trials mein 90-second battery exchange dikhaya gaya hai, lekin tez garmi mein long-term battery degradation par independent third-party report abhi baaki hai.',
        deepOverview:
          'Is model mein delivery riders battery kharidne ke bajay per-kWh pay karte hain. Halanki 42°C se upar summer endurance aur recycling tie-ups par independent verification abhi pending hai.',
        keyTakeaways: [
          '5 Indian cities mein 42 modular LFP battery swap stations shuru.',
          'Pay-per-swap model se urban delivery fleets ki upfront cost kam hoti hai.',
          'Extreme summer battery life par independent audit abhi pending hai.',
        ],
        unknowns: ['42°C+ garmi mein 1,800 cycles ke baad degradation data abhi third-party verified nahi hai.'],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
    },
  },
  {
    id: 'story-space-lunar',
    clusterId: 'cluster-space-lunar',
    headline:
      'Lunar Polar Ice Drilling Probe Completes Cryogenic Vacuum Verification Ahead of Launch Window',
    summary:
      'Joint mission engineers completed 14-day cryogenic vacuum testing on a rotary lunar polar drill designed to sample permanently shadowed craters near the Moon’s south pole. The drill extracted synthetic regolith cores at minus 185 degrees Celsius without actuator stalling, though exact orbital transfer launch slots and international spectrometer calibration schedules remain under final orbital review.',
    deepOverview:
      'Engineers tested the percussive-rotary corer inside a liquid-nitrogen thermal chamber simulating sunlit ridge transitions and deep polar cold traps. Telemetry verified autonomous torque backoff when striking simulated basalt inclusions. Mission planners must still lock final trajectory windows and share cross-calibration curves for the onboard mass spectrometer.',
    keyTakeaways: [
      'Rotary polar drill passed 14-day minus 185°C vacuum chamber trials.',
      'Autonomous torque backoff prevented drill stalling on basalt inclusions.',
      'Final launch window and spectrometer calibration logs remain unconfirmed.',
    ],
    category: 'Science',
    tags: ['Space', 'Science', 'Lunar Exploration', 'Robotics'],
    imageUrl: '/covers/space-lunar.webp',
    publisher: 'Sovereign Science Review (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-29T16:45:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/lunar-polar-drill-verification',
    isDemoData: true,
    importance: {
      score: 86,
      tier: 'high',
      criteria: [
        'Verified hardware milestone in deep-space cryogenic engineering',
        'Significant scientific interest in polar water-ice volatility',
      ],
    },
    location: {
      country: 'India',
      city: 'Sriharikota',
      lat: 13.7199,
      lng: 80.2304,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-space-1',
        publisher: 'Sovereign Science Review',
        publisherType: 'tech',
        headline: 'Cryogenic Vacuum Chamber Validates Autonomous Polar Regolith Drill',
        angle: 'Covers mechanical torque algorithms and regolith simulant composition.',
        emphasis: 'Focuses on -185°C lubricant-free bearing performance.',
        claims: ['Drill operated continuously for 14 simulated days at -185°C.'],
        publishedAt: '2026-11-29T16:45:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/sovereign-lunar-drill',
        isDemoSource: true,
      },
      {
        id: 'src-space-2',
        publisher: 'Global Civic Dispatch',
        publisherType: 'wire',
        headline: 'Launch Window Still Open as Joint Polar Lander Clears Thermal Tests',
        angle: 'Notes schedule dependencies on orbital alignment and payload integration.',
        emphasis: 'Highlights unconfirmed launch month.',
        claims: ['Mission consortium has not locked a calendar launch date yet.'],
        publishedAt: '2026-11-29T14:20:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/global-polar-window',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'The lunar polar drill passed cryogenic thermal-vacuum testing down to -185°C.',
      'Final launch window dates have not been formally announced.',
    ],
    differingPerspectives: [
      'Sovereign Science Review spotlights mechanical reliability breakthroughs.',
      'Global Civic Dispatch emphasizes schedule uncertainties before integration.',
    ],
    unknowns: ['Exact calendar launch date and final spectrometer cross-calibration data.'],
    timeline: [
      {
        id: 'tl-sp-1',
        timestamp: '2026-11-15T10:00:00Z',
        phase: 'first-report',
        title: 'Thermal Chamber Run Started',
        detail: '14-day cryogenic test sequence began using simulated lunar highlands regolith.',
        sourcePublisher: 'Sovereign Science Review',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/sovereign-lunar-drill',
      },
      {
        id: 'tl-sp-2',
        timestamp: '2026-11-29T16:45:00Z',
        phase: 'official',
        title: 'Qualification Passed',
        detail: 'Zero actuator stalls recorded during simulated basalt collision tests.',
        sourcePublisher: 'Sovereign Science Review',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/sovereign-lunar-drill',
      },
    ],
    claims: [
      {
        id: 'cl-sp-1',
        claim: 'Rotary drill survived -185°C chamber test without stalling.',
        sourcePublisher: 'Sovereign Science Review',
        status: 'verified',
        evidenceNote: 'Confirmed by test log summary.',
        updatedAt: '2026-11-29T16:45:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Public datasets of lunar simulant drilling telemetry will be archived for university robotics labs.'],
        potentialImplications: ['Stronger student interest in planetary instrumentation and autonomous control.'],
        reasoning: 'Open engineering logs provide rare benchmark data for robotics curricula.',
        citations: ['src-space-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Cryogenic dry-lubricated actuators proved viability at extreme cold.'],
        potentialImplications: ['Spin-off demand in LNG valves and cold-chain industrial robotics.'],
        reasoning: 'Dry bearings engineered for space often transfer to terrestrial cryogenic equipment.',
        citations: ['src-space-1'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Advances public readiness for future polar resource mapping.'],
        potentialImplications: ['Direct evidence of accessible subsurface ice could reshape long-term lunar base planning.'],
        reasoning: 'Confirming ice distribution guides international cooperation treaties.',
        citations: ['src-space-2'],
      },
    ],
    glossary: [
      {
        term: 'Regolith',
        plainExplanation: 'The layer of loose, fractured rock, dust, and mineral grains covering the surface of the Moon.',
        beginnerAnalogy: 'Sharp, unweathered moon grit rather than Earth soil containing organic life.',
        sourceStoryId: 'story-space-lunar',
      },
    ],
    relatedStoryIds: ['story-heatwave-mesh', 'story-climate-grid'],
    translations: {
      hi: {
        "headline": "चंद्रमा के ध्रुवीय गड्ढों के लिए बनी ड्रिल ने निर्वात परीक्षण पूरा किया",
        "summary": "इंजीनियरों ने दक्षिणी ध्रुव के पास हमेशा छाया में रहने वाले गड्ढों से नमूने लेने वाली ड्रिल का 14 दिन परीक्षण किया। माइनस 185°C पर उसने बिना अटके कृत्रिम चंद्र मिट्टी के नमूने निकाले। प्रक्षेपण और उपकरण के अंशांकन का कार्यक्रम अभी तय होना है।",
        "deepOverview": "तरल नाइट्रोजन वाले कक्ष में धूप वाली धारों से लेकर ध्रुवीय ठंड तक के हालात बनाए गए। बेसाल्ट जैसी बाधा पर ड्रिल ने अपने आप घुमाव का बल घटाया। दल को उड़ान का समय तय करना और द्रव्यमान स्पेक्ट्रोमीटर के तुलनात्मक अंशांकन के आँकड़े साझा करना बाकी है।",
        "keyTakeaways": [
          "ड्रिल ने −185°C पर 14 दिन का परीक्षण पूरा किया।",
          "बल अपने आप घटने से ड्रिल चट्टान पर नहीं अटकी।",
          "प्रक्षेपण और अंशांकन की अंतिम पुष्टि बाकी है।"
        ],
        "unknowns": [
          "प्रक्षेपण की तारीख और स्पेक्ट्रोमीटर के अंतिम अंशांकन के आँकड़े अज्ञात हैं।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-upi-trade',
    clusterId: 'cluster-upi-trade',
    headline:
      'Digital Trade Corridors Cut Cross-Border Invoice Settlement Between Mumbai and Singapore Under Ninety Seconds',
    summary:
      'A pilot instant-settlement corridor connecting regulated payment gateways in Mumbai and Singapore cleared ₹420 crore in small-exporter trade invoices this month, cutting average settlement times from two business days to under 90 seconds. Central bank observers caution that full bilateral tax-reconciliation standards and higher transaction caps remain subject to audit before general rollout.',
    deepOverview:
      'Participating mid-sized textile, software, and component exporters settled real-time cross-border invoices using standardized ISO 20022 messaging paired with instant foreign-exchange liquidity quotes. Small firms previously waited 36 to 72 hours for correspondent banking clearing. While pilot latency fell sharply, compliance officers noted that automated GST and customs reconciliation still requires manual exception checks on multi-currency refunds.',
    keyTakeaways: [
      '₹420 crore in SME export invoices cleared via instant Mumbai–Singapore rail.',
      'Settlement time dropped from 2 days to under 90 seconds in pilot cohorts.',
      'Higher transaction caps and automated tax-refund rules await audit review.',
    ],
    category: 'Business',
    tags: ['Business', 'India', 'Fintech', 'Trade', 'Cross-Border Payments'],
    imageUrl: '/covers/upi-fintech.webp',
    publisher: 'Indus Commerce Daily (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-29T15:10:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/digital-trade-corridor-settlement',
    isDemoData: true,
    importance: {
      score: 84,
      tier: 'high',
      criteria: [
        'Tangible working-capital relief for small cross-border exporters',
        'Connects India digital public infrastructure with Southeast Asian markets',
      ],
    },
    location: {
      country: 'Singapore',
      city: 'Singapore',
      lat: 1.3521,
      lng: 103.8198,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-trade-1',
        publisher: 'Indus Commerce Daily',
        publisherType: 'wire',
        headline: 'Instant Trade Corridor Slashes SME Exporter Settlement Delays',
        angle: 'Focuses on working-capital liquidity for Indian SMEs.',
        emphasis: 'Reports ₹420 crore pilot volume and sub-90-second clearing.',
        claims: ['Pilot processed ₹420 crore across 1,900 SME invoices.'],
        publishedAt: '2026-11-29T15:10:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/indus-trade-corridor',
        isDemoSource: true,
      },
      {
        id: 'src-trade-2',
        publisher: 'Global Civic Dispatch',
        publisherType: 'policy',
        headline: 'Regulators Audit Cross-Border Tax Hooks Before Expanding Instant Trade Rail',
        angle: 'Highlights compliance checks, refund gaps, and transaction cap reviews.',
        emphasis: 'Cautions against scaling caps before automated tax audits finish.',
        claims: ['Multi-currency refund reconciliation remains partially manual.'],
        publishedAt: '2026-11-29T12:00:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/global-tax-hooks',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'Mumbai–Singapore pilot settled ₹420 crore in SME export invoices under 90 seconds.',
      'Full cap expansion awaits regulatory audit on tax reconciliation.',
    ],
    differingPerspectives: [
      'Indus Commerce Daily foregrounds speed and SME cash-flow gains.',
      'Global Civic Dispatch highlights compliance exception handling.',
    ],
    unknowns: ['Exact date for lifting per-invoice transaction ceilings remains undecided.'],
    timeline: [
      {
        id: 'tl-tr-1',
        timestamp: '2026-09-01T09:00:00Z',
        phase: 'first-report',
        title: 'Closed Cohort Pilot Initiated',
        detail: 'First 120 exporters onboarded with strict per-invoice ceilings.',
        sourcePublisher: 'Indus Commerce Daily',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/indus-trade-corridor',
      },
      {
        id: 'tl-tr-2',
        timestamp: '2026-11-29T15:10:00Z',
        phase: 'update',
        title: '₹420 Crore Milestone Reached',
        detail: 'Central observers published latency metrics alongside audit requirements.',
        sourcePublisher: 'Global Civic Dispatch',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/global-tax-hooks',
      },
    ],
    claims: [
      {
        id: 'cl-tr-1',
        claim: 'Average settlement latency fell below 90 seconds in pilot batches.',
        sourcePublisher: 'Indus Commerce Daily',
        status: 'verified',
        evidenceNote: 'Corroborated by pilot evaluation data.',
        updatedAt: '2026-11-29T15:10:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Fintech policy case studies adding ISO 20022 cross-border rails.'],
        potentialImplications: ['Freelance graduates exporting design or software services could receive faster cross-border payouts.'],
        reasoning: 'Lower settlement friction benefits micro-exporters as well as factories.',
        citations: ['src-trade-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['1,900 pilot invoices cleared without multi-day correspondent delays.'],
        potentialImplications: ['Lower working-capital borrowing costs for small export suppliers.'],
        reasoning: 'Faster cash turnover directly reduces short-term credit dependence.',
        citations: ['src-trade-1', 'src-trade-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Transparent FX rate display tested prior to settlement confirmation.'],
        potentialImplications: ['Greater consumer and gig-worker confidence in formal digital remittance channels.'],
        reasoning: 'Upfront fee clarity reduces hidden spreads.',
        citations: ['src-trade-2'],
      },
    ],
    glossary: [
      {
        term: 'ISO 20022',
        plainExplanation: 'An international financial messaging standard allowing rich invoice and compliance data to travel directly with a payment.',
        beginnerAnalogy: 'Sending a parcel with a standardized digital customs manifest attached inside the barcode.',
        sourceStoryId: 'story-upi-trade',
      },
    ],
    relatedStoryIds: ['story-india-semiconductor', 'story-quantum-encryption'],
    translations: {
      hi: {
        "headline": "मुंबई और सिंगापुर के बीच निर्यात बिलों का भुगतान 90 सेकंड से कम में",
        "summary": "दोनों शहरों के विनियमित भुगतान गेटवे जोड़ने वाली पायलट सेवा ने इस महीने छोटे निर्यातकों के ₹420 करोड़ के बिल निपटाए। औसत समय दो कार्यदिवस से घटकर 90 सेकंड से कम हुआ। व्यापक शुरुआत से पहले कर मिलान के मानकों और लेनदेन सीमा की जाँच बाकी है।",
        "deepOverview": "कपड़ा, सॉफ्टवेयर और पुर्जे निर्यात करने वाली कंपनियों ने ISO 20022 संदेशों और तत्काल विदेशी मुद्रा दरों से भुगतान किए। छोटे कारोबारों को पहले 36 से 72 घंटे लगते थे। कई मुद्राओं में रिफंड पर जीएसटी और सीमा शुल्क के अपवादों की अब भी हाथ से जाँच होती है।",
        "keyTakeaways": [
          "₹420 करोड़ के निर्यात बिल निपटे।",
          "औसत समय दो दिन से घटकर 90 सेकंड से कम हुआ।",
          "ऊँची सीमा और स्वचालित कर रिफंड के नियमों की जाँच बाकी है।"
        ],
        "unknowns": [
          "प्रति बिल भुगतान सीमा बढ़ाने की तारीख तय नहीं है।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-climate-grid',
    clusterId: 'cluster-climate-grid',
    headline:
      'Coastal Offshore Wind Consortium Targets Four Gigawatts Along Southern Peninsular Grid',
    summary:
      'A public-utility and marine-engineering consortium unveiled seabed survey data on Friday for four gigawatts of offshore wind capacity off Tamil Nadu’s southern coast. Early wind-mast telemetry shows steadier evening peak generation than inland solar farms, though undersea cable substation costs and artisanal fishing-corridor protections remain under joint coastal hearings.',
    deepOverview:
      'Geotechnical vessels mapped shallow coastal shelves between 18 and 35 kilometers offshore near Tuticorin. Because evening sea breezes peak after sunset when household air-conditioning loads rise, grid operators view offshore turbines as a complement to daytime solar capacity. Local fisherfolk cooperatives requested strict navigation corridors and buried transmission trenches before auction tenders open.',
    keyTakeaways: [
      '4 GW offshore seabed survey completed off southern Tamil Nadu.',
      'Evening wind output complements daytime solar generation peaks.',
      'Fishing-corridor safeguards and subsea substation budgets remain under consultation.',
    ],
    category: 'Environment',
    tags: ['Environment', 'Energy', 'India', 'Offshore Wind', 'Grid'],
    imageUrl: '/covers/climate-grid.webp',
    publisher: 'Green Horizon Monitor (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-29T11:30:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/coastal-offshore-wind-grid',
    isDemoData: true,
    importance: {
      score: 80,
      tier: 'high',
      criteria: [
        'Addresses evening renewable peak-demand mismatch',
        'Balances infrastructure buildout with verified fisherfolk consultations',
      ],
    },
    location: {
      country: 'India',
      city: 'Chennai',
      lat: 13.0827,
      lng: 80.2707,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-wind-1',
        publisher: 'Green Horizon Monitor',
        publisherType: 'regional',
        headline: 'Southern Coast Seabed Survey Backs 4 GW Evening-Peak Offshore Wind Plan',
        angle: 'Focuses on grid timing synergy and coastal ecology hearings.',
        emphasis: 'Highlights artisanal fishing-zone safeguards.',
        claims: ['Wind-mast readings peak between 5 PM and 10 PM local time.'],
        publishedAt: '2026-11-29T11:30:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/green-offshore-wind',
        isDemoSource: true,
      },
      {
        id: 'src-wind-2',
        publisher: 'Indus Commerce Daily',
        publisherType: 'wire',
        headline: 'Subsea Cable Financing Looms Over Offshore Wind Tariff Estimates',
        angle: 'Focuses on capex cost per megawatt-hour and transmission viability.',
        emphasis: 'Questions final consumer tariff competitiveness.',
        claims: ['Final per-unit tariff bids depend on whether transmission is subsidized publicly.'],
        publishedAt: '2026-11-29T09:15:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/indus-wind-tariffs',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'Seabed surveys cover up to 4 GW of planned capacity off southern Tamil Nadu.',
      'Public hearings with coastal fishing groups and tariff finalization are ongoing.',
    ],
    differingPerspectives: [
      'Green Horizon Monitor prioritizes ecological corridors and clean-grid complementarity.',
      'Indus Commerce Daily focuses on transmission capex and electricity tariff risk.',
    ],
    unknowns: ['Final tariff auction ceiling and subsea substation cost-sharing formula.'],
    timeline: [
      {
        id: 'tl-wi-1',
        timestamp: '2026-11-29T11:30:00Z',
        phase: 'official',
        title: 'Seabed Survey Published',
        detail: 'Preliminary bathymetric and wind-mast telemetry opened for public coastal review.',
        sourcePublisher: 'Green Horizon Monitor',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/green-offshore-wind',
      },
    ],
    claims: [
      {
        id: 'cl-wi-1',
        claim: 'Offshore wind telemetry shows stronger evening output than midday solar.',
        sourcePublisher: 'Green Horizon Monitor',
        status: 'supported',
        evidenceNote: 'Backed by coastal mast readings reported in survey brief.',
        updatedAt: '2026-11-29T11:30:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Marine geotechnical and grid-integration research grants announced locally.'],
        potentialImplications: ['Growth in coastal environmental impact and renewable turbine technician jobs.'],
        reasoning: 'Offshore maintenance creates long-term regional engineering tracks.',
        citations: ['src-wind-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Port yards in Tuticorin earmarked for heavy foundation staging surveys.'],
        potentialImplications: ['Regional shipyards and steel fabricators could win turbine monopile subcontracts.'],
        reasoning: 'Large offshore components are costly to haul overland, favoring local coastal yards.',
        citations: ['src-wind-1', 'src-wind-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Artisanal fisherfolk navigation lanes placed directly on hearing agenda.'],
        potentialImplications: ['Steadier evening clean power may reduce coastal diesel generator reliance.'],
        reasoning: 'Evening grid stability reduces backup fossil peaking.',
        citations: ['src-wind-1'],
      },
    ],
    glossary: [
      {
        term: 'Subsea Substation',
        plainExplanation: 'A marine electrical platform that steps up voltage from multiple offshore turbines to send power efficiently ashore.',
        beginnerAnalogy: 'An ocean-based power hub combining small streams of electricity into one thick high-voltage cable.',
        sourceStoryId: 'story-climate-grid',
      },
    ],
    relatedStoryIds: ['story-heatwave-mesh', 'story-startup-ev'],
    translations: {
      hi: {
        "headline": "तमिलनाडु के दक्षिणी तट पर चार गीगावाट समुद्री पवन ऊर्जा की योजना",
        "summary": "बिजली और समुद्री इंजीनियरिंग संस्थाओं ने शुक्रवार को प्रस्तावित परियोजना के समुद्रतल सर्वेक्षण के आँकड़े जारी किए। शुरुआती माप के अनुसार शाम को समुद्री हवा से उत्पादन स्थलीय सौर संयंत्रों से अधिक स्थिर है। समुद्री केबल, सबस्टेशन और मछुआरों के मार्गों पर सुनवाई जारी है।",
        "deepOverview": "तूतीकोरिन से 18 से 35 किलोमीटर दूर समुद्रतल का मानचित्र बना। सूर्यास्त के बाद घरों में शीतलन की माँग बढ़ती है और समुद्री हवा तेज होती है। संचालक इसे दिन की सौर ऊर्जा का पूरक मानते हैं। मछुआरों ने निविदा से पहले सुरक्षित नौवहन मार्ग और दबी हुई केबल माँगी हैं।",
        "keyTakeaways": [
          "चार गीगावाट की योजना का समुद्रतल सर्वेक्षण पूरा हुआ।",
          "शाम की हवा दिन की सौर ऊर्जा की पूरक हो सकती है।",
          "मछुआरों के मार्ग और सबस्टेशन बजट पर चर्चा जारी है।"
        ],
        "unknowns": [
          "नीलामी की अधिकतम दर और सबस्टेशन लागत बाँटने का सूत्र तय नहीं है।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-world-maritime',
    clusterId: 'cluster-world-maritime',
    headline:
      'Maritime Shipping Security Pact Expands Real-Time Satellite Corridor Monitoring Across Red Sea and Strait Routes',
    summary:
      'Port authorities from 14 maritime nations expanded an open transponder-verification data exchange on Friday to flag anomalous vessel diversions and GPS-spoofing clusters along major Eurasian shipping lanes. Operators say shared satellite alerts already reduced cargo insurance rerouting delays, though private tanker participation rates and incident-response protocols remain unevenly enforced.',
    deepOverview:
      'Coordinated from maritime operations centers in Singapore and Rotterdam, the agreement cross-checks automatic identification system (AIS) signals against synthetic-aperture radar satellite passes. When commercial vessels experience signal jamming, neighboring port pilots receive verified radar tracks to avoid collision risks and misrouted customs filings.',
    keyTakeaways: [
      '14 port authorities joined shared satellite radar-AIS verification.',
      'Aims to detect GPS spoofing and cut shipping rerouting bottlenecks.',
      'Voluntary private tanker sharing remains uneven across jurisdictions.',
    ],
    category: 'World',
    tags: ['World', 'Maritime', 'Supply Chain', 'Satellites'],
    imageUrl: '/covers/world-diplomacy.webp',
    publisher: 'Global Civic Dispatch (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-29T10:05:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/maritime-satellite-corridor',
    isDemoData: true,
    importance: {
      score: 79,
      tier: 'high',
      criteria: [
        'Impacts global container shipping insurance and port congestion',
        'Multi-region cooperation across Europe and Asia',
      ],
    },
    location: {
      country: 'Netherlands',
      city: 'Rotterdam',
      lat: 51.9244,
      lng: 4.4777,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-mar-1',
        publisher: 'Global Civic Dispatch',
        publisherType: 'wire',
        headline: '14 Port Authorities Link Radar Tracking to Counter GPS Spoofing',
        angle: 'Covers diplomatic coordination and navigation safety.',
        emphasis: 'Notes voluntary gaps among private tanker fleets.',
        claims: ['14 port authorities signed the operational data-sharing annex.'],
        publishedAt: '2026-11-29T10:05:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/global-maritime-radar',
        isDemoSource: true,
      },
      {
        id: 'src-mar-2',
        publisher: 'Indus Commerce Daily',
        publisherType: 'wire',
        headline: 'Container Insurers Welcome Shared Satellite Tracks on Eurasian Lanes',
        angle: 'Focuses on marine freight premiums and customs scheduling.',
        emphasis: 'Notes faster port berth allocation.',
        claims: ['Pilot carriers logged fewer customs berth penalties.'],
        publishedAt: '2026-11-29T08:30:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/indus-freight-radar',
        isDemoSource: true,
      },
    ],
    sharedFacts: ['14 port authorities linked satellite radar and AIS verification feeds.'],
    differingPerspectives: [
      'Global Civic Dispatch highlights voluntary participation limits.',
      'Indus Commerce Daily emphasizes lower freight scheduling friction.',
    ],
    unknowns: ['Compliance percentages for non-signatory charter vessels remain unverified.'],
    timeline: [
      {
        id: 'tl-mar-1',
        timestamp: '2026-11-29T10:05:00Z',
        phase: 'official',
        title: '14-Port Feed Activated',
        detail: 'Synthetic-aperture radar cross-checks went live for participating container lanes.',
        sourcePublisher: 'Global Civic Dispatch',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/global-maritime-radar',
      },
    ],
    claims: [
      {
        id: 'cl-mar-1',
        claim: '14 port authorities share verified radar tracks.',
        sourcePublisher: 'Global Civic Dispatch',
        status: 'verified',
        evidenceNote: 'Confirmed across port joint announcement.',
        updatedAt: '2026-11-29T10:05:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Geospatial earth-observation courses gain real maritime anomaly datasets.'],
        potentialImplications: ['More internships in maritime remote sensing and supply-chain analytics.'],
        reasoning: 'Combining radar and AIS signals is a growing remote-sensing discipline.',
        citations: ['src-mar-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Container fleets on participating lanes gain earlier rerouting notices.'],
        potentialImplications: ['More predictable component delivery windows for importers and manufacturers.'],
        reasoning: 'Better position verification avoids surprise port congestion.',
        citations: ['src-mar-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Improved collision avoidance alerts for crowded strait waters.'],
        potentialImplications: ['Reduced risk of supply spikes on everyday imported goods during disruptions.'],
        reasoning: 'Reliable sea-lane visibility dampens freight insurance panic.',
        citations: ['src-mar-1', 'src-mar-2'],
      },
    ],
    glossary: [
      {
        term: 'GPS Spoofing',
        plainExplanation: 'Transmitting fake satellite positioning signals that trick navigation receivers into displaying the wrong location.',
        beginnerAnalogy: 'Replacing street signs with misleading coordinates so a driver’s map drifts off course.',
        sourceStoryId: 'story-world-maritime',
      },
    ],
    relatedStoryIds: ['story-upi-trade'],
    translations: {
      hi: {
        "headline": "लाल सागर और जलडमरूमध्य में जहाज़ी मार्गों की उपग्रह निगरानी बढ़ी",
        "summary": "14 देशों के बंदरगाह प्राधिकरणों ने शुक्रवार को संकेतों की जाँच के लिए डेटा साझा करना बढ़ाया। इसका उद्देश्य यूरेशियाई मार्गों पर असामान्य बदलाव और भ्रामक जीपीएस संकेत पहचानना है। संचालकों के अनुसार मार्ग बदलने पर बीमा संबंधी देरी घटी है। निजी टैंकरों की भागीदारी और आपात नियमों का पालन अलग-अलग है।",
        "deepOverview": "सिंगापुर और रॉटरडैम के केंद्र जहाज़ों के स्वचालित पहचान संकेतों का मिलान उपग्रह रडार से करते हैं। संकेत बाधित होने पर पड़ोसी बंदरगाहों के पायलटों को सत्यापित स्थिति भेजी जाती है ताकि टक्कर और सीमा शुल्क दस्तावेज गलत जगह जाने का जोखिम घटे।",
        "keyTakeaways": [
          "14 प्राधिकरण साझा रडार सत्यापन में जुड़े।",
          "लक्ष्य भ्रामक संकेत पहचानना और मार्ग बदलने में देरी घटाना है।",
          "निजी टैंकरों की स्वैच्छिक भागीदारी असमान है।"
        ],
        "unknowns": [
          "समझौते से बाहर के चार्टर्ड जहाज़ों में पालन की दर सत्यापित नहीं हुई है।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-civic-camera-consent',
    clusterId: 'cluster-civic-camera-consent',
    headline:
      'Municipal Digital Consent Charter Sets Fourteen-Day Retention Limits on Civic Traffic Camera Feeds',
    summary:
      'Civic lawmakers in Pune ratified a municipal data-governance charter on Thursday capping automated traffic-junction video retention at 14 days unless flagged for court-ordered collision inquiries. The rule prohibits live facial matching on commuter walkways while requiring annual independent privacy audits, though legacy contractor hardware upgrade budgets still await council approval.',
    deepOverview:
      'Passed unanimously after six public town halls, the Pune Digital Consent Charter sets clear limits on how municipal smart-city sensors handle commuter imagery. Automated license-plate checks for red-light enforcement remain permitted, but bulk biometric matching in public parks and transit plazas is barred.',
    keyTakeaways: [
      '14-day maximum retention limit enacted for routine civic camera footage.',
      'Bans live biometric facial matching on public commuter walkways.',
      'Upgrade budgets for legacy contractor servers remain unapproved.',
    ],
    category: 'Politics',
    tags: ['Politics', 'Privacy', 'India', 'Smart Cities', 'AI Ethics'],
    imageUrl: '/covers/parliament-policy.webp',
    publisher: 'Bharat Policy Post (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-28T19:30:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/municipal-digital-consent-charter',
    isDemoData: true,
    importance: {
      score: 77,
      tier: 'high',
      criteria: [
        'Sets precedent for urban privacy rules and sensor retention limits',
        'Balances traffic safety automation against biometric restrictions',
      ],
    },
    location: {
      country: 'India',
      city: 'New Delhi',
      lat: 28.6139,
      lng: 77.209,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-pol-1',
        publisher: 'Bharat Policy Post',
        publisherType: 'policy',
        headline: '14-Day Camera Retention Cap Passed with Biometric Safeguards',
        angle: 'Details statutory retention limits and citizen town-hall amendments.',
        emphasis: 'Highlights unanimous council passage.',
        claims: ['Routine traffic camera video purges automatically after 14 days.'],
        publishedAt: '2026-11-28T19:30:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/bharat-consent-charter',
        isDemoSource: true,
      },
      {
        id: 'src-pol-2',
        publisher: 'Meridian Tech Chronicle',
        publisherType: 'tech',
        headline: 'Hardware Retrofits Needed to Enforce Municipal Video Auto-Purge',
        angle: 'Examines legacy vendor storage software limitations.',
        emphasis: 'Notes contractor budget gap.',
        claims: ['Older junction boxes lack automated cryptographic deletion logs.'],
        publishedAt: '2026-11-28T17:10:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/meridian-camera-retrofit',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'The municipal charter sets a 14-day retention limit and bans live biometric pedestrian matching.',
    ],
    differingPerspectives: [
      'Bharat Policy Post stresses citizen oversight wins.',
      'Meridian Tech Chronicle flags technical retrofit costs on legacy hardware.',
    ],
    unknowns: ['Exact municipal budget tranche for upgrading older junction storage units.'],
    timeline: [
      {
        id: 'tl-pol-1',
        timestamp: '2026-11-28T19:30:00Z',
        phase: 'official',
        title: 'Consent Charter Ratified',
        detail: 'Municipal assembly passed the 14-day retention and annual privacy-audit rules.',
        sourcePublisher: 'Bharat Policy Post',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/bharat-consent-charter',
      },
    ],
    claims: [
      {
        id: 'cl-pol-1',
        claim: 'Live biometric matching in public plazas is prohibited by the charter.',
        sourcePublisher: 'Bharat Policy Post',
        status: 'verified',
        evidenceNote: 'Confirmed in published municipal bylaw section 4.',
        updatedAt: '2026-11-28T19:30:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Public law and computer-science clinics invited to audit annual retention logs.'],
        potentialImplications: ['Model civic-privacy template for other university towns.'],
        reasoning: 'Mandatory external audits create local academic civic-tech collaborations.',
        citations: ['src-pol-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Civic surveillance vendors must support verifiable auto-purge firmware.'],
        potentialImplications: ['Privacy-by-design urban software vendors gain procurement advantage.'],
        reasoning: 'Procurement specs now require cryptographic deletion logs.',
        citations: ['src-pol-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Commuters gain published retention limits and annual audit transparency.'],
        potentialImplications: ['Greater civic trust in automated road-safety cameras.'],
        reasoning: 'Clear boundaries separate traffic enforcement from mass tracking.',
        citations: ['src-pol-1'],
      },
    ],
    glossary: [
      {
        term: 'Retention Limit',
        plainExplanation: 'The maximum time automated data may be kept before permanent deletion unless legally held.',
        beginnerAnalogy: 'An automatic countdown timer that shreds routine records after two weeks.',
        sourceStoryId: 'story-civic-camera-consent',
      },
    ],
    relatedStoryIds: ['story-ai-regulation'],
    translations: {
      hi: {
        "headline": "पुणे में यातायात कैमरों की सामान्य रिकॉर्डिंग रखने की सीमा 14 दिन तय",
        "summary": "नगर प्रतिनिधियों ने गुरुवार को चौराहों की रिकॉर्डिंग अधिकतम 14 दिन रखने का नियम मंजूर किया। अदालती आदेश पर दुर्घटना जाँच के लिए चिह्नित रिकॉर्डिंग को छूट है। पैदल मार्गों पर चेहरों का लाइव मिलान प्रतिबंधित है। हर साल स्वतंत्र निजता ऑडिट होगा। पुराने उपकरण बदलने का बजट बाकी है।",
        "deepOverview": "छह सार्वजनिक बैठकों के बाद सर्वसम्मति से पारित चार्टर तय करता है कि नगर के सेंसर यात्रियों की तस्वीरों का इस्तेमाल कैसे करें। लाल बत्ती उल्लंघन के लिए नंबर प्लेट की स्वचालित जाँच जारी रहेगी। पार्कों और परिवहन परिसरों में बड़े पैमाने पर बायोमेट्रिक मिलान प्रतिबंधित है।",
        "keyTakeaways": [
          "सामान्य फुटेज की सीमा 14 दिन है।",
          "पैदल मार्गों पर चेहरों का लाइव मिलान प्रतिबंधित है।",
          "पुराने सर्वर बदलने का बजट मंजूर नहीं हुआ है।"
        ],
        "unknowns": [
          "चौराहों की पुरानी भंडारण इकाइयाँ बदलने की राशि तय नहीं है।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-sports-telemetry',
    clusterId: 'cluster-sports-telemetry',
    headline:
      'National Athletics Federation Adopts Wearable Biomechanical Load Telemetry Before Continental Games',
    summary:
      'Track and field coaches at the Patiala national training camp introduced non-invasive force-plate insoles and tendon-load telemetry for sprint and javelin squads ahead of next season’s continental qualifiers. Sports physiologists say early ankle-asymmetry alerts lowered soft-tissue flare-ups during trial blocks, though athlete data-ownership agreements across private league franchises remain under negotiation.',
    deepOverview:
      'By capturing ground-reaction force balance at 500 Hz during routine warm-ups, medical teams identify fatigue asymmetries days before sprinters feel hamstring tightness. Athlete representatives welcomed injury prevention benefits while pressing for strict rules barring biometric training scores from contract negotiations.',
    keyTakeaways: [
      'Force-plate insoles deployed at Patiala national athletics camp.',
      'Early asymmetry alerts help flag soft-tissue fatigue before injury.',
      'Athlete biometric privacy rules for commercial leagues remain under review.',
    ],
    category: 'Sports',
    tags: ['Sports', 'India', 'Biomechanics', 'Athletics'],
    imageUrl: '/covers/sports-athletics.webp',
    publisher: 'Apex Sports Desk (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-28T14:00:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/athletics-biomechanical-telemetry',
    isDemoData: true,
    importance: {
      score: 72,
      tier: 'notable',
      criteria: ['Combines sports medicine innovation with athlete data rights'],
    },
    location: {
      country: 'India',
      city: 'Patiala',
      lat: 30.3398,
      lng: 76.3869,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-sp-1',
        publisher: 'Apex Sports Desk',
        publisherType: 'regional',
        headline: 'Patiala Camp Tracks Sprint Fatigue Using 500 Hz Smart Insoles',
        angle: 'Focuses on injury prevention and medal readiness.',
        emphasis: 'Cites fewer hamstring pullbacks in camp trials.',
        claims: ['Insole telemetry samples footstrike load at 500 Hz.'],
        publishedAt: '2026-11-28T14:00:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/apex-patiala-insoles',
        isDemoSource: true,
      },
      {
        id: 'src-sp-2',
        publisher: 'Bharat Policy Post',
        publisherType: 'policy',
        headline: 'Athletes Seek Firewall Between Medical Telemetry and League Contracts',
        angle: 'Examines player union consent rules.',
        emphasis: 'Highlights unresolved data ownership terms.',
        claims: ['Player committee requested strict medical confidentiality clauses.'],
        publishedAt: '2026-11-28T11:20:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/bharat-athlete-data',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'Patiala athletics coaches introduced force-plate insoles for national sprint and throw squads.',
    ],
    differingPerspectives: [
      'Apex Sports Desk highlights injury-reduction results.',
      'Bharat Policy Post underscores unresolved contract privacy rules.',
    ],
    unknowns: ['Final player-data charter governing franchise access to national camp metrics.'],
    timeline: [
      {
        id: 'tl-spo-1',
        timestamp: '2026-11-28T14:00:00Z',
        phase: 'official',
        title: 'Camp Deployment Announced',
        detail: 'Federation rolled out smart insoles across senior sprint and javelin groups.',
        sourcePublisher: 'Apex Sports Desk',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/apex-patiala-insoles',
      },
    ],
    claims: [
      {
        id: 'cl-spo-1',
        claim: 'Wearable telemetry reduced soft-tissue injuries by 50% permanently.',
        sourcePublisher: 'Apex Sports Desk',
        status: 'unverified',
        evidenceNote: 'Only early camp trial observations exist; multi-season data is unavailable.',
        updatedAt: '2026-11-28T14:00:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['University sports-science programs gaining modern gait-lab exposure.'],
        potentialImplications: ['More college athletes accessing non-invasive injury screening.'],
        reasoning: 'Lower sensor costs gradually trickle down to collegiate coaching.',
        citations: ['src-sp-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Domestic sports-sensor hardware startups tested inside national camps.'],
        potentialImplications: ['Growth in subscription rehab analytics for amateur running clubs.'],
        reasoning: 'Pro-level validation opens consumer endurance-sports markets.',
        citations: ['src-sp-1'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Raises awareness of medical biometric consent in competitive workplaces.'],
        potentialImplications: ['Athlete privacy agreements may influence wider workplace wearable norms.'],
        reasoning: 'Sports unions often pioneer biometric consent protections.',
        citations: ['src-sp-2'],
      },
    ],
    glossary: [
      {
        term: 'Ground-Reaction Force Asymmetry',
        plainExplanation: 'A measurable imbalance between how hard an athlete’s left and right foot strike the ground.',
        beginnerAnalogy: 'Subtly favoring one leg before a limp becomes visible to the eye.',
        sourceStoryId: 'story-sports-telemetry',
      },
    ],
    relatedStoryIds: ['story-civic-camera-consent'],
    translations: {
      hi: {
        "headline": "पटियाला के राष्ट्रीय शिविर में खिलाड़ियों के पैरों पर पड़ने वाले भार की निगरानी शुरू",
        "summary": "महाद्वीपीय क्वालिफायर से पहले धावकों और भाला फेंक खिलाड़ियों को जूतों में पहनने वाले सेंसर दिए गए। ये बिना चीरफाड़ के कंडराओं पर भार मापते हैं। विशेषज्ञों के मुताबिक परीक्षण में टखनों के असंतुलन की चेतावनी से नरम ऊतकों की तकलीफ घटी। निजी लीग में डेटा स्वामित्व पर चर्चा जारी है।",
        "deepOverview": "वार्म-अप में ज़मीन से लगने वाला बल प्रति सेकंड 500 बार मापा जाता है। चिकित्सा दल जाँघ में खिंचाव महसूस होने से कई दिन पहले असमान थकान पहचान सकता है। खिलाड़ी प्रतिनिधियों ने पहल का स्वागत किया और अनुबंध वार्ता में इन आँकड़ों के इस्तेमाल पर रोक माँगी।",
        "keyTakeaways": [
          "पटियाला शिविर में बल मापने वाले इनसोल लगाए गए।",
          "असंतुलन की चेतावनी चोट से पहले थकान पहचानने में सहायक है।",
          "लीग में खिलाड़ियों की निजता के नियम विचाराधीन हैं।"
        ],
        "unknowns": [
          "शिविर के आँकड़ों तक फ्रेंचाइज़ी की पहुँच के अंतिम नियम तय नहीं हैं।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-entertainment-dubbing',
    clusterId: 'cluster-entertainment-dubbing',
    headline:
      'Multilingual Film Collective Launches Consent-First Voice Dubbing Guild Standards in Hyderabad',
    summary:
      'Regional filmmakers and voice artists in Hyderabad adopted an industry licensing standard governing AI-assisted multilingual film dubbing on Thursday. The charter guarantees voice actors upfront licensing fees, per-language royalty splits, and explicit revocation rights for synthetic voice models, while enforcement mechanisms for overseas streaming aggregators remain under legal discussion.',
    deepOverview:
      'As regional cinema releases simultaneously across Telugu, Tamil, Hindi, Malayalam, Kannada, and international tracks, studios have experimented with lip-synced vocal synthesis. Under the new Hyderabad Guild Charter, AI vocal tools may only adapt an actor’s performance with written project-scoped consent, preventing studios from cloning voices indefinitely across unrelated productions.',
    keyTakeaways: [
      'Consent-first voice dubbing charter signed in Hyderabad.',
      'Requires explicit project scope, language royalties, and model revocation rights.',
      'Cross-border streaming enforcement remains under legal review.',
    ],
    category: 'Entertainment',
    tags: ['Entertainment', 'Multilingual', 'Voice AI', 'India', 'Creator Rights'],
    imageUrl: '/covers/cinema-tech.webp',
    publisher: 'Atelier Culture Daily (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-28T09:40:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/multilingual-dubbing-guild-standards',
    isDemoData: true,
    importance: {
      score: 76,
      tier: 'high',
      criteria: [
        'Sets ethical blueprint for multilingual voice synthesis and artist compensation',
      ],
    },
    location: {
      country: 'India',
      city: 'Hyderabad',
      lat: 17.385,
      lng: 78.4867,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-ent-1',
        publisher: 'Atelier Culture Daily',
        publisherType: 'regional',
        headline: 'Voice Artists Win Royalty and Revocation Guarantees in AI Dubbing Charter',
        angle: 'Centers on performer compensation and artistic authenticity.',
        emphasis: 'Details per-language royalty splits.',
        claims: ['Charter prohibits perpetual voice cloning across unapproved films.'],
        publishedAt: '2026-11-28T09:40:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/atelier-voice-charter',
        isDemoSource: true,
      },
      {
        id: 'src-ent-2',
        publisher: 'Meridian Tech Chronicle',
        publisherType: 'tech',
        headline: 'Streaming Distributors Weigh Compliance Costs of Project-Scoped Voice Models',
        angle: 'Examines technical watermarking and model deletion audits.',
        emphasis: 'Notes enforcement hurdles on international platforms.',
        claims: ['Overseas distribution contracts lack unified audit clauses.'],
        publishedAt: '2026-11-28T07:50:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/meridian-streaming-voice',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'Hyderabad collective adopted project-scoped consent and royalty rules for AI-assisted dubbing.',
    ],
    differingPerspectives: [
      'Atelier Culture Daily celebrates artist protections.',
      'Meridian Tech Chronicle flags offshore compliance hurdles.',
    ],
    unknowns: ['How offshore streaming distributors will verify post-release model deletion.'],
    timeline: [
      {
        id: 'tl-ent-1',
        timestamp: '2026-11-28T09:40:00Z',
        phase: 'official',
        title: 'Guild Charter Signed',
        detail: '140 regional voice actors and 18 production banners ratified the model contract.',
        sourcePublisher: 'Atelier Culture Daily',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/atelier-voice-charter',
      },
    ],
    claims: [
      {
        id: 'cl-ent-1',
        claim: 'Performer models must be deleted or locked after contracted project scope.',
        sourcePublisher: 'Atelier Culture Daily',
        status: 'verified',
        evidenceNote: 'Explicitly written into Clause 7 of the ratified charter.',
        updatedAt: '2026-11-28T09:40:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Film and linguistics students gain clear ethical dubbing case studies.'],
        potentialImplications: ['More bilingual script-adaptation fellowships across regional media schools.'],
        reasoning: 'Human adaptation remains critical for humor, idiom, and cultural nuance.',
        citations: ['src-ent-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Studios adopt standardized consent contracts for multi-language releases.'],
        potentialImplications: ['Faster simultaneous multilingual film launches without guild disputes.'],
        reasoning: 'Predictable royalty tables reduce licensing bottlenecks.',
        citations: ['src-ent-1', 'src-ent-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Supports preservation of authentic regional acting performance across languages.'],
        potentialImplications: ['Broader cross-regional appreciation of cinema without flattening dialects.'],
        reasoning: 'Consent-first localization respects voice craft and cultural nuance.',
        citations: ['src-ent-1'],
      },
    ],
    glossary: [
      {
        term: 'Project-Scoped Voice License',
        plainExplanation: 'Permission to use a performer’s vocal signature strictly for one specific title and language set, not indefinitely.',
        beginnerAnalogy: 'Renting a concert hall for one evening rather than handing over permanent ownership of the building.',
        sourceStoryId: 'story-entertainment-dubbing',
      },
    ],
    relatedStoryIds: ['story-ai-regulation'],
    translations: {
      hi: {
        "headline": "हैदराबाद में एआई डबिंग के लिए आवाज़ कलाकारों की सहमति के मानक अपनाए गए",
        "summary": "क्षेत्रीय फिल्मकारों और आवाज़ कलाकारों ने गुरुवार को बहुभाषी एआई डबिंग के लाइसेंस मानक अपनाए। चार्टर में अग्रिम शुल्क, हर भाषा की रॉयल्टी में हिस्सेदारी और कृत्रिम आवाज़ के मॉडल की अनुमति वापस लेने का अधिकार है। विदेशी स्ट्रीमिंग वितरकों पर प्रवर्तन की कानूनी चर्चा जारी है।",
        "deepOverview": "तेलुगु, तमिल, हिंदी, मलयालम, कन्नड़ और अंतरराष्ट्रीय भाषाओं में एक साथ फिल्में जारी करने के लिए स्टूडियो होंठों से मेल खाने वाली कृत्रिम आवाज़ आजमा रहे हैं। चार्टर में अभिनेता की आवाज़ ढालने के लिए उसी परियोजना की लिखित सहमति चाहिए। दूसरी फिल्मों में अनिश्चित काल तक उसकी नकल की अनुमति नहीं मिलती।",
        "keyTakeaways": [
          "हैदराबाद में सहमति आधारित चार्टर पर हस्ताक्षर हुए।",
          "परियोजना का दायरा, भाषा की रॉयल्टी और अनुमति वापसी के अधिकार स्पष्ट करने होंगे।",
          "विदेशी स्ट्रीमिंग सेवाओं पर प्रवर्तन की समीक्षा जारी है।"
        ],
        "unknowns": [
          "विदेशी वितरक रिलीज के बाद मॉडल मिटाने की पुष्टि कैसे करेंगे, यह तय नहीं है।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-quantum-encryption',
    clusterId: 'cluster-quantum-encryption',
    headline:
      'Open-Source Post-Quantum Encryption Migration Toolset Enters Interbank Settlement Pilot',
    summary:
      'Financial cryptography engineers launched a public beta of hybrid post-quantum TLS migration scanners across test settlement nodes in Zurich and Mumbai. Early benchmarks measured negligible handshake latency under 6 milliseconds on fiber links, while legacy ATM mainframe compatibility and automated certificate-rotation schedules remain under multi-quarter stress testing.',
    deepOverview:
      'Because encrypted traffic intercepted today could eventually be decrypted by future fault-tolerant quantum computers, clearinghouses are testing hybrid key encapsulation combining classical elliptic curves with standardized lattice algorithms. The open-source audit toolkit scans internal APIs to pinpoint hardcoded 2048-bit RSA dependencies before full cryptographic agility rollouts.',
    keyTakeaways: [
      'Hybrid post-quantum TLS pilot tested across Zurich and Mumbai test nodes.',
      'Fiber handshake overhead stayed under 6 milliseconds in initial runs.',
      'Legacy mainframe compatibility remains under multi-quarter stress testing.',
    ],
    category: 'Technology',
    tags: ['Technology', 'Cybersecurity', 'Post-Quantum', 'Open Source', 'Banking'],
    imageUrl: '/covers/quantum-compute.webp',
    publisher: 'Meridian Tech Chronicle (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-27T18:25:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/post-quantum-encryption-pilot',
    isDemoData: true,
    importance: {
      score: 85,
      tier: 'high',
      criteria: [
        'Proactive defense for long-lived financial infrastructure',
        'Open-source toolset usable by smaller technology teams globally',
      ],
    },
    location: {
      country: 'Switzerland',
      city: 'Zurich',
      lat: 47.3769,
      lng: 8.5417,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-pq-1',
        publisher: 'Meridian Tech Chronicle',
        publisherType: 'tech',
        headline: 'Hybrid Lattice Cryptography Adds Under 6ms in Interbank Fiber Pilot',
        angle: 'Focuses on latency metrics and open-source API scanning.',
        emphasis: 'Shows negligible user-facing impact on modern servers.',
        claims: ['Handshake overhead averaged 5.4 ms across test fiber endpoints.'],
        publishedAt: '2026-11-27T18:25:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/meridian-pqc-pilot',
        isDemoSource: true,
      },
      {
        id: 'src-pq-2',
        publisher: 'Indus Commerce Daily',
        publisherType: 'wire',
        headline: 'Legacy Hardware Upgrades Pose Biggest Hurdle in Banking Crypto Shift',
        angle: 'Covers older ATM terminals and mainframe upgrade budgets.',
        emphasis: 'Cautions multi-year transition timeline.',
        claims: ['Legacy terminal firmware cannot accept larger post-quantum key payloads without replacement.'],
        publishedAt: '2026-11-27T15:00:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/indus-pqc-legacy',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      'Hybrid post-quantum scanning beta is active across Zurich and Mumbai test clearing nodes.',
    ],
    differingPerspectives: [
      'Meridian Tech Chronicle underscores fast fiber readiness.',
      'Indus Commerce Daily emphasizes legacy terminal replacement hurdles.',
    ],
    unknowns: ['Exact completion year for legacy regional ATM firmware replacement.'],
    timeline: [
      {
        id: 'tl-pq-1',
        timestamp: '2026-11-27T18:25:00Z',
        phase: 'official',
        title: 'Public Scanner Released',
        detail: 'Open-source dependency scanner published under permissive license.',
        sourcePublisher: 'Meridian Tech Chronicle',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/meridian-pqc-pilot',
      },
    ],
    claims: [
      {
        id: 'cl-pq-1',
        claim: 'Modern fiber nodes showed under 6ms handshake overhead.',
        sourcePublisher: 'Meridian Tech Chronicle',
        status: 'verified',
        evidenceNote: 'Logged in published benchmark suite.',
        updatedAt: '2026-11-27T18:25:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Security students can run the open-source RSA dependency scanner on campus projects.'],
        potentialImplications: ['Applied lattice cryptography becomes standard computer-security coursework.'],
        reasoning: 'Accessible tooling accelerates practical adoption.',
        citations: ['src-pq-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Banks gain visibility into hidden hardcoded TLS dependencies.'],
        potentialImplications: ['Gradual hardware refresh budgets for older payment terminals.'],
        reasoning: 'Inventorying cryptographic debt prevents emergency rip-and-replace later.',
        citations: ['src-pq-1', 'src-pq-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Stronger long-term protection against future retroactive decryption of sensitive records.'],
        potentialImplications: ['Health and financial archives remain safer over multi-decade lifespans.'],
        reasoning: 'Protects against harvest-now-decrypt-later attacks.',
        citations: ['src-pq-1'],
      },
    ],
    glossary: [
      {
        term: 'Hybrid Key Encapsulation',
        plainExplanation: 'Combining classical encryption with a quantum-resistant algorithm so security holds even if one method weakens.',
        beginnerAnalogy: 'Using both a steel deadbolt and a biometric lock on the same vault door.',
        sourceStoryId: 'story-quantum-encryption',
      },
    ],
    relatedStoryIds: ['story-upi-trade', 'story-ai-regulation'],
    translations: {
      hi: {
        "headline": "अंतरबैंक निपटान में क्वांटम-प्रतिरोधी एन्क्रिप्शन टूल का पायलट शुरू",
        "summary": "वित्तीय क्रिप्टोग्राफी इंजीनियरों ने ज़्यूरिख और मुंबई के परीक्षण नोडों पर हाइब्रिड पोस्ट-क्वांटम टीएलएस स्कैनर का सार्वजनिक बीटा शुरू किया। फाइबर पर शुरुआती हैंडशेक में देरी छह मिलीसेकंड से कम रही। पुराने एटीएम मेनफ्रेम के साथ संगतता और प्रमाणपत्र स्वतः बदलने के कार्यक्रम पर कई तिमाहियों के परीक्षण जारी हैं।",
        "deepOverview": "आज रोका गया एन्क्रिप्टेड ट्रैफिक भविष्य के त्रुटि-सहिष्णु क्वांटम कंप्यूटर पढ़ सकते हैं। इसलिए समाशोधन संस्थाएँ पारंपरिक एलिप्टिक कर्व और मानकीकृत लैटिस एल्गोरिदम मिलाकर कुंजी सुरक्षित करने का परीक्षण कर रही हैं। खुला ऑडिट टूल आंतरिक एपीआई में स्थायी रूप से लिखी 2048-बिट आरएसए निर्भरताएँ पहचानता है।",
        "keyTakeaways": [
          "ज़्यूरिख और मुंबई में हाइब्रिड टीएलएस आजमाया गया।",
          "फाइबर पर अतिरिक्त शुरुआती समय छह मिलीसेकंड से कम रहा।",
          "पुराने मेनफ्रेम के साथ संगतता की जाँच जारी है।"
        ],
        "unknowns": [
          "क्षेत्रीय एटीएम का पुराना फर्मवेयर बदलने का अंतिम वर्ष तय नहीं है।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-heatwave-mesh',
    clusterId: 'cluster-heatwave-mesh',
    headline:
      'Community Heatwave Early-Warning Sensor Mesh Cuts Urban Emergency Dispatch Delays in Ahmedabad Pilot',
    summary:
      'Public health teams and local climate engineers deployed 180 solar-powered wet-bulb temperature sensors across dense industrial and residential wards in Ahmedabad. During late-autumn heat spikes, neighborhood cooling-center alerts triggered 35 minutes earlier than regional airport weather stations, while citywide expansion funding and hospital intake outcome studies remain under multi-season evaluation.',
    deepOverview:
      'Airport thermometers often read several degrees cooler than tin-roofed workshops and dense transit hubs. By measuring localized heat-index and humidity at street level, municipal clinics pre-position oral rehydration kiosks and shaded rest shelters before afternoon peak stress.',
    keyTakeaways: [
      '180 street-level solar wet-bulb sensors deployed across Ahmedabad.',
      'Ward alerts triggered 35 minutes earlier than distant airport averages.',
      'Long-term clinical hospitalization outcome studies remain ongoing.',
    ],
    category: 'Science',
    tags: ['Science', 'Environment', 'Public Health', 'India', 'Climate Adaptation'],
    imageUrl: '/covers/heatwave-mesh.webp',
    publisher: 'Sovereign Science Review (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-27T12:15:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/heatwave-sensor-mesh-ahmedabad',
    isDemoData: true,
    importance: {
      score: 81,
      tier: 'high',
      criteria: [
        'Practical urban climate adaptation saving response minutes in dense neighborhoods',
      ],
    },
    location: {
      country: 'India',
      city: 'Ahmedabad',
      lat: 23.0225,
      lng: 72.5714,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-heat-1',
        publisher: 'Sovereign Science Review',
        publisherType: 'tech',
        headline: 'Street-Level Wet-Bulb Mesh Gives Heat Alerts 35-Minute Lead Time',
        angle: 'Covers microclimate sensor accuracy and open telemetry.',
        emphasis: 'Highlights airport-vs-ward heat gaps.',
        claims: ['180 sensors measured 35-minute earlier threshold alerts than airport stations.'],
        publishedAt: '2026-11-27T12:15:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/sovereign-heat-mesh',
        isDemoSource: true,
      },
      {
        id: 'src-heat-2',
        publisher: 'Green Horizon Monitor',
        publisherType: 'regional',
        headline: 'Clinics Await Peak-Summer Data to Confirm Lower Heatstroke Admissions',
        angle: 'Focuses on public-health outcome measurement.',
        emphasis: 'Avoids claiming mortality drop before summer cohort finishes.',
        claims: ['Hospital outcome comparison requires full April–June summer data.'],
        publishedAt: '2026-11-27T09:00:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/green-heat-clinics',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      '180 street-level wet-bulb sensors operate across pilot wards in Ahmedabad.',
      'Full summer hospital admission comparisons are still pending.',
    ],
    differingPerspectives: [
      'Sovereign Science Review spotlights sensor lead-time speed.',
      'Green Horizon Monitor stresses waiting for clinical summer evidence.',
    ],
    unknowns: ['Citywide expansion budget and peak-summer hospital admission reductions.'],
    timeline: [
      {
        id: 'tl-he-1',
        timestamp: '2026-11-27T12:15:00Z',
        phase: 'official',
        title: 'Pilot Telemetry Report Published',
        detail: '35-minute neighborhood warning advantage documented in ward logs.',
        sourcePublisher: 'Sovereign Science Review',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/sovereign-heat-mesh',
      },
    ],
    claims: [
      {
        id: 'cl-he-1',
        claim: 'Ward sensors triggered alerts 35 minutes earlier than regional airport readings.',
        sourcePublisher: 'Sovereign Science Review',
        status: 'verified',
        evidenceNote: 'Supported by timestamped sensor vs airport weather station logs.',
        updatedAt: '2026-11-27T12:15:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Local engineering students help calibrate open-hardware solar radiation shields.'],
        potentialImplications: ['School heat-schedule advisories could become ward-specific rather than city-wide guesses.'],
        reasoning: 'Granular microclimate data supports safer school outdoor timing.',
        citations: ['src-heat-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Construction and outdoor delivery contractors piloted staggered afternoon break triggers.'],
        potentialImplications: ['Lower heat-exhaustion downtime during peak summer shifts.'],
        reasoning: 'Proactive hydration breaks protect worker safety and schedule predictability.',
        citations: ['src-heat-1'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Pre-positioned hydration kiosks open earlier in dense industrial wards.'],
        potentialImplications: ['Better protection for elderly residents and outdoor workers once summer metrics validate impact.'],
        reasoning: 'Street-level precision focuses resources where urban heat islands peak.',
        citations: ['src-heat-2'],
      },
    ],
    glossary: [
      {
        term: 'Wet-Bulb Temperature',
        plainExplanation: 'A combined measure of heat and humidity showing how effectively sweat evaporation can cool the human body.',
        beginnerAnalogy: 'Why 38°C in humid coastal air feels far more dangerous than 38°C in dry air.',
        sourceStoryId: 'story-heatwave-mesh',
      },
    ],
    relatedStoryIds: ['story-climate-grid', 'story-space-lunar'],
    translations: {
      hi: {
        "headline": "अहमदाबाद में मोहल्लों के सेंसरों से गर्मी की चेतावनी 35 मिनट पहले मिली",
        "summary": "स्वास्थ्य दलों और इंजीनियरों ने औद्योगिक और आवासीय वार्डों में सौर ऊर्जा वाले 180 सेंसर लगाए जो गीले बल्ब का तापमान मापते हैं। शरद ऋतु के अंत में तेज गर्मी के दौरान एयरपोर्ट मौसम केंद्रों की तुलना में शीतलन केंद्रों को 35 मिनट पहले चेतावनी मिली। विस्तार और भर्ती पर असर का मूल्यांकन जारी है।",
        "deepOverview": "एयरपोर्ट का तापमान अक्सर टिन की छत वाली कार्यशालाओं और भीड़भाड़ वाले परिवहन केंद्रों से कई डिग्री कम होता है। सड़क पर ताप सूचकांक और नमी मापकर नगर क्लिनिक दोपहर की चरम गर्मी से पहले ओआरएस वितरण केंद्र और छायादार विश्राम स्थल तैयार करते हैं।",
        "keyTakeaways": [
          "अहमदाबाद में सड़क पर 180 सौर सेंसर लगाए गए।",
          "वार्डों को एयरपोर्ट के माप की तुलना में 35 मिनट पहले चेतावनी मिली।",
          "अस्पताल में भर्ती पर दीर्घकालीन अध्ययन जारी है।"
        ],
        "unknowns": [
          "पूरे शहर में विस्तार का बजट और भीषण गर्मी में भर्ती कितनी घटी, यह अभी अज्ञात है।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
    },
  },
  {
    id: 'story-india-voice-library',
    clusterId: 'cluster-india-voice-library',
    headline:
      'Public Multilingual Voice Literacy Portal Connects Four Hundred Rural District Libraries Across India',
    summary:
      'State education boards across Bihar, Uttar Pradesh, and Odisha expanded an open-access voice literacy portal to 400 rural district libraries this week, pairing regional-language science explainers with offline audio caching for low-bandwidth schools. Teachers report higher evening homework completion among first-generation learners, though long-term reading comprehension gains and solar tablet maintenance budgets remain under independent assessment.',
    deepOverview:
      'Designed specifically for regions with intermittent cellular coverage, the Voice Literacy Portal downloads compact multilingual audio explainers overnight over municipal Wi-Fi hubs. Content spans twelve Indian languages including Hindi, Bengali, Odia, Urdu, Marathi, and Assamese, enabling students to listen to current science and civic explainers alongside printed textbooks.',
    keyTakeaways: [
      '400 rural district libraries connected across Bihar, Uttar Pradesh, and Odisha.',
      'Offline-first audio caching serves multilingual explainers across 12 Indian languages.',
      'Independent reading-comprehension evaluations and device maintenance budgets remain ongoing.',
    ],
    category: 'India',
    tags: ['India', 'Education', 'Voice AI', 'Multilingual', 'Technology'],
    imageUrl: '/covers/india-voice-library.webp',
    publisher: 'Bharat Policy Post (Demo Newsroom)',
    originalLanguage: 'en',
    publishedAt: '2026-11-29T18:50:00Z',
    url: 'https://demo-newsroom.flashai.local/stories/india-voice-literacy-portal',
    isDemoData: true,
    importance: {
      score: 83,
      tier: 'high',
      criteria: [
        'Bridges multilingual voice interfaces with public education across 400 districts',
        'Separates early teacher observations from pending comprehension audits',
      ],
    },
    location: {
      country: 'India',
      city: 'Patna',
      lat: 25.5941,
      lng: 85.1376,
      precision: 'city',
      confirmed: true,
    },
    mergedSourceCount: 2,
    sources: [
      {
        id: 'src-edu-1',
        publisher: 'Bharat Policy Post',
        publisherType: 'policy',
        headline: '400 Rural Libraries Join Offline Multilingual Voice Portal',
        angle: 'Covers state board rollout and overnight caching.',
        emphasis: 'Focuses on 12 Indian language tracks.',
        claims: ['400 district libraries receive nightly cached multilingual explainers.'],
        publishedAt: '2026-11-29T18:50:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/bharat-voice-libraries',
        isDemoSource: true,
      },
      {
        id: 'src-edu-2',
        publisher: 'Deccan Silicon Wire',
        publisherType: 'tech',
        headline: 'Low-Bandwidth Audio Compression Powers Rural School Learning Hubs',
        angle: 'Examines codec efficiency and solar tablet durability.',
        emphasis: 'Notes pending hardware maintenance budgets.',
        claims: ['District equipment maintenance funding for Year 2 is still unfinalized.'],
        publishedAt: '2026-11-29T16:10:00Z',
        url: 'https://demo-newsroom.flashai.local/sources/deccan-rural-audio',
        isDemoSource: true,
      },
    ],
    sharedFacts: [
      '400 rural district libraries joined the offline multilingual audio literacy network.',
    ],
    differingPerspectives: [
      'Bharat Policy Post highlights language access gains.',
      'Deccan Silicon Wire stresses Year 2 hardware upkeep uncertainty.',
    ],
    unknowns: ['Independent standardized comprehension test scores and Year 2 tablet repair funding.'],
    timeline: [
      {
        id: 'tl-edu-1',
        timestamp: '2026-11-29T18:50:00Z',
        phase: 'official',
        title: '400th Library Node Activated',
        detail: 'State education boards confirmed completion of Phase 1 offline sync hubs.',
        sourcePublisher: 'Bharat Policy Post',
        sourceUrl: 'https://demo-newsroom.flashai.local/sources/bharat-voice-libraries',
      },
    ],
    claims: [
      {
        id: 'cl-edu-1',
        claim: 'Portal reaches 400 district libraries with 12 Indian language tracks.',
        sourcePublisher: 'Bharat Policy Post',
        status: 'verified',
        evidenceNote: 'Confirmed by both state rollout reports.',
        updatedAt: '2026-11-29T18:50:00Z',
      },
    ],
    rippleEffect: [
      {
        group: 'students',
        confirmedConsequences: ['Students access science and civic explainers offline in regional languages.'],
        potentialImplications: ['Stronger STEM concept familiarity before secondary exams.'],
        reasoning: 'Listening in a familiar mother tongue eases technical comprehension.',
        citations: ['src-edu-1'],
      },
      {
        group: 'businesses',
        confirmedConsequences: ['Local regional voice-over and open-codec developers contracted for content packs.'],
        potentialImplications: ['Expanded ecosystem for low-bandwidth Indian-language edtech tools.'],
        reasoning: 'Public procurement rewards lightweight offline-first engineering.',
        citations: ['src-edu-2'],
      },
      {
        group: 'society',
        confirmedConsequences: ['Public libraries expand evening hours with audio-assisted homework desks.'],
        potentialImplications: ['Reduced urban-rural information gap for first-generation learners.'],
        reasoning: 'Shared library infrastructure lowers household device barriers.',
        citations: ['src-edu-1'],
      },
    ],
    glossary: [
      {
        term: 'Offline Audio Caching',
        plainExplanation: 'Downloading compressed audio files onto local storage overnight so learners can listen without live internet.',
        beginnerAnalogy: 'Filling a local water tank at night so taps flow steadily all day.',
        sourceStoryId: 'story-india-voice-library',
      },
    ],
    relatedStoryIds: ['story-india-semiconductor', 'story-entertainment-dubbing'],
    translations: {
      hi: {
        "headline": "भारत के 400 ग्रामीण जिला पुस्तकालय बहुभाषी ऑडियो शिक्षा पोर्टल से जुड़े",
        "summary": "बिहार, उत्तर प्रदेश और ओडिशा के शिक्षा बोर्डों ने इस सप्ताह 400 ग्रामीण जिला पुस्तकालयों तक मुक्त ऑडियो पोर्टल का विस्तार किया। कम इंटरनेट गति वाले स्कूल क्षेत्रीय भाषाओं में विज्ञान की सामग्री सहेजकर सुन सकते हैं। शिक्षकों के अनुसार पहली पीढ़ी के विद्यार्थियों में शाम का गृहकार्य पूरा करने की दर बढ़ी। पठन-बोध और सौर टैबलेट रखरखाव का स्वतंत्र मूल्यांकन जारी है।",
        "deepOverview": "जहाँ मोबाइल नेटवर्क रुकता रहता है, वहाँ पोर्टल रात में नगरपालिका के वाई-फाई से छोटी ऑडियो फाइलें डाउनलोड करता है। हिंदी, बांग्ला, ओड़िया, उर्दू, मराठी और असमिया समेत 12 भाषाओं में छात्र पाठ्यपुस्तकों के साथ विज्ञान और नागरिक विषयों की व्याख्या सुन सकते हैं।",
        "keyTakeaways": [
          "तीन राज्यों के 400 ग्रामीण जिला पुस्तकालय जुड़े।",
          "12 भाषाओं में सामग्री सहेजकर ऑफलाइन सुनी जा सकती है।",
          "पठन-बोध और रखरखाव बजट का स्वतंत्र मूल्यांकन जारी है।"
        ],
        "unknowns": [
          "स्वतंत्र मानकीकृत पठन-बोध परीक्षा के अंक और दूसरे वर्ष की टैबलेट मरम्मत निधि अभी अज्ञात हैं।"
        ],
        "isAiTranslated": true,
        "provider": "demo-curated"
      },
      'hi-Latn': {
        headline: 'India ke 400 Rural District Libraries mein Multilingual Voice Literacy Portal Shuru',
        summary:
          'Bihar, Uttar Pradesh aur Odisha ke education boards ne 400 rural district libraries ko open-access voice literacy portal se joda hai. Offline audio caching ke saath 12 Indian languages mein explainers mil rahe hain, halanki reading gains aur tablet maintenance budget par evaluation abhi chal raha hai.',
        deepOverview:
          'Low-bandwidth areas ke liye raat ko Wi-Fi par audio cache download ho jata hai jisse students Hindi, Bengali, Odia aur Urdu jaise 12 languages mein padh aur sun sakte hain.',
        keyTakeaways: [
          '400 rural libraries offline multilingual voice portal se judi.',
          '12 Indian languages mein science aur civic explainers available.',
          'Year 2 hardware repair budget aur test-score impact abhi evaluate ho raha hai.',
        ],
        unknowns: ['Standardized reading-score improvement aur Year 2 maintenance funding abhi confirm nahi hai.'],
        isAiTranslated: true,
        provider: 'demo-curated',
      },
    },
  },
];
