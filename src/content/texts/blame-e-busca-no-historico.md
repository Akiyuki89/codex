> [!definicao]
>
> Antes de apagar aquela linha estranha, descubra **por que ela existe**. O histórico costuma ter a resposta.

## Quem mexeu nesta linha?

```bash
git blame -L 20,40 src/frete.ts
```

```text
1cf547c6 (Ana 2026-03-02 20) function calcularFrete(cep) {
938bee06 (Bia 2026-07-18 21)   if (cep.startsWith("69")) return 34.9;
```

Depois, leia o commit inteiro:

```bash
git show 938bee06
```

> [!sim] Blame é para entender, não para acusar
>
> O nome é ruim. A pergunta útil é “que problema esta linha resolveu?”, e quase sempre a mensagem do commit responde.

## Quando foi só formatação

Uma formatação em massa esconde o autor de verdade. Liste esses commits em um arquivo, e o blame passa por eles:

```bash
echo "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0" >> .git-blame-ignore-revs
git config blame.ignoreRevsFile .git-blame-ignore-revs
```

O GitHub também respeita esse arquivo. O `-w` ignora mudanças de espaço.

## Quando este trecho entrou ou saiu?

| Pergunta | Comando |
| --- | --- |
| Quando `calcularFrete` entrou ou saiu? | `git log -S"calcularFrete" --oneline` |
| Que commits mexeram em linhas assim? | `git log -G"cep.*69" --oneline` |
| Qual é a história destas linhas? | `git log -L 20,40:src/frete.ts` |
| Quem mais contribuiu? | `git shortlog -sn HEAD` |

O `-S` acha até código que **já foi apagado**. Acrescente `-p` para ver as mudanças.

## Buscar no código

```bash
git grep -n "TODO"
git grep -n "calcularFrete" -- "*.ts"
git grep "calcularFrete" v1.0.0       # em uma versão antiga
```

Ele olha só os arquivos versionados, então ignora a `node_modules`.
