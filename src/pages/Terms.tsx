import { FileText, ShoppingCart, CreditCard, Truck, RefreshCw, AlertTriangle } from 'lucide-react';

export function Terms() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl luxury-shadow p-8 md:p-12">
          <div className="flex items-center gap-4 mb-8">
            <FileText className="w-12 h-12 text-red-600" />
            <div>
              <h1 className="text-4xl font-black text-gray-900">Terms of Service</h1>
              <p className="text-gray-600 mt-2">Last updated: December 9, 2024</p>
            </div>
          </div>

          <div className="prose prose-lg max-w-none space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Agreement to Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                By accessing and using the NextBricks website, you agree to be bound by these Terms of Service
                and all applicable laws and regulations. If you do not agree with any of these terms, you are
                prohibited from using this site.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <ShoppingCart className="w-6 h-6 text-red-600" />
                Product Information and Availability
              </h2>
              <div className="space-y-3 text-gray-700">
                <p className="leading-relaxed">
                  We strive to provide accurate product descriptions and images. However, we do not warrant that
                  product descriptions, colors, or other content are accurate, complete, or error-free.
                </p>
                <p className="leading-relaxed">
                  All products are subject to availability. We reserve the right to limit quantities or discontinue
                  products at any time without notice.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <CreditCard className="w-6 h-6 text-red-600" />
                Pricing and Payment
              </h2>
              <div className="space-y-3 text-gray-700">
                <p className="leading-relaxed">
                  All prices are displayed in Euros (€) and include applicable VAT unless otherwise stated.
                  We reserve the right to change prices at any time without notice.
                </p>
                <p className="leading-relaxed">
                  Payment is due at the time of order placement. We accept bank transfers.
                </p>
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
                  <p className="font-semibold text-yellow-900">Price Error Policy</p>
                  <p className="text-sm text-yellow-800 mt-1">
                    In the event of a pricing error, we reserve the right to cancel any orders placed at the
                    incorrect price and will notify you promptly.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <Truck className="w-6 h-6 text-red-600" />
                Shipping and Delivery
              </h2>
              <div className="space-y-3 text-gray-700">
                <p className="leading-relaxed">
                  We ship to addresses within the European Union. Shipping costs and estimated delivery times
                  are provided during checkout.
                </p>
                <ul className="list-disc list-inside space-y-2">
                  <li>Standard shipping: 3-5 business days</li>
                  <li>Free shipping on orders over €50</li>
                </ul>
                <p className="leading-relaxed">
                  Delivery times are estimates and not guaranteed. We are not liable for delays caused by
                  shipping carriers or circumstances beyond our control.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <RefreshCw className="w-6 h-6 text-red-600" />
                Returns and Refunds
              </h2>
              <div className="space-y-3 text-gray-700">
                <p className="leading-relaxed font-semibold">
                  30-Day Return Policy
                </p>
                <p className="leading-relaxed">
                  You may return most new, unopened items within 30 days of delivery for a full refund.
                  Items must be in original packaging and in resalable condition.
                </p>
                <div className="bg-gray-50 rounded-xl p-6 space-y-2">
                  <h4 className="font-semibold text-gray-900">Non-Returnable Items:</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li>Opened or used products</li>
                    <li>Items without original packaging</li>
                    <li>Custom or personalized orders</li>
                    <li>Sale or clearance items (unless defective)</li>
                  </ul>
                </div>
                <p className="leading-relaxed">
                  Refunds will be processed to your original payment method within 5-10 business days
                  after we receive and inspect the returned item.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                Limitation of Liability
              </h2>
              <div className="space-y-3 text-gray-700">
                <p className="leading-relaxed">
                  To the maximum extent permitted by law, NextBricks shall not be liable for any indirect,
                  incidental, special, consequential, or punitive damages resulting from your use of or
                  inability to use the website or products.
                </p>
                <p className="leading-relaxed">
                  Our total liability for any claims related to the website or products shall not exceed
                  the amount you paid for the product in question.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Intellectual Property</h2>
              <div className="space-y-3 text-gray-700">
                <p className="leading-relaxed">
                  All content on this website, including text, graphics, logos, images, and software, is the
                  property of NextBricks or its content suppliers and is protected by international copyright laws.
                </p>
                <p className="leading-relaxed">
                  LEGO® is a trademark of the LEGO Group. This website is not sponsored, authorized, or
                  endorsed by the LEGO Group.
                </p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">User Conduct</h2>
              <p className="text-gray-700 leading-relaxed mb-3">
                You agree not to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Use the website for any unlawful purpose</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Interfere with the proper functioning of the website</li>
                <li>Transmit viruses or malicious code</li>
                <li>Harvest or collect user information</li>
                <li>Impersonate any person or entity</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Account Security</h2>
              <p className="text-gray-700 leading-relaxed">
                You are responsible for maintaining the confidentiality of your account credentials and for
                all activities that occur under your account. You must notify us immediately of any unauthorized
                use of your account.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Modifications to Terms</h2>
              <p className="text-gray-700 leading-relaxed">
                We reserve the right to modify these Terms of Service at any time. Changes will be effective
                immediately upon posting. Your continued use of the website after changes constitutes acceptance
                of the modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Governing Law</h2>
              <p className="text-gray-700 leading-relaxed">
                These Terms of Service are governed by and construed in accordance with the laws of the Netherlands.
                Any disputes shall be subject to the exclusive jurisdiction of the courts of the Netherlands.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Information</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                If you have any questions about these Terms of Service, please contact us:
              </p>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-gray-900 font-semibold">NextBricks (NextCorp C.V.)</p>
                <p className="text-gray-700">Brugstraat 11, 7607XJ Almelo, The Netherlands</p>
                <p className="text-gray-700">KvK: 98521608</p>
                <p className="text-gray-700">Email: support@next-bricks.com</p>
                <p className="text-gray-700">Phone: +31 645 35 15 32</p>
                <p className="text-gray-700">Hours: Monday-Friday, 9:00 AM - 6:00 PM CET</p>
              </div>
            </section>

            <section className="border-t-2 border-gray-200 pt-8">
              <p className="text-gray-600 text-sm leading-relaxed">
                By using this website, you acknowledge that you have read, understood, and agree to be bound
                by these Terms of Service and our Privacy Policy.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
