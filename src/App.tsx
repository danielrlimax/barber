import { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Check,
  Star,
  User,
  Phone,
  Mail,
  MessageSquare,
  ArrowLeft,
  ArrowRight,
  CalendarOff,
  DollarSign,
  Calendar,
  Scissors,
  Send,
} from 'lucide-react';
import { Service, Barber, TimeSlot } from './types';
import { services } from './data/services';
import { barbers } from './data/barbers';
import {
  generateTimeSlots,
  formatCurrency,
  formatPhone,
  buildWhatsAppLink,
} from './utils/scheduling';
import ServiceIcon from './components/ServiceIcon';
import { BarberPoleIcon, WhatsAppIcon } from './components/icons';

const TOTAL_STEPS = 5;
const stepLabels = ['Servico', 'Barbeiro', 'Data / Hora', 'Seus Dados', 'Confirmar'];

function applyPhoneMask(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

const monthNames = [
  'Janeiro','Fevereiro','Marco','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
];
const dayLabels = ['Dom','Seg','Ter','Qua','Qui','Sex','Sab'];
const dayNamesShort = ['Dom','Seg','Ter','Qua','Qui','Sex','Sab'];

export default function App() {
  // ── state ──
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [sent, setSent] = useState(false);

  // calendar
  const today = new Date();
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());

  // ── derived ──
  const calendarDays = useMemo(() => {
    const first = new Date(calYear, calMonth, 1);
    const last = new Date(calYear, calMonth + 1, 0);
    const pad = first.getDay();
    const days: (Date | null)[] = [];
    for (let i = 0; i < pad; i++) days.push(null);
    for (let d = 1; d <= last.getDate(); d++) days.push(new Date(calYear, calMonth, d));
    return days;
  }, [calMonth, calYear]);

  const timeSlots: TimeSlot[] = useMemo(() => {
    if (!selectedDate || !selectedBarber || !selectedService) return [];
    return generateTimeSlots(selectedBarber, selectedDate, selectedService);
  }, [selectedDate, selectedBarber, selectedService]);

  const availableCount = timeSlots.filter((s) => s.available).length;

  // ── helpers ──
  const fmtDateStr = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  };

  const isDateAvailable = (date: Date) => {
    const n = new Date();
    n.setHours(0, 0, 0, 0);
    return date >= n && (selectedBarber ? selectedBarber.workDays.includes(date.getDay()) : true);
  };

  const canNext = () => {
    switch (step) {
      case 1: return !!selectedService;
      case 2: return !!selectedBarber;
      case 3: return !!selectedDate && !!selectedTime;
      case 4: return clientName.trim().length >= 3 && clientPhone.replace(/\D/g, '').length >= 10;
      case 5: return true;
      default: return false;
    }
  };

  const goNext = () => step < TOTAL_STEPS && setStep(step + 1);
  const goBack = () => step > 1 && setStep(step - 1);

  const handleSendWhatsApp = () => {
    if (!selectedService || !selectedBarber) return;
    const url = buildWhatsAppLink({
      clientName: clientName.trim(),
      clientPhone,
      service: selectedService,
      barber: selectedBarber,
      date: selectedDate,
      time: selectedTime,
      notes,
    });
    window.open(url, '_blank');
    setSent(true);
  };

  const handleReset = () => {
    setStep(1);
    setSelectedService(null);
    setSelectedBarber(null);
    setSelectedDate('');
    setSelectedTime('');
    setClientName('');
    setClientPhone('');
    setClientEmail('');
    setNotes('');
    setSent(false);
  };

  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
  };
  const canGoPrev = calYear > today.getFullYear() || calMonth > today.getMonth();

  // ── date display ──
  const dateFormatted = selectedDate
    ? new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', {
        weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
      })
    : '';

  // ══════════════════════════════════════════
  //  SENT STATE
  // ══════════════════════════════════════════
  if (sent) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
        {/* top bar */}
        <header className="border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-sm">
          <div className="max-w-3xl mx-auto flex items-center gap-3 px-4 h-16">
            <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center text-zinc-900">
              <BarberPoleIcon className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">Barber<span className="text-amber-400">Pro</span></span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="max-w-md w-full text-center">
            <div className="w-20 h-20 bg-green-500/15 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-green-400" />
            </div>

            <h1 className="text-3xl font-bold mb-2">Pedido Enviado!</h1>
            <p className="text-zinc-400 mb-8">
              Seu agendamento foi enviado para a barbearia via WhatsApp.
              Aguarde a confirmacao pelo chat.
            </p>

            {/* resumo compacto */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 text-left text-sm space-y-2 mb-8">
              <Row label="Servico" value={selectedService?.name || ''} />
              <Row label="Barbeiro" value={selectedBarber?.name || ''} />
              <Row label="Data" value={dateFormatted} capitalize />
              <Row label="Horario" value={selectedTime} />
              <Row label="Valor" value={formatCurrency(selectedService?.price || 0)} amber />
            </div>

            <button
              onClick={handleReset}
              className="w-full bg-zinc-800 border border-zinc-700 text-white py-3.5 rounded-xl font-semibold hover:bg-zinc-700 transition-colors"
            >
              Novo agendamento
            </button>
          </div>
        </main>
      </div>
    );
  }

  // ══════════════════════════════════════════
  //  MAIN BOOKING FLOW
  // ══════════════════════════════════════════
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* ── top bar ── */}
      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto flex items-center gap-3 px-4 h-16">
          <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center text-zinc-900">
            <BarberPoleIcon className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">Barber<span className="text-amber-400">Pro</span></span>
          <span className="ml-auto text-xs text-zinc-600 hidden sm:block">Agendamento Online</span>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-8 pb-32">
        {/* ── progress ── */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            {stepLabels.map((label, i) => {
              const n = i + 1;
              const active = step === n;
              const done = step > n;
              return (
                <div key={label} className="flex flex-col items-center gap-1.5">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all
                    ${active ? 'bg-amber-500 text-zinc-900 shadow-lg shadow-amber-500/30'
                      : done ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-zinc-800 text-zinc-600'}`}>
                    {done ? <Check className="w-4 h-4" /> : n}
                  </div>
                  <span className={`text-[11px] font-medium hidden sm:block
                    ${active ? 'text-amber-400' : done ? 'text-zinc-400' : 'text-zinc-600'}`}>
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all duration-500"
              style={{ width: `${((step - 1) / (TOTAL_STEPS - 1)) * 100}%` }}
            />
          </div>
        </div>

        {/* ═══ STEP 1 ─ SERVICE ═══ */}
        {step === 1 && (
          <section>
            <StepHeader title="Escolha o Servico" sub="Selecione o servico desejado" />
            <div className="grid sm:grid-cols-2 gap-3">
              {services.map((s) => {
                const on = selectedService?.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedService(s)}
                    className={`relative text-left p-5 rounded-2xl border-2 flex flex-col transition-all
                      ${on ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-600 hover:bg-zinc-800/50'}`}
                  >
                    {on && <SelectedBadge />}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-colors
                      ${on ? 'bg-amber-500/20 text-amber-400' : 'bg-zinc-800 text-zinc-400'}`}>
                      <ServiceIcon iconId={s.iconId} className="w-5 h-5" />
                    </div>
                    <h3 className={`font-semibold text-base mb-1 ${on ? 'text-amber-400' : 'text-white'}`}>{s.name}</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed flex-1">{s.description}</p>
                    <div className="flex items-center justify-between pt-4 mt-3 border-t border-zinc-800/60">
                      <span className="flex items-center gap-1 text-zinc-400 text-sm"><Clock className="w-3.5 h-3.5" />{s.duration} min</span>
                      <span className={`font-bold text-lg ${on ? 'text-amber-400' : 'text-white'}`}>{formatCurrency(s.price)}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ═══ STEP 2 ─ BARBER ═══ */}
        {step === 2 && (
          <section>
            <StepHeader title="Escolha o Barbeiro" sub="Selecione o profissional" />
            <div className="grid sm:grid-cols-2 gap-4">
              {barbers.map((b) => {
                const on = selectedBarber?.id === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => { setSelectedBarber(b); setSelectedDate(''); setSelectedTime(''); }}
                    className={`relative text-left p-5 rounded-2xl border-2 transition-all
                      ${on ? 'border-amber-500 bg-amber-500/10' : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-600 hover:bg-zinc-800/50'}`}
                  >
                    {on && <SelectedBadge />}
                    <div className="flex items-start gap-4 mb-4">
                      <img src={b.photo} alt={b.name}
                        className={`w-16 h-16 rounded-2xl object-cover border-2 ${on ? 'border-amber-500' : 'border-zinc-700'}`} />
                      <div>
                        <h3 className={`font-semibold text-lg ${on ? 'text-amber-400' : 'text-white'}`}>{b.name}</h3>
                        <p className="text-zinc-500 text-sm">{b.specialty}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span className="text-white font-semibold text-sm">{b.rating}</span>
                      <span className="text-zinc-600">-</span>
                      <span className="text-zinc-500 text-sm">{b.reviews} avaliacoes</span>
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {[0,1,2,3,4,5,6].map(d => (
                        <span key={d} className={`text-xs px-2 py-1 rounded-lg
                          ${b.workDays.includes(d)
                            ? on ? 'bg-amber-500/20 text-amber-400' : 'bg-zinc-800 text-zinc-300'
                            : 'bg-zinc-900 text-zinc-700'}`}>{dayNamesShort[d]}</span>
                      ))}
                    </div>
                    <p className="text-zinc-500 text-xs mt-3">{b.workHoursStart} as {b.workHoursEnd}</p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ═══ STEP 3 ─ DATE / TIME ═══ */}
        {step === 3 && selectedBarber && selectedService && (
          <section>
            <StepHeader title="Data e Horario" sub="Escolha o melhor dia e horario" />
            <div className="grid lg:grid-cols-2 gap-6">
              {/* calendar */}
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-5">
                  <button onClick={prevMonth} disabled={!canGoPrev}
                    className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h3 className="text-white font-semibold">{monthNames[calMonth]} {calYear}</h3>
                  <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors">
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {dayLabels.map(l => <div key={l} className="text-center text-xs text-zinc-500 font-medium py-1.5">{l}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((date, i) => {
                    if (!date) return <div key={`e${i}`} />;
                    const ds = fmtDateStr(date);
                    const avail = isDateAvailable(date);
                    const sel = selectedDate === ds;
                    const isToday = fmtDateStr(today) === ds;
                    return (
                      <button key={ds}
                        onClick={() => { if (avail) { setSelectedDate(ds); setSelectedTime(''); } }}
                        disabled={!avail}
                        className={`relative aspect-square flex items-center justify-center rounded-xl text-sm font-medium transition-all
                          ${sel ? 'bg-amber-500 text-zinc-900 shadow-lg shadow-amber-500/30'
                            : avail ? 'text-white hover:bg-zinc-800' : 'text-zinc-700 cursor-not-allowed'}
                          ${isToday && !sel ? 'ring-1 ring-amber-500/50' : ''}`}>
                        {date.getDate()}
                        {isToday && <span className={`absolute bottom-1 w-1 h-1 rounded-full ${sel ? 'bg-zinc-900' : 'bg-amber-500'}`} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* time slots */}
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-5">
                {!selectedDate ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <Clock className="w-12 h-12 text-zinc-700 mb-4" />
                    <p className="text-zinc-500">Selecione uma data</p>
                    <p className="text-zinc-600 text-sm mt-1">para ver os horarios</p>
                  </div>
                ) : timeSlots.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <CalendarOff className="w-12 h-12 text-zinc-700 mb-4" />
                    <p className="text-zinc-400">Nenhum horario disponivel</p>
                    <p className="text-zinc-600 text-sm mt-1">Tente outra data</p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-white font-semibold">Horarios</h3>
                      <span className="text-amber-400 text-sm font-medium">{availableCount} disponiveis</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
                      {timeSlots.map(slot => (
                        <button key={slot.time}
                          onClick={() => slot.available && setSelectedTime(slot.time)}
                          disabled={!slot.available}
                          className={`py-3 rounded-xl text-sm font-medium transition-all
                            ${selectedTime === slot.time ? 'bg-amber-500 text-zinc-900 shadow-lg shadow-amber-500/30'
                              : slot.available ? 'bg-zinc-800 text-white hover:bg-zinc-700 border border-zinc-700'
                              : 'bg-zinc-900 text-zinc-700 cursor-not-allowed border border-zinc-800/50 line-through'}`}>
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ═══ STEP 4 ─ CLIENT DATA ═══ */}
        {step === 4 && (
          <section>
            <StepHeader title="Seus Dados" sub="Preencha para enviar o agendamento" />
            <div className="max-w-lg mx-auto space-y-5">
              <Field label="Nome completo *" icon={<User className="w-5 h-5" />}>
                <input type="text" value={clientName} onChange={e => setClientName(e.target.value)}
                  placeholder="Seu nome completo" className="input-field" />
              </Field>
              <Field label="Telefone (WhatsApp) *" icon={<Phone className="w-5 h-5" />}
                hint="Este numero sera usado para contato">
                <input type="tel" value={clientPhone} onChange={e => setClientPhone(applyPhoneMask(e.target.value))}
                  placeholder="(11) 99999-9999" className="input-field" />
              </Field>
              <Field label="E-mail" icon={<Mail className="w-5 h-5" />} optional>
                <input type="email" value={clientEmail} onChange={e => setClientEmail(e.target.value)}
                  placeholder="seu@email.com" className="input-field" />
              </Field>
              <Field label="Observacoes" icon={<MessageSquare className="w-5 h-5" />} optional textarea>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                  placeholder="Alguma preferencia especial?" className="input-field resize-none" />
              </Field>
            </div>
          </section>
        )}

        {/* ═══ STEP 5 ─ CONFIRM + SEND ═══ */}
        {step === 5 && selectedService && selectedBarber && (
          <section>
            <StepHeader title="Confirmar e Enviar" sub="Revise e envie pelo WhatsApp" />
            <div className="max-w-lg mx-auto">
              <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden">
                {/* header */}
                <div className="bg-amber-500/5 border-b border-amber-500/20 p-5 flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center text-zinc-900">
                    <ServiceIcon iconId={selectedService.iconId} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-amber-400 font-bold text-lg">{selectedService.name}</h3>
                    <p className="text-zinc-500 text-sm">{selectedService.description}</p>
                  </div>
                </div>

                <div className="p-5 space-y-1">
                  <SummaryRow icon={<Scissors className="w-4 h-4" />} label="Barbeiro" value={selectedBarber.name} />
                  <SummaryRow icon={<Calendar className="w-4 h-4" />} label="Data" value={dateFormatted} capitalize />
                  <SummaryRow icon={<Clock className="w-4 h-4" />} label="Horario" value={`${selectedTime}  --  ${selectedService.duration} min`} />
                  <SummaryRow icon={<User className="w-4 h-4" />} label="Cliente" value={clientName} sub={formatPhone(clientPhone)} />
                  {notes.trim() && <SummaryRow icon={<MessageSquare className="w-4 h-4" />} label="Obs" value={notes} />}

                  <div className="flex items-center gap-3 pt-4 mt-2 border-t border-zinc-800">
                    <div className="w-9 h-9 bg-amber-500/15 rounded-xl flex items-center justify-center">
                      <DollarSign className="w-4 h-4 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-wider">Valor</p>
                      <p className="text-amber-400 font-bold text-xl">{formatCurrency(selectedService.price)}</p>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-zinc-600 text-sm text-center mt-5">
                Ao clicar em enviar, o pedido sera aberto no WhatsApp da barbearia.
              </p>
            </div>
          </section>
        )}
      </main>

      {/* ── bottom bar ── */}
      <div className="fixed bottom-0 inset-x-0 bg-zinc-950/95 backdrop-blur-sm border-t border-zinc-800 z-40">
        <div className="max-w-4xl mx-auto flex items-center justify-between px-4 py-3 gap-3">
          <button
            onClick={goBack}
            disabled={step === 1}
            className="flex items-center gap-2 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl hover:bg-zinc-800
              disabled:opacity-0 disabled:pointer-events-none transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar</span>
          </button>

          {step < TOTAL_STEPS ? (
            <button
              onClick={goNext}
              disabled={!canNext()}
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-zinc-900
                px-7 py-3 rounded-xl font-semibold hover:from-amber-400 hover:to-amber-500 transition-all
                shadow-lg shadow-amber-500/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
            >
              Proximo
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSendWhatsApp}
              className="flex items-center gap-2.5 bg-green-600 hover:bg-green-500 text-white
                px-7 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-green-600/20"
            >
              <WhatsAppIcon className="w-5 h-5" />
              Enviar pelo WhatsApp
              <Send className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── tiny sub-components ── */

function StepHeader({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="text-center mb-8">
      <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1">{title}</h2>
      <p className="text-zinc-400 text-sm sm:text-base">{sub}</p>
    </div>
  );
}

function SelectedBadge() {
  return (
    <div className="absolute top-3 right-3 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center">
      <Check className="w-4 h-4 text-zinc-900" />
    </div>
  );
}

function Field({
  label, icon, hint, optional, textarea, children,
}: {
  label: string; icon: React.ReactNode; hint?: string; optional?: boolean; textarea?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-300 mb-2">
        {label} {optional && <span className="text-zinc-600">(opcional)</span>}
      </label>
      <div className="relative">
        <span className={`absolute left-4 text-zinc-500 ${textarea ? 'top-4' : 'top-1/2 -translate-y-1/2'}`}>{icon}</span>
        {children}
      </div>
      {hint && <p className="text-zinc-600 text-xs mt-1.5 ml-1">{hint}</p>}
    </div>
  );
}

function SummaryRow({ icon, label, value, sub, capitalize, amber }: {
  icon: React.ReactNode; label: string; value: string; sub?: string; capitalize?: boolean; amber?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-zinc-800/60 last:border-0">
      <div className="w-9 h-9 bg-zinc-800 rounded-xl flex items-center justify-center text-amber-400 shrink-0 mt-0.5">{icon}</div>
      <div>
        <p className="text-zinc-500 text-xs uppercase tracking-wider">{label}</p>
        <p className={`font-semibold ${capitalize ? 'capitalize' : ''} ${amber ? 'text-amber-400 text-xl' : 'text-white'}`}>{value}</p>
        {sub && <p className="text-zinc-500 text-sm">{sub}</p>}
      </div>
    </div>
  );
}

function Row({ label, value, capitalize, amber }: { label: string; value: string; capitalize?: boolean; amber?: boolean }) {
  return (
    <div className="flex justify-between items-baseline py-1.5 border-b border-zinc-800/60 last:border-0">
      <span className="text-zinc-500 text-sm">{label}</span>
      <span className={`font-medium text-right ${capitalize ? 'capitalize' : ''} ${amber ? 'text-amber-400 font-bold' : 'text-white'}`}>{value}</span>
    </div>
  );
}
