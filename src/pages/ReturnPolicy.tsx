import { PackageX, AlertTriangle, Package, ShieldX, CheckCircle, XCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function ReturnPolicy() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl luxury-shadow p-8 md:p-12">
          <div className="flex items-center gap-4 mb-8">
            <PackageX className="w-12 h-12 text-red-600" />
            <div>
              <h1 className="text-4xl font-black text-gray-900">{t('noReturnPolicy.title')}</h1>
              <p className="text-gray-600 mt-2">{t('noReturnPolicy.lastUpdated')}</p>
            </div>
          </div>

          <div className="bg-red-50 border-l-4 border-red-600 p-6 rounded-r-xl mb-8">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h2 className="text-lg font-bold text-red-900">{t('noReturnPolicy.importantNotice')}</h2>
                <p className="text-red-800 mt-1">
                  {t('noReturnPolicy.importantNoticeText')}
                </p>
              </div>
            </div>
          </div>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <ShieldX className="w-6 h-6 text-red-600" />
                {t('noReturnPolicy.policyTitle')}
              </h2>
              <div className="space-y-4 text-gray-700">
                <p className="leading-relaxed">
                  {t('noReturnPolicy.policyDescription')}
                </p>
                <p className="leading-relaxed font-semibold text-red-700">
                  {t('noReturnPolicy.unboxedWarning')}
                </p>
                <p className="leading-relaxed">
                  {t('noReturnPolicy.policyReason')}
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <Package className="w-6 h-6 text-red-600" />
                {t('noReturnPolicy.whyTitle')}
              </h2>
              <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-red-600 font-bold">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{t('noReturnPolicy.reason1Title')}</h4>
                    <p className="text-sm text-gray-600">
                      {t('noReturnPolicy.reason1Text')}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-red-600 font-bold">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{t('noReturnPolicy.reason2Title')}</h4>
                    <p className="text-sm text-gray-600">
                      {t('noReturnPolicy.reason2Text')}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-red-600 font-bold">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{t('noReturnPolicy.reason3Title')}</h4>
                    <p className="text-sm text-gray-600">
                      {t('noReturnPolicy.reason3Text')}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('noReturnPolicy.whatThisMeans')}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-red-50 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <h4 className="font-semibold text-red-900">{t('noReturnPolicy.notAccepted')}</h4>
                  </div>
                  <ul className="space-y-2 text-sm text-red-800">
                    <li>- {t('noReturnPolicy.notAccepted1')}</li>
                    <li>- {t('noReturnPolicy.notAccepted2')}</li>
                    <li>- {t('noReturnPolicy.notAccepted3')}</li>
                    <li>- {t('noReturnPolicy.notAccepted4')}</li>
                    <li>- {t('noReturnPolicy.notAccepted5')}</li>
                  </ul>
                </div>
                <div className="bg-green-50 rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold text-green-900">{t('noReturnPolicy.exceptionsTitle')}</h4>
                  </div>
                  <ul className="space-y-2 text-sm text-green-800">
                    <li>- {t('noReturnPolicy.exception1')}</li>
                    <li>- {t('noReturnPolicy.exception2')}</li>
                    <li>- {t('noReturnPolicy.exception3')}</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('noReturnPolicy.damagedTitle')}</h2>
              <div className="space-y-4 text-gray-700">
                <p className="leading-relaxed">
                  {t('noReturnPolicy.damagedText')}
                </p>
                <ul className="list-disc list-inside space-y-2 ml-4">
                  <li>{t('noReturnPolicy.damagedRequirement1')}</li>
                  <li>{t('noReturnPolicy.damagedRequirement2')}</li>
                  <li>{t('noReturnPolicy.damagedRequirement3')}</li>
                </ul>
                <p className="leading-relaxed">
                  {t('noReturnPolicy.damagedDisclaimer')}
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('noReturnPolicy.beforePurchaseTitle')}</h2>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
                <p className="text-amber-900 leading-relaxed">
                  {t('noReturnPolicy.beforePurchaseText')}
                </p>
                <p className="text-amber-900 leading-relaxed mt-3 font-semibold">
                  {t('noReturnPolicy.beforePurchaseAcknowledge')}
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('noReturnPolicy.contactTitle')}</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                {t('noReturnPolicy.contactText')}
              </p>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-900 font-semibold">NextBricks (NextCorp C.V.)</p>
                <p className="text-gray-700">Brugstraat 11, 7607XJ Almelo, The Netherlands</p>
                <p className="text-gray-700">KvK: 98521608</p>
                <p className="text-gray-700">Email: support@next-bricks.com</p>
                <p className="text-gray-700">Phone: +31 645 35 15 32</p>
                <p className="text-gray-700">{t('noReturnPolicy.contactHours')}</p>
              </div>
            </section>

            <section className="border-t-2 border-gray-200 pt-8">
              <p className="text-gray-600 text-sm leading-relaxed">
                {t('noReturnPolicy.finalDisclaimer')}
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
