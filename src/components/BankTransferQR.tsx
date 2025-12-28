import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { generateEPCString, EPCPaymentData } from '../lib/epcQrCode';
import { AlertCircle, Smartphone } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface BankTransferQRProps {
  paymentData: EPCPaymentData;
}

export function BankTransferQR({ paymentData }: BankTransferQRProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const generateQR = async () => {
      if (!canvasRef.current) return;

      try {
        const epcString = generateEPCString(paymentData);

        await QRCode.toCanvas(canvasRef.current, epcString, {
          width: 180,
          margin: 2,
          errorCorrectionLevel: 'M',
          type: 'image/png',
          rendererOpts: {
            quality: 1,
          },
          color: {
            dark: '#374151',
            light: '#ffffff',
          },
        });

        setError(null);
      } catch (err) {
        console.error('Error generating QR code:', err);
        setError('Failed to generate QR code');
      }
    };

    generateQR();
  }, [paymentData]);

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-3">
        <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-red-900">{t('orderConfirmation.qrCodeError')}</p>
          <p className="text-xs text-red-700 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="flex items-center gap-1.5 mb-2 text-gray-500">
        <Smartphone className="w-4 h-4" />
        <p className="text-xs font-medium">{t('bankTransferPayment.quickScanOption')}</p>
      </div>
      <div className="bg-white rounded-lg p-2">
        <canvas ref={canvasRef} />
      </div>
    </div>
  );
}
