> [!definicao]
>
> Quando um sistema é dividido em vários **serviços** (programas pequenos, cada um com a sua tarefa), eles passam a conversar pela **rede**. A conversa vira uma parte do sistema que também precisa de cuidado.

> [!analogia] O escritório que cresceu
>
> Com três pessoas na mesma sala, quem precisa de algo **fala alto**. Com trezentas em dez andares, a mesma pergunta vira telefonema, crachá, recado perdido e fila na recepção. O trabalho é o mesmo; a **conversa** é que ficou difícil.

```animacao
escritorio-que-cresceu-istio
```

## O que muda quando a chamada passa pela rede

Em um programa só, `calcularFrete(pedido)` responde sempre, na hora. Se frete vira outro serviço, a mesma linha pode:

| O que acontece | O que a pessoa vê |
| --- | --- |
| Demorar 8 segundos | A tela parada |
| Não responder nunca | A tela parada para sempre |
| Falhar uma vez em cada cem | "Às vezes dá erro" |
| Ser lida por alguém no caminho | Nada, e esse é o perigo |
| Vir de um serviço que não devia chamar | Nada também |

## A conta de quantas conversas

Com poucos serviços, dá para desenhar tudo em um guardanapo. O número de pares possíveis cresce muito mais rápido que o de serviços:

| Serviços | Pares possíveis |
| --- | --- |
| 3 | 3 |
| 10 | 45 |
| 30 | 435 |
| 100 | 4.950 |

Ninguém usa todos os pares. Mas com cem serviços, ninguém mais sabe de cabeça quem fala com quem.

## O jeito antigo: cada serviço se vira

Cada equipe escreve, no próprio programa, as mesmas cinco coisas:

```arvore
pedidos/
├── src/
│   ├── pedidos.js        # o que interessa ao negócio
│   ├── prazo.js          # desistir se demorar
│   ├── tentar-de-novo.js # repetir se falhar
│   ├── senha.js          # provar quem é
│   ├── cifrar.js         # esconder a conversa
│   └── contar.js         # medir tempo e erros
```

São cinco arquivos que não vendem nada. E o serviço de frete, escrito em Java, precisa dos cinco de novo, em Java. O de estoque, em Go, também.

> [!sim] Tentar de novo sem combinar
>
> Se o serviço A tenta 3 vezes, e B, que ele chama, também tenta 3 vezes, uma falha em C recebe **9 chamadas**. Cada equipe fez o certo sozinha, e o conjunto derruba C.

## A ideia que muda o jogo

Essas cinco coisas não dependem do que o serviço faz. Pedidos, frete e estoque precisam **do mesmo** prazo, da mesma senha e da mesma contagem. Então elas podem sair do programa e ir para um ajudante que fica **ao lado** dele, igual para todos.

**Quem cuida da conversa**

```fluxo
Antes: cada programa carrega o seu código de rede
Depois: um ajudante ao lado cuida da rede
O programa volta a cuidar só do negócio
```

Esse conjunto de ajudantes, com um lugar central para dar as ordens, é o **service mesh**, tema do [próximo artigo](/conceitos/o-que-e-um-service-mesh).

> [!nao] Dividir em serviços cedo demais
>
> O mesh trata um problema que aparece com **muitos** serviços. Um sistema com dois ou três não tem esse problema, e um programa só, bem organizado, não tem nenhum.

> [!atencao] A rede entrou no meio
>
> Dividir um sistema em serviços coloca a rede no meio de cada chamada. Prazo, nova tentativa, identidade, sigilo e medição passam a ser necessários em todos, e são iguais em todos. Por isso podem sair do programa.
