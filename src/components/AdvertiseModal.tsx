import React, { useState } from 'react';
import { Check, Megaphone, Send, X } from 'lucide-react';
import { AdPlacement, AdPlan, AnalyticsState, ContactMessage } from '../types';

interface AdvertiseModalProps {
  isOpen: boolean;
  onClose: () => void;
  plans: AdPlan[];
  analytics: AnalyticsState;
  whatsappNumber: string;
  initialPlacement?: AdPlacement;
  onSubmitInquiry: (msg: Omit<ContactMessage, 'id' | 'fecha' | 'leido'>) => Promise<void>;
}

export const AdvertiseModal: React.FC<AdvertiseModalProps> = ({
  isOpen,
  onClose,
  plans,
  analytics,
  whatsappNumber,
  initialPlacement,
  onSubmitInquiry,
}) => {
  const activePlans = plans.filter((p) => p.active);
  const [selectedPlan, setSelectedPlan] = useState<string>(
    activePlans[0]?.name || 'Banner Portada Principal'
  );
  const [nombre, setNombre] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [mensaje, setMensaje] = useState(
    initialPlacement
      ? `Me interesa contratar espacio publicitario en la zona: ${initialPlacement}.`
      : ''
  );
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) return;
    setSubmitting(true);
    await onSubmitInquiry({
      nombre: nombre.trim(),
      sector: empresa.trim() || 'Comercio / Marca',
      email: email.trim(),
      telefono: telefono.trim(),
      motivo: `Contratación Publicitaria: ${selectedPlan}`,
      mensaje:
        mensaje.trim() ||
        `Solicitud para anunciar en el plan ${selectedPlan}. Teléfono: ${telefono}`,
      tipo: 'publicidad',
      planInteres: selectedPlan,
    });
    setSubmitting(false);
    setSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Anúnciate en Fundación FUCDECPASA"
    >
      <div className="bg-[#090e26] border border-[#233064] rounded-2xl w-full max-w-4xl my-8 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1d2753] bg-[#06091b]">
          <div>
            <p className="text-xs font-medium text-[#00d1ff]">
              Espacios Publicitarios Oficiales · FUCDECPASA
            </p>
            <h2 className="font-display text-3xl font-extrabold text-white mt-0.5">
              Anuncia tu negocio ante miles de vecinos
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Real Portal Reach Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0d1433] border border-[#1e2956] rounded-xl p-4">
            <div>
              <span className="text-xs text-slate-400 block">Visitas totales</span>
              <strong className="font-mono-num text-xl text-white">
                {analytics.totalVisits.toLocaleString('es-DO')}
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Visitas hoy</span>
              <strong className="font-mono-num text-xl text-[#00d1ff]">
                {analytics.todayVisits.toLocaleString('es-DO')}
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Impresiones Ads</span>
              <strong className="font-mono-num text-xl text-white">
                {analytics.adImpressions.toLocaleString('es-DO')}
              </strong>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Clics en anuncios</span>
              <strong className="font-mono-num text-xl text-[#FF6B00]">
                {analytics.adClicks.toLocaleString('es-DO')}
              </strong>
            </div>
          </div>

          {/* Plans Grid */}
          <div>
            <h3 className="font-display text-2xl font-bold text-white mb-3">
              Planes y Tarifas Publicitarias
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activePlans.map((plan) => {
                const isSelected = selectedPlan === plan.name;
                return (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.name)}
                    className={`rounded-xl p-5 border cursor-pointer transition-colors flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#121a42] border-[#FF6B00]'
                        : 'bg-[#0c122e] border-[#1f2a59] hover:border-slate-500'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-medium text-[#00d1ff]">
                          {plan.billingPeriod}
                        </span>
                        {plan.highlighted && (
                          <span className="text-xs font-semibold text-[#FF6B00]">
                            Más solicitado
                          </span>
                        )}
                      </div>
                      <h4 className="font-display text-2xl font-extrabold text-white">
                        {plan.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">{plan.audience}</p>
                      <div className="font-mono-num text-2xl font-bold text-white mt-3">
                        {plan.priceLabel}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 mb-4">{plan.dimensions}</p>
                      <ul className="space-y-2 text-xs text-slate-300">
                        {plan.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedPlan(plan.name)}
                      className={`mt-5 w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#FF6B00] text-white'
                          : 'bg-white/10 text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {isSelected ? 'Plan seleccionado' : 'Elegir este plan'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Inquiry Form */}
          {sent ? (
            <div className="bg-emerald-950/40 border border-emerald-700/60 rounded-xl p-6 text-center space-y-3">
              <Megaphone className="w-8 h-8 text-emerald-400 mx-auto" />
              <h4 className="font-display text-2xl font-bold text-white">
                Solicitud publicitaria registrada
              </h4>
              <p className="text-sm text-slate-300 max-w-md mx-auto">
                Recibimos tu interés en el plan <strong>{selectedPlan}</strong>. Nuestro equipo te contactará de inmediato o puedes acelerar la activación por WhatsApp.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `Hola FUCDECPASA, acabo de solicitar el plan publicitario "${selectedPlan}" para mi negocio "${empresa || nombre}".`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                >
                  Confirmar por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    onClose();
                  }}
                  className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-semibold cursor-pointer"
                >
                  Cerrar ventana
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-[#0d1330] border border-[#1f2b5a] rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display text-2xl font-bold text-white">
                  Solicitar activación: <span className="text-[#FF6B00]">{selectedPlan}</span>
                </h4>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    `Hola, quiero información para anunciarme en FUCDECPASA (${selectedPlan}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-emerald-400 hover:underline"
                >
                  Hablar directo por WhatsApp →
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre completo"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF6B00]"
                />
                <input
                  type="text"
                  required
                  value={empresa}
                  onChange={(e) => setEmpresa(e.target.value)}
                  placeholder="Nombre de tu negocio o marca"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF6B00]"
                />
                <input
                  type="tel"
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Teléfono o WhatsApp"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF6B00]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF6B00]"
                />
              </div>

              <textarea
                rows={3}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Cuéntanos qué producto o servicio quieres promocionar y el enlace de destino..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#243166] text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#FF6B00]"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Enviando...' : 'Enviar solicitud publicitaria'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
