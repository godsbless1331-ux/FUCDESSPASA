import React, { useState } from 'react';
import { HeartHandshake, Send, Users, X } from 'lucide-react';
import { ContactMessage } from '../types';

interface NgoAidModalProps {
  isOpen: boolean;
  initialMode: 'donacion' | 'voluntariado';
  onClose: () => void;
  whatsappNumber: string;
  phoneDisplay: string;
  onSubmitInquiry: (msg: Omit<ContactMessage, 'id' | 'fecha' | 'leido'>) => Promise<void>;
}

const CAUSAS_DONACION = [
  'Canastillas y apoyo a madres solteras',
  'Utilería y uniformes para pequeñas ligas',
  'Operativos médicos y medicamentos barriales',
  'Raciones de alimentos y útiles escolares',
];

const AREAS_VOLUNTARIADO = [
  'Coordinación barrial · Movimiento Perelló Contigo',
  'Médico / Enfermería / Salud Preventiva',
  'Entrenador o árbitro deportivo juvenil',
  'Logística de entregas y jornadas comunitarias',
  'Docencia, tutorías o charlas educativas',
];

export const NgoAidModal: React.FC<NgoAidModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  whatsappNumber,
  phoneDisplay,
  onSubmitInquiry,
}) => {
  const [mode, setMode] = useState<'donacion' | 'voluntariado'>(initialMode);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [sector, setSector] = useState('');
  const [causa, setCausa] = useState(CAUSAS_DONACION[0]);
  const [area, setArea] = useState(AREAS_VOLUNTARIADO[0]);
  const [aporte, setAporte] = useState('Aporte económico / Transferencia');
  const [mensaje, setMensaje] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setSent(false);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim()) return;
    setSubmitting(true);
    await onSubmitInquiry({
      nombre: nombre.trim(),
      sector: sector.trim() || 'Santo Domingo',
      email: email.trim(),
      telefono: telefono.trim(),
      motivo:
        mode === 'donacion'
          ? `Donación ONG: ${causa} (${aporte})`
          : `Voluntariado ONG: ${area}`,
      mensaje:
        mensaje.trim() ||
        (mode === 'donacion'
          ? `Deseo colaborar con la causa "${causa}" mediante "${aporte}".`
          : `Deseo integrarme como voluntario en el área "${area}".`),
      tipo: mode,
    });
    setSubmitting(false);
    setSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Apoya a la Fundación FUCDECPASA"
    >
      <div className="bg-[#090e26] border border-[#233064] rounded-t-2xl sm:rounded-2xl w-full max-w-2xl sm:my-8 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-[#1d2753] bg-[#06091b]">
          <div className="min-w-0 pr-2">
            <p className="text-[11px] sm:text-xs font-medium text-[#00d1ff]">
              Organización Sin Fines de Lucro · Fundación FUCDECPASA
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-0.5 leading-tight">
              Súmate a la ayuda comunitaria
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 max-h-[84dvh] sm:max-h-[82vh] overflow-y-auto">
          {/* Mode Switcher */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#050817] border border-[#1d2754] rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('donacion');
                setSent(false);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'donacion'
                  ? 'bg-[#FF6B00] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              Hacer Donación / Apadrinar
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('voluntariado');
                setSent(false);
              }}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'voluntariado'
                  ? 'bg-[#0284c7] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              Ser Voluntario
            </button>
          </div>

          {sent ? (
            <div className="bg-emerald-950/40 border border-emerald-700/60 rounded-xl p-6 text-center space-y-3">
              <HeartHandshake className="w-9 h-9 text-emerald-400 mx-auto" />
              <h3 className="font-display text-2xl font-bold text-white">
                ¡Gracias por tu solidaridad con el barrio!
              </h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto">
                Registramos tu solicitud en el equipo de coordinación de la Fundación FUCDECPASA. También puedes comunicarte directo al {phoneDisplay}.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    mode === 'donacion'
                      ? `Hola FUCDECPASA, acabo de registrar una intención de donación para "${causa}".`
                      : `Hola FUCDECPASA, me registré como voluntario en "${area}".`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
                >
                  Coordinar por WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-sm font-semibold cursor-pointer"
                >
                  Volver al portal
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'donacion' ? (
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4 space-y-3">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    El 100% de los aportes recibidos se destina a jornadas médicas, alimentos, útiles escolares y deporte comunitario en Santo Domingo.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="text-xs text-slate-300 block">
                      Causa que deseas apoyar
                      <select
                        value={causa}
                        onChange={(e) => setCausa(e.target.value)}
                        className="mt-1 w-full px-3 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                      >
                        {CAUSAS_DONACION.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="text-xs text-slate-300 block">
                      Modalidad de aporte
                      <select
                        value={aporte}
                        onChange={(e) => setAporte(e.target.value)}
                        className="mt-1 w-full px-3 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                      >
                        <option value="Aporte económico / Transferencia">
                          Aporte económico / Transferencia
                        </option>
                        <option value="Donación en especie (alimentos, medicinas, ropa)">
                          Donación en especie (alimentos, medicinas)
                        </option>
                        <option value="Utilería deportiva o útiles escolares">
                          Utilería deportiva o útiles escolares
                        </option>
                      </select>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="bg-[#0d1435] border border-[#1f2c61] rounded-xl p-4 space-y-3">
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Únete a médicos, entrenadores, jóvenes y líderes barriales que caminan los sectores cada semana.
                  </p>
                  <label className="text-xs text-slate-300 block">
                    Área donde puedes colaborar
                    <select
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="mt-1 w-full px-3 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                    >
                      {AREAS_VOLUNTARIADO.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre completo"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />
                <input
                  type="tel"
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="Teléfono o WhatsApp"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Correo electrónico"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="Sector / Ciudad o País (Diáspora)"
                  className="px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
                />
              </div>

              <textarea
                rows={3}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder={
                  mode === 'donacion'
                    ? 'Cuéntanos cómo deseas canalizar tu ayuda o si necesitas recibo institucional...'
                    : 'Cuéntanos tu disponibilidad de días y experiencia...'
                }
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#050817] border border-[#25336a] text-sm text-white"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Línea directa ONG: <strong className="text-slate-200">{phoneDisplay}</strong>
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#FF6B00] hover:bg-[#ff7d1f] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? 'Registrando...'
                    : mode === 'donacion'
                      ? 'Registrar Aporte'
                      : 'Enviar Postulación'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
