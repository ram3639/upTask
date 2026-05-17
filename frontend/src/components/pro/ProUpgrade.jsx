import { useState } from 'react';
import { Crown, Check, Zap, Globe, Shield, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const ProUpgrade = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const features = [
    { icon: Globe, label: 'Web Scraper', desc: 'Import tasks from any URL' },
    { icon: Sparkles, label: 'Priority Support', desc: '24/7 dedicated assistance' },
    { icon: Shield, label: 'Advanced Encryption', desc: 'Enterprise-grade security' },
    { icon: Zap, label: 'Unlimited Tasks', desc: 'No caps, no limits' },
  ];

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      // Create Razorpay order
      const { data: order } = await api.post('/payment/create-order');

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'upTask',
        description: 'Pro Plan — Monthly',
        order_id: order.orderId,
        handler: async (response) => {
          try {
            // Verify payment
            const { data } = await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (data.isPro) {
              updateUser({ isPro: true });
            }
          } catch (err) {
            console.error('Payment verification error:', err);
            alert('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          email: user?.email,
        },
        theme: {
          color: '#3B82F6',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);
      alert('Failed to initiate payment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (user?.isPro) {
    return (
      <div className="max-w-md mx-auto text-center py-16 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-warning/10 flex items-center justify-center mx-auto mb-4">
          <Crown className="w-8 h-8 text-warning" />
        </div>
        <h2 className="text-2xl font-bold text-textMain mb-2">
          You're on Pro!
        </h2>
        <p className="text-textMuted">
          You have access to all premium features including the web scraper.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto py-8 animate-fade-in">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-warning/10 text-warning text-xs font-semibold mb-4">
          <Crown className="w-3.5 h-3.5" />
          PRO PLAN
        </div>
        <h2 className="text-3xl font-bold text-textMain mb-2">
          Upgrade to Pro
        </h2>
        <p className="text-textMuted">
          Unlock powerful features to supercharge your productivity.
        </p>
      </div>

      {/* Pricing card */}
      <div className="glass-card p-8 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-primary/10 rounded-full blur-3xl" />

        <div className="relative">
          {/* Price */}
          <div className="text-center mb-8">
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-4xl font-bold text-textMain">₹29</span>
              <span className="text-textMuted">/month</span>
            </div>
            <p className="text-xs text-textMuted mt-1">
              Cancel anytime • No hidden fees
            </p>
          </div>

          {/* Features */}
          <div className="space-y-3 mb-8">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-textMain">{label}</p>
                  <p className="text-xs text-textMuted">{desc}</p>
                </div>
                <Check className="w-4 h-4 text-success ml-auto" />
              </div>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={handleUpgrade}
            disabled={loading}
            className="btn-primary w-full py-3 text-base"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Crown className="w-5 h-5" />
                Upgrade Now
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProUpgrade;
