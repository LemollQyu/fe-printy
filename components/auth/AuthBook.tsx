"use client";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { usePageTransition } from "@/components/PageTransition"; // sesuaikan path
import { useReducedMotion } from "framer-motion";
import AuthTabs from "./AuthTabs";
import AuthBrandPage from "./AuthBrandPage";
import SignUpForm from "./forms/SignUpForm";
import SignInForm from "./forms/SignInForm";
import ForgotPasswordForm from "./forms/ForgotPasswordForm";
import OtpForm from "./forms/OtpForm"; // ← BARU
import {
  MODE_ORDER,
  PAGE_DECOR,
  PASSWORD_RULES,
  STEP_MODES, // ← BARU
  STEP_PARENT,
} from "./auth-data";
import {
  initialFields,
  type AuthFields,
  type AuthMode,
  type FieldErrors,
  type FieldName,
} from "./auth-types";
import Botanical from "@/components/popup/Botanical";
import ResetPasswordForm from "./forms/ResetPasswordForm";
import {
  clearOtpSession,
  loadOtpSession,
  saveOtpSession,
  secondsLeft,
} from "@/lib/otp-session";

import {
  postForgotPassword,
  postCheckOtp,
  postResetPassword,
  postRegister,
  postLogin,
} from "@/api/index";
import { notifyAuthChanged } from "@/hooks/useCurrentUser";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{5}$/; // ← BARU

type TurnDirection = "forward" | "backward";
type FlipState = {
  direction: TurnDirection;
  serial: number;
  from: AuthMode;
  to: AuthMode;
};
type FormProps = ComponentProps<typeof SignUpForm>;

const TURN_MS = 1100; // durasi satu lembar (dipakai CSS lewat --turn-ms)
const STRIPS = 8; // makin banyak = lengkungan makin halus, tapi makin berat
const LEFT_IMG: Record<AuthMode, string> = {
  signup: "/images/auth/leaves-bottom-left.webp",
  signin: "/images/auth/leaves2-bottom-left.png",
  forgot: "/images/auth/leaves-center.png",
  otp: "/images/auth/leaves-bottom-left.webp", // ← BARU (ganti gambar kalau mau)
  reset: "/images/auth/leaves-bottom-left.webp",
};

/* ---------- Satu halaman penuh (dipakai halaman live DAN muka lembar) ---------- */
function Page({
  side,
  mode,
  formProps,
}: {
  side: "left" | "right";
  mode: AuthMode;
  formProps: FormProps;
}) {
  const decor = PAGE_DECOR[mode];

  if (side === "right") {
    return (
      <div
        className={`pb-paper pb-paper-right pb-paper-right-${decor.rightDecor}`}
      >
        <div className="pb-paper-grain" aria-hidden="true" />
        <AuthBrandPage mode={mode} />
        <div className="pb-gutter pb-gutter-right" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={`pb-paper pb-paper-left pb-paper-left-${decor.leftDecor}`}>
      <div className="pb-paper-grain" aria-hidden="true" />
      <img
        src={LEFT_IMG[mode]}
        className={`pb-deco pb-deco-left-${decor.leftDecor}`}
        alt=""
        draggable={false}
        aria-hidden="true"
      />
      <div className="pb-form-scroll">
        <div className="pb-form-transition">
          {mode === "signup" ? (
            <SignUpForm {...formProps} />
          ) : mode === "signin" ? (
            <SignInForm {...formProps} />
          ) : mode === "otp" ? (
            <OtpForm {...formProps} />
          ) : mode === "reset" ? (
            <ResetPasswordForm {...formProps} />
          ) : (
            <ForgotPasswordForm {...formProps} />
          )}
        </div>
      </div>
      <div className="pb-gutter pb-gutter-left" aria-hidden="true" />
    </div>
  );
}

/* ---------- Lembar 3D yang melengkung ---------- */
function Face({
  kind,
  offset,
  children,
}: {
  kind: "front" | "back";
  offset: number;
  children: ReactNode;
}) {
  return (
    <div className={`pb-face pb-face-${kind}`}>
      <div className="pb-leaf-frame">
        <div
          className="pb-leaf-page"
          style={{ transform: `translateX(${(-offset / STRIPS) * 100}%)` }}
        >
          {children}
        </div>
      </div>
      <span className="pb-face-shade" />
    </div>
  );
}

function Leaf({
  direction,
  front,
  back,
}: {
  direction: TurnDirection;
  front: ReactNode;
  back: ReactNode;
}) {
  // k = jarak strip dari engsel (0 = paling dekat spine)
  const strip = (k: number): ReactNode => {
    const p = direction === "forward" ? k : STRIPS - 1 - k; // kolom fisik kiri→kanan
    return (
      <div className="pb-strip" style={{ "--k": k } as CSSProperties}>
        <Face kind="front" offset={p}>
          {front}
        </Face>
        {/* sisi belakang tercermin, jadi kolomnya dibalik */}
        <Face kind="back" offset={STRIPS - 1 - p}>
          {back}
        </Face>
        {k < STRIPS - 1 ? strip(k + 1) : null}
      </div>
    );
  };

  return (
    <div
      className={`pb-flipping-sheet is-${direction}`}
      style={{ "--strips": STRIPS } as CSSProperties}
      aria-hidden="true"
      ref={(el) => el?.setAttribute("inert", "")}
    >
      {strip(0)}
    </div>
  );
}

export default function AuthBook() {
  // Halaman kiri & kanan punya mode sendiri supaya bisa di-swap di waktu berbeda.
  const { navigate: goToPage } = usePageTransition();
  const [leftMode, setLeftMode] = useState<AuthMode>("signup");
  const [rightMode, setRightMode] = useState<AuthMode>("signup");
  const [fields, setFields] = useState<AuthFields>(initialFields);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [flip, setFlip] = useState<FlipState | null>(null);
  const [target, setTarget] = useState<AuthMode | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const isAnimating = useRef(false);
  const currentMode = useRef<AuthMode>("signup");
  const serial = useRef(0);
  const shouldReduceMotion = useReducedMotion();
  const mode = leftMode; // mode form yang sedang aktif
  const [showSuccessSignup, setShowSuccessSignup] = useState(false);
  const [showSuccessResetPassword, setShowSuccesResetPassword] =
    useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingOtpError, setPendingOtpError] = useState("");
  const pathname = usePathname();

  useEffect(
    () => () => {
      timer.current.forEach(clearTimeout);
      timer.current = [];
    },
    [],
  );

  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setIsSubmitting(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Reset saat pathname berubah / kembali ke halaman auth
  useEffect(() => {
    setIsSubmitting(false);
  }, [pathname]);

  useEffect(() => {
    const saved = loadOtpSession();
    if (!saved || secondsLeft(saved.expiresAt) <= 0) return;

    setFields((prev) => ({ ...prev, email: saved.email }));
    currentMode.current = "otp";
    setLeftMode("otp");
    setRightMode("otp");
  }, []);

  useEffect(() => {
    if (mode === "otp" && pendingOtpError && !target) {
      setErrors({ otp: pendingOtpError });
      setPendingOtpError("");
    }
  }, [mode, pendingOtpError, target]);

  const navigate = (next: AuthMode) => {
    if (next === currentMode.current || isAnimating.current) return;
    setErrors({});
    setMessage("");
    setTarget(next);

    // Reduced motion & mobile (single page): ganti langsung tanpa flip.
    const compact =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 899px)").matches;
    if (shouldReduceMotion || compact) {
      currentMode.current = next;
      setLeftMode(next);
      setRightMode(next);
      setTarget(null);
      return;
    }

    isAnimating.current = true;
    const direction: TurnDirection =
      MODE_ORDER[next] > MODE_ORDER[currentMode.current]
        ? "forward"
        : "backward";

    // Halaman langkah dihitung sebagai tab induknya (otp/reset → forgot)
    const fromBase = STEP_PARENT[currentMode.current] ?? currentMode.current;
    const toBase = STEP_PARENT[next] ?? next;

    // Daftar tab saja (tanpa halaman langkah), urut dari kecil ke besar
    const tabs = (Object.entries(MODE_ORDER) as [AuthMode, number][])
      .filter(([id]) => !STEP_MODES.includes(id))
      .sort((a, b) => a[1] - b[1])
      .map(([id]) => id);

    const goingForward = MODE_ORDER[toBase] > MODE_ORDER[fromBase];

    // Tab-tab yang dilewati dari fromBase ke toBase (fromBase tidak ikut dihitung)
    const stops: AuthMode[] = tabs.filter((item) =>
      goingForward
        ? MODE_ORDER[item] > MODE_ORDER[fromBase] &&
          MODE_ORDER[item] <= MODE_ORDER[toBase]
        : MODE_ORDER[item] < MODE_ORDER[fromBase] &&
          MODE_ORDER[item] >= MODE_ORDER[toBase],
    );
    if (!goingForward) stops.reverse();

    // Tujuannya halaman langkah: setelah tab induknya, tambahkan halaman itu
    if (next !== toBase) stops.push(next);

    // Masih dalam satu keluarga (forgot ↔ otp ↔ reset): satu kali balik saja
    if (stops.length === 0) stops.push(next);
    const turnOne = (step: number) => {
      const from = currentMode.current;
      const destination = stops[step];
      setFlip({ direction, serial: ++serial.current, from, to: destination });

      // Halaman yang DITINGGALKAN lembar langsung menampilkan isi barunya (tertutup lembar),
      // halaman yang akan DITIMPA lembar tetap lama sampai lembar mendarat.
      if (direction === "forward") setRightMode(destination);
      else setLeftMode(destination);

      timer.current.push(
        setTimeout(() => {
          currentMode.current = destination;
          if (direction === "forward") setLeftMode(destination);
          else setRightMode(destination);
          setFlip(null);

          if (step + 1 >= stops.length) {
            isAnimating.current = false;
            setTarget(null);
          } else {
            timer.current.push(setTimeout(() => turnOne(step + 1), 60));
          }
        }, TURN_MS),
      );
    };
    turnOne(0);
  };

  const setField = (field: FieldName, value: string) => {
    setFields((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setMessage("");
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const next: FieldErrors = {};

    // email hanya dicek di signup, signin, dan forgot
    // (OTP dan reset memakai email yang sudah diisi sebelumnya)

    if (
      mode !== "otp" &&
      mode !== "reset" &&
      !EMAIL_REGEX.test(fields.email.trim())
    )
      next.email = "Masukkan alamat email yang valid.";

    if (mode === "signup") {
      if (fields.name.trim().length < 2)
        next.name = "Nama lengkap minimal 2 karakter.";
      if (fields.phone.replace(/\D/g, "").length < 9)
        next.phone = "Nomor WhatsApp belum valid.";
      if (!PASSWORD_RULES.every((rule) => rule.check(fields.password)))
        next.password = "Password belum memenuhi persyaratan.";
      if (fields.confirmPassword !== fields.password || !fields.confirmPassword)
        next.confirmPassword = "Konfirmasi password tidak cocok.";
    }

    if (mode === "signin" && !fields.password)
      next.password = "Password wajib diisi.";

    if (mode === "otp" && !OTP_REGEX.test(fields.otp))
      next.otp = "Masukkan 5 digit kode.";

    if (mode === "reset") {
      if (!PASSWORD_RULES.every((rule) => rule.check(fields.password)))
        next.password = "Password belum memenuhi persyaratan.";
      if (!fields.confirmPassword || fields.confirmPassword !== fields.password)
        next.confirmPassword = "Konfirmasi password tidak cocok.";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (mode === "signup") {
      setIsSubmitting(true);
      try {
        await postRegister({
          full_name: fields.name.trim(),
          email: fields.email.trim(),
          phone: fields.phone.trim(),
          password: fields.password,
          confirm_password: fields.confirmPassword,
        });
        // Sukses → bersihkan data sensitif dan tampilkan popup
        setField("password", "");
        setField("confirmPassword", "");
        setShowSuccessSignup(true);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Gagal mendaftar. Coba lagi.";
        const lower = msg.toLowerCase();

        if (lower.includes("email")) {
          // mis. "Email already exist"
          setErrors({
            email: lower.includes("exist") ? "Email sudah terdaftar." : msg,
          });
        } else if (lower.includes("phone") || lower.includes("whatsapp")) {
          setErrors({
            phone: lower.includes("exist") ? "Nomor sudah terdaftar." : msg,
          });
        } else if (lower.includes("confirm")) {
          setErrors({ confirmPassword: msg });
        } else if (lower.includes("password")) {
          setErrors({ password: msg });
        } else if (lower.includes("name")) {
          setErrors({ name: msg });
        } else {
          // tidak jelas field mana → tampilkan di bawah form
          setMessage(msg);
        }
      } finally {
        setIsSubmitting(false);
      }
    } else if (mode === "signin") {
          setIsSubmitting(true);
          try {
            const res = await postLogin({
              email: fields.email.trim(),
              password: fields.password,
            });

            if (!res.data) {
              setMessage("Login gagal. Coba lagi.");
              setIsSubmitting(false);
              return;
            }

            // token sudah disimpan di cookie httpOnly oleh route handler,
            // jadi di sini hanya role yang diterima
            const { role } = res.data;

            setField("password", "");
            // isSubmitting sengaja tetap true selama transisi
            notifyAuthChanged(); // <-- tambahkan ini
            goToPage(role === "admin" ? "/admin" : "/");
          } catch (err) {
            setErrors({
              password:
                err instanceof Error ? err.message : "Gagal masuk. Coba lagi.",
            });
            setIsSubmitting(false);
          }
        } else if (mode === "forgot") {
      setIsSubmitting(true);
      try {
        const email = fields.email.trim();
        const res = await postForgotPassword({ email });
        saveOtpSession(email, res.data?.expires_in ?? 300);
        setField("otp", "");
        navigate("otp");
      } catch (err) {
        // Gagal (mis. 400 BAD_REQUEST) → tampilkan di bawah field email
        setErrors({
          email:
            err instanceof Error
              ? err.message
              : "Gagal mengirim OTP. Coba lagi.",
        });
      } finally {
        setIsSubmitting(false);
      }
    } else if (mode === "otp") {
      setIsSubmitting(true);
      try {
        await postCheckOtp({
          email: fields.email.trim(),
          otp: fields.otp,
        });
        // Sukses → lanjut ke halaman reset password
        setField("password", "");
        setField("confirmPassword", "");
        navigate("reset"); // jangan kosongkan fields.otp, masih dipakai saat reset
      } catch (err) {
        // Gagal → tampilkan pesan dari backend di bawah kotak OTP
        setErrors({
          otp:
            err instanceof Error ? err.message : "Kode tidak valid. Coba lagi.",
        });
      } finally {
        setIsSubmitting(false);
      }
    } else if (mode === "reset") {
      setIsSubmitting(true);
      try {
        await postResetPassword({
          email: fields.email.trim(),
          otp: fields.otp,
          new_password: fields.password,
        });
        clearOtpSession();
        setField("otp", "");
        setField("password", "");
        setField("confirmPassword", "");
        setShowSuccesResetPassword(true);
      } catch (err) {
        // OTP kedaluwarsa/tidak valid → kembali ke halaman OTP
        if (err instanceof Error && err.message === "Invalid or expired OTP") {
          setField("otp", "");
          setPendingOtpError("Kode kedaluwarsa. Silakan kirim ulang kode.");
          navigate("otp");
          return;
        }

        // error lain → tampilkan di bawah field password
        setErrors({
          password:
            err instanceof Error
              ? err.message
              : "Gagal mengganti password. Coba lagi.",
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // halaman OTP bagian dari alur Forgot Password, jadi tab Forgot tetap menyala
  const activeMode = target ?? mode;
  const tabMode: AuthMode =
    activeMode === "otp" || activeMode === "reset" ? "forgot" : activeMode;
  const onSocial = (_provider: "Google") =>
    setMessage(
      "Google belum terhubung. Integrasi OAuth bisa ditambahkan nanti.",
    );
  const props = {
    fields,
    errors,
    setField,
    onSubmit: submit,
    message,
    navigate,
    onSocial,
    isSubmitting,
  };

  return (
    <div className="pb-stage">
      <div className="pb-book-layout">
        <AuthTabs
          mode={tabMode}
          onChange={navigate}
          disabled={Boolean(target)}
        />
        <div
          className="pb-book"
          data-mode={mode}
          data-flipping={flip ? "true" : "false"}
          style={{ "--turn-ms": `${TURN_MS}ms` } as CSSProperties}
        >
          <div className="pb-cover" aria-hidden="true" />
          <div className="pb-edge pb-edge-left" aria-hidden="true" />
          <div className="pb-edge pb-edge-right" aria-hidden="true" />
          <div className="pb-edge pb-edge-bottom" aria-hidden="true" />
          <div
            className="pb-spine-pocket pb-spine-pocket-top"
            aria-hidden="true"
          />
          <div
            className="pb-spine-pocket pb-spine-pocket-bottom"
            aria-hidden="true"
          />

          <Page side="left" mode={leftMode} formProps={props} />
          <Page side="right" mode={rightMode} formProps={props} />

          <div className="pb-spine" aria-hidden="true" />

          {flip ? (
            <Fragment key={flip.serial}>
              <div
                className={`pb-cast pb-cast-left ${flip.direction === "backward" ? "is-lift" : "is-land"}`}
                aria-hidden="true"
              />
              <div
                className={`pb-cast pb-cast-right ${flip.direction === "forward" ? "is-lift" : "is-land"}`}
                aria-hidden="true"
              />
              <Leaf
                direction={flip.direction}
                front={
                  <Page
                    side={flip.direction === "forward" ? "right" : "left"}
                    mode={flip.from}
                    formProps={props}
                  />
                }
                back={
                  <Page
                    side={flip.direction === "forward" ? "left" : "right"}
                    mode={flip.to}
                    formProps={props}
                  />
                }
              />
            </Fragment>
          ) : null}
        </div>
      </div>

      <Botanical
        open={showSuccessSignup}
        onClose={() => setShowSuccessSignup(false)}
        closeOnOverlayClick={false}
        contentClassName="text-center"
      >
        <div className="flex flex-col items-center px-3 pb-2 pt-1 min-[400px]:px-5 sm:px-8 sm:pb-4 sm:pt-2 md:px-10">
          {/* Icon amplop */}
          <img
            src="/images/auth/latter-leaves.webp"
            alt=""
            aria-hidden="true"
            className="h-auto w-[clamp(8rem,42vw,14rem)] max-w-full select-none"
            draggable={false}
          />

          {/* Judul */}
          <h2 className="mt-1 font-serif text-[clamp(1.5rem,6.5vw,2.5rem)] font-semibold leading-tight tracking-tight text-[#0f4d36] sm:mt-2">
            Registration Successful
          </h2>

          {/* Divider dengan daun */}
          <div
            className="my-3 flex w-full max-w-[18rem] items-center gap-2 sm:my-4 sm:max-w-sm sm:gap-3"
            aria-hidden="true"
          >
            <span className="h-px flex-1 bg-[#0f4d36]/20" />
            <svg
              viewBox="0 0 24 24"
              fill="#5f9a6b"
              className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]"
            >
              <path d="M20 4C10 4 4 9 4 16c0 1.5.4 2.8 1 4 1.2-4.5 4.5-8 9-10-3.5 3-6 6.5-7 10.5 1 .3 2 .5 3 .5 7 0 10-6 10-17z" />
            </svg>
            <span className="h-px flex-1 bg-[#0f4d36]/20" />
          </div>

          {/* Deskripsi */}
          <p className="max-w-[20rem] font-serif text-[clamp(0.95rem,3.8vw,1.25rem)] leading-relaxed text-[#4a5a4f] sm:max-w-sm">
            Please check your email to verify your account.
          </p>

          {/* Tombol */}
          <button
            type="button"
            onClick={() => setShowSuccessSignup(false)}
            className="mt-5 w-full max-w-[18rem] rounded-lg bg-[#0f4d36] p-[3px] shadow-md transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f4d36]/50 focus-visible:ring-offset-2 sm:mt-6 sm:max-w-sm sm:rounded-xl sm:p-1"
          >
            <span className="block rounded-md border border-dashed border-[#f3ead8]/40 px-4 py-2.5 font-serif text-[clamp(0.95rem,3.8vw,1.125rem)] font-semibold text-[#f6efdf] sm:rounded-lg sm:px-6 sm:py-3">
              Okay
            </span>
          </button>
        </div>
      </Botanical>
      <Botanical
        open={showSuccessResetPassword}
        onClose={() => setShowSuccesResetPassword(false)}
        closeOnOverlayClick={false}
        contentClassName="text-center"
      >
        <div className="flex flex-col items-center px-3 pb-2 pt-1 min-[400px]:px-5 sm:px-8 sm:pb-4 sm:pt-2 md:px-10">
          {/* Icon gembok */}
          <img
            src="/images/auth/padlock-botanical.webp"
            alt=""
            aria-hidden="true"
            className="h-auto w-[clamp(6.5rem,32vw,11rem)] max-w-full select-none"
            draggable={false}
          />

          {/* Judul */}
          <h2 className="mt-2 font-serif text-[clamp(1.5rem,6.5vw,2.5rem)] font-semibold leading-tight tracking-tight text-[#0f4d36] sm:mt-3">
            Password Updated
          </h2>

          {/* Divider dengan daun */}
          <div
            className="my-3 flex w-full max-w-[18rem] items-center gap-2 sm:my-4 sm:max-w-sm sm:gap-3"
            aria-hidden="true"
          >
            <span className="h-px flex-1 bg-[#0f4d36]/20" />
            <svg
              viewBox="0 0 24 24"
              fill="#5f9a6b"
              className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]"
            >
              <path d="M20 4C10 4 4 9 4 16c0 1.5.4 2.8 1 4 1.2-4.5 4.5-8 9-10-3.5 3-6 6.5-7 10.5 1 .3 2 .5 3 .5 7 0 10-6 10-17z" />
            </svg>
            <span className="h-px flex-1 bg-[#0f4d36]/20" />
          </div>

          {/* Deskripsi */}
          <p className="max-w-[20rem] font-serif text-[clamp(0.95rem,3.8vw,1.25rem)] leading-relaxed text-[#4a5a4f] sm:max-w-sm">
            Your password has been changed. You can now sign in with your new
            password.
          </p>

          {/* Tombol */}
          <button
            type="button"
            onClick={() => {
              setShowSuccesResetPassword(false);
              navigate("signin");
              // TODO: arahkan ke Sign In, misalnya router.push("/login")
            }}
            className="mt-5 w-full max-w-[18rem] rounded-lg bg-[#0f4d36] p-[3px] shadow-md transition hover:brightness-110 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0f4d36]/50 focus-visible:ring-offset-2 sm:mt-6 sm:max-w-sm sm:rounded-xl sm:p-1"
          >
            <span className="block rounded-md border border-dashed border-[#f3ead8]/40 px-4 py-2.5 font-serif text-[clamp(0.95rem,3.8vw,1.125rem)] font-semibold text-[#f6efdf] sm:rounded-lg sm:px-6 sm:py-3">
              Back to Sign In
            </span>
          </button>
        </div>
      </Botanical>
    </div>
  );
}
