import { useNavigate } from "@/hooks/useNavigate";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-6 text-center">
      <p className="text-8xl font-black text-[#F5B700]" style={{ fontFamily: "Bebas Neue, sans-serif" }}>404</p>
      <p className="text-white font-bold text-xl">Página não encontrada</p>
      <p className="text-gray-500 text-sm">Esta rota não existe no Ironpress Gold.</p>
      <button className="btn-gold px-6 py-3 text-sm font-bold" onClick={() => navigate("/")}>
        Voltar ao Dashboard
      </button>
    </div>
  );
}
