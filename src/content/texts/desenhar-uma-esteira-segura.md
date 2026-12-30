> [!definicao]
>
> A **esteira** (*pipeline*) é a sequência automática que leva uma mudança do computador de quem programa até o ar. Uma **esteira segura** faz duas coisas: confere a mudança no caminho e **protege a si mesma**. Este módulo trata das duas, com ferramentas de verdade.

> [!analogia] O lava-rápido
>
> O carro passa por etapas em ordem: jato, espuma, escova, secagem. Se a antena estiver erguida, um sensor para tudo **antes** da escova. Ninguém seca para depois lavar. E, no fim, sai o **mesmo** carro que entrou, e não outro parecido.

```animacao
lava-rapido
```

## As perguntas, em ordem

A visão geral está em [segurança no pipeline](/conceitos/seguranca-no-pipeline). Aqui, o desenho:

| Etapa | Pergunta | Tempo | Artigo |
| --- | --- | --- | --- |
| antes do commit | há senha aqui? | 2 s | [segredos](/conceitos/barrar-segredos-antes-do-commit) |
| pedido de mudança | o código novo tem padrão perigoso? | 1–2 min | [SAST](/conceitos/sast-sem-afogar-o-time) |
| pedido de mudança | alguma peça tem falha conhecida? | 30 s | [SCA](/conceitos/sca-a-biblioteca-vulneravel) |
| pedido de mudança | a infraestrutura fica aberta? | 30 s | [Terraform](/conceitos/analisar-terraform-e-manifestos) |
| construção | o que há dentro, e quem fez? | 3 min | [imagens](/conceitos/escanear-e-assinar-imagens) |
| ambiente de teste | ligado, ele se comporta? | 5–10 min | [DAST](/conceitos/dast-contra-o-ambiente-de-teste) |
| entrada em produção | tem a assinatura certa? | 1 s | [política](/conceitos/politica-como-codigo-com-opa-e-kyverno) |

O DAST pode rodar depois do pedido aprovado, ou toda noite. Ninguém deve esperar dez minutos por ele.

## O desenho

**Da mudança ao ar**

```fluxo
commit | conferência local de segredos
pedido de mudança | testes, SAST, SCA, infraestrutura
main | construir UMA vez, listar peças, assinar
teste | subir pelo digest, DAST
produção | conferir a assinatura, subir o MESMO digest
```

Repare em “uma vez”. Se você constrói de novo para produção, o que foi testado e o que foi ao ar são dois arquivos diferentes. A imagem é a mesma do começo ao fim, chamada pelo **digest**, o hash do conteúdo.

## O arquivo

```yaml .github/workflows/esteira.yml
name: esteira
on:
  pull_request:
  push:
    branches: [main]

permissions: {}                     # ninguém pode nada, até prova em contrário

concurrency:
  group: esteira-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  conferir:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7
        with:
          persist-credentials: false
      - run: ./esteira/segredos.sh
      - run: ./esteira/codigo.sh
      - run: ./esteira/pecas.sh
      - run: ./esteira/infra.sh

  construir:
    if: github.event_name == 'push'
    needs: conferir
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
      packages: write
      id-token: write               # para assinar, sem chave guardada
    outputs:
      digest: ${{ steps.imagem.outputs.digest }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7
        with:
          persist-credentials: false
      - id: imagem
        run: ./esteira/construir.sh

  publicar:
    needs: construir
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    environment: producao           # pede aprovação de uma pessoa
    permissions:
      id-token: write
    steps:
      - run: echo "publicar $DIGEST"
        env:
          DIGEST: ${{ needs.construir.outputs.digest }}
```

O **actionlint** confere se o arquivo faz sentido, sem precisar enviá-lo:

```text saída
actionlint: nada a apontar
```

## O que cada escolha protege

| Linha | Contra |
| --- | --- |
| `permissions: {}` e o mínimo em cada trabalho | uma peça ruim gravar no repositório |
| número longo depois do `@` | alguém trocar a etiqueta `v7` por outra coisa |
| `persist-credentials: false` | o token ficar no disco para o próximo passo ler |
| três trabalhos separados | o teste enxergar a chave de publicar |
| `environment: producao` | publicação sem ninguém olhar |
| `timeout-minutes` | alguém minerar moeda na sua conta |

Um passo a passo de como cada uma dessas portas costuma ser usada está em [como se invade um pipeline](/conceitos/como-se-invade-um-pipeline).

## Scripts fora do YAML

Cada conferência é um arquivo em `esteira/`. Assim, quem programa roda **a mesma coisa** no próprio computador: `./esteira/codigo.sh`. Nada é mais irritante que uma reprovação que só existe no servidor.

## Dez minutos

Some os tempos de verdade, uma vez por mês. Passou de dez minutos no pedido de mudança? Rode em paralelo, use memória guardada ou mova algo para a noite. Uma esteira lenta é contornada, e uma esteira contornada não protege.

## Comece por quatro

- [ ] Segredos barrados no envio
- [ ] Peças vulneráveis avisadas
- [ ] Permissões mínimas no arquivo
- [ ] Construir uma vez e subir pelo digest

O resto entra um por mês. A ordem deste módulo serve de plano.

> [!nao] Quinze ferramentas no primeiro dia
>
> O time recebe 900 avisos, não entende nenhum e pede para desligar. Uma ferramenta, ajustada, com alguém que responde às dúvidas. Depois, a próxima.

> [!atencao] Desenhe antes
>
> Papel, cinco caixas e uma pergunta em cada. Se uma caixa não tem pergunta, ela não precisa existir.
