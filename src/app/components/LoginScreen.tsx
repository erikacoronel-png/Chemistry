import { Atom, FlaskConical } from "lucide-react";

// ─── Pink "G" mark — mismo formato que el logo de Google pero en tonos rosados ──

function ChemistryGoogleMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      aria-hidden
      className="flex-shrink-0"
    >
      <path
        fill="#e0457b"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#f06292"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#f48fb1"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#ce5a8e"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="min-h-screen bg-background font-[Nunito,sans-serif] flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Decorative stars */}
      <span className="absolute top-[12%] left-[10%] text-pink-300 text-2xl opacity-60 animate-pulse">
        ✦
      </span>
      <span className="absolute top-[20%] right-[14%] text-rose-300 text-lg opacity-50 animate-pulse">
        ✧
      </span>
      <span className="absolute bottom-[18%] left-[16%] text-pink-300 text-xl opacity-50 animate-pulse">
        ✧
      </span>
      <span className="absolute bottom-[24%] right-[12%] text-rose-300 text-2xl opacity-60 animate-pulse">
        ✦
      </span>

      {/* Logo */}
      <div className="relative mb-6">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-300 via-rose-400 to-pink-600 flex items-center justify-center shadow-2xl shadow-pink-200">
          <Atom size={38} className="text-white" />
        </div>
        <span className="absolute -top-2 -right-2 text-xl text-pink-400">✦</span>
      </div>

      <h1 className="font-[DM_Serif_Display,serif] text-4xl font-bold text-foreground mb-2 text-balance text-center">
        Bienvenida a <span className="text-primary">Chemistry</span>
      </h1>
      <p className="text-muted-foreground text-base max-w-sm text-center mb-8 text-pretty">
        Inicia sesión para chatear con tu profesor experto en química Ph.D. ✦
      </p>

      {/* Card */}
      <div className="w-full max-w-sm bg-white border border-pink-100 rounded-3xl shadow-xl shadow-pink-100 p-7 flex flex-col gap-3">
        {/* Botón social — mismo formato que "Iniciar sesión con Google", tematizado en rosa */}
        <button
          onClick={onLogin}
          className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white border-2 border-pink-200 text-foreground font-bold text-sm shadow-sm hover:bg-pink-50 hover:border-primary hover:shadow-md hover:shadow-pink-100 transition-all"
        >
          <ChemistryGoogleMark />
          Continuar con Google
        </button>

        <div className="flex items-center gap-3 my-1">
          <span className="flex-1 h-px bg-pink-100" />
          <span className="text-xs text-muted-foreground font-semibold">o</span>
          <span className="flex-1 h-px bg-pink-100" />
        </div>

        <button
          onClick={onLogin}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-br from-pink-400 to-rose-500 text-white font-bold text-sm shadow-md hover:shadow-pink-200 hover:scale-[1.02] transition-all"
        >
          <FlaskConical size={16} />
          Entrar como invitada
        </button>
      </div>

      <p className="text-xs text-muted-foreground mt-6 text-center max-w-xs text-pretty">
        Al continuar aceptas chatear con IA gratuita (Pollinations.ai) ✦
      </p>
    </div>
  );
}
