> [!definicao]
>
> Os **Padrões Criacionais** (Creational Patterns) são “receitas” usadas na programação para resolver um problema específico: **como criar objetos** de forma flexível e segura.

Em vez de criar um objeto diretamente no código (o que pode engessar o sistema e gerar dependências), esses padrões delegam ou escondem a lógica de *como* essas coisas são construídas.

## A analogia da fábrica

Imagine que você quer comprar um carro. Você não precisa saber soldar o chassi, montar o motor ou pintar a lataria. Você simplesmente vai até a montadora e diz: “Quero um carro modelo X”. A fábrica lida com toda a complexidade da montagem e te entrega o carro pronto para rodar.

```animacao
fabrica-de-objetos
```

> [!sim]
>
> Na programação, o Padrão Criacional é essa “fábrica”. Ele monta o objeto nos bastidores e o entrega pronto para o resto do seu código usar.

## Por que eles são úteis?

- **Ocultam a complexidade:** o código que *usa* o objeto não precisa saber os detalhes difíceis de como ele foi construído.
- **Trazem flexibilidade:** permitem mudar a forma como os objetos são criados no futuro sem quebrar o resto do sistema.
- **Evitam repetição:** centralizam a lógica de criação em um só lugar.
