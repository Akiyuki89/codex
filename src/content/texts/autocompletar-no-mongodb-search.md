> [!definicao]
>
> O tipo **`autocomplete`** guarda no índice os **começos** de cada palavra: "ca", "can", "cane"... Assim, achar por um pedaço é tão rápido quanto achar a palavra toda.

> [!analogia] Balconista que conhece a freguesia
>
> Você entra e diz "me vê um **can**...", e ele já aponta: "caneca ou canela?". Ele não espera a frase terminar, e não precisa: **já sabe** o que começa assim.

```animacao
balconista-atento-mongodb
```

## O índice

```js mongosh
db.produtos.insertMany(["Caneca azul", "Canela em pó", "Café torrado", "Açúcar mascavo", "Porta-canetas"].map((nome) => ({ nome }))).acknowledged
db.produtos.createSearchIndex("default", { mappings: { fields: {
  nome: { type: "autocomplete", tokenization: "edgeGram", minGrams: 2, maxGrams: 12, foldDiacritics: true }
} } })
```

O resultado:

```text resposta
true
default
```

## Digitando

```js mongosh
const sugerir = (q, extra = {}) => db.produtos.aggregate([
  { $search: { autocomplete: { query: q, path: "nome", ...extra } } }, { $limit: 5 }
]).toArray().map((p) => p.nome).sort();
sugerir("ca")
sugerir("cane")
sugerir("acu")
sugerir("caneta azul")
sugerir("canea", { fuzzy: { maxEdits: 1, prefixLength: 2 } })
```

O resultado:

```text resposta
[ 'Café torrado', 'Caneca azul', 'Canela em pó', 'Porta-canetas' ]
[ 'Caneca azul', 'Canela em pó', 'Porta-canetas' ]
[ 'Açúcar mascavo' ]
[ 'Caneca azul', 'Porta-canetas' ]
[ 'Caneca azul', 'Canela em pó', 'Porta-canetas' ]
```

"acu" achou "Açúcar", por causa do `foldDiacritics`. E a última perdoou uma letra errada, desde que as **duas primeiras** estejam certas: sem isso, viria de tudo.

## As opções

| Opção | O que faz |
| --- | --- |
| `edgeGram` | Começos das palavras. É o que você quer quase sempre |
| `nGram` | Pedaços de qualquer lugar: "ete" acha "canetas". Índice bem maior |
| `minGrams` | A partir de quantas letras funciona |
| `maxGrams` | Até quantas letras são guardadas |

Com `maxGrams: 12`, o índice só tem os 12 primeiros caracteres. Aumentar melhora o fim das palavras longas e **incha** o índice.

## Na tela

```js trecho
let espera;
campo.addEventListener("input", () => {
  clearTimeout(espera);
  espera = setTimeout(async () => {
    if (campo.value.length < 2) return limpar();
    mostrar(await (await fetch(`/api/sugestoes?q=${encodeURIComponent(campo.value)}`)).json());
  }, 200);
});
```

A pausa de 200 ms evita uma busca **por tecla**. Quem digita "caneca" faria seis; com a pausa, faz uma ou duas.

```ramos
O que sugerir?
Loja -> Nomes de produtos, com os mais vendidos primeiro
Busca geral -> Buscas que outras pessoas já fizeram e deram resultado
Endereços -> Um serviço próprio de endereços
```

> [!nao] Usar só o `autocomplete` na busca final
>
> Ele foi feito para sugestões. Ao apertar Enter, use o tipo `string`, com o [analisador de português](/conceitos/analisadores-de-busca-em-portugues), que entende plurais. Um campo pode ter os **dois** tipos: passe uma lista em `fields.nome`.

> [!atencao] As melhores primeiro
>
> Combine com um campo de popularidade: em `compound`, ponha o `autocomplete` em `must` e um `should` com `near` no número de vendas.
