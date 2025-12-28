import { Truck, Package, Clock, MapPin, CheckCircle, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

export function Shipping() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">{t('shipping.title')}</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {t('shipping.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-[#D01012] rounded-full mx-auto mb-4 flex items-center justify-center">
              <Package className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">{t('shipping.processingTime')}</h3>
            <p className="text-3xl font-black text-[#D01012] mb-2">{t('shipping.processingDays')}</p>
            <p className="text-gray-600">{t('shipping.processingDesc')}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-[#0055BF] rounded-full mx-auto mb-4 flex items-center justify-center">
              <Truck className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">{t('shipping.deliveryTime')}</h3>
            <p className="text-3xl font-black text-[#0055BF] mb-2">{t('shipping.deliveryDays')}</p>
            <p className="text-gray-600">{t('shipping.deliveryDesc')}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-[#FFD700] rounded-full mx-auto mb-4 flex items-center justify-center">
              <Clock className="w-8 h-8 text-[#D01012]" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">{t('shipping.totalTime')}</h3>
            <p className="text-3xl font-black text-gray-900 mb-2">{t('shipping.totalDays')}</p>
            <p className="text-gray-600">{t('shipping.totalDesc')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="flex items-center gap-3 mb-6">
              <Globe className="w-8 h-8 text-[#0055BF]" />
              <h2 className="text-2xl font-black text-gray-900">{t('shipping.shippingCoverage')}</h2>
            </div>
            <p className="text-gray-600 mb-6">
              {t('shipping.coverageDesc')}
            </p>
            <div className="bg-green-50 border-2 border-green-500 rounded-xl p-4 mb-6">
              <p className="text-green-800 font-bold flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                {t('shipping.freeShippingNote')}
              </p>
            </div>
            <div className="space-y-3">
              <h4 className="font-bold text-gray-900">{t('shipping.euCountries')}</h4>
              <p className="text-gray-600 text-sm leading-relaxed">
                {t('shipping.euCountriesList')}
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#D01012] to-[#B00010] rounded-2xl shadow-lg p-8 text-white">
            <div className="flex items-center gap-3 mb-6">
              <MapPin className="w-8 h-8" />
              <h2 className="text-2xl font-black">{t('shipping.deliveryTimeline')}</h2>
            </div>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-black">1</div>
                <div>
                  <h4 className="font-bold mb-1">{t('shipping.step1')}</h4>
                  <p className="text-white/80 text-sm">{t('shipping.step1Desc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-black">2</div>
                <div>
                  <h4 className="font-bold mb-1">{t('shipping.step2')}</h4>
                  <p className="text-white/80 text-sm">{t('shipping.step2Desc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-black">3</div>
                <div>
                  <h4 className="font-bold mb-1">{t('shipping.step3')}</h4>
                  <p className="text-white/80 text-sm">{t('shipping.step3Desc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center font-black">4</div>
                <div>
                  <h4 className="font-bold mb-1">{t('shipping.step4')}</h4>
                  <p className="text-white/80 text-sm">{t('shipping.step4Desc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-[#FFD700] text-[#D01012] rounded-full flex items-center justify-center font-black">5</div>
                <div>
                  <h4 className="font-bold mb-1">{t('shipping.step5')}</h4>
                  <p className="text-white/80 text-sm">{t('shipping.step5Desc')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-black text-gray-900 mb-6">{t('shipping.faqTitle')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('shipping.faq1Q')}</h4>
              <p className="text-gray-600 text-sm">{t('shipping.faq1A')}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('shipping.faq2Q')}</h4>
              <p className="text-gray-600 text-sm">{t('shipping.faq2A')}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('shipping.faq3Q')}</h4>
              <p className="text-gray-600 text-sm">{t('shipping.faq3A')}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('shipping.faq4Q')}</h4>
              <p className="text-gray-600 text-sm">{t('shipping.faq4A')}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('shipping.faq5Q')}</h4>
              <p className="text-gray-600 text-sm">{t('shipping.faq5A')}</p>
            </div>
            <div>
              <h4 className="font-bold text-gray-900 mb-2">{t('shipping.faq6Q')}</h4>
              <p className="text-gray-600 text-sm">{t('shipping.faq6A')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
