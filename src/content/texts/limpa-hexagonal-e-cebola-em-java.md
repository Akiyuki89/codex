> [!definicao]
>
> **Hexagonal**, **cebola** e **limpa** são três descrições da mesma ideia: as regras no centro, a tecnologia na borda, e as dependências apontando para dentro.

> [!analogia] Mandioca, aipim e macaxeira
>
> No Sudeste, mandioca. No Rio, aipim. No Nordeste, macaxeira. Três nomes, **a mesma raiz**. A receita muda um pouco de lugar para lugar, e cada um jura que a sua é a certa. Duas pessoas podem discutir a tarde inteira sem perceber que falam do mesmo prato. Se alguém na sua equipe diz “hexagonal” e outro diz “limpa”, provavelmente é macaxeira.

```animacao
mandioca-aipim-e-macaxeira-java
```

## Quem disse o quê

| | Hexagonal | Cebola | Limpa |
| --- | --- | --- | --- |
| Autor | Alistair Cockburn | Jeffrey Palermo | Robert C. Martin |
| Ano | 2005 | 2008 | 2012 |
| Outro nome | Portas e adaptadores | *Onion* | *Clean* |
| Desenho | Um hexágono | Anéis | Anéis |
| Foco | A conversa com o mundo | As camadas de dentro | Os casos de uso |

O hexágono tem seis lados só para dar espaço no desenho. **Não** há seis de nada.

## O que cada uma acrescenta

**Hexagonal** olha para a **fronteira**. Quem está fora conversa por **portas**, e cada porta aceita qualquer **adaptador** que encaixe. Ela trata tela, teste e robô como iguais: todos são alguém batendo à porta.

**Cebola** olha para **dentro**. Diz que o centro também tem camadas: o modelo no meio, os serviços de domínio em volta, os de aplicação depois.

**Limpa** juntou as duas e deu um lugar de honra aos **casos de uso**: cada coisa que o sistema faz é uma classe com nome de ação.

## Dicionário

O mesmo arquivo do nosso projeto, nos três idiomas:

| Arquivo | Hexagonal | Cebola | Limpa |
| --- | --- | --- | --- |
| `Pedido` | Domínio | *Domain model* | Entidade |
| `FecharPedido` | Porta de entrada | *Application service* | Caso de uso |
| `Pedidos` (interface) | Porta de saída | Interface de repositório | *Gateway* |
| `PedidoController` | Adaptador de entrada | Infraestrutura | *Controller* |
| `PedidosNoPostgres` | Adaptador de saída | Infraestrutura | Implementação do gateway |

```ramos
No projeto da cantina
cantina
  dominio (Pedido, Item, Dinheiro)
  aplicacao (FecharPedido, Pedidos, Avisos)
  adaptador (web, banco, memoria)
  config (Montagem)
```

Neste curso, usamos as palavras `dominio`, `aplicacao` e `adaptador`. Não porque sejam as melhores, e sim porque é preciso escolher.

## Em que elas concordam

1. As regras não conhecem a tecnologia
2. As dependências apontam para dentro
3. As interfaces de que as regras precisam moram **com as regras**
4. Dá para testar o centro sozinho

Se um projeto cumpre as quatro, pode ter o nome que for. Se não cumpre, o nome não ajuda.

- [ ] A equipe usa **um** vocabulário
- [ ] Ele está escrito, com um exemplo de cada peça
- [ ] As pastas usam as mesmas palavras da conversa
- [ ] Ninguém discute o nome antes de olhar as setas

> [!nao] DDD é outra coisa
>
> *Domain-Driven Design* fala de **entender o negócio** e modelar as regras. Combina muito bem com as três, e não é nenhuma delas. É o assunto do próximo módulo.

> [!atencao] Copiar a estrutura de um repositório famoso
>
> Muitos exemplos na internet têm vinte pastas para salvar um nome. Eles mostram **todas** as peças de uma vez, para ensinar. Não são uma sugestão de tamanho.
