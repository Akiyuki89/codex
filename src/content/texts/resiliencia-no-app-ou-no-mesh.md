> [!definicao]
>
> Algumas proteções podem morar no **programa** ou no **mesh**. A divisão boa segue uma pergunta: isto depende de **entender o que a chamada faz**? Se depende, é do programa.

> [!analogia] O capacete e o ciclista
>
> A cidade dá a **ciclovia**, o semáforo e a grade na ponte. Protegem todos, sem perguntar para onde vão. Mas só o **ciclista** sabe que hoje leva um bolo na cestinha e que, se a ponte fechar, a avó aceita receber amanhã.

```animacao
capacete-e-ciclista-istio
```

## A divisão

| Proteção | Melhor lugar | Por quê |
| --- | --- | --- |
| Prazo de cada chamada | Mesh | Igual para qualquer linguagem |
| Prazo do trabalho inteiro | Programa | Só ele sabe quantas etapas faltam |
| Repetir falha de conexão | Mesh | O trabalho nem começou |
| Repetir uma cobrança | Programa | Precisa de uma chave que evite cobrar duas vezes |
| Tirar cópia doente | Mesh | O programa não vê as cópias |
| Limite de conexões | Mesh | Idem |
| Plano B (*fallback*) | **Programa** | Só ele sabe o que mostrar |
| Guardar resposta em cache | Programa | Só ele sabe o que pode envelhecer |

## O mesh desiste, o programa resolve

O Istio corta em meio segundo. O que a pessoa vê?

```bash
kubectl exec deploy/site -- curl -s pedidos/delay/3
```

```text sem plano B
upstream request timeout
```

"upstream request timeout" na tela do cliente é o mesh fazendo a parte dele e o programa **não** fazendo a sua. Um plano B, no estilo mais curto possível:

```bash frete.sh
# mostra o prazo de entrega; se o serviço não responder, mostra a última resposta boa
r=$(curl -s -f "$1") && echo "$r" > /tmp/ultima && echo "entrega: agora mesmo" && exit
[ -f /tmp/ultima ] && echo "entrega: 5 a 7 dias (valor de hoje cedo)" && exit
echo "entrega: a combinar"
```

```bash
kubectl exec deploy/site -- sh /tmp/frete.sh pedidos/delay/3    # lento, sem memória
kubectl exec deploy/site -- sh /tmp/frete.sh pedidos/get        # bom
kubectl exec deploy/site -- sh /tmp/frete.sh pedidos/delay/3    # lento de novo
```

```text com plano B
entrega: a combinar
entrega: agora mesmo
entrega: 5 a 7 dias (valor de hoje cedo)
```

Nenhuma configuração do Istio escreveria "a combinar". Isso é decisão da loja.

## Quem já tem biblioteca

Java tem o Resilience4j, .NET tem o Polly, e quase toda linguagem tem algo parecido. Ao entrar no mesh:

**Migrar sem duplicar**

```fluxo
Liste as proteções que já estão no código
Escolha um dono para as repetições
Desligue no outro lado
Mantenha no código o plano B e o prazo total
Teste com um erro injetado
```

Duas repetições somadas viram [tempestade](/conceitos/tempestade-de-tentativas).

## E sem mesh nenhum?

```ramos
Vale instalar o Istio só pela resiliência?
Dois ou três serviços, uma linguagem -> não; use a biblioteca
Dezenas de serviços, várias linguagens -> sim, a regra igual para todos paga o custo
Já há Istio por segurança -> aproveite
```

> [!nao] Achar que o mesh dispensa o tratamento de erro
>
> Com Istio ou sem, a chamada **pode falhar**. O programa precisa esperar por 503 e 504 como espera por 200. O mesh diminui as vezes; não zera.

> [!atencao] Pergunte quem entende
>
> Se a proteção exige saber o que a chamada significa, ela é do programa. Se vale para qualquer chamada, é do mesh. E cada uma mora em **um** lugar só.
