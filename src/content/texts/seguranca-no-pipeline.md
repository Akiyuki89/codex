> [!definicao]
>
> Colocar **segurança no pipeline** é fazer com que cada mudança de código passe por conferências **automáticas** antes de chegar a quem usa. A ideia geral está em [DevSecOps](/conceitos/devsecops). Aqui, o que conferir, onde, e quando barrar.

> [!analogia] A fábrica de brinquedos
>
> Em uma fábrica, o carrinho passa por **mesas**. Na primeira, alguém puxa a rodinha: solta? Volta **já**, e custa um parafuso. Na segunda, testam a tinta. Na última, uma criança brinca. Se a rodinha solta só fosse vista **na loja**, seria preciso chamar mil carrinhos de volta. E se cada mesa parasse a linha por causa de um **risquinho**, não sairia brinquedo nenhum.

```animacao
fabrica-de-brinquedos-cy
```

## Cada coisa no seu lugar

| Momento | Verificação | Tempo |
| --- | --- | --- |
| No editor e antes do commit | [Segredos](/conceitos/segredos-fora-do-codigo), estilo | Segundos |
| Ao pedir revisão | [Análise do código e das bibliotecas](/conceitos/sast-dast-e-sca) | Poucos minutos |
| Ao construir | [Lista de componentes](/conceitos/cadeia-de-suprimentos-e-sbom), imagem, assinatura | Minutos |
| No ambiente de teste | Teste contra a aplicação ligada | Dezenas de minutos |
| Em produção | Vigilância, novas falhas em versões antigas | Sempre |

Quanto mais à esquerda, mais barato o conserto. E mais **rápida** precisa ser a conferência, porque alguém está esperando.

## Quando barrar

**A pergunta do portão**

```fluxo
O problema é NOVO nesta mudança?
É grave?
Temos certeza de que é real?
Está claro como resolver?
Quatro sims: barra. Senão: avisa e abre tarefa
```

O “novo” é essencial. Se o portão reclama de 300 problemas antigos em um ajuste de texto, a pessoa procura o botão de **pular**. Registre os antigos como dívida, com um plano, e barre só o que **piora**.

## O pipeline também é um alvo

Ele lê o código, tem as chaves e publica em produção. Em março de 2026, contas ligadas ao **Trivy**, um verificador de segurança muito usado, foram comprometidas. Quem invadiu [trocou para onde apontavam](https://github.com/aquasecurity/trivy/security/advisories/GHSA-69fq-xp46-6x23) quase todas as versões da ação do GitHub. Pipelines que usavam “a versão tal” rodaram código malicioso sem mudar **uma linha**, e os segredos deles ficaram expostos.

A lição não é evitar a ferramenta. É **fixar pelo commit**, que não pode ser trocado:

```yaml .github/workflows/revisao.yml
name: revisao
on: pull_request

permissions:
  contents: read        # nada além de ler

jobs:
  conferir:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@<commit de 40 caracteres>   # e a versão, em comentário
        with:
          persist-credentials: false
      - run: ./conferir.sh
```

| Defesa | Contra |
| --- | --- |
| Commit completo no `uses` | Versão trocada por baixo |
| `permissions` mínimas | Token com poder demais |
| Credencial **temporária**, por OIDC | Chave fixa roubada |
| Segredos de produção só no ambiente protegido | Pedido de mudança de um estranho |
| Aprovação para publicar | Uma pessoa sozinha |

## Começar em três semanas

- [ ] **1ª:** busca de segredos, bloqueando
- [ ] **2ª:** bibliotecas com falha, só avisando
- [ ] **3ª:** análise do código, com poucas regras
- [ ] Depois: olhar os números e decidir o que passa a barrar
- [ ] Tempo total somado: menos de cinco minutos

> [!nao] Portão que só diz “reprovado”
>
> Sem dizer **onde**, **por quê** e **como resolver**, ele ensina a contornar. A mensagem de erro é a parte mais lida do seu trabalho. Capriche nela.

> [!atencao] Verde não quer dizer seguro
>
> O pipeline acha padrões conhecidos. Ele não sabe que a diretora não deveria ver a folha de pagamento. Falha de **regra de negócio** se acha com [modelagem](/conceitos/modelagem-de-ameacas-com-stride) e revisão humana.
