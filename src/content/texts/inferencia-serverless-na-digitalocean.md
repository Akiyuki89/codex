> [!definicao]
>
> Na **inferência serverless**, os modelos já estão ligados e são compartilhados entre os clientes. Você manda a pergunta para um endereço e paga pelos **tokens** da pergunta e da resposta. Se ninguém perguntar, a conta é zero.

> [!analogia] O táxi
>
> Você não compra o carro nem paga o motorista parado. Entra, diz o destino e o **taxímetro** conta a viagem. Falar muito no pedido também roda o taxímetro. E aqui a corrida é pré-paga: sem crédito no cartão, o táxi não sai.

```animacao
taximetro-de-palavras-digitalocean
```

## Antes do primeiro pedido

1. No painel, em **Billing**, ponha saldo em **Inference and Agents balance** (de US$ 5 a US$ 500). Esse saldo só é gasto com IA.
2. Repare na opção **auto-reload**, ligada por padrão nessa tela: ela recarrega sozinha. Desligue se quiser um teto de verdade.
3. Em **Model Access Keys**, crie uma chave. Escolha **só os modelos** que vai usar e, se a API mora em uma [VPC](/conceitos/vpc-na-digitalocean), restrinja a ela.

A chave de modelo só se cria no painel, e as permissões dela não mudam depois. Um token pessoal também funciona, mas precisa ter acesso total à conta: não ponha um desses em uma aplicação.

## O primeiro pedido

```bash
doctl serverless-inference list-models
doctl serverless-inference chat-completions create \
  --model openai-gpt-oss-120b \
  --message "Explique o que é maré em uma frase." \
  --access-token "$CHAVE_DO_MODELO"
```

O mesmo, pelo endereço:

```bash
curl https://inference.do-ai.run/v1/chat/completions \
  -H "Authorization: Bearer $CHAVE_DO_MODELO" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "openai-gpt-oss-120b",
    "messages": [{"role": "user", "content": "O que é maré?"}],
    "max_tokens": 200
  }'
```

## No código

```py resumo.py
import os
from openai import OpenAI

cliente = OpenAI(
    base_url="https://inference.do-ai.run/v1",
    api_key=os.environ["CHAVE_DO_MODELO"],
    timeout=30,
)

def resumir(avaliacao: str) -> str:
    resposta = cliente.chat.completions.create(
        model=os.environ.get("MODELO", "openai-gpt-oss-120b"),
        messages=[
            {"role": "system", "content": "Resuma a avaliação em uma frase."},
            {"role": "user", "content": avaliacao[:4000]},
        ],
        max_tokens=200,
    )
    return resposta.choices[0].message.content or ""
```

Três cuidados estão nesse código: limite de espera, limite no tamanho da entrada e limite no tamanho da resposta. O nome do modelo vem de fora, para trocar sem mexer no programa.

## Quanto custa

Cada modelo tem dois preços por milhão de tokens. Exemplo com o `gpt-oss-120b`, a US$ 0,10 na entrada e US$ 0,70 na saída (27/12/2026):

| Conta de 1.000 pedidos | Tokens | Valor |
| --- | --- | --- |
| Entrada, 800 por pedido | 800 mil | US$ 0,08 |
| Saída, 200 por pedido | 200 mil | US$ 0,14 |
| **Total** | 1 milhão | **US$ 0,22** |

Um modelo grande de ponta pode custar dezenas de vezes mais. Pedidos sem pressa podem ir em **lote** (batch), com até 50% de desconto nos modelos da OpenAI e da Anthropic. O texto que se repete no começo de todo pedido pode usar o **cache de prompt**, que é mais barato nos modelos que o aceitam.

## Limites e roteador

Há um teto de pedidos e de tokens por minuto, conforme o nível da conta: no nível 1, até 120 pedidos e 1,5 milhão de tokens. Passou, volta o erro `429`: espere e tente de novo, com intervalo crescente.

O **Inference Router**, em prévia pública, escolhe o modelo por você: use `inference-router` como nome do modelo. Não há taxa extra na prévia; você paga o modelo que respondeu.

> [!nao] Chave no navegador
>
> Quem abrir o código da página copia a chave e gasta o seu saldo. O pedido sai sempre da sua API, que confere o usuário e limita quantas perguntas ele faz.

> [!atencao] Modelo tem prazo
>
> Modelos são aposentados. A lista oficial mostra a data prevista de fim. Anote a do seu e teste o substituto com antecedência.
