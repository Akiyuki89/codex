> [!definicao]
>
> Quem baixa o seu programa tem três perguntas. **O que há dentro?** Responde o **SBOM** (*software bill of materials*, a lista de peças). **É este mesmo?** Responde a soma de conferência. **Quem fez, e a partir de quê?** Responde a **atestação** assinada.

> [!analogia] O pote de geleia da feira
>
> No rótulo há os **ingredientes**: quem tem alergia agradece. Na tampa, um **lacre** que estala ao abrir. E um **selo da cooperativa**, que diz de qual sítio veio. Sem isso, a geleia pode ser ótima. Só que você precisa acreditar na palavra de quem vende.

```animacao
pote-de-geleia-go
```

## O executável já sabe

```go main.go
package main

import (
	"fmt"

	"golang.org/x/text/cases"
	"golang.org/x/text/language"
)

func main() {
	fmt.Println(cases.Title(language.BrazilianPortuguese).String("oficina da ana"))
}
```

```bash
go get golang.org/x/text@v0.45.0 2> /dev/null
CGO_ENABLED=0 go build -trimpath -o loja .
go version -m loja | grep -E 'go1|mod|dep|trimpath|CGO'
```

```text
loja: go1.27.5
    mod    exemplo    (devel)
    dep    golang.org/x/text    v0.45.0    h1:cld7bVBlRl50y3P0xk8sJHwwJGrV9w1Nl2dBJV9SHvs=
    build    -buildmode=exe
    build    -trimpath=true
    build    CGO_ENABLED=0
```

O Go grava isso em **todo** executável, sem você pedir. A letra `h1:` é a soma de conferência do módulo, a mesma do `go.sum`.

E dá para procurar falhas conhecidas só com o arquivo pronto, sem o código:

```bash
govulncheck -mode=binary loja
```

```text
No vulnerabilities found.
```

## O mesmo código, os mesmos bytes

```bash
mkdir -p outra-pasta && cp go.mod go.sum main.go outra-pasta/
(cd outra-pasta && CGO_ENABLED=0 go build -trimpath -o ../loja2 .)
sha256sum loja loja2 | cut -c1-16,65-
cmp loja loja2 && echo "idênticos"
```

```text
d60c963bb24a0ba0  loja
d60c963bb24a0ba0  loja2
idênticos
```

Compilado em **outra pasta**, saiu igual, bit a bit. O `-trimpath` tira do executável o caminho do seu computador, a causa mais comum de diferença. Assim, qualquer pessoa pode recompilar a partir do código e conferir que o arquivo publicado não tem nada a mais.

Para isso valer, fixe também a versão do Go, com a linha `toolchain` no [`go.mod`](/conceitos/versionamento-de-modulos-go).

## A lista num formato comum

Empresas pedem o SBOM em formatos padronizados, como o **CycloneDX**:

```bash
cyclonedx-gomod bin -json -output sbom.json loja 2> /dev/null
grep -E '"(bomFormat|purl)"' sbom.json
```

```text
  "bomFormat": "CycloneDX",
      "purl": "pkg:golang/exemplo?goarch=amd64\u0026goos=linux\u0026type=module"
      "purl": "pkg:golang/golang.org/x/text@v0.45.0?goarch=amd64\u0026goos=linux\u0026type=module"
```

No dia em que sair uma falha grave num módulo, basta procurar o nome dele em todos os SBOMs, em vez de perguntar a cada time “vocês usam isso?”.

## A prova de origem

Uma soma ao lado do arquivo mostra que o download veio inteiro. Ela **não** prova quem fez: se alguém invade a página, troca os dois. A atestação resolve isso. No GitHub Actions, são poucas linhas a mais no [lançamento](/conceitos/goreleaser-no-go):

```yaml
permissions:
  contents: write
  id-token: write # prova ao assinador qual fluxo está rodando
  attestations: write
  artifact-metadata: write

# ...depois do passo do GoReleaser:
      - uses: actions/attest@v4
        with:
          subject-checksums: dist/SHA256SUMS
```

Não há chave guardada em lugar nenhum. O GitHub confirma **qual** repositório e **qual** fluxo estão rodando, e o Sigstore emite um certificado que dura minutos, só para esta assinatura.

Quem baixa confere:

```bash
gh attestation verify loja_1.2.0_linux_amd64.tar.gz --repo dono/loja
```

Para repositórios privados, o recurso depende do plano contratado. Fora do GitHub, o `cosign` assina arquivos e imagens de contêiner com a mesma ideia.

## O que cada um responde

| Peça | Responde | Não responde |
| --- | --- | --- |
| `SHA256SUMS` | O arquivo chegou inteiro? | Quem fez |
| SBOM | O que há dentro? | Se é seguro |
| Build que se repete | O arquivo bate com o código? | Se o código presta |
| Atestação | De qual repositório e commit saiu? | Se o autor é honesto |

> [!sim] Gere no mesmo lugar em que compila
>
> O SBOM feito à parte, no seu computador, descreve o seu computador. Tire a lista do **próprio executável**, no mesmo passo que o publica.

> [!nao] SBOM que ninguém lê
>
> A lista guardada numa gaveta não protege. Ligue-a a algo que avisa quando uma peça ganha uma falha conhecida, como o Dependabot ou o [govulncheck](/conceitos/linters-e-govulncheck) numa tarefa diária.

> [!atencao] Conferir é a metade que falta
>
> Assinar não adianta se ninguém confere. Ponha o comando de verificação na página de instalação, e, no Kubernetes, uma regra que recusa imagem sem assinatura.
