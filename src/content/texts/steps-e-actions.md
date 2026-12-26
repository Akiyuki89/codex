> [!definicao]
>
> Um **step** é um passo do job. Com `run`, você escreve o comando. Com `uses`, chama uma **action**: um passo pronto que alguém empacotou.

> [!analogia] Fazer ou comprar pronto
>
> O molho você pode fazer do zero, com `run`, ou comprar o pote, com `uses`. O pote economiza tempo, desde que você **leia o rótulo**.

## As actions que você mais vai ver

| Action | Faz |
| --- | --- |
| `actions/checkout@v7` | Baixa o código do repositório |
| `actions/setup-node@v7` | Instala o Node e guarda o cache |
| `actions/cache@v6` | Guarda pastas entre execuções |
| `actions/upload-artifact@v7` | Guarda um arquivo da execução |
| `actions/github-script@v9` | Usa a API do GitHub com JavaScript |

## O que passa de um passo para o outro

```animacao
terminal-novo-a-cada-passo
```

| Coisa | Passa? | Como fazer passar |
| --- | --- | --- |
| Arquivos no disco | Sim | |
| `cd pasta` | Não | `working-directory: pasta` |
| `export X=1` | Não | `echo "X=1" >> "$GITHUB_ENV"` |
| Um executável novo no PATH | Não | `echo "$PWD/bin" >> "$GITHUB_PATH"` |

```yaml
steps:
  - uses: actions/checkout@v7

  - name: Definir a versão
    run: echo "VERSAO=$(node -p "require('./package.json').version")" >> "$GITHUB_ENV"

  - name: Usar a versão
    working-directory: app
    run: echo "Gerando a versão $VERSAO em $(pwd)"
```

> [!atencao] A variável só vale no passo seguinte
>
> Quem grava em `GITHUB_ENV` **não** vê o valor no mesmo passo. Testamos: no próprio passo vem vazio, no próximo vem certo.

## Vários comandos no mesmo passo

```yaml
- run: |
    npm run lint
    npm test
```

O passo para no **primeiro** comando que falha.

> [!atencao] Um cano esconde a falha
>
> Em `npm test | tee log.txt`, vale o resultado do **último** comando, e o teste quebrado fica verde. Escreva `shell: bash` no passo: isso liga o `pipefail`.
