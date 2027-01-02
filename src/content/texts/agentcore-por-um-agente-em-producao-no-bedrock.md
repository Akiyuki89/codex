> [!definicao]
>
> O **Amazon Bedrock AgentCore** é um conjunto de serviços para **rodar agentes de verdade**: onde executar, onde guardar a memória, como chegar às ferramentas, quem pode o quê e como ver o que aconteceu. Serve a agentes feitos com qualquer biblioteca e com modelos de dentro ou de fora do Bedrock.

> [!analogia] Do bolo em casa à confeitaria
>
> Fazer um bolo para a família pede forno e receita. Abrir a **confeitaria** pede outra coisa: uma bancada limpa por encomenda, caderno de clientes, chave do estoque com cada um, câmera no caixa. Nada disso melhora o bolo. Sem isso, a confeitaria fecha no primeiro mês.

```animacao
do-bolo-a-confeitaria-aws
```

## As peças

| Peça | Resolve |
|---|---|
| **Harness** | o laço pronto: você configura modelo, instruções e ferramentas |
| **Runtime** | onde o seu código de agente roda |
| **Memory** | lembrar na conversa e entre conversas |
| **Gateway** | virar suas APIs e funções em ferramentas MCP |
| **Identity** | o agente agir em nome de uma pessoa |
| **Policy** | o que cada um pode pedir a cada ferramenta |
| **Code Interpreter**, **Browser** | caixas isoladas para rodar código e navegar |
| **Observability**, **Evaluations** | ver cada passo e dar nota |

Todas essas existem em São Paulo em janeiro de 2027. Outras, como os pagamentos feitos por agentes e o catálogo *Agent Registry*, ainda não. Há uma tabela por região na documentação.

## Runtime: uma máquina por conversa

O Runtime recebe um contêiner que atende a duas portas de entrada, no número 8080: `POST /invocations` e `GET /ping`. Aqui está o contrato, sem rede, para ver a forma:

```py agente_http.py
import json
def atender(metodo, caminho, corpo=b""):
    if (metodo, caminho) == ("GET", "/ping"):
        return 200, {"status": "Healthy"}
    if (metodo, caminho) == ("POST", "/invocations"):
        try: pergunta = json.loads(corpo)["prompt"]
        except (ValueError, KeyError): return 400, {"erro": "faltou o campo prompt"}
        return 200, {"response": f"Recebi: {pergunta}"}        # aqui entra o laço do agente
    return 404, {}
```

```text Três pedidos
(200, {'status': 'Healthy'})
(200, {'response': 'Recebi: Cade o 812?'})
(400, {'erro': 'faltou o campo prompt'})
```

O que o serviço acrescenta em volta disso:

- **Isolamento**: cada sessão ganha uma máquina pequena (*microVM*) só dela. O arquivo que o agente criou para a Bia não existe para o Rui.
- **Duração**: a sessão vive até 8 horas, e é encerrada depois de 15 minutos parada. Ambos se ajustam.
- **Arquitetura**: por padrão, o contêiner precisa ser **ARM64**. Imagem feita para Intel não sobe sem ajuste.
- **Versões**: cada mudança cria uma versão. O endereço `DEFAULT` aponta sempre para a última; crie um `producao` que só muda quando você mandar.

## O número da sessão é coisa séria

O `runtimeSessionId` liga as chamadas da mesma conversa, e precisa de ao menos 33 caracteres:

```py sessao.py
import uuid
print(len("bia-812"), "caracteres: curto demais, e fácil de adivinhar")
print(len(f"sessao-{uuid.uuid4()}"), "caracteres: sessao- mais um uuid")
```

O resultado:

```text saída
7 caracteres: curto demais, e fácil de adivinhar
43 caracteres: sessao- mais um uuid
```

Quem descobre o número entra na conversa alheia, se o seu sistema deixar. Gere no **servidor** e confira que a sessão pertence a quem está logado.

## Memória

A **curta** guarda as mensagens da conversa. A **longa** tira delas o que vale lembrar ("prefere entrega de manhã") e guarda por pessoa. Duas perguntas antes de ligar a longa: o cliente **sabe**? E consegue pedir para **apagar**? Pela [LGPD](/conceitos/lgpd), precisa conseguir.

## Gateway e Policy: a parede fora do agente

O **Gateway** pega uma função Lambda, uma API ou um servidor MCP e oferece tudo num endereço só. E a **Policy** confere cada pedido antes que ele chegue à ferramenta. A ideia, em Python:

```py politica.py
regras = [
    ("atendente", "ver_pedido", lambda d: True),
    ("atendente", "devolver",   lambda d: d["valor"] <= 100),
    ("gerente",   "devolver",   lambda d: True),
]
def pode(papel, ferramenta, dados):
    return any(p == papel and f == ferramenta and cond(dados) for p, f, cond in regras)

for pedido in (("atendente", "ver_pedido", {}), ("atendente", "devolver", {"valor": 60}),
               ("atendente", "devolver", {"valor": 900}), ("atendente", "apagar_cliente", {})):
    print("permitido" if pode(*pedido) else "negado   ", *pedido)
```

O resultado:

```text saída
permitido atendente ver_pedido {}
permitido atendente devolver {'valor': 60}
negado    atendente devolver {'valor': 900}
negado    atendente apagar_cliente {}
```

Repare: o que não está escrito é **negado**. No serviço, as regras são escritas em Cedar ou Dogwood, linguagens próprias para isso. O ponto é onde elas moram: **fora** do agente. Um texto malicioso pode convencer o modelo, e não convence a regra.

## Harness ou Runtime

```ramos
Qual dos dois?
O laço comum serve, e quero no ar hoje -> Harness
Já tenho código em Strands, LangGraph ou outro -> Runtime
Preciso de um passo estranho no meio do laço -> Runtime
Comecei no Harness e ele ficou pequeno -> exporte o Harness para código
```

Escolher o Harness não prende: ele é feito sobre o Runtime, e não tem taxa própria.

## Quanto custa

Cobra-se o que se usa de cada peça: processador e memória por segundo no Runtime, chamadas no Gateway, acontecimentos na Memory. E, por fora, os **tokens do modelo**, que costumam ser a maior parte. Os preços estão na página do AgentCore. Sessão esquecida aberta segue contando memória até o tempo parado vencer: encurte-o se a conversa típica dura dois minutos.

Nada do AgentCore foi executado aqui. Os programas mostram o formato, e não o serviço.

> [!atencao] O agente que era administrador
>
> No teste, a função do IAM ganhou `*` para "ver se era permissão". Funcionou, foi para o ar assim, e o agente passou a alcançar todos os baldes da conta. Comece com **nenhuma** permissão, acrescente uma por ferramenta e deixe o que é delicado atrás do Gateway, com regra escrita.
