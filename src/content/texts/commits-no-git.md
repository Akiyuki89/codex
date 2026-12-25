> [!definicao]
>
> Um **commit** é uma foto do projeto naquele momento. Ele guarda o conteúdo, o autor, a data, a mensagem e quem veio antes.

Essa ligação com o anterior forma o histórico. Cada commit tem um código único, o **hash**, como `a1b2c3d`.

## O ciclo básico

```fluxo
Editar
git status
git diff
git add
git diff --staged
git commit
```

```bash
git status                  # o que mudou?
git diff                    # como mudou?
git add src/pagamento.ts    # prepara
git diff --staged           # confere o que vai entrar
git commit -m "feat: valida o valor do pagamento"
```

Parece muito passo, mas os dois `diff` levam segundos e evitam enviar `console.log`, senha e mudança acidental.

## Escolher só uma parte

Você corrigiu um bug e ajustou o layout no mesmo arquivo. São dois assuntos, então merecem dois commits:

```bash
git add -p
```

O Git mostra cada trecho e pergunta o que fazer:

- **`y`:** inclui o trecho.
- **`n`:** deixa de fora.
- **`s`:** divide em pedaços menores.
- **`q`:** encerra.

## O que faz um bom commit

> [!sim] Uma ideia por commit
>
> Ele faz sentido sozinho, o projeto continua funcionando e a mensagem cabe em uma frase. Desfazer é simples.

> [!nao] O commitão de sexta-feira
>
> Trinta arquivos e a mensagem “ajustes”. Ninguém consegue revisar, e desfazer uma parte leva o resto junto.

## Commit é local

Depois do commit, a mudança está gravada **no seu computador**. Ela só chega ao GitHub com o `git push`.
