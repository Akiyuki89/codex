> [!definicao]
>
> Estes comandos cuidam de **arquivos**, sem mexer nos commits. Para desfazer commits, veja [Correções e desfazer cagadas](/conceitos/desfazer-no-git).

## Restaurar

```bash
git restore --staged app.ts       # tira da preparação, mantém a mudança
git restore app.ts                # descarta a mudança
git restore --source=HEAD~2 app.ts  # traz a versão de dois commits atrás
```

> [!atencao] `git restore` não tem volta
>
> A mudança descartada nunca virou commit, então o Git não tem de onde recuperar. Olhe o `git diff` antes.

Em textos mais antigos, você vai ver `git checkout -- app.ts`. Faz o mesmo que `git restore app.ts`. O comando antigo também troca de branch, e essa mistura causava acidentes.

## Renomear e apagar

```bash
git mv user.ts users.ts     # renomeia e já prepara
git rm legado.ts            # apaga do disco e prepara a remoção
git rm --cached .env        # para de versionar, mas mantém no disco
```

Renomear pelo editor também funciona. No commit, o Git percebe que o conteúdo é parecido e mostra como renomeação.

## Limpar arquivos não rastreados

O `restore` não toca em arquivos que o Git nunca acompanhou. Para esses existe o `clean`:

```bash
git clean -nd    # só mostra o que seria apagado
git clean -fd    # apaga arquivos e pastas não rastreados
```

> [!nao] Rodar `git clean -fdx` sem olhar
>
> O `x` inclui os ignorados. Lá se vão `node_modules`, que volta, e o seu `.env`, que não volta.
