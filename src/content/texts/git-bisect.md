> [!definicao]
>
> O `git bisect` acha **o commit que quebrou**, com uma [busca binária](/conceitos/busca-binaria) no histórico.

Funcionava na versão 1.0, não funciona agora, e há cem commits no meio. Em vez de olhar um por um, o Git corta pela metade a cada teste.

```animacao
bisect-corta-pela-metade
```

## À mão

```bash
git bisect start
git bisect bad              # o atual está quebrado
git bisect good v1.0.0      # este funcionava
```

O Git abre um commit do meio. Teste e responda:

```bash
git bisect good    # aqui funciona
git bisect bad     # aqui já está quebrado
```

Repita até ele dizer:

```text
79dd42d is the first bad commit
```

```bash
git bisect reset   # volta para onde você estava
```

## Sozinho

Se existe um teste que falha com o bug, o Git faz tudo:

```bash
git bisect start HEAD v1.0.0
git bisect run npm test
git bisect reset
```

O comando precisa terminar com **0** quando está bom e com outro código, de 1 a 124, quando está ruim. O **125** significa “não dá para testar este, pule”.

## Para dar certo

- O teste precisa dar **sempre o mesmo resultado**. Teste instável acusa o commit errado.
- Commits antigos podem pedir outras dependências. Use um script que instala e depois testa.
- Commits pequenos ajudam: no fim, você lê dez linhas, e não mil.
