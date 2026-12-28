> [!definicao]
>
> Uma esteira gasta duas moedas: a **espera** de quem abriu a mudança e os **minutos** das máquinas. Dividir o trabalho troca a segunda pela primeira. Pular o que não mudou economiza **as duas**.

> [!analogia] O eletricista e a hora cheia
>
> O eletricista cobra por hora, e hora começada é hora cheia. Um só, trabalhando 3h10, cobra quatro. Quatro eletricistas terminam em uma hora, e cada um **também cobra o deslocamento**. Você acende a luz mais cedo e paga um pouco mais. Chamar dez para trocar uma lâmpada é jogar dinheiro fora.

```animacao
eletricista-e-hora-cheia-gha
```

## O medidor

```js medir/estrategias.mjs
// Compara três jeitos de testar, em três mudanças. O tempo é medido; o preço é conta.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { afetados, donoDe, planejar } from "../.github/actions/planejar/plano.mjs";

const ler = (f) => JSON.parse(readFileSync(f, "utf8"));
const projetos = ler("projetos.json"), duracoes = ler("duracoes.json"), provas = Object.keys(duracoes);
const VAGAS = 4;
// Para a conta: um segundo daqui vale um minuto lá, e cada máquina gasta 20 s para ligar e baixar o código.
const PREPARO = 20 / 60, PRECO = 0.006;

const rodar = (arquivos) => new Promise((pronto) =>
  spawn("node", ["--test", "--test-concurrency=1", ...arquivos], { stdio: "ignore" }).on("close", pronto));

async function medir(partes) {
  const fila = [...partes], minutos = [];
  const inicio = performance.now();
  await Promise.all(Array.from({ length: VAGAS }, async () => {
    for (let p; (p = fila.shift()); ) {
      const t = performance.now();
      if (await rodar(p)) throw new Error("teste falhou");
      minutos.push(Math.ceil(PREPARO + (performance.now() - t) / 1000)); // cada máquina arredonda para cima
    }
  }));
  const pagos = minutos.reduce((a, b) => a + b, 0);
  return { espera: `${((performance.now() - inicio) / 1000).toFixed(1)} s`, máquinas: partes.length, "minutos pagos": pagos, dólares: (pagos * PRECO).toFixed(3) };
}
const porProjeto = (lista) => lista.map((p) => provas.filter((t) => donoDe(projetos, t) === p));
const linhas = [];
for (const [mudança, mudou] of Object.entries({
  "o painel": ["painel/painel.mjs"],
  "o calendário": ["pacotes/calendario/calendario.mjs"],
  "tudo": ["package.json"],
})) {
  linhas.push({ mudança, jeito: "uma máquina, tudo", ...(await medir([provas])) });
  linhas.push({ mudança, jeito: "uma por projeto atingido", ...(await medir(porProjeto(afetados(projetos, mudou)))) });
  linhas.push({ mudança, jeito: "matriz calculada", ...(await medir(planejar({ projetos, mudou, provas, duracoes, alvo: 4 }).testar.map((p) => p.arquivos))) });
}
console.table(linhas);
```

A **espera** é medida: os testes rodam de verdade, com quatro vagas. Os **minutos e dólares são conta**, e a conta tem três suposições escritas no programa:

- um segundo do nosso teste vale um minuto do seu, para sair da escala de brinquedo;
- cada máquina gasta 20 segundos para ligar e baixar o código, um palpite que você deve trocar pelo seu número;
- a máquina Linux comum custa 0,006 dólar por minuto, o preço oficial em dezembro de 2026, com cada *job* arredondado para cima.

```bash
npm run medir
```

```text
┌─────────┬────────────────┬────────────────────────────┬──────────┬──────────┬───────────────┬─────────┐
│ (index) │ mudança        │ jeito                      │ espera   │ máquinas │ minutos pagos │ dólares │
├─────────┼────────────────┼────────────────────────────┼──────────┼──────────┼───────────────┼─────────┤
│ 0       │ 'o painel'     │ 'uma máquina, tudo'        │ '13.2 s' │ 1        │ 14            │ '0.084' │
│ 1       │ 'o painel'     │ 'uma por projeto atingido' │ '0.1 s'  │ 1        │ 1             │ '0.006' │
│ 2       │ 'o painel'     │ 'matriz calculada'         │ '0.1 s'  │ 1        │ 1             │ '0.006' │
│ 3       │ 'o calendário' │ 'uma máquina, tudo'        │ '12.8 s' │ 1        │ 14            │ '0.084' │
│ 4       │ 'o calendário' │ 'uma por projeto atingido' │ '13.6 s' │ 4        │ 17            │ '0.102' │
│ 5       │ 'o calendário' │ 'matriz calculada'         │ '4.5 s'  │ 4        │ 20            │ '0.120' │
│ 6       │ 'tudo'         │ 'uma máquina, tudo'        │ '13.0 s' │ 1        │ 14            │ '0.084' │
│ 7       │ 'tudo'         │ 'uma por projeto atingido' │ '12.6 s' │ 6        │ 18            │ '0.108' │
│ 8       │ 'tudo'         │ 'matriz calculada'         │ '4.5 s'  │ 4        │ 20            │ '0.120' │
└─────────┴────────────────┴────────────────────────────┴──────────┴──────────┴───────────────┴─────────┘
```

Uma de três rodadas, num computador de 16 processadores lógicos, com Node.js 26. Nas outras, a matriz do calendário ficou entre 4,1 e 4,5 segundos.

## Três lições

**1. Não testar ganha de testar depressa.** No painel, a espera caiu de 13,2 para 0,1, e o custo caiu junto. Nenhuma divisão chega perto disso.

**2. Uma máquina por projeto é uma ilusão comum.** São quatro máquinas, e a espera nem mudou. As regas têm quase todo o trabalho, então três máquinas terminam logo e assistem à quarta. A divisão precisa seguir a **duração**, e não a organização das pastas.

**3. A pressa custou 6 minutos de máquina.** De 14 para 20. Pagam-se quase 4 centavos de dólar para uma pessoa esperar 4 minutos e meio, e não 13. Quase sempre compensa. É uma escolha, e agora você sabe o preço.

## Quantas partes?

O `alvo` da ação responde. Ele diz quanto cada parte deve durar:

| Alvo | Efeito |
| --- | --- |
| Curto demais | Muitas máquinas, cada uma paga o próprio deslocamento |
| Longo demais | Poucas máquinas, todos esperam |
| Bom ponto de partida | Partes que duram de 5 a 10 vezes o tempo de preparo |

E há um piso: nenhuma divisão baixa do **teste mais longo**. O da horta norte leva 3,4 segundos sozinho. Para descer dali, é preciso quebrar aquele arquivo em dois.

> [!nao] Matriz para tudo
>
> Vinte partes de 10 segundos pagam vinte minutos para fazer três de trabalho. O relógio na tela fica bonito, e a fatura e a fila de máquinas crescem para o time inteiro.

> [!atencao] Repositório público não paga
>
> Nas máquinas comuns do GitHub, projeto público roda de graça, e o limite passa a ser quantas máquinas funcionam juntas. No privado, há uma cota mensal por plano, e o preço começa depois dela. Os valores mudam: confira a página de preços antes de fazer a sua conta.
