> [!definicao]
>
> Quando o conflito é grande, o problema não é o Git. É **não saber o que cada lado queria**. Estas ferramentas mostram isso.

## Veja como era antes

O formato padrão mostra os dois lados, mas não o original. Ligue o `zdiff3`:

```bash
git config --global merge.conflictStyle zdiff3
```

```text
<<<<<<< HEAD
porta = 5000
||||||| 4c2cbd7
porta = 3000
=======
porta = 4000
>>>>>>> feature/config
```

A parte do meio é a versão de **antes** das duas mudanças. Agora dá para ver o que cada lado fez: um trocou 3000 por 5000, e o outro, por 4000.

## Descubra os motivos

```bash
git log --merge --oneline -- config.ini   # os commits que brigaram
git diff --ours                           # o que mudou em relação ao meu
git diff --theirs                         # e em relação ao deles
```

## O mesmo conflito, toda semana

Um branch longo, atualizado por rebase, traz o mesmo conflito várias vezes. O `rerere` guarda a sua solução e a **repete**:

```bash
git config --global rerere.enabled true
```

```text
Resolved 'config.ini' using previous resolution.
```

Ele preenche o arquivo, mas não marca como resolvido. Confira e rode `git add`. Se guardou uma solução errada, use `git rerere forget config.ini`.

## Vai dar conflito?

```bash
git merge-tree main feature/login
```

Calcula o merge **sem mexer em nada** e lista os conflitos. O código de saída é 1 quando há algum, útil em scripts.

## Conflito enorme: divida

1. Desista por ora: `git merge --abort`.
2. Traga a `main` **aos poucos**, commit a commit importante, em vez de tudo de uma vez.
3. Separe o que é só formatação: rode o mesmo formatador nos dois lados antes do merge.
4. Chame quem escreveu o outro lado. Dez minutos juntos valem mais do que uma tarde adivinhando.

> [!sim] Depois de resolver
>
> Rode os testes e leia `git diff HEAD`. É em conflito grande que some a correção de alguém.
