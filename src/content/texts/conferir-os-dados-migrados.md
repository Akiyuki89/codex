> [!definicao]
>
> **Conferir** é provar, com números, que o novo tem o mesmo que o antigo: a mesma quantidade, os mesmos valores e as mesmas ligações.

> [!analogia] A mudança de casa
>
> Saíram 80 caixas, chegaram 80. Tudo certo? Uma delas veio **trocada** com a do vizinho. Contar caixas não mostra isso. Pesar cada uma mostra: a caixa 47 saiu com 12 quilos e chegou com 3. Você abre só ela.

```animacao
pesar-as-caixas-arq
```

## Pesar por faixa

```js pesa.mjs
import { createHash } from "node:crypto";
const antigo = new Map(Array.from({ length: 100_000 }, (_, i) => [i, `cliente ${i}`]));
const novo = new Map(antigo);
novo.set(47_113, "cliente 47131");                 // alguém trocou dois dígitos
novo.delete(80_002); novo.set(100_000, "intruso"); // um a menos e um a mais: a contagem empata

let lidas = 0;
function peso(m, de, ate) { const h = createHash("sha256"); for (let i = de; i < ate; i++) { h.update(`${i}=${m.get(i) ?? "-"};`); lidas++; } return h.digest("hex"); }
function procura(de, ate) {
  if (peso(antigo, de, ate) === peso(novo, de, ate)) return [];
  if (ate - de === 1) return [de];
  const passo = Math.ceil((ate - de) / 10), achados = [];
  for (let i = de; i < ate; i += passo) achados.push(...procura(i, Math.min(i + passo, ate)));
  return achados;
}
console.log("contagem: ", antigo.size, novo.size, "-> parece perfeito");
const erradas = procura(0, 100_010);
for (const i of erradas) console.log(`linha ${i}: antigo "${antigo.get(i) ?? "não tem"}", novo "${novo.get(i) ?? "não tem"}"`);
```

O resultado:

```text saída
contagem:  100000 100000 -> parece perfeito
linha 47113: antigo "cliente 47113", novo "cliente 47131"
linha 80002: antigo "cliente 80002", novo "não tem"
linha 100000: antigo "não tem", novo "intruso"
```

A contagem jurava que estava tudo bem. Os pesos levaram direto às três linhas.

Entre dois bancos, cada lado calcula o peso **dentro de casa**, e pela rede só viajam os resumos.

## Da mais barata à mais cara

| Conferência | Pega |
| --- | --- |
| Contar linhas | Lote que faltou |
| Somar valores por mês | Arredondamento, moeda |
| Menor e maior data | Fuso horário trocado |
| Contar vazios por coluna | Campo não copiado |
| Peso por faixa | Qualquer diferença |
| Abrir 50 fichas com quem usa | O que nenhum número mostra |

Faça **todas**. As quatro primeiras custam minutos.

## As diferenças de sempre

```ramos
A linha não bate. Por quê?
Três horas de diferença -> Fuso horário
"João" virou "JoÃ£o" -> Codificação dos acentos
Um centavo -> Arredondamento, ou dinheiro guardado com vírgula flutuante
Espaço sobrando no fim -> O tipo da coluna antiga completava com espaços
Vazio de um lado, texto vazio do outro -> Decida uma regra e aplique antes de comparar
```

## Enquanto a loja vende

O banco muda durante a conferência. Uma diferença de dois segundos atrás é só atraso:

**Conferir com a loja aberta**

```fluxo
Compare e guarde as chaves que não bateram
Espere alguns minutos
Compare de novo só essas
As que ainda discordam são problemas de verdade
```

> [!sim] Combine o "bom o bastante" antes
>
> "Zero diferença em pagamento; até 1 em 100 mil em histórico de busca". Decidido depois, o número vira o que der.

> [!nao] Corrigir na mão e seguir
>
> Consertar 40 linhas no novo sem achar a causa garante mais 40 na semana que vem. Ache a causa, corrija o programa, copie de novo.

> [!atencao] Continue conferindo
>
> Deixe a comparação rodando até o antigo ser desligado. É a mesma [reconciliação](/conceitos/reconciliacao-entre-sistemas) do dia a dia.
