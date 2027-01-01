> [!definicao]
>
> Uma **convenção de código** é um acordo sobre **como escrever**: nomes, ordem, o que usar e o que evitar. Há guias prontos, como o da **Airbnb**, o do **Google** e o **Standard**.

> [!analogia] Mão direita no trânsito
>
> Dirigir pela direita não é melhor do que pela esquerda. O que importa é que **todos façam igual**. Pior que qualquer um dos dois é cada um escolher na hora.

```animacao
mao-direita-no-transito-js
```

## Nomes

| O quê | Como | Exemplo |
| --- | --- | --- |
| Variável, função | camelCase | `precoTotal`, `calcularFrete` |
| Classe, componente | PascalCase | `Pedido`, `BotaoDePagar` |
| Valor fixo combinado | MAIÚSCULAS | `LIMITE_DE_BOLAS` |
| Verdadeiro ou falso | Pergunta | `temCalda`, `estaAberta`, `podePagar` |
| Arquivo | Um só jeito no projeto | `calcular-frete.js` |
| Campo privado | `#` | `#saldo` |

Arquivos com minúsculas e traços evitam um problema real: no Windows e no Mac, `Loja.js` e `loja.js` costumam ser o mesmo; no servidor Linux, **não**.

## Os guias famosos

| Guia | Marca registrada |
| --- | --- |
| Airbnb | Muito completo, explica o porquê de cada regra; com ponto e vírgula |
| Standard | Sem ponto e vírgula e sem configuração nenhuma |
| Google | Com ponto e vírgula; hoje aponta para o TypeScript |

Leia o da Airbnb pelos **motivos**: é uma boa aula. Mas confira a data das regras. Várias nasceram quando a linguagem era outra, e o pacote `eslint-config-airbnb` demorou a acompanhar as versões novas do ESLint.

## Montar o seu

- **Aparência**: Prettier. Assunto encerrado.
- **Defeitos**: o conjunto recomendado do ESLint, com o do seu framework.
- **O que a máquina não vê**: uma página curta no repositório. Onde ficam os testes? Em que idioma são os nomes? Quando criar uma pasta?

```text CONVENCOES.md
Nomes de domínio em português (pedido, frete). Termos técnicos em inglês (fetch, cache).
Testes ao lado do arquivo: frete.js e frete.test.js.
Um default export só em páginas; no resto, exports com nome.
```

## Português ou inglês?

Os dois funcionam. Misturar `getPedido`, `buscarOrder` e `obterCliente` no mesmo projeto, não. Um bom acordo é usar a **língua em que o time conversa com o cliente** para as palavras do negócio.

> [!atencao] A regra sem motivo
>
> "É assim porque sempre foi" faz as pessoas contornarem. Se ninguém lembra por que a regra existe, tire-a. E, na revisão de código, comentário sobre espaço e aspas é sinal de que falta uma ferramenta.
