> [!definicao]
>
> Na busca por palavras, "desbotou" não acha "a cor saiu". Na **busca por significado**, um modelo transforma cada texto em uma **lista de números**, o *embedding*. Textos que querem dizer coisas parecidas ganham números parecidos, e achar vira uma **conta de distância**.

> [!analogia] A estante sem etiqueta
>
> A bibliotecária arruma os livros por **assunto**, sem olhar o título. Receitas perto de receitas, viagens perto de viagens. Você pede "algo para cozinhar no frio", e ela vai direto ao **canto** certo, mesmo que nenhum livro tenha essas palavras na capa.

```animacao
estante-por-assunto-cs
```

## A conta, com números feitos à mão

Um modelo de verdade dá centenas de números, e ninguém sabe o que cada um quer dizer. Para enxergar a ideia, fizemos **três**, à mão: o quanto a frase fala de *cor*, de *atraso* e de *dinheiro*.

```csharp parecidos.cs
#:package System.Numerics.Tensors@10.*
using System.Numerics.Tensors;

(string Texto, float[] Vetor)[] respostas =
[
    ("A cor da roupa saiu: o que fazer", [0.95f, 0.05f, 0.10f]),
    ("Seu pedido passou do prazo",       [0.02f, 0.97f, 0.15f]),
    ("Como pedir reembolso",             [0.10f, 0.25f, 0.95f]),
];

Procurar("meu vestido desbotou",            [0.90f, 0.10f, 0.05f]);
Procurar("quero meu dinheiro, atrasou",     [0.05f, 0.60f, 0.80f]);

void Procurar(string pergunta, float[] vetor)
{
    Console.WriteLine(pergunta);
    foreach (var (texto, nota) in respostas
        .Select(r => (r.Texto, Nota: TensorPrimitives.CosineSimilarity(vetor, r.Vetor)))
        .OrderByDescending(r => r.Nota))
        Console.WriteLine($"   {nota:0.00}  {texto}");
}
```

O resultado:

```text saída
meu vestido desbotou
   1,00  A cor da roupa saiu: o que fazer
   0,18  Como pedir reembolso
   0,14  Seu pedido passou do prazo
quero meu dinheiro, atrasou
   0,93  Como pedir reembolso
   0,72  Seu pedido passou do prazo
   0,16  A cor da roupa saiu: o que fazer
```

Nenhuma palavra de "meu vestido desbotou" está na resposta que ganhou. **1** quer dizer a mesma direção, e **0**, nada em comum.

A segunda pergunta fala de duas coisas, e as notas mostram isso.

## Com um modelo de verdade

```csharp trecho
IEmbeddingGenerator<string, Embedding<float>> gerador = …;      // OpenAI, Ollama ou um modelo local
var vetor = await gerador.GenerateVectorAsync("meu vestido desbotou");
```

Três cuidados:

- Use um modelo que entenda **português**.
- O mesmo modelo para guardar e para procurar. Trocou? Refaça **todos** os vetores.
- Textos longos: corte em pedaços de alguns parágrafos, com um pouco de sobra entre eles.

## Guardar no PostgreSQL

Até alguns milhares de textos, a conta em memória, como acima, responde em milissegundos. Depois, a extensão **pgvector** guarda o vetor em uma coluna:

```sql trecho
create extension vector;
create table respostas (id serial primary key, texto text, vetor vector(768));
create index on respostas using hnsw (vetor vector_cosine_ops);

select texto, 1 - (vetor <=> $1) as nota from respostas order by vetor <=> $1 limit 5;
```

Com o EF Core, o pacote `Pgvector.EntityFrameworkCore` traz `OrderBy(r => r.Vetor.CosineDistance(busca))`. Assim, o texto, o preço e a permissão ficam no **mesmo banco**, e dá para filtrar por tudo junto.

## As duas buscas juntas

| A pessoa digita | Palavra | Significado |
| --- | --- | --- |
| `PED-4471` | Acha | Erra feio |
| "minha blusa encolheu" | Só se for igual | Acha |
| Um nome próprio | Acha | Fraca |

Faça as duas, e some as **posições**, e não as notas: a resposta que aparece bem nas duas listas sobe. O nome desse jeito é *reciprocal rank fusion*, e a conta é `1 / (60 + posição)` em cada lista.

## Responder com os seus textos

**RAG, em uma linha**

```fluxo
Pergunta -> Busca os 5 textos mais próximos -> Vão junto com a pergunta ao modelo -> Resposta, com a fonte
```

O modelo responde a partir do **seu** manual, e mostra de onde tirou. Se nenhum texto passou de uma nota mínima, responda "não sei", em vez de deixar o modelo inventar.

## Permissão antes da nota

Filtre pelo que a pessoa **pode ver** antes de procurar. Se o texto do contrato de outro cliente entra na conversa, ele já vazou, mesmo que a resposta não o cite.

> [!nao] Qual é a nota boa?
>
> Não há número universal. Cada modelo tem a sua escala. Junte vinte perguntas com a resposta certa, olhe as notas, e escolha o corte vendo os **seus** dados.

> [!atencao] Vetor também é dado
>
> De um vetor dá para adivinhar parte do texto. Trate a tabela com o mesmo cuidado do original, e apague os dois juntos quando alguém pedir.
