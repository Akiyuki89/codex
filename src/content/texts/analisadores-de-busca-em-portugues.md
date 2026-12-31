> [!definicao]
>
> O **analisador** é quem transforma o texto em **pedaços de busca**. Ele separa as palavras, passa para minúsculas e pode cortar plurais, acentos e palavras como "de" e "para".

> [!analogia] Preparar legumes
>
> Antes da sopa, você lava, descasca e corta. O que vai para a panela não é a cenoura da feira: são **rodelas iguais**. Se você preparar a **pergunta** do mesmo jeito, as rodelas combinam.

```animacao
preparar-legumes-mongodb
```

## Três preparos

```js mongosh
db.p.insertMany([{ _id: 1, t: "Canecas de cerâmica" }, { _id: 2, t: "Caneca para café" }, { _id: 3, t: "Pão francês" }]).acknowledged
const semAcento = {
  name: "ptSemAcento",
  tokenizer: { type: "standard" },
  tokenFilters: [
    { type: "lowercase" },
    { type: "stopword", tokens: ["de", "da", "do", "para", "com", "e", "a", "o"] },
    { type: "asciiFolding" },
    { type: "snowballStemming", stemmerName: "portuguese" }
  ]
};
db.p.createSearchIndex("padrao", { mappings: { fields: { t: { type: "string" } } } })
db.p.createSearchIndex("pt", { mappings: { fields: { t: { type: "string", analyzer: "lucene.portuguese" } } } })
db.p.createSearchIndex("nosso", { analyzers: [semAcento], mappings: { fields: { t: { type: "string", analyzer: "ptSemAcento" } } } })
```

O resultado:

```text resposta
true
padrao
pt
nosso
```

```js mongosh
const achar = (q) => Object.fromEntries(["padrao", "pt", "nosso"].map((index) => [index, db.p.aggregate([{ $search: { index, text: { query: q, path: "t" } } }]).toArray().map((x) => x._id).sort().join(" e ") || "nada"]));
["caneca", "ceramica", "pao frances", "cafés"].map((q) => ({ busca: q, ...achar(q) }))
```

O resultado:

```text resposta
[
  { busca: 'caneca', padrao: '2', pt: '1 e 2', nosso: '1 e 2' },
  { busca: 'ceramica', padrao: 'nada', pt: '1', nosso: '1' },
  { busca: 'pao frances', padrao: 'nada', pt: 'nada', nosso: '3' },
  { busca: 'cafés', padrao: 'nada', pt: '2', nosso: '2' }
]
```

- **O padrão** só acha a palavra igual.
- **O de português** entende o plural, mas depende do acento.
- **O nosso** entende os dois.

## O caminho de um texto

**"Canecas de Cerâmica" no nosso analisador**

```fluxo
Separa: Canecas, de, Cerâmica -> Minúsculas -> Tira "de" -> Tira o acento: ceramica -> Corta o final
```

A ordem importa. O corte do final usa os acentos para decidir. Se você os tirar antes, ele corta pior.

## Qual escolher

| Analisador | Bom para |
| --- | --- |
| `lucene.standard` (padrão) | Nomes de pessoas e marcas |
| `lucene.portuguese` | Textos bem escritos em português |
| `lucene.brazilian` | O mesmo, com outras regras de corte. Teste com os seus textos |
| `lucene.keyword` | Códigos: guarda o texto inteiro, sem cortar |
| Um seu | Barra de busca, em que ninguém põe acento |

## O mesmo campo, de dois jeitos

Dá para guardar um campo com vários preparos (`multi`) e buscar nos dois, dando mais nota para o exato. "Coco" e "cocô" são separados pelo exato, e a pessoa sem acento ainda acha.

> [!nao] Trocar o analisador e nada mudar
>
> O índice precisa ser refeito, e isso leva um tempo. Enquanto isso, o **antigo** responde. Veja o `status` com `getSearchIndexes()` antes de concluir que não funcionou.

> [!atencao] Sinônimos
>
> "Celular" e "smartphone" não se resolvem com corte de palavras. O índice aceita uma coleção de **sinônimos** (`synonyms`), que você edita como qualquer outra.
