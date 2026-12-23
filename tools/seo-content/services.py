# Extra content for the 18 service pages (6 services x FR/EN/AR):
# "How it works" steps, a 3-question FAQ (also emitted as FAQPage JSON-LD) and related links.
# Applied by tools/seo-content/apply.py — re-running it replaces the block, it never duplicates it.

LABELS = {
    'fr': {'how': 'Comment ça se passe', 'faq': 'Questions fréquentes', 'read': 'À lire aussi'},
    'en': {'how': 'How it works', 'faq': 'Frequently asked questions', 'read': 'Read next'},
    'ar': {'how': 'كيف تسير العملية', 'faq': 'أسئلة شائعة', 'read': 'اقرأ أيضًا'},
}

S = {}

S['design-site-web'] = {
    'fr': {
        'steps': [
            ('Échange', 'on parle de votre activité, de vos clients et des sites que vous aimez, par WhatsApp ou en appel.'),
            ('Maquette', 'je dessine votre page d’accueil avec vos couleurs, votre logo et vos vrais textes.'),
            ('Ajustements', 'vous commentez la maquette et je l’ajuste jusqu’à ce qu’elle vous convienne vraiment.'),
            ('Développement', 'une fois la maquette validée, je construis le site et le teste sur mobile avant la mise en ligne.'),
        ],
        'faq': [
            ('Combien de modifications de la maquette sont incluses ?', 'On ajuste la maquette ensemble jusqu’à ce qu’elle vous convienne. Le développement ne commence qu’une fois que vous l’avez validée, donc vous ne payez pas pour un design qui ne vous plaît pas.'),
            ('Je n’ai pas encore de logo, est-ce un problème ?', 'Non. Je peux partir de votre nom et de vos couleurs préférées pour créer une identité simple et cohérente, puis l’utiliser sur tout le site.'),
            ('Mon site sera-t-il beau sur téléphone ?', 'Oui. La plupart de vos visiteurs arrivent depuis un smartphone, donc je conçois chaque page d’abord pour le mobile, puis pour la tablette et l’ordinateur.'),
        ],
        'links': [('/realisations/', 'Réalisations et études de cas'), ('/blog/prix-site-web-maroc/', 'Prix d’un site web au Maroc')],
    },
    'en': {
        'steps': [
            ('Discovery', 'we talk about your business, your customers and the websites you like, on WhatsApp or a call.'),
            ('Mockup', 'I design your homepage with your colours, your logo and your real copy.'),
            ('Refinement', 'you comment on the mockup and I adjust it until you are genuinely happy with it.'),
            ('Build', 'once you approve the mockup, I build the site and test it on phones before it goes live.'),
        ],
        'faq': [
            ('How many mockup revisions are included?', 'We refine the mockup together until it feels right. Development only starts once you approve it, so you never pay for a design you don’t like.'),
            ('I don’t have a logo yet. Is that a problem?', 'Not at all. I can start from your business name and favourite colours to create a simple, consistent look, then use it across the whole site.'),
            ('Will my site look good on a phone?', 'Yes. Most of your visitors arrive on a smartphone, so I design every page for mobile first, then for tablets and computers.'),
        ],
        'links': [('/en/#pricing', 'Pricing and plans'), ('/en/#faq', 'More questions about working with me')],
    },
    'ar': {
        'steps': [
            ('التعارف', 'نتحدّث عن نشاطك وعملائك والمواقع التي تعجبك، عبر واتساب أو في مكالمة.'),
            ('نموذج التصميم', 'أصمّم صفحتك الرئيسية بألوانك وشعارك ونصوصك الحقيقية.'),
            ('التعديلات', 'تُبدي ملاحظاتك على النموذج وأعدّله إلى أن يرضيك تمامًا.'),
            ('التطوير', 'بعد مصادقتك على النموذج، أبني الموقع وأختبره على الهاتف قبل إطلاقه على الإنترنت.'),
        ],
        'faq': [
            ('كم عدد التعديلات المسموح بها على نموذج التصميم؟', 'نعدّل النموذج معًا إلى أن يرضيك. لا يبدأ التطوير إلا بعد مصادقتك عليه، لذلك لن تدفع أبدًا مقابل تصميم لا يعجبك.'),
            ('ليس لديّ شعار بعد، هل هذه مشكلة؟', 'لا أبدًا. يمكنني الانطلاق من اسم نشاطك وألوانك المفضّلة لإنشاء هوية بسيطة ومتناسقة، ثم استخدامها في الموقع بأكمله.'),
            ('هل سيظهر موقعي بشكل جيد على الهاتف؟', 'نعم. يصل معظم زوّارك من الهاتف الذكي، لذلك أصمّم كل صفحة للهاتف أولًا، ثم للجهاز اللوحي والحاسوب.'),
        ],
        'links': [('/ar/blog/prix-site-web-maroc/', 'سعر إنشاء موقع إلكتروني في المغرب'), ('/ar/#pricing', 'الباقات والأسعار')],
    },
}

S['developpement-web'] = {
    'fr': {
        'steps': [
            ('Cahier des charges', 'on liste ensemble les pages, les fonctions et les textes dont votre site a besoin.'),
            ('Développement', 'je code le site proprement, avec des images optimisées pour un chargement rapide.'),
            ('Tests', 'je vérifie chaque page sur téléphone, tablette et ordinateur, ainsi que le formulaire de contact.'),
            ('Mise en ligne', 'je connecte votre nom de domaine, active le HTTPS et vous montre comment modifier vos contenus.'),
        ],
        'faq': [
            ('Utilisez-vous WordPress ?', 'Ça dépend de votre projet. Pour un site vitrine, un site léger codé sur mesure est souvent plus rapide et plus sûr. Si vous devez publier souvent, je peux proposer une solution avec un espace d’administration simple.'),
            ('Mon site sera-t-il rapide ?', 'Oui. J’optimise les images, le code et le chargement des polices pour obtenir de bons scores Core Web Vitals, même avec une connexion mobile lente.'),
            ('Qui est propriétaire du site et du nom de domaine ?', 'Vous. Le nom de domaine est enregistré à votre nom, et le site vous appartient une fois le projet payé.'),
        ],
        'links': [('/realisations/', 'Voir les sites livrés'), ('/blog/choisir-createur-site-web-maroc-checklist/', 'Bien choisir son créateur de site web')],
    },
    'en': {
        'steps': [
            ('Scope', 'we list the pages, features and content your website needs.'),
            ('Build', 'I write clean code and optimise every image so pages load fast.'),
            ('Testing', 'I check every page on phones, tablets and computers, including the contact form.'),
            ('Launch', 'I connect your domain, enable HTTPS and show you how to edit your content.'),
        ],
        'faq': [
            ('Do you use WordPress?', 'It depends on your project. For a business website, a lightweight custom build is often faster and safer. If you need to publish often, I can set up a simple admin area for you.'),
            ('Will my website be fast?', 'Yes. I optimise images, code and font loading to reach good Core Web Vitals scores, even on a slow mobile connection.'),
            ('Who owns the website and the domain?', 'You do. The domain is registered in your name, and the website is yours once the project is paid.'),
        ],
        'links': [('/en/#pricing', 'Pricing and plans'), ('/en/#process', 'My step-by-step process')],
    },
    'ar': {
        'steps': [
            ('تحديد المتطلبات', 'نحدّد معًا الصفحات والوظائف والنصوص التي يحتاجها موقعك.'),
            ('التطوير', 'أكتب شيفرة نظيفة وأحسّن كل الصور لتُحمَّل الصفحات بسرعة.'),
            ('الاختبار', 'أتحقّق من كل صفحة على الهاتف والجهاز اللوحي والحاسوب، وكذلك من نموذج التواصل.'),
            ('الإطلاق', 'أربط اسم نطاقك، وأفعّل بروتوكول HTTPS، وأشرح لك كيف تعدّل محتواك بنفسك.'),
        ],
        'faq': [
            ('هل تستخدم ووردبريس؟', 'يعتمد ذلك على مشروعك. بالنسبة لموقع تعريفي، غالبًا ما يكون الموقع الخفيف المبرمج حسب الطلب أسرع وأكثر أمانًا. وإذا كنت تحتاج إلى النشر باستمرار، يمكنني إعداد لوحة تحكم بسيطة لك.'),
            ('هل سيكون موقعي سريعًا؟', 'نعم. أحسّن الصور والشيفرة وتحميل الخطوط للحصول على نتائج جيدة في مؤشرات Core Web Vitals، حتى مع اتصال بطيء على الهاتف.'),
            ('من يملك الموقع واسم النطاق؟', 'أنت. يُسجَّل اسم النطاق باسمك، ويصبح الموقع ملكك بعد دفع ثمن المشروع.'),
        ],
        'links': [('/ar/blog/choisir-createur-site-web-maroc-checklist/', 'كيف تختار مصمّم موقعك الإلكتروني'), ('/ar/#pricing', 'الباقات والأسعار')],
    },
}

S['boutique-en-ligne'] = {
    'fr': {
        'steps': [
            ('Catalogue', 'on définit vos catégories, vos produits, vos prix et vos zones de livraison.'),
            ('Paiement et livraison', 'je configure le paiement à la livraison, le virement ou la carte bancaire selon les solutions possibles pour votre activité.'),
            ('Fiches produits', 'j’ajoute vos produits avec des photos optimisées et des descriptions qui donnent envie d’acheter.'),
            ('Lancement', 'je teste une commande complète, puis vous forme à gérer les commandes et le stock.'),
        ],
        'faq': [
            ('Shopify ou WooCommerce : que choisir ?', 'Shopify est simple à gérer mais a un abonnement mensuel. WooCommerce n’a pas d’abonnement mais demande un hébergement. Je vous conseille selon votre budget, votre nombre de produits et votre façon de vendre.'),
            ('Puis-je proposer le paiement à la livraison ?', 'Oui. Le paiement à la livraison est très utilisé au Maroc et peut être activé dès le lancement, à côté d’autres moyens de paiement.'),
            ('Et si j’ai plus de 50 produits ?', 'La formule E-commerce inclut jusqu’à 50 produits ajoutés par mes soins. Vous pouvez en ajouter d’autres vous-même ensuite, ou je vous fais un devis pour l’import complet de votre catalogue.'),
        ],
        'links': [('/realisations/', 'Boutiques en ligne réalisées'), ('/blog/site-vitrine-ou-page-facebook-instagram-maroc/', 'Site web ou page Instagram : que choisir ?')],
    },
    'en': {
        'steps': [
            ('Catalogue', 'we define your categories, products, prices and delivery areas.'),
            ('Payment and delivery', 'I set up cash on delivery, bank transfer or card payments, depending on what is available for your business.'),
            ('Product pages', 'I add your products with optimised photos and descriptions that make people want to buy.'),
            ('Launch', 'I test a full order, then train you to manage orders and stock.'),
        ],
        'faq': [
            ('Shopify or WooCommerce: which should I choose?', 'Shopify is easy to manage but has a monthly subscription. WooCommerce has no subscription but needs hosting. I recommend one based on your budget, your number of products and how you sell.'),
            ('Can I offer cash on delivery?', 'Yes. Cash on delivery is widely used in Morocco and can be switched on from launch day, alongside other payment methods.'),
            ('What if I have more than 50 products?', 'The E-commerce plan includes up to 50 products added by me. You can add more yourself afterwards, or I can quote for importing your full catalogue.'),
        ],
        'links': [('/en/#pricing', 'E-commerce plan and pricing'), ('/en/#faq', 'More questions about working with me')],
    },
    'ar': {
        'steps': [
            ('الكتالوج', 'نحدّد فئاتك ومنتجاتك وأسعارك ومناطق التوصيل.'),
            ('الدفع والتوصيل', 'أُعدّ الدفع عند الاستلام أو التحويل البنكي أو الدفع بالبطاقة، حسب الحلول المتاحة لنشاطك.'),
            ('صفحات المنتجات', 'أضيف منتجاتك بصور محسّنة وأوصاف تشجّع الزائر على الشراء.'),
            ('الإطلاق', 'أختبر طلبًا كاملًا، ثم أدرّبك على إدارة الطلبات والمخزون.'),
        ],
        'faq': [
            ('شوبيفاي أم ووكومرس: أيّهما أختار؟', 'شوبيفاي سهل الإدارة لكنه يتطلّب اشتراكًا شهريًا. أما ووكومرس فلا يتطلّب اشتراكًا لكنه يحتاج إلى استضافة. أنصحك بالحلّ الأنسب حسب ميزانيتك وعدد منتجاتك وطريقة بيعك.'),
            ('هل يمكنني تقديم الدفع عند الاستلام؟', 'نعم. الدفع عند الاستلام منتشر جدًا في المغرب، ويمكن تفعيله منذ يوم الإطلاق إلى جانب وسائل دفع أخرى.'),
            ('ماذا لو كان لديّ أكثر من 50 منتجًا؟', 'تشمل باقة المتجر الإلكتروني إضافة حتى 50 منتجًا من طرفي. يمكنك إضافة المزيد بنفسك لاحقًا، أو أقدّم لك عرض سعر لاستيراد كتالوجك كاملًا.'),
        ],
        'links': [('/ar/blog/site-vitrine-ou-page-facebook-instagram-maroc/', 'موقع إلكتروني أم صفحة إنستغرام؟'), ('/ar/#pricing', 'الباقات والأسعار')],
    },
}

S['referencement-seo'] = {
    'fr': {
        'steps': [
            ('Mots-clés', 'je repère les recherches que font vos clients sur Google, par exemple votre métier suivi de votre ville.'),
            ('Optimisation', 'j’optimise les titres, les descriptions, la structure des pages et la vitesse de chargement.'),
            ('Indexation', 'je soumets votre sitemap à Google Search Console et vérifie que vos pages sont bien indexées.'),
            ('Local', 'je vous aide à créer ou améliorer votre fiche Google Business Profile pour apparaître sur Google Maps.'),
        ],
        'faq': [
            ('En combien de temps mon site apparaîtra-t-il sur Google ?', 'Google indexe généralement un nouveau site en quelques jours à quelques semaines. Monter dans les résultats prend plus de temps et dépend de la concurrence dans votre secteur et votre ville.'),
            ('Pouvez-vous garantir la première place ?', 'Non, et méfiez-vous de ceux qui la promettent. Je mets en place tout ce que Google recommande pour que votre site ait les meilleures chances d’être bien classé.'),
            ('À quoi sert la fiche Google Business Profile ?', 'Elle vous fait apparaître sur Google Maps et dans les résultats locaux, avec vos horaires, vos photos et vos avis clients. C’est souvent la première source d’appels pour une entreprise locale.'),
        ],
        'links': [('/blog/google-business-profile-guide-entreprise-maroc/', 'Guide Google Business Profile'), ('/blog/referencement-local-google-casablanca-rabat-marrakech/', 'Référencement local au Maroc')],
    },
    'en': {
        'steps': [
            ('Keywords', 'I find what your customers type into Google, for example your trade followed by your city.'),
            ('Optimisation', 'I optimise titles, descriptions, page structure and loading speed.'),
            ('Indexing', 'I submit your sitemap to Google Search Console and check that your pages are indexed.'),
            ('Local search', 'I help you create or improve your Google Business Profile so you appear on Google Maps.'),
        ],
        'faq': [
            ('How long until my site appears on Google?', 'Google usually indexes a new site within a few days to a few weeks. Climbing the results takes longer and depends on the competition in your industry and city.'),
            ('Can you guarantee the number one spot?', 'No, and be careful with anyone who promises it. I put in place everything Google recommends so your site has the best possible chance of ranking well.'),
            ('What is a Google Business Profile for?', 'It puts you on Google Maps and in local results, with your opening hours, photos and customer reviews. For a local business, it is often the main source of phone calls.'),
        ],
        'links': [('/en/#pricing', 'SEO included in every plan'), ('/en/#faq', 'More questions about working with me')],
    },
    'ar': {
        'steps': [
            ('الكلمات المفتاحية', 'أحدّد ما يكتبه عملاؤك في غوغل، مثل اسم مهنتك متبوعًا باسم مدينتك.'),
            ('التحسين', 'أحسّن العناوين والأوصاف وبنية الصفحات وسرعة التحميل.'),
            ('الفهرسة', 'أرسل خريطة موقعك إلى Google Search Console وأتحقّق من فهرسة صفحاتك.'),
            ('البحث المحلي', 'أساعدك على إنشاء ملفك في Google Business Profile أو تحسينه لتظهر على خرائط غوغل.'),
        ],
        'faq': [
            ('متى سيظهر موقعي على غوغل؟', 'عادةً ما يفهرس غوغل الموقع الجديد خلال بضعة أيام إلى بضعة أسابيع. أما التقدّم في النتائج فيستغرق وقتًا أطول، ويعتمد على المنافسة في مجالك ومدينتك.'),
            ('هل تضمن لي المركز الأول؟', 'لا، واحذر ممّن يعدك بذلك. أطبّق كل ما يوصي به غوغل ليحظى موقعك بأفضل فرصة ممكنة للحصول على ترتيب جيد.'),
            ('ما فائدة ملف Google Business Profile؟', 'يُظهرك على خرائط غوغل وفي النتائج المحلية، مع مواعيد العمل والصور وآراء العملاء. وهو غالبًا المصدر الأول للمكالمات بالنسبة للأنشطة المحلية.'),
        ],
        'links': [('/ar/blog/google-business-profile-guide-entreprise-maroc/', 'دليل Google Business Profile'), ('/ar/blog/referencement-local-google-casablanca-rabat-marrakech/', 'السيو المحلي في المغرب')],
    },
}

S['refonte-site-web'] = {
    'fr': {
        'steps': [
            ('Audit', 'j’analyse votre site actuel : vitesse, affichage mobile, référencement et pages qui génèrent des demandes.'),
            ('Proposition', 'je vous envoie un devis clair avec ce qu’on garde, ce qu’on améliore et le planning.'),
            ('Nouveau design', 'je crée une maquette moderne que vous validez avant le développement.'),
            ('Migration', 'je mets le nouveau site en ligne sans perdre vos contenus ni votre référencement.'),
        ],
        'faq': [
            ('Vais-je perdre mon référencement Google ?', 'Non, si la refonte est bien faite. Je garde les adresses de vos pages importantes ou je mets en place des redirections 301, puis je vérifie l’indexation dans Google Search Console.'),
            ('Peut-on garder mes textes et mes photos ?', 'Oui. On garde tout ce qui fonctionne et on améliore le reste : textes plus clairs, photos optimisées et nouvelles pages si besoin.'),
            ('Mon site restera-t-il en ligne pendant la refonte ?', 'Oui. Je prépare le nouveau site à part, et on le met en ligne seulement quand vous l’avez validé.'),
            ('Combien de temps dure une refonte ?', 'Comme pour un nouveau site, comptez en général 1 à 3 semaines selon le nombre de pages. Je vous donne un planning précis avec le devis, après l’analyse de votre site actuel.'),
        ],
        'links': [('/realisations/', 'Réalisations et études de cas'), ('/blog/choisir-createur-site-web-maroc-checklist/', 'Checklist pour choisir son prestataire')],
    },
    'en': {
        'steps': [
            ('Audit', 'I review your current site: speed, mobile display, SEO and the pages that bring in enquiries.'),
            ('Proposal', 'I send you a clear quote with what we keep, what we improve and the timeline.'),
            ('New design', 'I create a modern mockup that you approve before development.'),
            ('Migration', 'I launch the new site without losing your content or your Google rankings.'),
        ],
        'faq': [
            ('Will I lose my Google rankings?', 'Not if the redesign is done properly. I keep the addresses of your important pages or set up 301 redirects, then check indexing in Google Search Console.'),
            ('Can we keep my text and photos?', 'Yes. We keep what works and improve the rest: clearer copy, optimised photos and new pages if needed.'),
            ('Will my site stay online during the redesign?', 'Yes. I build the new site separately, and it only goes live once you have approved it.'),
            ('How long does a redesign take?', 'As with a new site, usually 1 to 3 weeks depending on the number of pages. I give you a precise timeline with the quote, after reviewing your current site.'),
        ],
        'links': [('/en/#pricing', 'Pricing and plans'), ('/en/#process', 'My step-by-step process')],
    },
    'ar': {
        'steps': [
            ('التدقيق', 'أحلّل موقعك الحالي: السرعة، والعرض على الهاتف، والسيو، والصفحات التي تجلب لك الطلبات.'),
            ('الاقتراح', 'أرسل لك عرض سعر واضحًا يحدّد ما سنحتفظ به وما سنحسّنه والجدول الزمني.'),
            ('التصميم الجديد', 'أصمّم نموذجًا عصريًا تصادق عليه قبل التطوير.'),
            ('النقل', 'أطلق الموقع الجديد دون أن تفقد محتواك أو ترتيبك في غوغل.'),
        ],
        'faq': [
            ('هل سأفقد ترتيبي في غوغل؟', 'لا، إذا تمّت إعادة التصميم بشكل صحيح. أحتفظ بروابط صفحاتك المهمة أو أضع عمليات إعادة توجيه 301، ثم أتحقّق من الفهرسة في Google Search Console.'),
            ('هل يمكن الاحتفاظ بنصوصي وصوري؟', 'نعم. نحتفظ بكل ما ينجح ونحسّن الباقي: نصوص أوضح، وصور محسّنة، وصفحات جديدة عند الحاجة.'),
            ('هل سيبقى موقعي متاحًا أثناء إعادة التصميم؟', 'نعم. أجهّز الموقع الجديد بشكل منفصل، ولا يُطلَق إلا بعد مصادقتك عليه.'),
            ('كم تستغرق إعادة تصميم الموقع؟', 'كما هو الحال مع الموقع الجديد، تستغرق إعادة التصميم عادةً من أسبوع إلى 3 أسابيع حسب عدد الصفحات. وبعد تحليل موقعك الحالي، أقدّم لك جدولًا زمنيًا دقيقًا مع عرض السعر، حتى تعرف مسبقًا متى سيكون موقعك الجديد جاهزًا.'),
        ],
        'links': [('/ar/blog/choisir-createur-site-web-maroc-checklist/', 'كيف تختار مصمّم موقعك الإلكتروني'), ('/ar/#pricing', 'الباقات والأسعار')],
    },
}

S['maintenance-site-web'] = {
    'fr': {
        'steps': [
            ('Point de départ', 'je vérifie votre site, ses sauvegardes, sa sécurité et sa vitesse.'),
            ('Suivi mensuel', 'je fais les mises à jour et les sauvegardes, et je surveille que le site reste en ligne.'),
            ('Vos demandes', 'vous m’envoyez vos modifications par WhatsApp ou e-mail, et je m’en occupe rapidement.'),
            ('Bilan', 'je vous signale ce qui peut être amélioré pour attirer plus de clients.'),
        ],
        'faq': [
            ('Que comprend la maintenance à 490 DH par mois ?', 'Les mises à jour, des sauvegardes régulières, les petites modifications de textes et d’images, et les corrections en cas de problème. Je vous confirme le détail par écrit avant de commencer.'),
            ('Pouvez-vous reprendre un site que vous n’avez pas créé ?', 'Oui, après une vérification du site. Je vous dis honnêtement s’il peut être maintenu tel quel ou s’il vaut mieux le moderniser.'),
            ('Y a-t-il un engagement ?', 'Je vous propose une formule claire, sans frais cachés. On en discute ensemble selon vos besoins.'),
            ('Que se passe-t-il si mon site tombe en panne ?', 'Vous me prévenez par WhatsApp et je m’en occupe en priorité. Grâce aux sauvegardes régulières, le site peut être restauré rapidement si nécessaire.'),
        ],
        'links': [('/realisations/', 'Réalisations : sites livrés'), ('/blog/google-business-profile-guide-entreprise-maroc/', 'Guide Google Business Profile')],
    },
    'en': {
        'steps': [
            ('Starting point', 'I check your site, its backups, its security and its speed.'),
            ('Monthly care', 'I run updates and backups, and make sure the site stays online.'),
            ('Your requests', 'you send me changes on WhatsApp or by email, and I handle them quickly.'),
            ('Review', 'I point out what could be improved to bring in more customers.'),
        ],
        'faq': [
            ('What does maintenance at 490 MAD a month include?', 'Updates, regular backups, small text and image changes, and fixes if something breaks. I confirm the details in writing before we start.'),
            ('Can you take over a site you didn’t build?', 'Yes, after reviewing it. I will tell you honestly whether it can be maintained as it is or is better modernised.'),
            ('Is there a long-term commitment?', 'I offer a clear plan with no hidden fees. We agree on it together based on what you need.'),
            ('What happens if my site goes down?', 'You let me know on WhatsApp and I handle it as a priority. Thanks to regular backups, the site can be restored quickly if needed.'),
        ],
        'links': [('/en/#pricing', 'Maintenance plans and pricing'), ('/en/#faq', 'More questions about working with me')],
    },
    'ar': {
        'steps': [
            ('نقطة البداية', 'أفحص موقعك ونسخه الاحتياطية وأمانه وسرعته.'),
            ('المتابعة الشهرية', 'أجري التحديثات والنسخ الاحتياطية، وأتأكّد من أن الموقع يبقى متاحًا على الإنترنت.'),
            ('طلباتك', 'ترسل لي التعديلات التي تريدها عبر واتساب أو البريد الإلكتروني، وأتولّاها بسرعة.'),
            ('التقييم', 'أقترح عليك ما يمكن تحسينه لجذب المزيد من العملاء.'),
        ],
        'faq': [
            ('ماذا تشمل الصيانة بسعر 490 درهم شهريًا؟', 'التحديثات، والنسخ الاحتياطية المنتظمة، والتعديلات الصغيرة على النصوص والصور، والإصلاحات عند حدوث أي مشكلة. أؤكّد لك التفاصيل كتابيًا قبل البدء، حتى تعرف بالضبط ما الذي تحصل عليه مقابل اشتراكك الشهري.'),
            ('هل يمكنك تولّي موقع لم تصمّمه أنت؟', 'نعم، بعد فحص الموقع. سأخبرك بصراحة إن كان من الممكن صيانته كما هو، أو إن كان من الأفضل تحديثه.'),
            ('هل هناك التزام طويل الأمد؟', 'أقترح عليك باقة واضحة دون أي رسوم خفية، ونتّفق عليها معًا حسب احتياجاتك.'),
            ('ماذا يحدث إذا توقّف موقعي عن العمل؟', 'تُخبرني عبر واتساب وأتولّى الأمر على سبيل الأولوية. وبفضل النسخ الاحتياطية المنتظمة، يمكن استعادة الموقع بسرعة عند الحاجة، دون أن تفقد محتواك أو بيانات عملائك.'),
        ],
        'links': [('/ar/blog/google-business-profile-guide-entreprise-maroc/', 'دليل Google Business Profile'), ('/ar/#pricing', 'الباقات والأسعار')],
    },
}
