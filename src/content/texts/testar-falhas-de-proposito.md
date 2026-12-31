> [!definicao]
>
> **Testar falhas de propósito** é provocar um problema controlado (uma peça lenta, um servidor desligado) e comparar o que aconteceu com o que se esperava. Em inglês, *chaos engineering*, a **engenharia do caos**.

> [!analogia] O treino de incêndio
>
> A sirene toca em uma terça à tarde, com sol. Todos descem a escada, e alguém descobre que a **porta do térreo está trancada**. Ninguém se machucou, e no dia seguinte há uma chave. Imagine descobrir isso com fumaça.

```animacao
treino-de-incendio-arq
```

## O método

**Um experimento em cinco passos**

```fluxo
Escolha um número que diz se está tudo bem: pedidos fechados por minuto
Escreva o palpite: se as avaliações caírem, ele não muda
Quebre só aquilo, por pouco tempo
Compare o número com o palpite
Errou? Ótimo: conserte e repita
```

O passo que mais se pula é o segundo. Sem palpite escrito, qualquer resultado parece normal.

## Um quebrador de brinquedo

Uma função que envolve qualquer chamada e a estraga de vez em quando:

```js caos.mjs
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
export const estraga = (acao, { erro = 0, atrasoMs = 0 }, sorteio) => async () => {
  if (atrasoMs) await dorme(atrasoMs);
  if (sorteio() < erro) throw new Error("falha provocada");
  return acao();
};
```

E o palpite: "com as avaliações ruins, **todas** as páginas continuam abrindo em menos de 100 ms".

```js experimento.mjs
import { estraga } from "./caos.mjs";
let s = 5; const sorteio = () => (s = (s * 48271) % 2147483647) / 2147483647;
const avaliacoes = async () => "4,8 estrelas";
const comPrazo = (p, ms) => { let t; return Promise.race([p, new Promise((_, n) => { t = setTimeout(() => n(new Error("prazo")), ms); })]).finally(() => clearTimeout(t)); };

async function pagina(busca, protegida) {
  const inicio = performance.now();
  try { await (protegida ? comPrazo(busca(), 50).catch(() => null) : busca()); }
  catch { return { abriu: false }; }
  return { abriu: true, rapida: performance.now() - inicio < 100 };
}
async function mede(nome, falha, protegida) {
  const busca = estraga(avaliacoes, falha, sorteio);
  const r = await Promise.all(Array.from({ length: 200 }, () => pagina(busca, protegida)));
  console.log(nome.padEnd(34), `abriram ${r.filter((x) => x.abriu).length}/200, rápidas ${r.filter((x) => x.rapida).length}`);
}
await mede("30% de erro, sem proteção", { erro: 0.3 }, false);
await mede("300 ms de atraso, sem proteção", { atrasoMs: 300 }, false);
await mede("30% de erro, com prazo e plano B", { erro: 0.3 }, true);
await mede("300 ms de atraso, com os dois", { atrasoMs: 300 }, true);
```

O resultado:

```text saída
30% de erro, sem proteção          abriram 145/200, rápidas 145
300 ms de atraso, sem proteção     abriram 200/200, rápidas 0
30% de erro, com prazo e plano B   abriram 200/200, rápidas 200
300 ms de atraso, com os dois      abriram 200/200, rápidas 200
```

O palpite só é verdade nas duas últimas linhas. Agora ele deixou de ser palpite.

## O que quebrar primeiro

| Experimento | O que costuma revelar |
| --- | --- |
| Deixar um serviço **lento** | Falta de prazo |
| Desligar um enfeite | Página que depende dele |
| Desligar uma cópia | Desligamento mal feito |
| Trocar a cópia principal do banco | Conexões que não voltam |
| Encher o disco de um servidor de teste | Alarme que não existe |

Comece pela lentidão. Quase todo mundo testa a queda, e quase ninguém testa o devagar.

## Em produção?

```ramos
Já posso quebrar em produção?
Ainda não testei no ambiente de teste -> Não
Não tenho um número que avisa na hora -> Não
Não sei parar em segundos -> Não
Tenho os três, e todos foram avisados -> Sim: com 1% das pessoas, em horário comercial
```

Horário comercial, sim. O pior momento para uma surpresa é a madrugada de sábado, com uma pessoa só acordada.

> [!sim] O dia do jogo
>
> Uma vez por trimestre, reúna a equipe por duas horas. Uma pessoa quebra algo, as outras descobrem o quê só pelos painéis. Ensina mais que qualquer documento.

> [!nao] Caos em sistema dos outros
>
> Quebre só o que é **seu**, com autorização de quem responde por ele, e avise quem depende.

> [!atencao] Os achados valem se viram conserto
>
> Um experimento que achou três problemas e não gerou nenhuma tarefa foi teatro. O artigo [Chaos engineering](/conceitos/chaos-engineering) segue adiante.
