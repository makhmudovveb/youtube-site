import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";

const schema = z.object({
  firstName: z.string().min(2).optional(),
  lastName: z.string().min(2).optional(),
  birthDate: z.string().optional(),
  telegram: z.string().trim().max(64).optional(),
  email: z.string().email(),
  password: z.string().min(6),
});
type Values = z.infer<typeof schema>;

function getBirthYear(value: string) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value.trim());
  if (!match)
    throw new Error("Введите дату в формате ДД.ММ.ГГГГ, например 25.12.2000.");
  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText),
    month = Number(monthText),
    year = Number(yearText);
  const date = new Date(year, month - 1, day);
  if (
    year < 1900 ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date > new Date()
  )
    throw new Error("Укажите существующую дату рождения.");
  return year;
}

function formatBirthDate(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`;
}

export default function LoginPage() {
  const { login, register: signUp, loginWithGoogle } = useAuth();
  const { lang } = useApp();
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    () => new URLSearchParams(window.location.search).get("google_error") || "",
  );
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });
  const submit = async (values: Values) => {
    try {
      setError("");
      if (mode === "login") await login(values.email, values.password);
      else {
        if (!values.firstName || !values.lastName || !values.birthDate)
          throw new Error("Заполните имя, фамилию и дату рождения.");
        await signUp(values.email, values.password, {
          firstName: values.firstName,
          lastName: values.lastName,
          birthYear: getBirthYear(values.birthDate),
          telegram: values.telegram?.replace(/^@/, "") || "",
        });
      }
      nav("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка входа.");
    }
  };
  const google = async () => {
    try {
      setError("");
      await loginWithGoogle();
      nav("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ошибка Google входа.");
    }
  };
  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <form
        onSubmit={handleSubmit(submit)}
        className="rounded-2xl bg-white p-7 shadow-soft dark:bg-slate-900"
      >
        <h1 className="text-3xl font-black">
          {mode === "login"
            ? lang === "ru"
              ? "Вход"
              : "Kirish"
            : lang === "ru"
              ? "Регистрация"
              : "Ro‘yxatdan o‘tish"}
        </h1>
        {mode === "register" && (
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Field label={lang === "ru" ? "Имя" : "Ism"}>
              <input {...register("firstName")} />
            </Field>
            <Field label={lang === "ru" ? "Фамилия" : "Familiya"}>
              <input {...register("lastName")} />
            </Field>
            <Field
              label={lang === "ru" ? "Дата рождения" : "Tug‘ilgan sana"}
              className="col-span-2"
            >
              <input
                type="text"
                inputMode="numeric"
                placeholder="ДД.ММ.ГГГГ"
                maxLength={10}
                {...register("birthDate")}
                onChange={(event) => {
                  const input = event.currentTarget;
                  const digitsBeforeCaret = input.value
                    .slice(0, input.selectionStart ?? input.value.length)
                    .replace(/\D/g, "").length;
                  const formatted = formatBirthDate(input.value);
                  setValue("birthDate", formatted, { shouldDirty: true });
                  input.value = formatted;
                  const caret =
                    digitsBeforeCaret +
                    (digitsBeforeCaret >= 2 ? 1 : 0) +
                    (digitsBeforeCaret >= 4 ? 1 : 0);
                  requestAnimationFrame(() => input.setSelectionRange(caret, caret));
                }}
              />
            </Field>
            <Field label="Telegram (необязательно)" className="col-span-2">
              <input placeholder="@username" {...register("telegram")} />
            </Field>
          </div>
        )}
        <Field label="Email" className="mt-5">
          <input type="email" {...register("email")} />
        </Field>
        <label className="mt-4 block text-sm">
          Password
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className="mt-1 w-full rounded-xl border bg-transparent p-3 pr-12 dark:border-slate-700"
              {...register("password")}
            />
            <button
              type="button"
              aria-label="Показать пароль"
              onClick={() => setShowPassword((x) => !x)}
              className="absolute right-3 top-3"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>
        </label>
        {(errors.email || errors.password) && (
          <p className="mt-2 text-sm text-rose-500">
            Проверьте email и пароль.
          </p>
        )}
        {error && <p className="mt-2 text-sm text-rose-500">{error}</p>}
        <button
          disabled={isSubmitting}
          className="mt-6 w-full rounded-xl bg-brand-600 py-3 font-bold text-white disabled:opacity-60"
        >
          {mode === "login"
            ? lang === "ru"
              ? "Войти"
              : "Kirish"
            : lang === "ru"
              ? "Создать аккаунт"
              : "Akkaunt yaratish"}
        </button>
        <button
          type="button"
          onClick={google}
          disabled={isSubmitting}
          className="mt-3 w-full rounded-xl border py-3 font-bold dark:border-slate-700 disabled:opacity-60"
        >
          G&nbsp;{" "}
          {lang === "ru" ? "Продолжить с Google" : "Google bilan davom etish"}
        </button>
        <button
          type="button"
          onClick={() => {
            setError("");
            setMode(mode === "login" ? "register" : "login");
          }}
          className="mt-4 w-full text-sm text-brand-600"
        >
          {mode === "login"
            ? lang === "ru"
              ? "Нет аккаунта? Регистрация"
              : "Akkaunt yo‘qmi? Ro‘yxatdan o‘ting"
            : lang === "ru"
              ? "Уже есть аккаунт? Войти"
              : "Akkaunt bormi? Kiring"}
        </button>
      </form>
    </section>
  );
}
function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={(className || "") + " block text-sm"}>
      {label}
      <span className="mt-1 block [&_input]:w-full [&_input]:rounded-xl [&_input]:border [&_input]:bg-transparent [&_input]:p-3 dark:[&_input]:border-slate-700">
        {children}
      </span>
    </label>
  );
}
