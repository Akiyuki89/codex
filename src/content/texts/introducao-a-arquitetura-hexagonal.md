## O que é

> [!definicao]
>
> A **arquitetura hexagonal**, também chamada de **Ports & Adapters**, coloca as regras da aplicação no centro. Tudo o que é tecnologia, como HTTP, banco de dados e filas, fica do lado de fora e se conecta por contratos.

> [!analogia] A analogia da entrada USB
>
> O computador define a entrada, e não o que será ligado nela. Teclado, fone e pendrive são feitos por empresas diferentes, mas todos funcionam porque respeitam o mesmo encaixe.
>
> A entrada é a **porta**. Cada aparelho que se encaixa nela é um **adaptador**. Trocar o teclado não exige abrir o computador.

---

O nome veio de Alistair Cockburn, que publicou a ideia em 2005. O hexágono é só o desenho que ele escolheu, porque dava espaço para mostrar várias portas em volta do centro. O número seis não tem significado.

## Qual problema ele resolve

> [!nao] A regra misturada com a tecnologia
>
> O código que cadastra um usuário também conhece o Express e o MongoDB. Trocar o banco mexe na regra, e testar a regra exige um banco ligado.

> [!sim] A regra isolada
>
> O cadastro só conhece contratos, como "salvar usuário". O banco pode mudar, e a regra pode ser testada em memória, em milissegundos.

## As peças

- **Núcleo:** as regras e as operações da aplicação. Não conhece nenhuma tecnologia de fora.
- **Porta de entrada:** o que a aplicação oferece, como "criar usuário".
- **Porta de saída:** o que a aplicação precisa de fora, como "salvar usuário".
- **Adaptador de entrada:** quem aciona a aplicação, como um controller HTTP ou um comando de terminal.
- **Adaptador de saída:** quem atende ao pedido do núcleo, como um repository do MongoDB.

## Como funciona

```animacao
hexagonal
```

## A regra que sustenta tudo

O núcleo define as portas, e os adaptadores dependem delas. **Nunca o contrário:** nenhum arquivo do núcleo importa um adaptador.

Na execução, o núcleo chega até o banco. No código, ele só conhece o contrato, e quem inicia a aplicação entrega a implementação pronta. É o princípio de inversão de dependência, o D do [SOLID](/conceitos/solid), aplicado ao sistema inteiro.

## Quando usar

> [!sim] Faz sentido quando
>
> - as regras de negócio são muitas e vão durar mais que as tecnologias em volta;
> - a mesma operação é acionada de vários lugares, como API, fila e terminal;
> - testar as regras sem subir banco nem fila faz diferença no dia a dia.

> [!nao] Pode não ser a melhor escolha quando
>
> - é um CRUD simples, em que quase não há regra para proteger;
> - o projeto é pequeno ou temporário, e as interfaces só acrescentam arquivos;
> - a equipe ainda está descobrindo o problema, e os contratos mudariam toda semana.

Para esses casos, o [MVC](/conceitos/introducao-a-arquitetura-mvc) costuma resolver com menos arquivos.

---

> [!atencao] O erro mais comum: hexagonal só nas pastas
>
> Criar `domain/`, `ports/` e `adapters/` não basta. Se um arquivo do domínio importa o Mongoose, a regra continua presa ao banco. O que vale é a direção dos imports, não o nome das pastas.
