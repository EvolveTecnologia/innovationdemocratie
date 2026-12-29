import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, Phone, Home, AlertCircle, Sparkles, Smartphone, Download } from 'lucide-react';
import { Logo } from '../components/Logo';
import { usePWAInstall } from '../components/usePWAInstall';
import { PWAInstallModal } from '../components/PWAInstallModal';
import { useLanguage } from '../contexts/LanguageContext';

interface AuthScreenProps {
  onLogin: () => void;
  onBack?: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'terms' | 'privacy';

const DEMO_EMAIL = 'learner@innovationdemocratie.org';

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onBack }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const pwa = usePWAInstall();
  const { tr, t } = useLanguage();

  // Login State
  const [loginEmail, setLoginEmail] = useState(DEMO_EMAIL);
  const [loginPassword, setLoginPassword] = useState('@123456@');
  const [loginError, setLoginError] = useState('');

  // Register State
  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    phone: '',
    idNumber: '',
    password: '',
  });
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleInstallClick = () => {
    setIsInstallModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'register') {
      if (!termsAccepted) return;
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        onLogin();
      }, 900);
      return;
    }

    if (mode === 'login') {
      if (
        (loginEmail === DEMO_EMAIL && loginPassword === '@123456@') ||
        (loginEmail === 'apprenant@cerclehub.cd' && loginPassword === '@123456@') ||
        (loginEmail.includes('@') && loginPassword.length >= 6)
      ) {
        setLoginError('');
        setIsLoading(true);
        setTimeout(() => {
          setIsLoading(false);
          onLogin();
        }, 900);
      } else {
        setLoginError(tr('auth.loginError'));
        setIsLoading(false);
      }
    }
  };

  const fillDemoCredentials = () => {
    setLoginEmail(DEMO_EMAIL);
    setLoginPassword('@123456@');
    setLoginError('');
  };

  const renderLogin = () => (
    <div className="w-full space-y-4 animate-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-1">
        <h1 className="text-xl md:text-2xl font-black text-[#1E1E1E] tracking-tight leading-tight">
          {tr('auth.loginTitle')}
        </h1>
        <p className="text-xs text-[#4A4A4A]">{tr('auth.loginSubtitle')}</p>
      </div>

      {loginError && (
        <div className="bg-[#E63928]/10 border border-[#E63928]/30 rounded-xl p-3 flex items-center gap-2 animate-in fade-in">
          <AlertCircle size={16} className="text-[#E63928] shrink-0" />
          <p className="text-xs font-semibold text-[#E63928]">{loginError}</p>
        </div>
      )}

      {/* Demo Credentials Helper */}
      <button
        type="button"
        onClick={fillDemoCredentials}
        className="w-full py-2.5 px-3 bg-[#F7F8F9] hover:bg-[#E6B878]/20 border border-[#E6B878]/60 rounded-xl flex flex-col items-start gap-0.5 text-left text-xs text-[#1E1E1E] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-1.5 font-bold text-[#2E5B1A]">
          <Sparkles size={13} className="text-[#B3781E] shrink-0" />
          {tr('auth.demoPill')}
        </span>
        <span className="text-[#4A4A4A] font-mono text-[11px] pl-5 break-all">{DEMO_EMAIL}</span>
      </button>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="auth-email" className="text-[11px] font-bold text-[#1E1E1E] uppercase tracking-wider">
            {tr('auth.emailLabel')}
          </label>
          <div className="relative flex items-center">
            <Mail className="absolute left-3.5 text-[#4A4A4A]" size={16} />
            <input
              id="auth-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder={t('votre.nom@organisation.org', 'your.name@organization.org')}
              className="w-full bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl py-3 pl-10 pr-4 text-sm text-[#1E1E1E] placeholder-[#4A4A4A]/60 focus:outline-none focus:border-[#2E5B1A] focus:bg-white transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label htmlFor="auth-password" className="text-[11px] font-bold text-[#1E1E1E] uppercase tracking-wider">
              {tr('auth.passwordLabel')}
            </label>
            <button
              type="button"
              onClick={() => setMode('forgot')}
              className="text-[11px] text-[#2E5B1A] font-semibold hover:underline cursor-pointer"
            >
              {tr('auth.forgotPassword')}
            </button>
          </div>
          <div className="relative flex items-center">
            <Lock className="absolute left-3.5 text-[#4A4A4A]" size={16} />
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl py-3 pl-10 pr-10 text-sm text-[#1E1E1E] placeholder-[#4A4A4A]/60 focus:outline-none focus:border-[#2E5B1A] focus:bg-white transition-colors"
            />
            <button
              type="button"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 text-[#4A4A4A] hover:text-[#1E1E1E] cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-[#E63928] hover:bg-[#C92F20] text-white font-bold py-3.5 rounded-xl uppercase tracking-widest text-xs transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer mt-2"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            tr('auth.signInBtn')
          )}
        </button>
      </form>

      <div className="text-center pt-1">
        <p className="text-xs text-[#4A4A4A]">
          {tr('auth.newLearner')}{' '}
          <button
            type="button"
            onClick={() => setMode('register')}
            className="text-[#2E5B1A] font-bold hover:underline cursor-pointer"
          >
            {tr('auth.createAccount')}
          </button>
        </p>
      </div>

      {/* PWA Install CTA */}
      <div className="pt-3 border-t border-[#1E1E1E]/10">
        <button
          type="button"
          onClick={handleInstallClick}
          className="w-full py-2.5 px-3 bg-[#F7F8F9] hover:bg-[#2E5B1A]/5 border border-[#1E1E1E]/10 hover:border-[#2E5B1A]/40 rounded-2xl flex items-center justify-between transition-all group text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2E5B1A] flex items-center justify-center text-white shrink-0">
              <Smartphone size={16} />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#1E1E1E]">{tr('auth.installBtnTitle')}</span>
                <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 bg-[#F2D200] text-[#1E1E1E] rounded">
                  PWA
                </span>
              </div>
              <p className="text-[11px] text-[#4A4A4A]">{tr('auth.installBtnSub')}</p>
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-white border border-[#1E1E1E]/10 flex items-center justify-center text-[#1E1E1E] group-hover:bg-[#2E5B1A] group-hover:text-white transition-colors">
            <Download size={14} />
          </div>
        </button>
      </div>
    </div>
  );

  const renderRegister = () => (
    <div className="w-full space-y-4 animate-in slide-in-from-right-4 duration-500">
      <div className="text-center space-y-1">
        <h1 className="text-xl md:text-2xl font-black text-[#1E1E1E] tracking-tight leading-tight">
          {tr('auth.registerTitle')}
        </h1>
        <p className="text-xs text-[#4A4A4A]">{tr('auth.registerSub')}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#1E1E1E] uppercase tracking-wider">{tr('auth.fullName')}</label>
          <div className="relative flex items-center">
            <User className="absolute left-3.5 text-[#4A4A4A]" size={16} />
            <input
              type="text"
              required
              value={registerData.name}
              onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
              placeholder={t('Ex : Amina Diallo', 'e.g. Amina Diallo')}
              className="w-full bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#1E1E1E] placeholder-[#4A4A4A]/60 focus:outline-none focus:border-[#2E5B1A] focus:bg-white"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#1E1E1E] uppercase tracking-wider">{tr('auth.emailLabel')}</label>
          <div className="relative flex items-center">
            <Mail className="absolute left-3.5 text-[#4A4A4A]" size={16} />
            <input
              type="email"
              required
              value={registerData.email}
              onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
              placeholder={t('nom@organisation.org', 'name@organization.org')}
              className="w-full bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#1E1E1E] placeholder-[#4A4A4A]/60 focus:outline-none focus:border-[#2E5B1A] focus:bg-white"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#1E1E1E] uppercase tracking-wider">{tr('auth.phone')}</label>
          <div className="relative flex items-center">
            <Phone className="absolute left-3.5 text-[#4A4A4A]" size={16} />
            <input
              type="tel"
              required
              value={registerData.phone}
              onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
              placeholder="+27 11 717 1000"
              className="w-full bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#1E1E1E] placeholder-[#4A4A4A]/60 focus:outline-none focus:border-[#2E5B1A] focus:bg-white"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#1E1E1E] uppercase tracking-wider">{tr('auth.passwordLabel')}</label>
          <div className="relative flex items-center">
            <Lock className="absolute left-3.5 text-[#4A4A4A]" size={16} />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={registerData.password}
              onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
              placeholder="••••••••"
              className="w-full bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl py-2.5 pl-10 pr-10 text-sm text-[#1E1E1E] placeholder-[#4A4A4A]/60 focus:outline-none focus:border-[#2E5B1A] focus:bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 text-[#4A4A4A] hover:text-[#1E1E1E]"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="flex items-start gap-2 pt-2">
          <input
            type="checkbox"
            id="termsCheck"
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            className="mt-1 accent-[#2E5B1A]"
          />
          <label htmlFor="termsCheck" className="text-xs text-[#4A4A4A] leading-snug">
            {tr('auth.acceptTerms')}{' '}
            <button type="button" onClick={() => setMode('terms')} className="text-[#2E5B1A] font-semibold underline">
              {tr('auth.termsLink')}
            </button>{' '}
            {tr('auth.and')}{' '}
            <button type="button" onClick={() => setMode('privacy')} className="text-[#2E5B1A] font-semibold underline">
              {tr('auth.privacyLink')}
            </button>
            .
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading || !termsAccepted}
          className="w-full bg-[#2E5B1A] hover:bg-[#234714] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl uppercase tracking-widest text-xs transition-all shadow-sm cursor-pointer mt-2"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
          ) : (
            tr('auth.finishRegister')
          )}
        </button>
      </form>

      <div className="text-center pt-1">
        <p className="text-xs text-[#4A4A4A]">
          {tr('auth.alreadyAccount')}{' '}
          <button
            type="button"
            onClick={() => setMode('login')}
            className="text-[#2E5B1A] font-bold hover:underline cursor-pointer"
          >
            {tr('auth.signInBtn')}
          </button>
        </p>
      </div>
    </div>
  );

  const renderForgot = () => (
    <div className="w-full space-y-4 animate-in slide-in-from-right-4 duration-500">
      <div className="text-center space-y-1">
        <h1 className="text-xl md:text-2xl font-black text-[#1E1E1E] tracking-tight leading-tight">
          {tr('auth.resetTitle')}
        </h1>
        <p className="text-xs text-[#4A4A4A]">{tr('auth.resetSub')}</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); setMode('login'); }} className="space-y-4">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-[#1E1E1E] uppercase tracking-wider">
            {t('Votre email', 'Your email')}
          </label>
          <div className="relative flex items-center">
            <Mail className="absolute left-3.5 text-[#4A4A4A]" size={16} />
            <input
              type="email"
              required
              placeholder={t('nom@organisation.org', 'name@organization.org')}
              className="w-full bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl py-3 pl-10 pr-4 text-sm text-[#1E1E1E] placeholder-[#4A4A4A]/60 focus:outline-none focus:border-[#2E5B1A] focus:bg-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-[#E63928] hover:bg-[#C92F20] text-white font-bold py-3.5 rounded-xl uppercase tracking-widest text-xs transition-all shadow-sm cursor-pointer"
        >
          {tr('auth.sendLink')}
        </button>
      </form>

      <div className="text-center pt-1">
        <button
          type="button"
          onClick={() => setMode('login')}
          className="text-xs text-[#4A4A4A] hover:text-[#1E1E1E] font-semibold cursor-pointer"
        >
          {tr('auth.backToLogin')}
        </button>
      </div>
    </div>
  );

  const renderTerms = () => (
    <div className="h-full flex flex-col justify-between text-xs space-y-4 text-[#4A4A4A]">
      <h2 className="text-base font-bold text-[#1E1E1E] border-b border-[#1E1E1E]/10 pb-2">
        {t("Conditions Générales d'Utilisation", 'Terms of Use')}
      </h2>
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 leading-relaxed">
        <p>
          {t(
            "L'utilisation de la plateforme Innovation Foundation for Democracy implique l'adhésion pleine et entière aux présentes conditions.",
            'Using the Innovation Foundation for Democracy platform implies full acceptance of these terms of use.'
          )}
        </p>
        <p>
          {t(
            "Les identifiants sont strictement personnels. Tout partage d'accès non autorisé est prohibé.",
            'Credentials are strictly personal. Any unauthorized access sharing is prohibited.'
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setMode('register')}
        className="w-full py-2.5 bg-[#1E1E1E] hover:bg-[#2E5B1A] text-white font-bold rounded-xl cursor-pointer"
      >
        {t('Fermer et retourner', 'Close and return')}
      </button>
    </div>
  );

  const renderPrivacy = () => (
    <div className="h-full flex flex-col justify-between text-xs space-y-4 text-[#4A4A4A]">
      <h2 className="text-base font-bold text-[#1E1E1E] border-b border-[#1E1E1E]/10 pb-2">
        {t('Politique de Confidentialité', 'Privacy Policy')}
      </h2>
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 leading-relaxed">
        <p>
          {t(
            'La Innovation Foundation for Democracy veille à la stricte protection des données personnelles de ses apprenants et chercheurs.',
            'The Innovation Foundation for Democracy ensures strict protection of the personal data of its learners and researchers.'
          )}
        </p>
        <p>
          {t(
            "Vos informations servent uniquement à la gestion de vos certificats et à l'accès aux parcours éducatifs.",
            'Your information is used solely for managing your certificates and accessing educational programs.'
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setMode('register')}
        className="w-full py-2.5 bg-[#1E1E1E] hover:bg-[#2E5B1A] text-white font-bold rounded-xl cursor-pointer"
      >
        {t('Fermer et retourner', 'Close and return')}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F8F9] flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle top institutional accent bar matching the 5-dot emblem */}
      <div className="fixed top-0 left-0 right-0 h-1.5 flex z-50">
        <div className="flex-1 bg-[#E6B878]" />
        <div className="flex-1 bg-[#B3781E]" />
        <div className="flex-1 bg-[#F2D200]" />
        <div className="flex-1 bg-[#E63928]" />
        <div className="flex-1 bg-[#2E5B1A]" />
      </div>

      {/* Back to Home Button */}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="absolute top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 bg-white hover:bg-[#F7F8F9] border border-[#1E1E1E]/15 rounded-xl text-[#1E1E1E] text-xs font-bold uppercase tracking-wider transition-all shadow-sm cursor-pointer"
        >
          <Home size={14} /> {tr('auth.backHome')}
        </button>
      )}

      {/* Main Container */}
      <div className="w-full max-w-[420px] space-y-6 relative z-10 flex flex-col items-center px-2 pt-10">
        {mode !== 'terms' && mode !== 'privacy' && (
          <div className="flex justify-center mb-1 animate-in fade-in duration-300">
            <Logo inverted={false} className="h-14 sm:h-16 w-auto" />
          </div>
        )}

        {/* Card */}
        <div
          className={`w-full bg-white border border-[#1E1E1E]/10 p-6 sm:p-8 rounded-3xl shadow-lg transition-all duration-500 ${
            mode === 'terms' || mode === 'privacy' ? 'h-[60vh]' : ''
          }`}
        >
          {mode === 'login' && renderLogin()}
          {mode === 'register' && renderRegister()}
          {mode === 'forgot' && renderForgot()}
          {mode === 'terms' && renderTerms()}
          {mode === 'privacy' && renderPrivacy()}
        </div>

        {mode !== 'terms' && mode !== 'privacy' && (
          <div className="text-center pt-1">
            <p className="text-[11px] font-semibold text-[#4A4A4A] tracking-wide">
              Innovation Foundation for Democracy · innovationdemocratie.org
            </p>
          </div>
        )}
      </div>

      <PWAInstallModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        isInstallable={pwa.isInstallable}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        isAndroid={pwa.isAndroid}
        onInstall={pwa.install}
      />
    </div>
  );
};

export default AuthScreen;
