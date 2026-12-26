> [!definicao]
>
> **`pull_request_target`** roda quando alguém abre um PR, mas com os **privilégios do seu repositório**: segredos e escrita. Foi feito para etiquetar e comentar, e não para testar.

> [!analogia] O estranho na cozinha
>
> `pull_request` é deixar a pessoa cozinhar **na cozinha do quintal**, sem chaves. `pull_request_target` é o **seu** cozinheiro, com as chaves, olhando o prato que ela trouxe.
>
> Tudo bem olhar. O problema é o seu cozinheiro **provar**.

```animacao
cozinha-do-quintal
```

## Comparando

| | `pull_request` | `pull_request_target` |
| --- | --- | --- |
| Arquivo de workflow usado | O do PR | O da branch padrão |
| Segredos em PR de fork | Não | **Sim** |
| Token | Só leitura | Pode escrever |
| Serve para | Lint, testes, build | Etiquetar, comentar |

## O erro clássico

```yaml
# ✗ Vulnerável
on: pull_request_target
jobs:
  testes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          ref: ${{ github.event.pull_request.head.sha }}
      - run: npm ci && npm test
```

O `npm ci` executa scripts do `package.json` **do estranho**, com os seus segredos na máquina.

> [!atencao] Novas barreiras
>
> O `actions/checkout` recusa hoje baixar o código de um fork nesse gatilho, a menos que você escreva `allow-unsafe-pr-checkout: true`. O GitHub também passou a bloquear o evento por padrão em repositórios públicos. Se você esbarrou nisso, a resposta quase nunca é desligar a trava.

## Uso correto

```yaml
name: Etiquetar
on: pull_request_target
permissions:
  contents: read
  pull-requests: write
jobs:
  etiquetar:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/labeler@v7 # não baixa nem executa o código do PR
```

## Preciso testar e depois comentar

Separe em dois workflows:

```fluxo
pull_request testa, sem segredos
Guarda o resultado como artefato
workflow_run lê o artefato e comenta
```

O segundo tem permissão de escrita e trata o artefato como **dado suspeito**: confere o formato e nunca o executa.
