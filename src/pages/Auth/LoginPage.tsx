import React, { useEffect, useState } from 'react';
import { BrandIcon } from '../../components/shared/BrandIcon';
import { useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../i18n/mpTc';
import {
  AUTH_ASSETS,
  CAPTCHA_SAMPLES,
  REGION_OPTIONS,
  type RegionOption,
} from './authAssets';

type LoginStep = 'phone' | 'verify';
type SsoProvider = 'google' | 'apple' | null;
type AuthAlert = { type: 'warning' | 'error'; message: string } | null;

function formatMaskedPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 8) {
    return `${digits.slice(0, 4)} ****`;
  }
  return '6123 ****';
}

export const LoginPage: React.FC = () => {
  const navigate = useAppStore((s) => s.navigate);
  const signIn = useAppStore((s) => s.signIn);
  const showToast = useAppStore((s) => s.showToast);
  const { isMp, isTc, brandName, t } = useI18n();

  const [step, setStep] = useState<LoginStep>('phone');
  const [region, setRegion] = useState<RegionOption>(REGION_OPTIONS[0]);
  const [phoneInput, setPhoneInput] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [regionDrawerOpen, setRegionDrawerOpen] = useState(false);

  const [agreedRequired, setAgreedRequired] = useState(true);
  const [agreedMarketing, setAgreedMarketing] = useState(false);
  const [authAlert, setAuthAlert] = useState<AuthAlert>(null);

  const [otpCode, setOtpCode] = useState('');
  const [resendSeconds, setResendSeconds] = useState(5);

  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [captchaIdx, setCaptchaIdx] = useState(0);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  const [ssoProvider, setSsoProvider] = useState<SsoProvider>(null);

  const digitsOnly = phoneInput.replace(/\s+/g, '');
  const hasInvalidChars = /[^\d\s]/.test(phoneInput);
  const isPhoneValid = !hasInvalidChars && digitsOnly.length === region.digitCount;
  const showPhoneError =
    phoneInput.length > 0 && (hasInvalidChars || (phoneTouched && !isPhoneValid));

  useEffect(() => {
    if (!authAlert) return;
    const timer = window.setTimeout(() => setAuthAlert(null), 3500);
    return () => window.clearTimeout(timer);
  }, [authAlert]);

  useEffect(() => {
    if (step !== 'verify' || resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [step, resendSeconds]);

  const showWarningAlert = (message: string) => setAuthAlert({ type: 'warning', message });
  const showErrorAlert = (message: string) => setAuthAlert({ type: 'error', message });

  const handlePhoneNext = () => {
    setPhoneTouched(true);
    if (!isPhoneValid) return;
    if (!agreedRequired) {
      showWarningAlert(t('Please agree to the T&Cs first.'));
      return;
    }
    setAuthAlert(null);
    setOtpCode('');
    setResendSeconds(5);
    setStep('verify');
  };

  const handleSsoClick = (provider: 'google' | 'apple') => {
    if (!agreedRequired) {
      showWarningAlert(t('Please agree to the T&Cs first.'));
      return;
    }
    setAuthAlert(null);
    setSsoProvider(provider);
  };

  const handleSsoAccountSelect = () => {
    const provider = ssoProvider ?? 'google';
    setSsoProvider(null);
    signIn({
      method: provider,
      name: 'Amos Wang',
      email: provider === 'google' ? 'bendammmm@gmail.com' : 'amos.wang@icloud.com',
      marketingOptIn: agreedMarketing,
    });
    const providerLabel = provider === 'google' ? 'Google' : 'Apple';
    showToast(
      isTc
        ? `已透過 ${providerLabel} 登入為 Amos Wang`
        : `Signed in with ${providerLabel} as Amos Wang`
    );
    navigate('home');
  };

  const handleSsoUnavailable = () => {
    setSsoProvider(null);
    showErrorAlert(t('Login failed. Please try again or use a different login method.'));
  };

  const handleOpenSecurityCheck = () => {
    if (resendSeconds > 0) return;
    setCaptchaInput('');
    setCaptchaError('');
    setSecurityModalOpen(true);
  };

  const handleSecurityConfirm = () => {
    const expected = CAPTCHA_SAMPLES[captchaIdx];
    if (captchaInput.trim().toLowerCase() !== expected.toLowerCase()) {
      setCaptchaError(t('Incorrect code. Please try again.'));
      return;
    }
    setSecurityModalOpen(false);
    setCaptchaInput('');
    setCaptchaError('');
    setResendSeconds(59);
    showToast(t('New verification code sent'));
  };

  const handleVerifyConfirm = () => {
    if (otpCode.trim().length < 4) return;
    signIn({
      method: 'phone',
      name: isMp ? t('Market Place Member') : t('Wellcome Member'),
      phone: `${region.code} ${phoneInput.trim()}`,
      marketingOptIn: agreedMarketing,
    });
    showToast(t('Signed in successfully'));
    navigate('home');
  };

  const currentCaptcha = CAPTCHA_SAMPLES[captchaIdx];

  return (
    <div className="min-h-dvh bg-canvas relative flex flex-col">
      {/* Floating Auth Alert Toast */}
      {authAlert && (
        <div className="app-fixed-bar top-[12px] z-50 px-[16px] animate-fade-in">
          <div
            role="alert"
            onClick={() => setAuthAlert(null)}
            className={`w-full rounded-card border-2 p-[16px] flex items-start gap-[8px] shadow-[0_4px_10px_rgba(0,0,0,0.12)] cursor-pointer ${
              authAlert.type === 'warning'
                ? 'bg-[#FFFCF4] border-[#FFEC99]'
                : 'bg-[#FFFBFB] border-[#FBE4E2]'
            }`}
          >
            <span className="p-[2px] flex items-center justify-center shrink-0">
              <BrandIcon
                name={authAlert.type === 'warning' ? 'alert-triangle' : 'alert-circle'}
                size={20}
                color={authAlert.type === 'warning' ? '#B7791F' : '#CC2B1E'}
              />
            </span>
            <p className="flex-1 text-[14px] font-bold leading-[20px] text-[#444444]">
              {authAlert.message}
            </p>
          </div>
        </div>
      )}

      {/* Top NavigationBar */}
      <header className="sticky top-0 z-30 bg-canvas pt-[env(safe-area-inset-top)]">
        <div className="h-[48px] px-[12px] flex items-center gap-[8px]">
          {step === 'phone' ? (
            <button
              type="button"
              aria-label={t('Close')}
              onClick={() => navigate('home')}
              className="size-[36px] flex items-center justify-center shrink-0 active:opacity-70"
            >
              <BrandIcon name="close" size={22} color="var(--color-icon-primary)" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={t('Back')}
              onClick={() => setStep('phone')}
              className="size-[36px] flex items-center justify-center shrink-0 active:opacity-70"
            >
              <BrandIcon name="chevron-left" size={26} color="var(--color-icon-primary)" />
            </button>
          )}
          <div className="flex-1" />
          <div className="size-[36px] shrink-0" />
        </div>
      </header>

      {/* STEP 1: Phone + SSO Sign in */}
      {step === 'phone' && (
        <div className="px-[16px] pb-[32px] flex flex-col gap-[16px]">
          {/* Brand Mark */}
          <div className="py-[8px] flex items-center justify-center w-full">
            {isMp ? (
              <div
                className="bg-brand rounded-card size-[52px] flex flex-col items-center justify-center shrink-0 border"
                style={{ borderColor: 'var(--color-accent-gold)' }}
              >
                <span
                  className="text-[19px] leading-none tracking-[0.12em] text-white"
                  style={{ fontFamily: 'var(--font-ad-hero)' }}
                >
                  MP
                </span>
              </div>
            ) : (
              <div className="bg-brand rounded-card size-[48px] relative flex items-center justify-center shrink-0">
                <img
                  src={AUTH_ASSETS.wellcomeMark}
                  alt="Wellcome"
                  className="h-[24px] w-auto object-contain"
                />
              </div>
            )}
          </div>

          {/* Title */}
          <div className="flex flex-col gap-[8px]">
            <h1 className="text-[24px] font-bold leading-[32px] text-heading font-heading m-0">
              {t('Login / Sign up')}
            </h1>
            <p className="text-[14px] font-normal leading-[20px] text-[#666666] m-0">
              {t('Use your phone number, Google or Apple.')}
            </p>
          </div>

          {/* Phone Number Form Card */}
          <div className="bg-card rounded-lg-token p-[16px] flex flex-col gap-[12px]">
            <div className="flex flex-col gap-[8px]">
              <label
                htmlFor="login-phone-input"
                className="text-[14px] font-semibold leading-[20px] text-[#1A1A1A]"
              >
                {t('Phone number')}
              </label>

              <div
                className={`bg-card border rounded-input h-[48px] px-[12px] flex items-center gap-[8px] transition-colors ${
                  showPhoneError
                    ? 'border-[#CC2B1E]'
                    : 'border-default focus-within:border-[#1A1A1A]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setRegionDrawerOpen(true)}
                  aria-label={t('Select region')}
                  className="flex items-center gap-[4px] pr-[8px] shrink-0 active:opacity-70"
                >
                  <span className="text-[16px] font-bold leading-[24px] text-[#1A1A1A] whitespace-nowrap">
                    {region.code}
                  </span>
                  <BrandIcon name="chevron-down" size={16} color="var(--color-icon-primary)" />
                </button>

                <div className="w-px h-[22px] bg-[#E0E0E0] shrink-0" />

                <input
                  id="login-phone-input"
                  type="tel"
                  inputMode="tel"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    if (phoneTouched) setPhoneTouched(false);
                  }}
                  onBlur={() => {
                    if (phoneInput.length > 0) setPhoneTouched(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handlePhoneNext();
                  }}
                  placeholder={t('Enter phone number')}
                  className="flex-1 min-w-0 bg-transparent text-[16px] font-normal leading-[24px] text-[#1A1A1A] placeholder:text-[#969696] outline-none"
                />

                {phoneInput.length > 0 && (
                  <button
                    type="button"
                    aria-label={t('Clear')}
                    onClick={() => {
                      setPhoneInput('');
                      setPhoneTouched(false);
                    }}
                    className="size-[22px] rounded-full bg-[#D9D9D9] text-[#444444] shrink-0 flex items-center justify-center active:opacity-70"
                  >
                    <BrandIcon name="close" size={12} color="#444444" />
                  </button>
                )}
              </div>

              {showPhoneError && (
                <p className="text-[12px] leading-[16px] text-[#CC2B1E] m-0">
                  {t('Please enter a valid phone number.')}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handlePhoneNext}
              disabled={!isPhoneValid}
              className={`h-[48px] w-full rounded-btn px-[20px] flex items-center justify-center text-[16px] font-bold leading-[24px] transition-opacity ${
                isPhoneValid
                  ? 'bg-brand text-on-brand active:opacity-90'
                  : 'bg-[#EEEEEE] text-[#A8A8A8] cursor-not-allowed'
              }`}
            >
              {t('Next')}
            </button>
          </div>

          {/* Alternative Divider + Google & Apple SSO */}
          <div className="flex flex-col gap-[16px]">
            <div className="flex items-center gap-[16px] w-full">
              <div className="flex-1 h-px bg-[#E0E0E0]" />
              <span className="text-[12px] font-normal leading-[16px] text-[#666666]">
                {t('or')}
              </span>
              <div className="flex-1 h-px bg-[#E0E0E0]" />
            </div>

            <div className="flex flex-col gap-[12px]">
              <button
                type="button"
                onClick={() => handleSsoClick('google')}
                className="h-[48px] w-full bg-card border border-default rounded-btn flex items-center justify-center gap-[10px] text-[16px] font-bold leading-[24px] text-[#1A1A1A] active:bg-[#F5F5F5] transition-colors"
              >
                <img
                  src={AUTH_ASSETS.googleG}
                  alt=""
                  className="w-[19.5px] h-[20px] object-contain shrink-0"
                />
                <span>{t('Continue with Google')}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSsoClick('apple')}
                className="h-[48px] w-full bg-card border border-default rounded-btn flex items-center justify-center gap-[10px] text-[16px] font-bold leading-[24px] text-[#1A1A1A] active:bg-[#F5F5F5] transition-colors"
              >
                <img
                  src={AUTH_ASSETS.appleLogo}
                  alt=""
                  className="size-[20px] object-contain shrink-0"
                />
                <span>{t('Continue with Apple')}</span>
              </button>
            </div>
          </div>

          {/* Consent Choices */}
          <div className="flex flex-col gap-[12px]">
            <div className="flex items-start gap-[8px]">
              <button
                type="button"
                role="checkbox"
                aria-checked={agreedRequired}
                aria-label={t('Terms & Conditions')}
                onClick={() => setAgreedRequired((v) => !v)}
                className="size-[24px] shrink-0 flex items-center justify-center active:scale-95 transition-transform"
              >
                <BrandIcon
                  name={agreedRequired ? 'checkbox-checked' : 'checkbox-blank'}
                  size={22}
                  color={agreedRequired ? 'var(--color-brand-primary)' : '#858585'}
                />
              </button>
              <p className="flex-1 text-[12px] font-normal leading-[16px] text-[#1A1A1A] m-0">
                {isTc ? (
                  <>
                    本人已閱讀並同意{' '}
                    <button
                      type="button"
                      onClick={() => showToast(t('Opening Terms & Conditions'))}
                      className="text-brand inline p-0 bg-transparent border-0 text-[12px] leading-[16px] font-normal underline-offset-2 hover:underline"
                    >
                      {t('Terms & Conditions')}
                    </button>
                    、
                    <button
                      type="button"
                      onClick={() =>
                        showToast(t('Opening Personal Information Collection Statement'))
                      }
                      className="text-brand inline p-0 bg-transparent border-0 text-[12px] leading-[16px] font-normal underline-offset-2 hover:underline"
                    >
                      {t('Personal Information Collection Statement (PICS)')}
                    </button>{' '}
                    及{' '}
                    <button
                      type="button"
                      onClick={() => showToast(t('Opening Privacy Policy'))}
                      className="text-brand inline p-0 bg-transparent border-0 text-[12px] leading-[16px] font-normal underline-offset-2 hover:underline"
                    >
                      {t('Privacy Policy')}
                    </button>
                    。如本人以同一手機號碼登記為 yuu 會員，同意將 yuu 帳戶連結至惠康及 Market Place 帳戶。
                  </>
                ) : (
                  <>
                    I have read and agree to the{' '}
                    <button
                      type="button"
                      onClick={() => showToast(t('Opening Terms & Conditions'))}
                      className="text-brand inline p-0 bg-transparent border-0 text-[12px] leading-[16px] font-normal underline-offset-2 hover:underline"
                    >
                      Terms &amp; Conditions
                    </button>
                    ,{' '}
                    <button
                      type="button"
                      onClick={() =>
                        showToast(t('Opening Personal Information Collection Statement'))
                      }
                      className="text-brand inline p-0 bg-transparent border-0 text-[12px] leading-[16px] font-normal underline-offset-2 hover:underline"
                    >
                      Personal Information Collection Statement (PICS)
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => showToast(t('Opening Privacy Policy'))}
                      className="text-brand inline p-0 bg-transparent border-0 text-[12px] leading-[16px] font-normal underline-offset-2 hover:underline"
                    >
                      Privacy Policy
                    </button>
                    . If I am a yuu member registered with the same phone number, I agree that my yuu account will be linked with my Wellcome and Market Place account.
                  </>
                )}
              </p>
            </div>

            <div className="flex items-start gap-[8px]">
              <button
                type="button"
                role="checkbox"
                aria-checked={agreedMarketing}
                aria-label="Agree to Direct Marketing"
                onClick={() => setAgreedMarketing((v) => !v)}
                className="size-[24px] shrink-0 flex items-center justify-center active:scale-95 transition-transform"
              >
                <BrandIcon
                  name={agreedMarketing ? 'checkbox-checked' : 'checkbox-blank'}
                  size={22}
                  color={agreedMarketing ? 'var(--color-brand-primary)' : '#858585'}
                />
              </button>
              <div className="flex-1 flex flex-col gap-[2px] text-[12px] font-normal leading-[16px]">
                <p className="text-[#1A1A1A] m-0">
                  {isTc
                    ? '本人同意 DFI（本應用程式的擁有及營運方）可按上述私隱政策所述，使用本人的個人資料作直接促銷用途。'
                    : 'I agree that DFI (which owns and operates this App) may use my personal data for Direct Marketing purposes as stated in the above Privacy Policy.'}
                </p>
                <p className="text-[#666666] m-0">
                  {t('Optional. You can continue without selecting this.')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Enter Verification Code */}
      {step === 'verify' && (
        <div className="px-[16px] pt-[16px] pb-[32px] flex flex-col gap-[16px]">
          <div className="flex flex-col gap-[8px]">
            <h1 className="text-[24px] font-bold leading-[32px] text-heading font-heading m-0">
              {t('Enter verification code')}
            </h1>
            <p className="text-[14px] font-normal leading-[20px] text-[#666666] m-0">
              {isTc
                ? `請輸入發送至 ${region.code} ${formatMaskedPhone(phoneInput)} 的驗證碼以繼續。`
                : `Enter the verification code sent to ${region.code} ${formatMaskedPhone(phoneInput)} to continue.`}
            </p>
          </div>

          <div className="bg-card rounded-lg-token p-[16px] flex flex-col gap-[12px]">
            <div className="flex flex-col gap-[8px]">
              <label
                htmlFor="login-otp-input"
                className="text-[14px] font-semibold leading-[20px] text-[#1A1A1A]"
              >
                {t('Verification code')}
              </label>

              <div className="bg-card border border-default focus-within:border-[#1A1A1A] rounded-input h-[48px] pl-[12px] pr-[8px] flex items-center gap-[8px]">
                <input
                  id="login-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleVerifyConfirm();
                  }}
                  placeholder={t('Enter text')}
                  className="flex-1 min-w-0 bg-transparent text-[16px] font-normal leading-[24px] text-[#1A1A1A] placeholder:text-[#858585] outline-none"
                />

                <button
                  type="button"
                  onClick={handleOpenSecurityCheck}
                  disabled={resendSeconds > 0}
                  className={`h-[32px] min-w-[96px] rounded-sm-token px-[12px] flex items-center justify-center text-[12px] font-semibold leading-[16px] whitespace-nowrap shrink-0 transition-opacity ${
                    resendSeconds > 0
                      ? 'bg-[#EEEEEE] text-[#A8A8A8] cursor-not-allowed'
                      : 'bg-brand text-on-brand active:opacity-90'
                  }`}
                >
                  {resendSeconds > 0
                    ? `${t('Resend')} (${resendSeconds})`
                    : t('Resend')}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleVerifyConfirm}
              disabled={otpCode.trim().length < 4}
              className={`h-[48px] w-full rounded-btn px-[20px] flex items-center justify-center text-[16px] font-bold leading-[24px] transition-opacity ${
                otpCode.trim().length >= 4
                  ? 'bg-brand text-on-brand active:opacity-90'
                  : 'bg-[#EEEEEE] text-[#A8A8A8] cursor-not-allowed'
              }`}
            >
              {t('Confirm')}
            </button>
          </div>
        </div>
      )}

      {/* SELECT REGION BOTTOM DRAWER */}
      {regionDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-end">
          <div
            onClick={() => setRegionDrawerOpen(false)}
            className="fixed inset-0 bg-black/40 animate-fade-in"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('Select region')}
            className="relative z-10 w-full max-w-[393px] max-[480px]:max-w-full bg-card rounded-sheet flex flex-col overflow-hidden animate-drawer-up shadow-2xl"
          >
            <div className="h-[48px] px-[12px] flex items-center gap-[8px] shrink-0">
              <button
                type="button"
                aria-label={t('Close')}
                onClick={() => setRegionDrawerOpen(false)}
                className="size-[36px] flex items-center justify-center shrink-0 active:opacity-70"
              >
                <BrandIcon name="close" size={24} color="var(--color-icon-primary)" />
              </button>
              <h2 className="flex-1 text-center text-[16px] font-bold leading-[24px] text-heading font-heading m-0">
                {t('Select region')}
              </h2>
              <div className="size-[36px] shrink-0" />
            </div>

            <div className="px-[12px] pt-[8px] pb-[max(32px,env(safe-area-inset-bottom))] flex flex-col gap-[8px]">
              {REGION_OPTIONS.map((opt) => {
                const selected = opt.code === region.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setRegion(opt);
                      setRegionDrawerOpen(false);
                    }}
                    className="h-[48px] w-full px-[8px] flex items-center gap-[8px] text-left rounded-card active:bg-subtle"
                  >
                    <BrandIcon
                      name={selected ? 'radio-checked' : 'radio-blank'}
                      size={22}
                      color={selected ? 'var(--color-brand-primary)' : '#858585'}
                    />
                    <span
                      className={`flex-1 text-[16px] font-normal leading-[24px] whitespace-pre-wrap ${
                        selected ? 'text-brand font-semibold' : 'text-[#1A1A1A]'
                      }`}
                    >
                      {`${opt.code}  ${t(opt.label)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECURITY CHECK DIALOG */}
      {securityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-[36px]">
          <div
            onClick={() => setSecurityModalOpen(false)}
            className="fixed inset-0 bg-black/40 animate-fade-in"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('Security check')}
            className="relative z-10 w-full max-w-[321px] bg-card rounded-lg-token p-[16px] flex flex-col items-center gap-[12px] shadow-2xl animate-fade-in"
          >
            <h2 className="text-[18px] font-bold leading-[28px] text-heading font-heading text-center w-full m-0">
              {t('Security check')}
            </h2>
            <p className="text-[12px] font-normal leading-[16px] text-[#666666] text-center w-full m-0">
              {t('Enter the characters shown below to continue.')}
            </p>

            <div className="w-full flex items-center gap-[8px]">
              <input
                type="text"
                value={captchaInput}
                onChange={(e) => {
                  setCaptchaInput(e.target.value);
                  if (captchaError) setCaptchaError('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSecurityConfirm();
                }}
                placeholder={t('Enter code')}
                aria-label={t('Security check')}
                className="flex-1 min-w-0 h-[48px] px-[12px] rounded-input border border-default focus:border-[#1A1A1A] text-[14px] leading-[20px] text-[#1A1A1A] placeholder:text-[#858585] outline-none bg-card"
              />
              <div className="w-[64px] h-[48px] rounded-sm-token bg-subtle flex items-center justify-center shrink-0 select-none">
                <span className="text-[16px] font-bold leading-[24px] text-[#1A1A1A] tracking-[0.5px]">
                  {currentCaptcha}
                </span>
              </div>
              <button
                type="button"
                aria-label="Refresh security code"
                onClick={() => {
                  setCaptchaIdx((i) => (i + 1) % CAPTCHA_SAMPLES.length);
                  setCaptchaInput('');
                  setCaptchaError('');
                }}
                className="size-[48px] rounded-btn bg-card border border-[#D9D9D9] flex items-center justify-center shrink-0 active:bg-[#F5F5F5]"
              >
                <img
                  src={AUTH_ASSETS.refreshIcon}
                  alt=""
                  className="block size-[22px] object-contain"
                />
              </button>
            </div>

            {captchaError && (
              <p className="text-[12px] leading-[16px] text-[#CC2B1E] text-center w-full m-0">
                {captchaError}
              </p>
            )}

            <p className="text-[12px] font-normal leading-[16px] text-[#666666] text-center w-full m-0">
              {t("Can't read it? Refresh or use audio verification")}
            </p>

            <div className="w-full flex items-center gap-[12px]">
              <button
                type="button"
                onClick={() => setSecurityModalOpen(false)}
                className="flex-1 h-[40px] rounded-btn border border-[#C7C7C7] bg-card text-[14px] font-semibold leading-[20px] text-[#1A1A1A] active:bg-[#F5F5F5]"
              >
                {t('Cancel')}
              </button>
              <button
                type="button"
                onClick={handleSecurityConfirm}
                className="flex-1 h-[40px] rounded-btn bg-brand text-[14px] font-semibold leading-[20px] text-on-brand active:opacity-90"
              >
                {t('Confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SSO IN-APP BROWSER SHEET */}
      {ssoProvider && (
        <div className="fixed inset-0 z-50 flex justify-center items-end">
          <div
            onClick={() => setSsoProvider(null)}
            className="fixed inset-0 bg-black/50 animate-fade-in"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              ssoProvider === 'google' ? t('Sign in with Google') : t('Sign in with Apple')
            }
            className="relative z-10 w-full max-w-[393px] max-[480px]:max-w-full h-[92dvh] bg-card rounded-sheet flex flex-col overflow-hidden animate-drawer-up shadow-2xl"
          >
            <div className="h-[56px] px-[16px] flex items-center justify-between border-b border-subtle shrink-0">
              <button
                type="button"
                aria-label={t('Close')}
                onClick={() => setSsoProvider(null)}
                className="size-[36px] rounded-full bg-[#F5F5F5] flex items-center justify-center active:bg-[#EAEAEA]"
              >
                <BrandIcon name="close" size={18} color="#1A1A1A" />
              </button>
              <span className="text-[15px] font-bold text-[#1A1A1A]">
                {ssoProvider === 'google' ? 'accounts.google.com' : 'appleid.apple.com'}
              </span>
              <div className="size-[36px]" />
            </div>

            <div className="px-[20px] py-[12px] border-b border-subtle flex items-center gap-[10px] shrink-0">
              <img
                src={ssoProvider === 'google' ? AUTH_ASSETS.googleG : AUTH_ASSETS.appleLogo}
                alt=""
                className="size-[18px] object-contain"
              />
              <span className="text-[14px] font-medium text-[#444444]">
                {ssoProvider === 'google' ? t('Sign in with Google') : t('Sign in with Apple')}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-[24px] pt-[28px] pb-[32px] flex flex-col">
              {isMp ? (
                <div
                  className="bg-brand size-[45px] flex items-center justify-center shrink-0 border"
                  style={{ borderColor: 'var(--color-accent-gold)' }}
                >
                  <span
                    className="text-[16px] tracking-[0.1em] text-white"
                    style={{ fontFamily: 'var(--font-ad-hero)' }}
                  >
                    MP
                  </span>
                </div>
              ) : (
                <div className="bg-brand rounded-card size-[45px] relative flex items-center justify-center shrink-0">
                  <img
                    src={AUTH_ASSETS.wellcomeMark}
                    alt="Wellcome"
                    className="h-[22px] w-auto object-contain"
                  />
                </div>
              )}

              <h2 className="text-[24px] font-normal leading-[32px] text-[#1A1A1A] mt-[20px] mb-0">
                {t('Choose an account')}
              </h2>
              <p className="text-[14px] leading-[20px] text-[#444444] mt-[8px] mb-0">
                {isTc ? (
                  <>
                    以繼續前往 <span className="text-brand font-medium">{brandName}</span>
                  </>
                ) : (
                  <>
                    to continue to <span className="text-brand font-medium">{brandName}</span>
                  </>
                )}
              </p>

              <div className="mt-[28px] divide-y divide-[#E0E0E0] border-b border-[#E0E0E0]">
                <button
                  type="button"
                  onClick={handleSsoAccountSelect}
                  className="w-full py-[14px] flex items-center gap-[12px] text-left active:bg-[#F5F5F5]"
                >
                  <div className="size-[34px] rounded-full bg-[#7B61B8] text-white text-[15px] font-semibold flex items-center justify-center shrink-0">
                    A
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold text-[#1A1A1A] m-0 leading-[20px]">
                      Amos Wang
                    </p>
                    <p className="text-[12px] text-[#666666] m-0 leading-[16px] truncate">
                      {ssoProvider === 'google'
                        ? 'bendammmm@gmail.com'
                        : 'amos.wang@icloud.com'}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={handleSsoUnavailable}
                  className="w-full py-[14px] flex items-center gap-[12px] text-left active:bg-[#F5F5F5]"
                >
                  <div className="size-[34px] rounded-full border border-[#CCCCCC] text-[#5F6368] text-[14px] flex items-center justify-center shrink-0">
                    +
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium text-[#1A1A1A] m-0 leading-[20px]">
                      {t('Use another account')}
                    </p>
                    <p className="text-[11px] text-[#858585] m-0 leading-[15px]">
                      {t('Simulates SSO unavailable state')}
                    </p>
                  </div>
                </button>
              </div>

              <p className="mt-[24px] text-[12px] leading-[18px] text-[#5F6368]">
                {isTc ? (
                  <>
                    使用本應用程式前，你可先細閱 {brandName} 的{' '}
                    <span className="text-brand">{t('Privacy Policy')}</span> 及{' '}
                    <span className="text-brand">{t('Terms of Service')}</span>。
                  </>
                ) : (
                  <>
                    Before using this app, you can review {brandName}&apos;s{' '}
                    <span className="text-brand">Privacy Policy</span> and{' '}
                    <span className="text-brand">Terms of Service</span>.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
