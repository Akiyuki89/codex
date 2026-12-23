## Definição

> [!definicao]
>
> **Code Review** é a prática de **outra pessoa ler a mudança** antes de ela entrar no projeto. Serve para encontrar problemas e espalhar conhecimento.

## Como funciona

O que olhar primeiro:

- **Funcionamento:** resolve o problema? E nos casos difíceis?
- **Clareza:** outra pessoa consegue entender?
- **Segurança:** expõe dados ou abre uma brecha?
- **Testes:** o que mudou está coberto?

Formatação e estilo devem ficar com ferramentas automáticas.

## Exemplo

No lugar de “isso está errado”, o comentário diz: “Se a lista vier vazia, esta linha falha. Que tal tratar esse caso?” Aponta o problema, mostra o motivo e sugere um caminho.

## Quando usar

> [!sim] Use quando
>
> Mais de uma pessoa mantém o mesmo código.

> [!nao] Erro comum
>
> Enviar mudanças enormes. Com 1.500 linhas, ninguém revisa de verdade.
