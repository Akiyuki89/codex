> [!definicao]
>
> **Cardinalidade** é a quantidade de séries diferentes que uma métrica tem, ou que o Prometheus guarda no total. Cada combinação de valores de rótulos é uma série, e **cada série ativa ocupa memória**.

> [!analogia] O cardápio de combinações
>
> “Monte a sua pizza”: 4 massas, 10 sabores, 5 bordas. Parecem 19 opções. São **200 pizzas diferentes**, porque as escolhas se **multiplicam**. Agora ofereça “escreva o seu nome na pizza”. O cardápio deixou de ter fim, e a cozinha precisa de uma gaveta para cada cliente.

```animacao
cardapio-de-combinacoes
```

## A conta

```text
séries = rotas × métodos × status × máquinas
       =   20  ×    4    ×    8   ×    5      =  3.200
```

Tudo bem até aqui. Se for um histograma com 12 faixas, multiplique por 14: são quase 45 mil. Ainda dá.

Agora alguém acrescenta `usuario`. Com 10 mil clientes, o número vira **32 milhões** antes mesmo do histograma. Nenhum computador comum aguenta.

Na prática nem toda combinação acontece. Mas o que cresce sem parar vai chegar lá.

## O estrago, medido

Um programa expõe um contador com um rótulo `usuario`. Ligamos um Prometheus novo para cada quantidade de usuários e olhamos a memória que ele passa a usar:

```text saída
     100 usuários       105 séries      95 MB
   10000 usuários     10005 séries     109 MB
  100000 usuários    100005 séries     278 MB
  400000 usuários    400005 séries     836 MB
```

O programa que causou isso é minúsculo, e o Prometheus nem recebeu consultas. A memória foi embora só para **lembrar** de cada série.

Quando ela acaba, o Prometheus é morto pelo sistema. E ele volta, lê o diário, enche de novo e morre de novo. Você fica **sem monitoramento nenhum** por causa de um rótulo.

## Quem costuma causar

- **Identificadores:** usuário, pedido, sessão, `trace_id`.
- **O endereço completo** no lugar do modelo: `/pedidos/8123` em vez de `/pedidos/:id`.
- **Mensagem de erro** inteira como rótulo. Cada uma traz um número ou uma hora diferente.
- **Endereço IP** de quem acessa.
- **Robôs na internet**, que testam milhares de caminhos inexistentes. Se cada 404 virar uma rota nova, um desconhecido enche a sua memória de fora.
- **Contêineres que nascem e morrem.** Cada um tem um nome novo, e o antigo continua ocupando espaço por algumas horas.

O penúltimo se resolve no programa: rota desconhecida vira um valor fixo, como `outra`. A API da Nina faz isso.

## Descobrindo o culpado

```promql
topk(5, count by (__name__) ({__name__!=""}))
```

São as cinco métricas com mais séries. A página `localhost:9090/tsdb-status` mostra a mesma coisa pronta, com os rótulos que têm mais valores.

Vale colocar em um painel o total, e olhar a tendência:

```promql
prometheus_tsdb_head_series
```

## A trava de segurança

Dá para limitar quantas amostras cada alvo pode entregar:

```yaml prometheus.yml
global:
  scrape_interval: 5s

scrape_configs:
  - job_name: pizzaria
    sample_limit: 5000
    static_configs:
      - targets: ["localhost:8000"]
```

Repetimos a visita com 10 mil usuários:

```text saída
up{instance="localhost:8000", job="pizzaria"} => 0
sample limit exceeded
```

O Prometheus recusou a visita **inteira**. Perder um alvo é ruim, mas é um problema com nome e endereço. Sem o limite, todos cairiam juntos.

## E quando eu preciso do detalhe?

Você precisa saber o que aconteceu com **aquele** cliente? Ótimo. Só que o lugar é outro:

| Pergunta | Onde mora |
| --- | --- |
| Quantos pedidos falharam? | métrica |
| Qual cliente foi afetado? | log |
| Quem são os dez que mais compram? | banco de dados |
| Um exemplo de pedido lento | *exemplar*, uma ligação da métrica para o trace |

> [!nao] Guardar o identificador “só por enquanto”
>
> Remover o rótulo depois não apaga o que já entrou. As séries antigas ficam no disco até o prazo de retenção acabar.

> [!atencao] Confira antes de publicar
>
> Conte as linhas do seu `/metrics` com `curl -s … | grep -vc '^#'` depois de um tempo de uso. Se o número só cresce, há um rótulo sem fim.
