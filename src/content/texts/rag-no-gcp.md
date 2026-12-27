> [!definicao]
>
> **RAG** é buscar nos **seus** documentos os trechos que respondem a uma pergunta e mandá-los ao modelo junto com ela. O modelo não aprende nada novo: ele **lê** na hora.

> [!analogia] A prova com consulta
>
> De memória, o aluno às vezes inventa. Com o livro na mesa, ele **acha a página** e responde citando. Mas se abrir a **página errada**, erra com toda a segurança. A nota depende mais de **achar** do que de escrever.

```animacao
prova-com-consulta-gcp
```

## Os dois tempos

**Preparar, uma vez por documento**

```fluxo
Extrair o texto limpo
Cortar em trechos que façam sentido sozinhos
Transformar cada trecho em números
Guardar o trecho, os números e quem pode ver
```

**Responder, a cada pergunta**

```fluxo
Transformar a pergunta em números
Buscar os trechos mais próximos que a pessoa pode ver
Mandar a pergunta e os trechos ao modelo
Responder citando a fonte
```

## No PostgreSQL que já existe

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE trechos (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  documento text NOT NULL,
  grupo     text NOT NULL,  -- quem pode ver
  texto     text NOT NULL,
  vetor     vector(768) NOT NULL
);

CREATE INDEX ON trechos USING hnsw (vetor vector_cosine_ops);
```

```ts responder.ts
import { GoogleGenAI } from "@google/genai";
import type { Pool } from "pg";

const ia = new GoogleGenAI({ enterprise: true, project: "loja-prod", location: "global" });
const MODELO_DE_VETOR = "gemini-embedding-001";

async function vetor(texto: string, taskType: "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT") {
  const r = await ia.models.embedContent({
    model: MODELO_DE_VETOR,
    contents: texto,
    config: { taskType, outputDimensionality: 768 },
  });
  const valores = r.embeddings?.[0]?.values;
  if (!valores) throw new Error("sem vetor");
  return JSON.stringify(valores);
}

export async function responder(banco: Pool, pergunta: string, grupos: string[]) {
  const { rows } = await banco.query<{ documento: string; texto: string; distancia: number }>(
    `SELECT documento, texto, vetor <=> $1::vector AS distancia
       FROM trechos
      WHERE grupo = ANY($2)          -- a permissão vem ANTES
      ORDER BY vetor <=> $1::vector
      LIMIT 6`,
    [await vetor(pergunta, "RETRIEVAL_QUERY"), grupos],
  );

  const proximos = rows.filter((l) => l.distancia < 0.45);
  if (proximos.length === 0) return { resposta: "Não encontrei isso nos documentos.", fontes: [] };

  const contexto = proximos.map((l, i) => `[${i + 1}] ${l.documento}\n${l.texto}`).join("\n\n");
  const r = await ia.models.generateContent({
    model: process.env.MODELO ?? "gemini-4-hydrogen",
    contents: `Trechos:\n${contexto}\n\nPergunta: ${pergunta}`,
    config: {
      systemInstruction:
        "Responda só com o que está nos trechos, citando [número]. " +
        "Se a resposta não estiver lá, diga que não encontrou.",
    },
  });
  return { resposta: r.text ?? "", fontes: proximos.map((l) => l.documento) };
}
```

O corte de `0.45` é só um começo. O número certo sai dos **seus** testes.

> [!atencao] Trocou o modelo do vetor? Refaça tudo
>
> Os números de um modelo **não conversam** com os de outro. A pergunta e os documentos precisam sair do mesmo modelo, com o mesmo tamanho.

## Onde guardar os vetores

| Lugar | Quando |
| --- | --- |
| **Cloud SQL** ou [AlloyDB](/conceitos/alloydb) com pgvector | O começo: até alguns milhões de trechos, com filtro em SQL |
| **BigQuery** | Os dados já estão lá, e segundos de espera servem |
| **Vector Search** | Centenas de milhões, com resposta em milissegundos |
| **RAG Engine** | Quer tudo pronto, do arquivo à busca. Confira se a região atende |

> [!atencao] O Vector Search fica ligado
>
> Ele usa máquinas dedicadas, cobradas por hora, mesmo sem perguntas. Para dez mil trechos, é um caminhão para levar uma carta.

## Quando a resposta vem ruim

| Sintoma | Olhe |
| --- | --- |
| O trecho certo **não foi achado** | O corte dos textos, e a busca por palavra junto com a por sentido |
| Foi achado, e a resposta ignorou | A instrução, e trechos demais |
| Acha pelo sentido, mas erra códigos como `NF-8841` | Falta a busca por **palavra exata** |
| Resposta antiga | O documento mudou, e o vetor não |

> [!nao] Filtrar depois de buscar
>
> Buscar em tudo e esconder o que a pessoa não pode ver falha de dois jeitos: volta quase nada, ou o trecho proibido escapa para dentro da resposta. O filtro fica **na consulta**.

> [!dominio]
>
> Meça a **busca** separada da **resposta**. Para cinquenta perguntas, anote qual documento contém a resposta e conte em quantas ele aparece entre os seis primeiros. Se esse número é 60%, nenhum modelo mais caro passa de 60%.
