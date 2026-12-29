> [!definicao]
>
> **Hexagonal**, ou portas e adaptadores, **cebola** (*onion*) e **limpa** (*clean*) são três descrições de uma mesma ideia: o miolo guarda as regras, e o mundo de fora se encaixa nele.

> [!analogia] Mandioca, aipim, macaxeira
>
> Em cada região o nome é um. Na feira de Recife você pede macaxeira, e na do Rio, aipim. A raiz é a mesma, e cozinha igual. Discutir qual nome é o **certo** não põe comida na mesa. Combinar o nome com quem vai cozinhar com você, sim.

```animacao
mandioca-aipim-php
```

## De onde veio cada uma

| | Quem e quando | O que destaca |
| --- | --- | --- |
| Hexagonal | Alistair Cockburn, 2005 | Há um dentro e um fora. Eles conversam por **portas** |
| Cebola | Jeffrey Palermo, 2008 | O domínio no centro, e o banco na **casca** |
| Limpa | Robert C. Martin, 2012 | A regra da dependência, e os **casos de uso** |

O hexágono não tem seis lados por um motivo. Cockburn queria espaço no desenho para várias portas, e fugir das camadas empilhadas de cima para baixo.

## O dicionário

| Nesta trilha | Hexagonal | Cebola | Limpa |
| --- | --- | --- | --- |
| `Dominio` | Aplicação (dentro) | Domain Model | Entities |
| `Aplicacao` | Aplicação (dentro) | Application Services | Use Cases |
| Interface que o caso de uso pede | Porta de saída | Interface no centro | Gateway |
| O próprio caso de uso, visto de fora | Porta de entrada | Service | Input Boundary |
| `PedidosPdo` | Adaptador de saída | Infrastructure | Gateway, implementado |
| Controlador | Adaptador de entrada | UI | Controller |

## A pasta com os nomes da hexagonal

O mesmo sistema, outro vocabulário:

```arvore
src/Pedido/
  Dominio/
    Pedido.php
  Aplicacao/
    Porta/
      Entrada/FazerPedido.php      # interface
      Saida/Pedidos.php            # interface
    FazerPedidoServico.php
  Adaptador/
    Entrada/Web/PedidoController.php
    Saida/Banco/PedidosPdo.php
```

Repare na interface de **entrada**. Ela existe para o controlador depender de um contrato, e não da classe do caso de uso. Em PHP, quase sempre é cerimônia: há uma implementação só, para sempre. Nesta trilha, o controlador chama a classe diretamente.

## Entrada e saída

Este par de palavras vale guardar, qualquer que seja o desenho:

**O caminho de uma visita**

```fluxo
Adaptador de entrada | o controlador traduz o HTTP
Caso de uso | decide
Porta de saída | a interface Pedidos
Adaptador de saída | o PDO traduz para SQL
```

**Entrada** é quem chama a loja: web, terminal, fila. **Saída** é quem a loja chama: banco, e-mail, pagamento.

## E o DDD?

É outra conversa. DDD trata de **como modelar** o domínio: a linguagem, os agregados, os contextos. As três arquiteturas tratam de **onde pôr** esse domínio. Combinam muito, e uma não exige a outra.

## Os quatro círculos do desenho famoso

O desenho da arquitetura limpa tem quatro anéis. O próprio autor avisa que o número não é regra: podem ser três, podem ser cinco. O que não muda é a direção das setas. Se alguém recusar o seu código por “faltar a camada de *presenters*”, volte a essa frase.

## O que fica

- [ ] Leio “porta de saída” e penso em interface.
- [ ] O time usa um vocabulário só, e está escrito no LEIA-ME.
- [ ] Entrada chama a loja, e saída é chamada por ela.
- [ ] Não discuto o nome da mandioca.

> [!nao] Qual usar em uma entrevista?
>
> Fale da ideia: regras no centro, dependências para dentro, interfaces nas fronteiras. Depois cite os três nomes. Quem sabe explicar com o próprio projeto vai melhor do que quem decorou os anéis.

> [!atencao] Lembre assim
>
> Macaxeira, aipim ou mandioca: cozinhe.
