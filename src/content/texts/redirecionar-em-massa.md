> [!definicao]
>
> **Bulk Redirects** são redirecionamentos escritos em uma **lista**: um endereço velho e um novo por linha. Servem para **migrações**, quando cada página foi para um lugar diferente.

> [!analogia] A lista de novos ramais
>
> A empresa mudou de prédio e todos trocaram de ramal. A telefonista não decora uma regra: ela tem uma **folha com duas colunas**, ramal antigo e ramal novo. Procura, acha, transfere.

```animacao
folha-de-ramais-cloudflare
```

## Regra ou lista?

| Situação | Use |
| --- | --- |
| Tudo de `/blog/` foi para `/noticias/`, com o mesmo final | [Redirect Rule](/conceitos/redirecionamentos-na-cloudflare) com asterisco |
| Cada uma de 800 páginas foi para um lugar diferente | Lista |
| O destino depende do país ou do aparelho | Redirect Rule |
| Precisa de conta ou de lógica | [Snippet](/conceitos/snippets-da-cloudflare) |

Uma lista não aceita asterisco nem expressão regular. Em troca, cabe muita coisa. Os limites são da **conta**, em dezembro de 2026:

| | Free | Pro | Business | Enterprise |
| --- | --- | --- | --- | --- |
| Pares de endereços | 10.000 | 25.000 | 50.000 | 1.000.000 |
| Listas | 5 | 5 | 5 | 25 |
| Regras | 15 | 15 | 15 | 50 |

## O arquivo

O painel importa um CSV, sem linha de título. Só as duas primeiras colunas são obrigatórias:

```text a ordem das colunas
ORIGEM,DESTINO,CÓDIGO,MANTER_QUERY,SUBDOMÍNIOS,SUBPASTAS,MANTER_O_RESTO
```

Sem código, vale `301`. As outras quatro são `TRUE` ou `FALSE` e começam em `FALSE`. A origem pode vir sem `https://`, e aí vale para os dois. Ela **não pode** ter "?".

## Conferindo antes de importar

Uma lista grande esconde erros que ninguém vê a olho: endereço repetido, corrente e volta em círculo. Este programa acha os três:

```text lista.csv
exemplo.com.br/quem-somos,https://exemplo.com.br/sobre
exemplo.com.br/fale,https://exemplo.com.br/contato
exemplo.com.br/contato,https://exemplo.com.br/atendimento
exemplo.com.br/a,https://exemplo.com.br/b
exemplo.com.br/b,https://exemplo.com.br/a
exemplo.com.br/fale,https://exemplo.com.br/ajuda
exemplo.com.br/busca?q=bolo,https://exemplo.com.br/receitas
```

```js conferir.mjs
import { readFileSync } from "node:fs";
const limpar = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");
const mapa = new Map();

for (const [i, linha] of readFileSync("lista.csv", "utf8").trim().split("\n").entries()) {
  const [de, para] = linha.split(",").map(limpar);
  if (de.includes("?")) { console.log(`linha ${i + 1}: origem com "?" não é aceita`); continue; }
  if (mapa.has(de)) { console.log(`linha ${i + 1}: ${de} já apareceu antes`); continue; }
  mapa.set(de, para);
}

for (const [de] of mapa) {
  const caminho = [de];
  while (mapa.has(caminho.at(-1)) && caminho.length < 10) {
    caminho.push(mapa.get(caminho.at(-1)));
    if (caminho.at(-1) === de) break;
  }
  if (caminho.at(-1) === de) console.log("círculo: ", caminho.join(" > "));
  else if (caminho.length > 2) console.log("corrente:", caminho.join(" > "));
}
```

O resultado:

```text saída
linha 6: exemplo.com.br/fale já apareceu antes
linha 7: origem com "?" não é aceita
corrente: exemplo.com.br/fale > exemplo.com.br/contato > exemplo.com.br/atendimento
círculo:  exemplo.com.br/a > exemplo.com.br/b > exemplo.com.br/a
círculo:  exemplo.com.br/b > exemplo.com.br/a > exemplo.com.br/b
```

A **corrente** funciona, mas gasta uma viagem a mais: aponte `/fale` direto para `/atendimento`. O **círculo** é um site fora do ar, como em [loop de redirecionamento](/conceitos/loop-de-redirecionamento).

## Subindo a lista

Pela documentação, são **dois** passos, e muita gente para no primeiro:

**Da planilha ao ar**

```fluxo
Na conta, abra Bulk redirects e crie uma Bulk Redirect List
Importe o CSV e confira os pares na tela
Siga para Continue to Redirect Rules
Crie uma Bulk Redirect Rule que ligue a lista
Teste alguns endereços com curl
```

A lista sozinha não faz nada. É a **regra** que a liga. Importar de novo **acrescenta e atualiza**; não apaga o que saiu da planilha.

## Uma linha por pasta

Se uma pasta inteira mudou com o mesmo final, uma linha só resolve, com **subpastas** e **manter o resto** ligados:

```text uma pasta inteira
exemplo.com.br/loja/,https://loja.exemplo.com.br/,301,TRUE,FALSE,TRUE,TRUE
```

Assim `/loja/bolos/42` vai para `loja.exemplo.com.br/bolos/42`.

> [!nao] Mandar tudo para a página inicial
>
> Em migração, dá vontade de apontar as 800 páginas para a capa. A pessoa procurava uma receita e caiu na capa: ela vai embora, e os buscadores tratam isso como página que sumiu. Aponte para o conteúdo equivalente ou deixe responder 404.

> [!atencao] Descubra quais endereços importam
>
> Não precisa mapear tudo. Pegue os endereços com visitas no último ano e os que têm links de outros sites. O resto pode acabar em uma boa página de erro.
