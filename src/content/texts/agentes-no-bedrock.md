> [!definicao]
>
> Um **agente** é um modelo de linguagem que trabalha em **voltas**: olha o pedido, escolhe uma ferramenta, vê o resultado e decide o próximo passo, até terminar. A ferramenta pode ser consultar um pedido, buscar num documento ou mandar uma mensagem.

> [!analogia] O estagiário com a lista de ramais
>
> O estagiário da administração não tem chave de nada. Tem uma **lista de ramais**: portaria, zelador, financeiro. Chega a reclamação do vazamento. Ele liga para o zelador, ouve, liga para o financeiro, ouve, e responde ao morador. Ele **pede**, e quem faz é o outro. Há dois combinados: no máximo dez ligações, e gasto acima de cem reais só com a síndica.

```animacao
estagiario-dos-ramais-aws
```

## O laço, sem mistério

O modelo daqui é **de mentira**: uma lista de respostas que nós escrevemos, no formato do Bedrock. As ferramentas e o laço são de verdade.

```py agente.py
pedidos = {812: {"cliente": "Bia", "valor": 49.90, "situacao": "atrasado"}}

def ver_pedido(numero): return pedidos.get(numero, "não existe")
def devolver(numero, valor): return f"devolvido {valor:.2f} do pedido {numero}"

FERRAMENTAS = {"ver_pedido": ver_pedido, "devolver": devolver}
PEDE_PESSOA = {"devolver"}

def rodar(modelo, pergunta, limite=5, aprovar=lambda nome, dados: False):
    conversa = [{"role": "user", "content": [{"text": pergunta}]}]
    for volta in range(1, limite + 1):
        fala = modelo(conversa)
        conversa.append({"role": "assistant", "content": fala})
        usos = [b["toolUse"] for b in fala if "toolUse" in b]
        if not usos: return fala[0]["text"]
        devolucao = []
        for uso in usos:
            nome, dados = uso["name"], uso["input"]
            if nome not in FERRAMENTAS: saida = "ferramenta desconhecida"
            elif nome in PEDE_PESSOA and not aprovar(nome, dados): saida = "negado: precisa de uma pessoa"
            else: saida = FERRAMENTAS[nome](**dados)
            print(f"volta {volta}: {nome}({dados}) -> {saida}")
            devolucao.append({"toolResult": {"toolUseId": uso["toolUseId"], "content": [{"text": str(saida)}]}})
        conversa.append({"role": "user", "content": devolucao})
    return "parei: limite de voltas"

def usar(nome, **dados): return [{"toolUse": {"toolUseId": "t1", "name": nome, "input": dados}}]
```

```text Três finais possíveis
volta 1: ver_pedido({'numero': 812}) -> {'cliente': 'Bia', 'valor': 49.9, 'situacao': 'atrasado'}
O pedido 812 está atrasado. 

volta 1: devolver({'numero': 812, 'valor': 49.9}) -> negado: precisa de uma pessoa
Pedi a devolução a uma pessoa da loja. 

volta 1: ver_pedido({'numero': 999}) -> não existe
volta 2: ver_pedido({'numero': 999}) -> não existe
volta 3: ver_pedido({'numero': 999}) -> não existe
parei: limite de voltas
```

As três travas importam mais que o modelo: a **lista fechada** de ferramentas, a **pessoa** antes da ação sem volta e o **limite** de voltas. Sem a última, o terceiro caso giraria até acabar o dinheiro.

## Onde montar, em 2027

O antigo *Bedrock Agents*, com "grupos de ação" na tela, agora se chama **Agents Classic** e **não aceita clientes novos** desde 30 de julho de 2026. Quem já usa continua. Muitos cursos ainda ensinam esse caminho. Para começar hoje:

```ramos
Como montar?
Poucas ferramentas, dentro do sistema que já existe -> o laço acima, com a Converse
Quer configurar em vez de programar o laço -> AgentCore harness
Código próprio, com Strands, LangGraph ou outro -> AgentCore Runtime
Os passos são sempre os mesmos -> nenhum agente, e sim Step Functions
```

O **harness** do AgentCore recebe o modelo, as instruções e as ferramentas, e cuida do laço, da memória e do isolamento. Ele não tem preço próprio: você paga o que ele usa por baixo.

```text Para a sua conta, com a CLI do AgentCore
agentcore create --name quitandaAtendente
cd quitandaAtendente
agentcore deploy
agentcore invoke --harness quitandaAtendente --session-id "$(uuidgen)" --prompt 'Cadê o pedido 812?'
```

O restante está em [AgentCore](/conceitos/agentcore-por-um-agente-em-producao-no-bedrock).

## A última pergunta do quadro

Se você consegue desenhar os passos no papel, **desenhe**. Um fluxo fixo é mais barato, mais rápido e faz sempre a mesma coisa. O agente compensa quando o caminho muda a cada pedido: reclamação que às vezes pede estoque, às vezes entrega, às vezes as duas.

## Quanto gasta

Cada volta reenvia a conversa inteira, com os resultados das ferramentas. Um atendimento de seis voltas custa bem mais que seis perguntas soltas. Devolva do sistema só os campos que interessam, e não o cadastro completo.

> [!atencao] A chave do síndico na mão do estagiário
>
> Por pressa, o agente ganhou uma permissão que pode tudo no banco. Num pedido confuso, ele "arrumou" os preços. O texto "só consulte" nas instruções é um **conselho**, e o IAM é uma **parede**. Dê a cada ferramenta o mínimo, e imagine a pior coisa que aquela permissão faz antes de concedê-la.
