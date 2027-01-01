> [!definicao]
>
> **Cadeia de suprimentos** é todo o caminho do código que não é seu até chegar ao seu programa. **`npm audit`** confere as versões instaladas com uma lista de **falhas já conhecidas**.

> [!analogia] O fornecedor do fornecedor
>
> Você compra leite de uma fazenda de confiança. Mas a ração vem de outra empresa, e a embalagem, de uma terceira. Um problema em **qualquer elo** chega ao sorvete. Você não visita todas, mas pode saber **quem são** e quantas são.

```animacao
fornecedor-do-fornecedor-js
```

## Ver quem entrou

Em um projeto de exemplo, com dois pacotes inventados:

```bash
npm ls --all
npm explain corante
```

```text saída
loja@1.0.0
└─┬ calda@2.1.0
  └── corante@1.0.3

corante@1.0.3
node_modules/corante
  corante@"^1.0.0" from calda@2.1.0
  node_modules/calda
    calda@"^2.0.0" from the root project
```

Você pediu `calda`, e veio `corante` junto. `npm explain` responde "**por culpa de quem** isto está aqui?".

## npm audit

O comando envia ao registro a lista de pacotes e versões e recebe as falhas conhecidas. Por depender da rede, não foi executado aqui.

```bash
npm audit                     # o que há de errado
npm audit --omit=dev          # só o que vai para produção
npm audit fix                 # atualiza dentro das faixas permitidas
```

Leia com calma. Uma falha "alta" em uma ferramenta que só roda no seu computador pode não afetar ninguém. Uma "média" na biblioteca que recebe dados do público pode ser urgente.

`npm audit fix --force` aceita trocar a versão **maior**, e pode quebrar o projeto. Use sabendo disso, com testes.

## O que o audit não vê

Ele conhece falhas **já publicadas**. Um pacote invadido hoje de manhã não está na lista. Para isso:

| Cuidado | Como |
| --- | --- |
| Menos pacotes | Dez linhas suas dispensam uma biblioteca? |
| Nome conferido | Copie da documentação oficial |
| Versões travadas | Lock no Git e `npm ci` no servidor |
| Esperar um pouco | `min-release-age` no `.npmrc` evita versões recém-publicadas |
| Sem scripts de instalação | `npm install --ignore-scripts` |
| Conferir assinaturas | `npm audit signatures` |
| Atualização automática em PR | Dependabot ou Renovate, com testes |

Os **scripts de instalação** são o ponto mais delicado: um pacote pode rodar um comando no seu computador ao ser instalado, antes de você usar qualquer coisa dele.

## Forçar a versão de um neto

Quando a falha está em algo que você não instalou direto, e o dono ainda não atualizou:

```json
{
  "overrides": { "corante": "1.0.4" }
}
```

Anote o motivo e a data, e remova quando não precisar mais.

> [!atencao] Lista zerada não é garantia
>
> Zero avisos quer dizer "nenhuma falha **conhecida**". E o contrário também: um projeto com avisos pode estar seguro, se o trecho com falha nunca é usado. O `audit` é um bom começo de conversa, e não o veredito.
