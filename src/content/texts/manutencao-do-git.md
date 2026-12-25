> [!definicao]
>
> No dia a dia, o Git se arruma **sozinho**. Estes comandos são para quando ele fica lento, pesado ou reclama.

## Está pesado?

```bash
git count-objects -vH                 # veja size-pack
git filter-repo --analyze             # o que ocupa espaço, no histórico
```

A segunda ferramenta é [instalada à parte](/conceitos/limpar-o-historico) e só gera um relatório.

## Está lento?

```bash
git maintenance start    # agenda a manutenção em segundo plano
git maintenance run      # roda agora
git gc                   # compacta os objetos
```

> [!nao] `git gc --aggressive --prune=now`
>
> Demora muito, quase nunca compensa e apaga os commits soltos que o [reflog](/conceitos/recuperar-commits-perdidos) ainda poderia salvar.

## Está corrompido?

```bash
git fsck --full
```

Mensagens de `dangling` são normais: commits soltos, esperando a limpeza. Já `missing` ou `corrupt` é problema: o caminho mais seguro é clonar de novo e copiar os seus arquivos por cima.

## Erros comuns

| Mensagem | O que fazer |
| --- | --- |
| `index.lock: File exists` | Feche outros Git e o editor. Se nenhum estiver rodando, apague o arquivo `.git/index.lock` |
| `detected dubious ownership` | A pasta é de outro usuário. Corrija o dono, ou use `safe.directory` |
| `Filename too long` | No Windows: `git config --global core.longpaths true` |
| `not a git repository` | Você está fora da pasta do projeto |
