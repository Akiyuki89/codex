> [!definicao]
>
> Um **trace distribuído** é a árvore de spans de uma única requisição, atravessando todos os serviços por onde ela passou.

> [!analogia] A árvore genealógica do pedido
>
> O span **raiz** é o avô: “receber a compra”. Ele teve filhos, “calcular frete” e “cobrar”, e um deles teve netos em outro serviço. O sobrenome de todos é o mesmo: o **trace_id**.

```animacao
arvore-do-trace
```

## A anatomia

| Campo | Para quê |
| --- | --- |
| `trace_id` | O sobrenome da família |
| `span_id` | O nome de cada um |
| `parent_span_id` | Quem é o pai. Vazio na raiz |
| Nome | `POST /pedidos/:id` |
| Início e fim | A largura da barra |
| Kind | Servidor, cliente, produtor, consumidor ou interno |
| Status | Erro ou não |
| Atributos | Detalhes pesquisáveis |

## Lendo a cascata

Este é um trace real do nosso teste, com dois serviços:

```text
pedidos     POST /pedidos/:id  ████████████████████████  33,9 ms
pedidos       calcular frete   ██████████████████████    30,9 ms  erro
pedidos       POST                                  █     1,4 ms
pagamentos      POST /pagamentos                    █     0,7 ms
```

- O total foi de 33,9 ms, e **30,9 ms** estão em “calcular frete”. Otimizar o pagamento não mudaria nada.
- O `POST` de 1,4 ms é a chamada vista por quem **fez**. O `POST /pagamentos` é a mesma chamada vista por quem **recebeu**.
- A diferença entre as duas, 0,7 ms, é rede e espera.

## O que procurar

| Desenho | Suspeita |
| --- | --- |
| Uma barra larga sem filhos | O trabalho lento está ali |
| Dezenas de barrinhas iguais | Consulta dentro de laço: o [problema N+1](/conceitos/problema-n-mais-1) |
| Escada, uma depois da outra | Chamadas que poderiam ser paralelas |
| Um vazio no meio | Trecho sem instrumentação, ou espera por conexão |
| Só metade do caminho | [Trace quebrado](/conceitos/trace-quebrado) |

> [!atencao] Um relógio por máquina
>
> Se os relógios dos servidores discordam, o filho pode parecer começar **antes** do pai. Não é viagem no tempo: é falta de sincronização de horário.
