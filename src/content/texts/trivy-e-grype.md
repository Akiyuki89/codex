> [!definicao]
>
> **Trivy** e **Grype** são ferramentas livres que descobrem os **componentes** de uma imagem, pasta ou projeto e os comparam com bases de vulnerabilidades. O Trivy, da Aqua, também olha configuração e segredos. O Grype, da Anchore, foca em vulnerabilidades e trabalha com o **Syft**, que gera a lista.

> [!analogia] O celular que lê código de barras no mercado
>
> Você aponta para a embalagem e ele diz: “contém amendoim”. Ele não provou nada. Leu o código e procurou em uma base. Se a base for do ano passado, ou se o produto não tiver etiqueta, a resposta vem errada com a mesma voz tranquila.

```animacao
celular-no-mercado
```

## Duas etapas, e a primeira vale por si

1. **O que há aqui dentro?** Gera a [lista de componentes](/conceitos/sbom-na-pratica), a SBOM.
2. **Algum tem aviso?** Compara com a base.

A primeira só muda quando o sistema muda. A segunda muda **todo dia**, porque o mundo descobre coisas. Por isso se guarda a lista.

Um projeto pequeno, com o arquivo de travas:

```bash
trivy fs --format cyclonedx --offline-scan --output lista.json proj
jq -r '.components[] | select(.type=="library") | "\(.name) \(.version)"' lista.json
```

```text saída
flask 3.1.0
jinja2 3.1.4
pyyaml 6.0.2
urllib3 2.2.1
```

Quatro, que são as que o arquivo **declara**. As dependências das dependências não estavam escritas ali, e a ferramenta não adivinha. Aponte para o arquivo de travas completo ou, melhor, para a **imagem pronta**, que contém tudo.

## Saiu uma notícia

“Falha no `jinja2` antes da 3.1.6.” Você tem listas de vinte sistemas guardadas. A resposta não exige varrer nada de novo:

```py noticia.py
import json

AVISO = {"pacote": "jinja2", "corrigido_em": "3.1.6"}

def numero(v):
    return tuple(int(x) for x in v.split("."))

for c in json.load(open("lista.json"))["components"]:
    if c["name"].lower() == AVISO["pacote"]:
        ruim = numero(c["version"]) < numero(AVISO["corrigido_em"])
        print(f"{c['name']} {c['version']}: {'AFETADO, subir para ' + AVISO['corrigido_em'] if ruim else 'ok'}")
```

O resultado:

```text saída
jinja2 3.1.4: AFETADO, subir para 3.1.6
```

Na prática, `trivy sbom lista.json` ou `grype sbom:lista.json` fazem isso com a base inteira.

## Qual?

| | Trivy | Grype + Syft |
| --- | --- | --- |
| Escopo | vulnerabilidade, configuração, segredos, licenças | vulnerabilidade |
| Estilo | um programa faz tudo | dois programas pequenos |
| Prioridade | nota, e filtros | nota combinada com EPSS e KEV |

Os dois **discordam** com frequência, porque usam bases e critérios diferentes. Escolha um para a esteira e fique com ele. Rodar os dois dobra o trabalho de leitura.

## Na esteira, sem travar todo mundo

```bash
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 escola/portal:1.8
```

`--ignore-unfixed` é a parte esperta: só barra o que **tem** correção. Barrar por algo que ninguém consegue consertar ensina a equipe a desligar a barreira.

- [ ] Varredura na entrega, com bloqueio só para grave e corrigível.
- [ ] Varredura **diária** do que está no ar. O sistema é o mesmo, e o mundo não.
- [ ] Exceção em arquivo, com motivo e validade.
- [ ] Imagem base pequena. Cada pacote a menos é um aviso a menos.
- [ ] Data da base conferida: falhou ao baixar? A esteira precisa dizer.

## Quem vigia o vigia?

Em 19 de março de 2026, versões adulteradas do **próprio Trivy** foram distribuídas e roubaram segredos de esteiras que o usavam. Uma ferramenta de segurança roda em um lugar cheio de chaves, e por isso é um alvo ótimo.

- fixe a **versão** e confira o resumo ou a assinatura;
- nas *actions*, fixe pelo código do commit, e não pela etiqueta;
- dê à etapa **nenhum** segredo e só leitura;
- saída para a internet limitada ao que ela precisa.

Veja [assinar o que se entrega](/conceitos/cadeia-de-suprimentos-e-sbom).

## O que ela não sabe

- Se a função com falha **é usada** no seu código.
- Biblioteca copiada para dentro da pasta, sem nome nem versão.
- Falha no **seu** programa. Para isso há [Semgrep e CodeQL](/conceitos/semgrep-e-codeql).

“Zero achados” quer dizer: nada **conhecido**, no que ela **conseguiu ler**, com a base **daquele dia**.

> [!nao] Sem a base de falhas
>
> O Trivy 0.76.2 gerou a lista, sem internet. A comparação foi feita pelo programa em Python. O Grype não foi instalado. A correção do `jinja2` na 3.1.6 vem do aviso CVE-2025-27516.

> [!atencao] Guarde uma lista por entrega
>
> Salve a SBOM junto da versão publicada. No próximo “estamos afetados?”, a resposta sai em um minuto, antes de a reunião começar.

## Fontes

- [Trivy: documentação](https://trivy.dev/docs/latest/)
- [Grype](https://github.com/anchore/grype)
