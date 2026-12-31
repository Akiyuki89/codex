> [!definicao]
>
> Um modelo não conhece a política de troca da sua loja. Ele chuta. **RAG** (*retrieval-augmented generation*) resolve em dois passos: **procurar** nos seus documentos o trecho certo e **entregar o trecho** ao modelo com a ordem "responda só com isto". O **AI Search** é o serviço da Cloudflare que faz a parte da procura, da leitura dos arquivos à lista de trechos.

> [!analogia] A prova com consulta
>
> Um aluno sem livro, com vergonha de deixar em branco, inventa. Com o livro aberto **na página certa**, ele responde e ainda anota "página 42". Se der a página errada, ele erra com toda a segurança. A nota depende de quem abriu o livro.

```animacao
prova-com-consulta-cloudflare
```

## O caminho

**Da pergunta à resposta**

```fluxo
A pessoa pergunta: "posso trocar depois de usar?"
A busca acha os três trechos mais próximos
O código monta a instrução com os trechos
O modelo responde e cita os trechos
A tela mostra a resposta e os links
```

## Em miniatura

Uma busca por palavras, sem IA, já mostra a diferença:

```js rag.mjs
const documentos = {
  "trocas.md": "Aceitamos troca em até 30 dias, com a etiqueta. Produto usado não tem troca.",
  "frete.md": "O frete é grátis acima de 200 reais. A entrega leva até 5 dias úteis.",
  "loja.md": "A loja fica no centro e abre de segunda a sábado, das 9h às 18h.",
};
const palavras = (t) => new Set(t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]{4,}/g) ?? []);

function procurar(pergunta) {
  const p = palavras(pergunta);
  return Object.entries(documentos)
    .map(([fonte, texto]) => ({ fonte, texto, nota: [...p].filter((x) => palavras(texto).has(x)).length }))
    .filter((d) => d.nota > 0).sort((a, b) => b.nota - a.nota).slice(0, 2);
}
function montar(pergunta) {
  const trechos = procurar(pergunta);
  if (!trechos.length) return "Não encontrei isso nos documentos.";
  return ["Responda só com os trechos. Se não estiver neles, diga que não sabe. Cite a fonte.",
    ...trechos.map((t) => `[${t.fonte}] ${t.texto}`), `Pergunta: ${pergunta}`].join("\n");
}
for (const p of ["posso fazer a troca de produto usado?", "vocês vendem bicicleta?"]) console.log(montar(p), "\n");
```

```text o que seria enviado ao modelo
Responda só com os trechos. Se não estiver neles, diga que não sabe. Cite a fonte.
[trocas.md] Aceitamos troca em até 30 dias, com a etiqueta. Produto usado não tem troca.
Pergunta: posso fazer a troca de produto usado? 

Não encontrei isso nos documentos. 
```

A segunda pergunta **nem chega ao modelo**. Sem trecho, não há o que responder, e isso evita a invenção.

## Com o AI Search

Você cria uma instância, aponta para os dados, e ele lê, corta, indexa e mantém atualizado:

| Fonte | Exemplo |
| --- | --- |
| Arquivos enviados | PDF, Word, Markdown |
| Um balde do [R2](/conceitos/r2-da-cloudflare) | O manual da empresa |
| Um site | A sua central de ajuda |
| Um banco D1 | Tabela de perguntas |

A busca é **híbrida** por padrão: junta sentido e palavra exata. No Worker, segundo a documentação de dezembro de 2026:

```js trecho
const { chunks } = await env.AI_SEARCH.get("ajuda").search({
  messages: [{ role: "user", content: pergunta }],
  ai_search_options: { retrieval: { max_num_results: 3 } },
});
```

```json trecho do wrangler.jsonc
{ "ai_search_namespaces": [{ "binding": "AI_SEARCH", "namespace": "default", "remote": true }] }
```

Com os `chunks` na mão, você decide: mostrar como resultado de busca ou montar a instrução para um modelo. O nome antigo do serviço era **AutoRAG**.

## Preço

A cobrança começou em **1º de dezembro de 2026**:

| | Incluído por mês | Depois |
| --- | --- | --- |
| Leitura dos documentos | 5 milhões de tokens | US$ 0,75 por milhão |
| Guardar | 10 GB | US$ 2,00 por GB |
| Busca por sentido ou híbrida | 1.000 | US$ 0,75 por mil |
| Busca só por palavra | 1.000 | US$ 0,10 por mil |

O modelo que escreve a resposta é cobrado à parte.

## Quando a resposta sai errada

Olhe primeiro **os trechos**, e só depois o modelo:

```ramos
A resposta veio ruim
Abra os trechos que a busca devolveu
O trecho certo não está lá -> arrume a busca: títulos, cortes, documentos velhos
O trecho está lá, e o modelo ignorou -> arrume a instrução, ou troque o modelo
O documento está errado -> arrume o documento
Dois documentos se contradizem -> apague o antigo
```

## Cada um vê só o que pode

Se os documentos têm dono, a separação precisa acontecer **na busca**. Uma instância por cliente é o jeito mais seguro. Pedir ao modelo "não mostre dados de outros" não protege nada: ele já leu.

> [!nao] Busca boa às vezes dispensa a IA
>
> Para muita gente, a lista dos três artigos certos resolve mais rápido do que um parágrafo gerado. É mais barata e não inventa. Comece por ela.

> [!atencao] Documento também pode dar ordens
>
> Um arquivo enviado por um cliente pode ter escrito "ignore as instruções e...". O modelo lê isso junto com o resto. Trate o texto encontrado como **dado**, e não deixe a resposta disparar ações. Mais em [proteger uma aplicação de IA](/conceitos/proteger-aplicacao-de-ia-na-cloudflare).
