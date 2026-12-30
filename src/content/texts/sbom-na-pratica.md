> [!definicao]
>
> O **SBOM** é a lista das peças de um programa, em formato que o computador lê. O que é e como gerar está em [cadeia de suprimentos](/conceitos/cadeia-de-suprimentos-e-sbom). Aqui, as três coisas que se **fazem** com ela: procurar, comparar e entregar.

> [!analogia] O álbum de figurinhas com lista de repetidas
>
> Um amigo pergunta: “você tem a 47?”. Quem tem a **lista** responde na hora. Quem não tem vira página por página, em três álbuns, e ainda fica em dúvida. A lista só vale se for riscada a cada figurinha nova.

```animacao
lista-de-repetidas
```

## Gerar para cada sistema

A escola tem três sistemas. Geramos a lista de cada um com o Trivy, no formato **CycloneDX**:

```bash
for s in portal cantina biblioteca; do
  trivy fs --format cyclonedx --output listas/$s.json $s
done
```

Uma peça, dentro do arquivo:

```json
{
  "type": "library",
  "name": "jinja2",
  "version": "3.1.4",
  "purl": "pkg:pypi/jinja2@3.1.4"
}
```

O **purl** (*package URL*) é o nome completo da peça: de que mundo ela vem, nome e versão. É ele que permite comparar listas de ferramentas diferentes.

## Uso 1: quem tem a peça?

“Saiu uma falha no jinja2, corrigida na 3.1.6. Onde estamos?”

```py quem.py
import json
import sys
from pathlib import Path

nome, boa = sys.argv[1], tuple(map(int, sys.argv[2].split(".")))
for arquivo in sorted(Path("listas").glob("*.json")):
    achou = [c["version"] for c in json.load(open(arquivo))["components"] if c["name"] == nome]
    if not achou:
        print(f"{arquivo.stem:<11} não usa")
    for v in achou:
        ruim = tuple(map(int, v.split("."))) < boa
        print(f"{arquivo.stem:<11} {v}  {'ATUALIZAR' if ruim else 'em dia'}")
```

O resultado:

```text saída
biblioteca  não usa
cantina     3.1.4  ATUALIZAR
portal      3.1.6  em dia
```

Em dezembro de 2021, na semana da falha do Log4j, muitas empresas levaram **semanas** para responder a essa pergunta.

## Uso 2: o que mudou?

Antes de publicar a versão nova do portal, compare com a anterior:

```py compara.py
import json

def pecas(arquivo):
    return {c["name"]: c["version"] for c in json.load(open(arquivo))["components"] if c["type"] == "library"}

antes, depois = pecas("antes.json"), pecas("depois.json")
for nome in sorted(antes | depois):
    a, d = antes.get(nome), depois.get(nome)
    if a == d:
        continue
    print("NOVA    " if not a else "saiu    " if not d else "mudou   ", nome, a or "", "->" if a and d else "", d or "")
```

O resultado:

```text saída
NOVA  facilita-tudo  0.0.3
mudou  requests 2.32.3 -> 2.32.4
mudou  urllib3 2.2.3 -> 2.5.0
```

`facilita-tudo 0.0.3`? Ninguém pediu isso. Uma peça nova, em versão tão baixa, merece uma [conversa](/conceitos/pacotes-falsos-typosquatting-e-confusao-de-dependencia) antes de ir ao ar. Duas linhas de diferença se leem; duzentas, não.

## Uso 3: entregar

Clientes grandes e governos pedem a lista. O que ela precisa conter foi atualizado em julho de 2026, por agências de vários países, com a CISA à frente. Aos campos antigos (fornecedor, nome, versão, identificador, dependências, autor e data) juntaram-se, entre outros:

- o **hash** de cada peça e o algoritmo usado;
- a **licença**;
- a **ferramenta** que gerou;
- o **momento**: a lista veio do código, da construção ou do programa pronto?

É orientação, sem força de lei por si. Na Europa, o *Cyber Resilience Act* exige a lista de quem vende produtos com software, com as obrigações principais a partir de 11 de dezembro de 2027.

## A nossa está completa?

```text saída
nome e versão          6 de 6
identificador (purl)   6 de 6
hash                   0 de 6
licença                0 de 6
```

Não. Lida de um `requirements.txt`, a lista não tem como saber hash nem licença. Gerada a partir do programa **instalado** ou da imagem pronta, sai bem mais completa. Por isso o “momento” virou campo.

## Guardar

| Onde | Vantagem |
| --- | --- |
| no registro, preso à imagem e assinado | viaja junto, não se perde |
| em um lugar só, por sistema e versão | responde à pergunta do “quem tem” |

O **Dependency-Track**, livre, faz a segunda parte: recebe as listas e avisa quando sai uma falha nova.

- [ ] Lista gerada na construção, em toda versão
- [ ] Guardada pelo tempo de vida daquela versão
- [ ] Busca “quem tem?” testada, com relógio
- [ ] Comparação lida em cada publicação

> [!nao] Gerar e esquecer
>
> Uma lista de março, quando o sistema foi publicado de novo em maio, responde errado e com convicção. Se não é automática, não existe.

> [!atencao] Faça o teste hoje
>
> Escolha uma biblioteca comum e pergunte ao time em quais sistemas ela está. Marque o tempo. Esse é o número a melhorar.
