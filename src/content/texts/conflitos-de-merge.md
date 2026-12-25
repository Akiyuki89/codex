> [!definicao]
>
> Um **conflito** acontece quando os dois lados mudaram o **mesmo trecho**. O Git não adivinha a intenção de ninguém, então para e pergunta.

Não é erro nem castigo. É o Git se recusando a jogar fora o trabalho de alguém.

```animacao
conflito-de-merge
```

## O que aparece no arquivo

```text
<<<<<<< HEAD
porta = 5000
=======
porta = 4000
>>>>>>> feature/config
```

- **Parte de cima:** a versão do branch em que você está.
- **Parte de baixo:** a versão que está chegando.

## Como resolver

1. Rode `git status` para ver os arquivos em conflito.
2. Leia os dois lados e entenda o que cada pessoa queria.
3. Escreva a versão final e apague as três linhas de marcadores.
4. Rode os testes.
5. Marque como resolvido e finalize.

```bash
git add config.ini
git commit            # o Git já sugere a mensagem do merge
```

A versão certa pode ser um lado, o outro ou uma **mistura dos dois**.

## Quando um lado vale inteiro

```bash
git checkout --ours config.ini      # fica com o branch atual
git checkout --theirs config.ini    # fica com o que está chegando
git add config.ini
```

Serve para arquivos que não se resolvem à mão, como uma imagem. No `package-lock.json`, resolva o `package.json` e rode `npm install`, que refaz o arquivo.

> [!nao] Aceitar um lado sem ler
>
> É assim que a correção de ontem some em silêncio. Ninguém percebe até o bug voltar.

## Ter menos conflitos

- Branches que duram dias, não semanas.
- Trazer a `main` para o seu branch com frequência.
- Separar a formatação em massa das mudanças de comportamento.
- Avisar a equipe antes de uma refatoração grande.
