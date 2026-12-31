> [!definicao]
>
> ***Feature flag*** é um **se** no código cuja resposta vem de fora: "a função nova está ligada?". Muda-se a resposta em um painel, sem publicar de novo. Usada para desligar algo em emergência, ela se chama ***kill switch***.

> [!analogia] O registro de água
>
> Estourou um cano na cozinha. Quem tem **registro por cômodo** fecha o da cozinha e continua tomando banho. Quem só tem o da rua fica sem água na casa toda. E ninguém precisa quebrar a parede para fechar um registro.

```animacao
registro-de-agua-arq
```

## O interruptor

```js flags.mjs
import fs from "node:fs";

// o que vale se o painel estiver fora do ar: escrito no código, pensado com calma
const PADRAO = { cupons: false, avaliacoes: true, "calculo-novo": false };

export function ligada(nome) {
  if (!(nome in PADRAO)) throw new Error(`flag desconhecida: ${nome}`); // pega erro de digitação
  try { return JSON.parse(fs.readFileSync("painel.json", "utf8"))[nome] ?? PADRAO[nome]; }
  catch { return PADRAO[nome]; }
}
```

```js loja.mjs
import fs from "node:fs";
import { ligada } from "./flags.mjs";
const pagina = () => ["cardápio", ligada("avaliacoes") && "avaliações", ligada("cupons") && "cupons"].filter(Boolean).join(" + ");
const painel = (x) => fs.writeFileSync("painel.json", x);

painel('{ "cupons": true }');                       console.log("tudo ligado:       ", pagina());
painel('{ "cupons": true, "avaliacoes": false }');  console.log("avaliações caíram: ", pagina());
painel("<html>erro 502</html>");                     console.log("painel quebrado:   ", pagina());
try { ligada("cupom"); } catch (e) { console.log("digitei errado:    ", e.message); }
```

O resultado:

```text saída
tudo ligado:        cardápio + avaliações + cupons
avaliações caíram:  cardápio + cupons
painel quebrado:    cardápio + avaliações
digitei errado:     flag desconhecida: cupom
```

O programa rodou **o tempo todo**, sem reiniciar. E, com o painel quebrado, a loja seguiu com o padrão.

O arquivo aqui faz o papel do painel. Em um sistema de verdade, a biblioteca guarda uma cópia na memória e atualiza de tempos em tempos, para não ler nada a cada pedido.

## Quatro usos, quatro prazos de vida

| Tipo | Para quê | Vive quanto |
| --- | --- | --- |
| Lançamento | Ligar aos poucos | Dias ou semanas |
| Emergência | Desligar o que pesa | Para sempre, com teste |
| Experimento | Comparar A e B | Até ter resposta |
| Permissão | Função do plano pago | Para sempre |

Este módulo cuida da segunda linha. O artigo [Feature flags](/conceitos/feature-flags) mostra as outras.

## O que merece um interruptor

```ramos
Preciso conseguir desligar isto em 10 segundos?
Chama um serviço de fora -> Sim
Usa consulta pesada -> Sim
Acabou de ser lançado -> Sim, por algumas semanas
É o coração da venda -> Não adianta: desligar é parar a loja
```

## O dia do uso

**Emergência com e sem interruptor**

```fluxo
12h01: as avaliações deixam o banco lento
Com: 12h03, alguém desliga avaliações, e o banco respira
Sem: alguém escreve a correção, espera os testes e publica
12h40: a versão nova entra no ar
```

> [!sim] Aperte de vez em quando
>
> Interruptor nunca testado pode estar com o fio solto. Desligue cada um em um dia calmo e veja se a página fica bem.

> [!nao] Flag que ninguém remove
>
> Cada uma dobra os caminhos do código. Com dez flags, são 1.024 combinações, e ninguém testou todas. Anote dono e data de validade na criação.

> [!atencao] Quem apertou?
>
> Mudar uma flag é mudar a produção. Guarde quem, quando e por quê, e mostre isso no mesmo lugar em que aparecem os deploys.
