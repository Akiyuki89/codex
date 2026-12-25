> [!definicao]
>
> Com histórico longo e milhares de arquivos, clonar demora e o `git status` engasga. Dá para trabalhar só com **a parte que interessa**.

## Os três recursos

### Clone parcial

Baixa todos os commits, mas o conteúdo dos arquivos antigos só vem quando for preciso.

### Sparse checkout

Mostra na pasta só os diretórios escolhidos. O resto existe no Git, mas não ocupa o disco.

### Clone superficial

Baixa só os últimos commits. Use em CI, não no dia a dia, porque o `log` e o `blame` ficam sem passado.

---

## Juntando os dois primeiros

```bash
git clone --filter=blob:none --sparse URL
cd projeto
git sparse-checkout set apps/api libs/shared
```

A pasta fica com os arquivos da raiz e esses dois diretórios.

```bash
git sparse-checkout add docs     # traz mais um
git sparse-checkout list
git sparse-checkout disable      # volta a mostrar tudo
```

## Deixar mais rápido

```bash
git maintenance start                     # tarefas em segundo plano
git config core.fsmonitor true            # vigia os arquivos (macOS e Windows)
git config core.untrackedCache true
```

O **Scalar**, que vem com o Git, faz um clone já com tudo isso ligado: `scalar clone URL`.

> [!nao] Otimizar um repositório pequeno
>
> Se o `git status` responde na hora, você não precisa de nada daqui. Antes de tudo, veja se o peso não vem de arquivos que nem deveriam estar no Git.
