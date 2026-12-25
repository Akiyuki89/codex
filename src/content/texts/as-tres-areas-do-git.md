> [!definicao]
>
> Antes de decorar comandos, entenda **onde a sua mudança está**. No Git, ela passa por três lugares até ficar gravada.

Quase toda confusão com o Git vem de não saber em qual deles o arquivo se encontra.

```animacao
tres-areas-do-git
```

## Os três lugares

- **Working tree:** a pasta de trabalho, com os arquivos que você edita.
- **Staging area:** a área de preparação, com o que vai entrar no próximo commit. Também se chama *index*.
- **Repositório:** os commits já gravados, dentro da pasta `.git`.

```fluxo
Working tree
git add
Staging area
git commit
Repositório local
git push
Remoto
```

> [!analogia]
>
> É como enviar uma encomenda. Você separa os itens na mesa, coloca na caixa só o que vai agora e lacra. O commit é a caixa lacrada, e o push é levá-la ao correio.

## Por que existe a área do meio?

Para escolher. Você mexeu em cinco arquivos, mas só dois fazem parte da correção. Prepare os dois, grave o commit, e os outros três ficam para depois.

## Veja acontecer

```bash
git add login.js       # prepara só este arquivo
git status --short
```

```text
A  login.js
 M menu.js
?? rascunho.txt
```

A primeira coluna é a área de preparação. A segunda é a pasta de trabalho.

- **`A` à esquerda:** arquivo novo, já preparado.
- **`M` à direita:** arquivo alterado, ainda não preparado.
- **`??`:** arquivo que o Git ainda não acompanha.

> [!nao] Achar que `git add` envia ao servidor
>
> `add` e `commit` acontecem só no seu computador. Quem envia é o `push`.
