> [!definicao]
>
> O **cache** guarda uma pasta entre execuções, identificada por uma **chave**. Na próxima vez, em vez de baixar tudo da internet, o job restaura a pasta.

> [!analogia] A despensa
>
> Em vez de ir ao mercado todo dia, você olha a despensa. A **etiqueta** diz o que há no pote. Mudou a receita? Pote novo, com etiqueta nova.

```animacao
despensa-do-cache
```

## O jeito curto

```yaml
- uses: actions/setup-node@v7
  with:
    node-version: 24
    cache: npm
- run: npm ci
```

Isso guarda a pasta de **downloads** do npm, e não o `node_modules`. O `npm ci` continua montando tudo do zero, só que sem baixar.

## O jeito completo

```yaml
- uses: actions/cache@v6
  with:
    path: .next/cache
    key: next-${{ runner.os }}-${{ hashFiles('package-lock.json') }}-${{ hashFiles('src/**') }}
    restore-keys: |
      next-${{ runner.os }}-${{ hashFiles('package-lock.json') }}-
```

| Situação | O que acontece |
| --- | --- |
| A chave existe | Restaura e não grava nada no fim |
| Só o começo da chave bate | Restaura o mais recente e grava um novo |
| Nada bate | Começa vazio e grava no fim |

## Regras do cache

| Regra | Valor |
| --- | --- |
| Sem uso | Apagado depois de 7 dias |
| Espaço incluído | 10 GB por repositório |
| De branch para branch | Uma branch lê o próprio e o da `main`, não o da vizinha |

> [!nao] Chave que nunca muda
>
> Com `key: dependencias`, o primeiro conteúdo fica **para sempre**. Você atualiza os pacotes, e o cache continua entregando os velhos.

> [!atencao] Cache envenenado
>
> Se um workflow que roda código de estranhos consegue **gravar** no cache da `main`, o código dele chega ao seu deploy. Em workflows sensíveis, use `cache-mode: read` ou `none`, e não restaure cache ao gerar o pacote final.
