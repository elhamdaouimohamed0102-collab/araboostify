import { Award, Check, Crown, Gem, Shield, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function VipSection() {
  const { lang, formatPrice, navigate, user } = useApp();

  const content = {
    ar: {
      badge: 'نظام الولاء والمكافآت',
      title: 'مستويات عضوية VIP الحصرية',
      subtitle:
        'كلما أنفقت أكثر على Araboostify، ارتفعت رتبتك تلقائيًا لتحصل على خصومات دائمة ومزايا ذات أولوية.',
      spendLabel: 'إجمالي الإنفاق المطلوب:',
      discountLabel: 'خصم دائم',
      cta: user ? 'الذهاب إلى لوحة التحكم' : 'ابدأ الآن',
      tiers: [
        {
          name: 'عضو مبتدئ',
          level: 'Starter',
          spend: 0,
          discount: '0%',
          color: 'from-slate-500 to-slate-700',
          border: 'border-slate-200 dark:border-slate-800',
          icon: Shield,
          perks: [
            'وصول كامل لجميع خدمات SMM',
            'تتبع الطلبات لحظيًا عبر API',
            'دعم فني على مدار الساعة 24/7',
          ],
        },
        {
          name: 'العضوية الفضية',
          level: 'Silver VIP',
          spend: 50,
          discount: '3%',
          color: 'from-slate-400 to-slate-600',
          border: 'border-slate-300 dark:border-slate-700',
          icon: Award,
          perks: [
            'خصم تلقائي 3% على جميع الطلبات',
            'معالجة الطلبات بأولوية',
            'شارة Silver VIP في لوحة التحكم',
          ],
        },
        {
          name: 'العضوية الذهبية',
          level: 'Gold VIP',
          spend: 200,
          discount: '6%',
          popular: true,
          popularText: 'الأكثر شعبية',
          color: 'from-amber-400 to-amber-600',
          border: 'border-amber-500/60 dark:border-amber-500/50',
          icon: Crown,
          perks: [
            'خصم تلقائي 6% على جميع المنصات',
            'دعم عملاء سريع بأولوية',
            'مكافأة رصيد عند الترقية',
            'وصول مبكر للاشتراكات الرقمية الجديدة',
          ],
        },
        {
          name: 'العضوية الماسية',
          level: 'Diamond VIP',
          spend: 500,
          discount: '10%',
          color: 'from-violet-500 to-fuchsia-600',
          border: 'border-violet-500/60 dark:border-violet-500/50',
          icon: Gem,
          perks: [
            'أقصى خصم دائم 10% (سعر الموزّعين)',
            'مدير حساب VIP مخصص',
            'أولوية فورية في تفعيل الاشتراكات',
            'مكافآت ولاء شهرية حصرية',
          ],
        },
      ],
    },
    fr: {
      badge: 'Programme de Fidélité',
      title: 'Niveaux exclusifs VIP',
      subtitle:
        'Plus vous commandez sur Araboostify, plus votre compte évolue automatiquement pour débloquer des réductions permanentes.',
      spendLabel: 'Dépenses requises :',
      discountLabel: 'de réduction',
      cta: user ? 'Accéder au tableau de bord' : 'Commencer maintenant',
      tiers: [
        {
          name: 'Membre Starter',
          level: 'Starter',
          spend: 0,
          discount: '0%',
          color: 'from-slate-500 to-slate-700',
          border: 'border-slate-200 dark:border-slate-800',
          icon: Shield,
          perks: [
            'Accès complet aux services SMM',
            'Suivi en temps réel via API',
            'Support client standard 24/7',
          ],
        },
        {
          name: 'Membre Argent',
          level: 'Silver VIP',
          spend: 50,
          discount: '3%',
          color: 'from-slate-400 to-slate-600',
          border: 'border-slate-300 dark:border-slate-700',
          icon: Award,
          perks: [
            '3% de réduction permanente',
            'Traitement prioritaire des commandes',
            'Badge Silver VIP sur votre profil',
          ],
        },
        {
          name: 'Membre Or',
          level: 'Gold VIP',
          spend: 200,
          discount: '6%',
          popular: true,
          popularText: 'Populaire',
          color: 'from-amber-400 to-amber-600',
          border: 'border-amber-500/60 dark:border-amber-500/50',
          icon: Crown,
          perks: [
            '6% de réduction sur tout le catalogue',
            'Support client ultra-rapide',
            'Bonus de solde lors du passage au niveau Or',
            'Accès anticipé aux abonnements numériques',
          ],
        },
        {
          name: 'Membre Diamant',
          level: 'Diamond VIP',
          spend: 500,
          discount: '10%',
          color: 'from-violet-500 to-fuchsia-600',
          border: 'border-violet-500/60 dark:border-violet-500/50',
          icon: Gem,
          perks: [
            '10% de réduction maximale (Tarif Revendeur)',
            'Gestionnaire de compte dédié',
            'Activation prioritaire des abonnements',
            'Récompenses mensuelles exclusives',
          ],
        },
      ],
    },
    en: {
      badge: 'Loyalty & Rewards',
      title: 'Exclusive VIP Membership Tiers',
      subtitle:
        'The more you spend on Araboostify, the higher your rank climbs—unlocking permanent discounts and priority perks automatically.',
      spendLabel: 'Total Spend Required:',
      discountLabel: 'Permanent Off',
      cta: user ? 'Go to Dashboard' : 'Start Climbing Now',
      tiers: [
        {
          name: 'Starter Member',
          level: 'Starter',
          spend: 0,
          discount: '0%',
          color: 'from-slate-500 to-slate-700',
          border: 'border-slate-200 dark:border-slate-800',
          icon: Shield,
          perks: [
            'Full access to all SMM services',
            'Real-time API order tracking',
            '24/7 ticket & live chat support',
          ],
        },
        {
          name: 'Silver Tier',
          level: 'Silver VIP',
          spend: 50,
          discount: '3%',
          color: 'from-slate-400 to-slate-600',
          border: 'border-slate-300 dark:border-slate-700',
          icon: Award,
          perks: [
            'Automatic 3% discount on all orders',
            'Priority queue order processing',
            'Silver VIP badge in your dashboard',
          ],
        },
        {
          name: 'Gold Tier',
          level: 'Gold VIP',
          spend: 200,
          discount: '6%',
          popular: true,
          popularText: 'Most Popular',
          color: 'from-amber-400 to-amber-600',
          border: 'border-amber-500/60 dark:border-amber-500/50',
          icon: Crown,
          perks: [
            'Automatic 6% discount across all platforms',
            'Fast-track priority customer support',
            'Welcome balance bonus upon upgrade',
            'Early access to new digital subscriptions',
          ],
        },
        {
          name: 'Diamond Tier',
          level: 'Diamond VIP',
          spend: 500,
          discount: '10%',
          color: 'from-violet-500 to-fuchsia-600',
          border: 'border-violet-500/60 dark:border-violet-500/50',
          icon: Gem,
          perks: [
            'Maximum 10% permanent reseller discount',
            'Dedicated VIP account manager',
            'Instant priority for digital subscriptions',
            'Exclusive monthly loyalty rewards',
          ],
        },
      ],
    },
  };

  const c = content[lang as keyof typeof content] || content.en;

  return (
    <section
      id="vip"
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="py-20 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-violet-600/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{c.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-4">
            {c.title}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            {c.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {c.tiers.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.level}
                className={`relative rounded-2xl bg-white dark:bg-[#0c1021] border ${tier.border} p-6 flex flex-col justify-between shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
              >
                {tier.popular && (
                  <span className="absolute -top-3 right-6 px-3 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow">
                    {tier.popularText}
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-11 h-11 rounded-xl bg-gradient-to-br ${tier.color} flex items-center justify-center text-white shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300">
                      {tier.level}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
                    {tier.name}
                  </h3>

                  <div className="my-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800/80">
                    <div className="text-2xl font-extrabold text-violet-600 dark:text-violet-400">
                      {tier.discount}{' '}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {c.discountLabel}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {c.spendLabel}{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {formatPrice(tier.spend)}
                      </strong>
                    </div>
                  </div>

                  <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 mb-6">
                    {tier.perks.map((perk, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(user ? '/dashboard' : '/register')}
                  className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white transition-colors cursor-pointer"
                >
                  {c.cta}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
