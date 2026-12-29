> [!definicao]
>
> Um **projeto integrador** junta, em um sistema só, o que você viu separado. Este é uma loja que abre uma **venda relâmpago**: pouco estoque, muita gente e tudo ao mesmo tempo.

> [!analogia] A porta da loja na liquidação
>
> Antes da liquidação, a gerente **não** pinta a vitrine primeiro. Ela pergunta: onde alguém pode se machucar? Quantos cabem? E se o caixa travar? A corda da fila, a saída livre e o segundo caixa nascem dessas perguntas. A vitrine fica por último, e a loja abre sem susto.

```animacao
porta-da-liquidacao-java
```

## O pedido da Lia

> “No dia 20, ao meio-dia, vou pôr **100 bolos de Natal** à venda pela internet. No ano passado vendi 131, e tive de ligar para 31 pessoas pedindo desculpas. Três foram cobradas duas vezes.”

Não há uma palavra ali sobre Java. Há duas dores: **vender o que não existe** e **cobrar de novo**.

## O que não pode acontecer

| Desastre | Por que acontece | Quem impede |
| --- | --- | --- |
| Vender 131 bolos de 100 | Dois pedidos leem “resta 1” no mesmo instante | O banco desconta e confere em **um** comando |
| Cobrar duas vezes | A pessoa clicou de novo, ou a mensagem se repetiu | Uma **chave** por compra |
| Pedido que some | O programa caiu entre salvar e avisar | O aviso é gravado **junto** com o pedido |
| Tudo parado porque o cartão está lento | A loja espera a resposta | Cobrança por fila, fora do pedido |
| Bia ver o pedido do Rui | Ninguém conferiu o dono | A pergunta leva **quem** está pedindo |

## Os requisitos

| O sistema deve | Como sabemos |
| --- | --- |
| Mostrar os produtos a qualquer pessoa | Teste da API |
| Vender no máximo 4 de cada, por pedido | Teste do domínio |
| Nunca passar do estoque | Teste com 300 compras juntas |
| Aceitar o mesmo pedido repetido sem duplicar | Teste do caso de uso |
| Cobrar uma vez só, mesmo com falha no meio | Teste com a fila |
| Aceitar **200 compras e 400 visitas por segundo** | Teste de carga |
| Responder 95 em cada 100 compras em menos de 300 ms | Teste de carga |

Requisito sem **número** nem **teste** é desejo. “Tem de ser rápido” não ajuda ninguém a decidir nada.

## O caminho de uma compra

**Do clique ao bolo**

```fluxo
O cliente manda a compra, com a sua ficha e uma chave
A loja confere quem é e o que quer
Em uma transação: pedido, aviso e estoque
A loja responde 201: aguardando pagamento
O carteiro leva o aviso para a fila
A cobrança lê a fila e chama a maquininha
O pedido fica pago, ou é recusado e o bolo volta
```

Quem compra recebe a resposta no quarto passo. A maquininha pode demorar o quanto quiser: isso não prende a página.

## As pastas

```arvore
loja/
├── pom.xml
├── Dockerfile
├── src/main/java/loja/
│   ├── dominio/  # as regras da loja, em Java puro
│   ├── aplicacao/  # o que se pode fazer, e as portas
│   ├── adaptador/
│   │   ├── web/  # recebe pedidos
│   │   ├── banco/  # fala com o PostgreSQL
│   │   ├── fila/  # fala com o RabbitMQ
│   │   └── pagamento/  # fala com a maquininha
│   └── config/  # monta tudo e tranca as portas
└── src/test/java/loja/
```

As duas primeiras pastas não importam **nada** de fora do Java. Um teste confere isso a cada build.

## O que escolhemos, e o que ficou de fora

| Escolha | Motivo | O preço |
| --- | --- | --- |
| Um sistema só | Um time, um deploy, uma transação | Cresceu demais? Divida depois |
| SQL direto, com `JdbcClient` | Dois ou três comandos decidem tudo aqui, e queremos vê-los | Escrever o mapeamento à mão |
| PostgreSQL | Já resolve a disputa pelo último bolo | O estoque mora em um lugar só |
| RabbitMQ | Fila de tarefas com fila de erros | Mais um programa para cuidar |
| Java 25 e Spring Boot 4 | Threads virtuais, versão com suporte | |

Ficaram de fora: carrinho salvo, frete, nota fiscal, cadastro de clientes e a tela. O login é de outro sistema, e a loja só **confere a ficha** que ele emite.

- [ ] Sei dizer o que não pode acontecer, sem citar tecnologia
- [ ] Cada requisito aponta para um teste

> [!nao] Precisa de tudo isto?
>
> Para vender dez bolos por semana, um caderno serve. O projeto é maior do que a cantina pede, de propósito: é onde o curso inteiro aparece junto.

> [!atencao] Começar pelas pastas
>
> Quem abre a IDE antes de conversar com a Lia faz uma loja linda, que vende 131 bolos.
