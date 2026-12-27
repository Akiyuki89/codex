> [!definicao]
>
> Proteger a imagem é garantir três coisas: ela **não tem falhas conhecidas**, foi feita pelo **seu pipeline** e chegou **sem alteração**.

> [!analogia] Remédio na farmácia
>
> Você confere a **bula** (o que tem dentro), a **data** (não venceu) e o **lacre** (ninguém abriu). Lacre rompido volta para o balcão, mesmo que pareça igual.

```animacao
lacre-do-remedio
```

## Procurar falhas

| Momento | Ferramenta |
| --- | --- |
| No pull request | Trivy, Grype ou o Defender na linha de comando |
| Ao chegar no ACR | [Defender for Containers](/conceitos/defender-for-cloud) |
| **Todo dia, depois** | O mesmo Defender, porque falhas novas aparecem em imagens velhas |

A maior melhoria costuma ser trocar a base: uma imagem mínima, como as *distroless* ou as *chiseled* do Ubuntu, tem **muito menos** programas para falhar. Veja [imagem base](/conceitos/imagem-base).

## Assinar

O **Notary Project**, com a ferramenta `notation`, assina com uma chave guardada no [Key Vault](/conceitos/azure-key-vault):

```bash
IMAGEM="acrlojaprod.azurecr.io/loja/api@$DIGEST"

notation sign --signature-format cose \
  --plugin azure-kv --id "$ID_DA_CHAVE" "$IMAGEM"

notation verify "$IMAGEM"
```

Assine o **digest**, e não a tag: a tag pode apontar para outra coisa amanhã.

> [!atencao] Content Trust está de saída
>
> O **Docker Content Trust** não pode mais ser ligado em registros novos e será removido em **31 de março de 2028**. Tutoriais com `DOCKER_CONTENT_TRUST=1` descrevem o caminho antigo.

## Conferir na entrada

No AKS, a **Image Integrity** e ferramentas como o **Ratify** recusam o pod cuja imagem não está assinada. Para a origem, a [Azure Policy](/conceitos/azure-policy) já traz uma regra pronta: *só aceite imagens deste registro*.

```fluxo
Pull request: procurar falhas
Pipeline: construir e assinar o digest
ACR: examinar de novo, todos os dias
AKS: só entra imagem do nosso ACR e assinada
```

> [!sim] Comece pelo que bloqueia mais
>
> Se for fazer uma coisa só: **aceite apenas imagens do seu ACR** e quebre o pipeline quando houver falha **crítica com correção disponível**. Barrar tudo, inclusive o que não tem conserto, só ensina o time a ignorar o alerta.
