export const LIMITE = 5;
export const JANELA = 180; // em segundos

/**
 * Conta tentativas de login por endereço IP na memória do servidor.
 * Ela cobre os segundos que o limite da Netlify leva para começar a valer.
 */
export function criarContador(limite = LIMITE, janela = JANELA * 1000) {
  const tentativas = new Map<string, { total: number; ate: number }>();
  return {
    /** Segundos que faltam para tentar de novo, ou zero. */
    espera(ip: string, agora: number): number {
      const registro = tentativas.get(ip);
      if (!registro || registro.ate <= agora) return 0;
      return registro.total >= limite ? Math.ceil((registro.ate - agora) / 1000) : 0;
    },
    contar(ip: string, agora: number) {
      if (tentativas.size > 5000) for (const [chave, { ate }] of tentativas) if (ate <= agora) tentativas.delete(chave);
      const registro = tentativas.get(ip);
      if (!registro || registro.ate <= agora) tentativas.set(ip, { total: 1, ate: agora + janela });
      else registro.total++;
    },
    zerar: (ip: string) => void tentativas.delete(ip),
  };
}
