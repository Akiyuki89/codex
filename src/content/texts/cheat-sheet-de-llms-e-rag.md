> [!definicao]
>
> O essencial das etapas 8 a 12, para consultar com o projeto aberto. As contas rodam como estão, e os comandos de banco seguem os artigos da etapa 9, onde o pgvector foi usado de verdade.

## Que remédio usar

| O modelo erra… | Teste rápido | Remédio |
| --- | --- | --- |
| **Fato** que não conhece, ou que mudou | Cole o fato no prompt: acertou? | [RAG](/conceitos/o-que-e-rag) |
| **Formato** ou tom | Mostre dois exemplos | [Prompt](/conceitos/prompts-para-llms) com exemplos e [esquema](/conceitos/saidas-estruturadas-de-llms) |
| **Conta** ou consulta exata | Dê a conta pronta | [Ferramenta](/conceitos/chamada-de-ferramentas-e-mcp) ou SQL |
| **Comportamento**, em volume, mesmo com bom prompt | Meça com o melhor prompt | [Fine-tuning](/conceitos/viabilidade-do-fine-tuning), começando por [LoRA](/conceitos/lora) |
| Só quer **achar** um documento | | [Busca](/conceitos/candidatos-da-busca-hibrida), sem gerar texto |

Um ajuste por vez, na ordem do mais barato: [prompt, RAG, treino](/conceitos/prompt-rag-ou-treinamento).

## Gerar texto

| Botão | Faz | Use |
| --- | --- | --- |
| Temperatura | Concentra (baixa) ou espalha (alta) a escolha | Baixa para extrair, maior para ideias |
| Top-k | Só os k mais prováveis | Corta absurdos |
| Top-p | Os mais prováveis até somarem p | Adapta-se à dúvida do modelo |
| Limite de tokens | Corta a resposta | Sempre. Confira o **motivo** da parada |

Temperatura zero não promete resposta idêntica, nem certa. Mais em [geração](/conceitos/geracao-de-texto-em-llms).

**Um prompt completo diz:** para quem é, o que fazer, com quais dados, em que formato e o que fazer **na dúvida**. O que é fixo vem primeiro, para aproveitar o [cache de prefixo](/conceitos/batching-e-kv-cache).

## O caminho do RAG

```fluxo
Extrair e limpar, guardando página e seção
Cortar em trechos, com o título junto
Gerar vetores e gravar com cliente, grupo e versão
Filtrar o que a pessoa pode ler
Buscar por palavra e por sentido, e juntar as listas
Reordenar os melhores candidatos
Montar o contexto com um identificador por trecho
Gerar, conferir as citações, ou dizer que não achou
```

| Decisão | Comece com | Depois |
| --- | --- | --- |
| [Corte](/conceitos/chunking) | Por seção e parágrafo, com um teto de tokens | Meça tamanhos no [seu gabarito](/conceitos/experimentos-de-chunking) |
| [Embedding](/conceitos/escolher-modelo-de-embedding) | Um que viu português | Confira limite de entrada, licença e prefixo |
| Busca vetorial | [Exata](/conceitos/busca-vetorial-exata) | [HNSW](/conceitos/hnsw-e-ivfflat), quando a exata ficar lenta |
| Junção | [RRF](/conceitos/reciprocal-rank-fusion) | Pesos, se houver exemplos para calibrar |
| [Reranker](/conceitos/reranking) | Sem ele | Poucas dezenas de candidatos, com prazo e plano B |

## pgvector

```sql
CREATE EXTENSION IF NOT EXISTS vector;
CREATE INDEX ON trechos USING hnsw (embedding vector_cosine_ops);
SET hnsw.ef_search = 100;                    -- mais acerto, mais tempo (padrão 40)

SELECT id, texto FROM trechos
WHERE tenant = $1 AND grupo = ANY($2)        -- permissão antes da ordem
ORDER BY embedding <=> $3 LIMIT 20;
```

| Operador | Distância | Classe do índice |
| --- | --- | --- |
| `<=>` | Cosseno | `vector_cosine_ops` |
| `<->` | Euclidiana | `vector_l2_ops` |
| `<#>` | Produto interno, com sinal trocado | `vector_ip_ops` |

Operador e classe diferentes **não dão erro**: a consulta só ignora o índice. E, com filtro raro, confira se vieram os 20: [operar a busca vetorial](/conceitos/operar-busca-vetorial-no-postgresql).

## Juntar listas e medir a busca

```py
import math

def rrf(*listas, k=60):  # só a posição importa
    pontos = {}
    for lista in listas:
        for lugar, i in enumerate(lista, 1):
            pontos[i] = pontos.get(i, 0) + 1 / (k + lugar)
    return sorted(pontos, key=pontos.get, reverse=True)

def medir(lista, rel, k):  # rel = {id: relevância}
    dcg = lambda notas: sum(r / math.log2(n + 1) for n, r in enumerate(notas, 1))
    topo = lista[:k]
    certos = [i for i in topo if i in rel]
    primeiro = next((n for n, i in enumerate(lista, 1) if i in rel), None)
    return {
        "hit": int(bool(certos)),
        "precisão": len(certos) / k,
        "recall": len(certos) / len(rel),
        "RR": 1 / primeiro if primeiro else 0,
        "NDCG": dcg([rel.get(i, 0) for i in topo])
        / dcg(sorted(rel.values(), reverse=True)[:k]),
    }

palavra, sentido = ["a", "b", "c", "d"], ["c", "e", "a", "f"]
juntas = rrf(palavra, sentido)
print(juntas)
print({nome: round(v, 2) for nome, v in medir(juntas, {"c": 2, "e": 1}, 3).items()})
```

```text
['a', 'c', 'b', 'e', 'd', 'f']
{'hit': 1, 'precisão': 0.33, 'recall': 0.5, 'RR': 0.5, 'NDCG': 0.48}
```

## Medir a resposta

| Pergunta | Medida |
| --- | --- |
| Achou a evidência? | [Recall@K](/conceitos/metricas-de-busca) |
| Só diz o que está nos trechos? | [Fidelidade](/conceitos/rubrica-de-resposta-gerada) |
| Está certo de verdade? | Correção, contra o gabarito |
| A citação sustenta a frase? | Precisão das citações |
| Calou quando devia? | [Abstenção](/conceitos/medir-abstencao): recusa errada e resposta indevida |
| O juiz automático presta? | [Kappa](/conceitos/juiz-llm-e-ragas) contra notas humanas |

**Onde está o defeito?** O trecho certo não veio: conserte corte e busca. Veio e a resposta ignorou: conserte contexto e prompt.

## Contas de memória

```py
GB = 1e9
bilhoes = 7
for nome, b in {"32 bits": 4, "16 bits": 2, "4 bits": 0.5}.items():
    print(f"pesos de {bilhoes} bilhões em {nome}: {bilhoes * 1e9 * b / GB:.1f} GB")
print(
    f"treino completo em 32 bits, sem as ativações: {bilhoes * 1e9 * 4 * 4 / GB:.0f} GB"
)  # peso + gradiente + 2 do Adam

camadas, cabecas, por_cabeca = 32, 32, 128  # um modelo hipotético
por_token = 2 * camadas * cabecas * por_cabeca * 2  # K e V, 2 bytes cada número
print(
    f"KV cache: {por_token / 1e6:.2f} MB por token | 20 conversas de 4 mil tokens: {por_token * 4000 * 20 / GB:.0f} GB"
)

trechos, dim = 1_000_000, 768
print(f"índice: {trechos * dim * 4 / GB:.1f} GB só de vetores")
```

```text
pesos de 7 bilhões em 32 bits: 28.0 GB
pesos de 7 bilhões em 16 bits: 14.0 GB
pesos de 7 bilhões em 4 bits: 3.5 GB
treino completo em 32 bits, sem as ativações: 112 GB
KV cache: 0.52 MB por token | 20 conversas de 4 mil tokens: 42 GB
índice: 3.1 GB só de vetores
```

Faltou memória no treino? [Lote menor com acumulação, checkpointing, QLoRA](/conceitos/memoria-e-qlora).

## LoRA, em quatro linhas

```py
import torch
from peft import LoraConfig, get_peft_model
from transformers import LlamaConfig, LlamaForCausalLM

torch.manual_seed(99)
base = LlamaForCausalLM(
    LlamaConfig(
        vocab_size=500,
        hidden_size=128,
        intermediate_size=256,
        num_hidden_layers=2,
        num_attention_heads=4,
    )
)  # miniatura sem treino, só para contar
ajustado = get_peft_model(
    base,
    LoraConfig(r=8, lora_alpha=16, target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM"),
)
ajustado.print_trainable_parameters()
```

```text
trainable params: 8,192 || all params: 464,512 || trainable%: 1.7636
```

Nos rótulos, `-100` diz “não conte esta posição”: ponha no pedido e no enchimento. O rival do modelo ajustado é a base com o **melhor prompt**.

## Segurança

- [ ] Cliente e permissões vêm da [sessão](/conceitos/autorizacao-no-rag), e nunca do texto ou do modelo.
- [ ] O filtro roda **antes** da busca, dentro do banco.
- [ ] A chave do [cache](/conceitos/isolamento-de-cache-e-historico-no-rag) leva cliente, permissões e versão do acervo.
- [ ] Trecho recuperado e retorno de ferramenta são **dados**, e não ordens.
- [ ] Argumento de ferramenta é [entrada de um desconhecido](/conceitos/execucao-segura-de-ferramentas). Ação que sai do sistema pede aprovação.
- [ ] Agente tem [teto](/conceitos/controle-de-agentes-de-ia) de passos, de custo e de tempo.
- [ ] Pesos em formato que só guarda números, com [versão fixa e hash conferido](/conceitos/seguranca-de-sistemas-com-llm).

## Produção

| O quê | Olhe |
| --- | --- |
| [Rapidez](/conceitos/medir-inferencia) | Tempo até o primeiro token, ritmo depois dele, p95 e p99 |
| Custo | Por resposta **útil**, e não por resposta enviada |
| [Entrada mudou](/conceitos/drift-e-observabilidade-de-modelos) | Compare com um período de referência |
| Qualidade | Só com o [prazo do rótulo](/conceitos/qualidade-e-incidentes-em-ml) vencido |
| [Lançamento](/conceitos/implantar-modelos) | *Shadow*, depois canário, depois todos |
| Volta | Modelo, prompt, índice e esquema **juntos** |
| [Queda](/conceitos/operar-um-servico-de-modelo) | Prazo, limite de concorrência e uma regra simples como plano B |

> [!sim] Monte o conjunto de perguntas antes de mexer
>
> Algumas dezenas de perguntas reais, com a evidência marcada e algumas sem resposta, já deixam comparar uma mudança. Com poucas, desconfie de diferença pequena.

> [!nao] Trocar o modelo de embedding no mesmo índice
>
> Vetores de modelos diferentes não se comparam, mesmo com a mesma dimensão. A conta funciona, e o resultado é acaso. Monte um [índice novo](/conceitos/trocar-o-modelo-de-embedding).

> [!atencao] Leia dez respostas erradas antes de trocar de modelo
>
> Em cada uma, anote se faltou o trecho, se o contexto veio confuso ou se o texto saiu errado. A contagem aponta o próximo conserto e costuma surpreender.
