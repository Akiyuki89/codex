> [!definicao]
>
> Um **pacote falso** é publicado para ser instalado por engano. No ***typosquatting***, o nome é quase igual ao de um famoso. Na **confusão de dependência**, é **igual** ao de um pacote interno seu, e a ferramenta escolhe o errado. O ATT&CK agrupa isso em *Supply Chain Compromise* (T1195).

> [!analogia] O remédio da caixa parecida
>
> Mesma cor, mesma letra, o nome com um “l” a mais. Na pressa, você leva. Quem compra pela **cor** erra. Quem confere o **número do registro** na caixa, letra por letra, acerta sempre, até com sono.

```animacao
remedio-da-caixa-parecida
```

## Os quatro enganos

| Engano | O que acontece | O que impede |
| --- | --- | --- |
| nome quase igual | a pessoa digita errado | copiar da documentação; conferência de nomes |
| nome igual ao interno | a ferramenta olha dois lugares e pega o maior número | uma fonte por pacote |
| nome inventado pela IA | o assistente sugere algo que não existe, e alguém registrou | conferir se existe, desde quando, de quem |
| pacote bom, dono invadido | a versão nova do verdadeiro vem estragada | [travas](/conceitos/dependencias-escolher-e-atualizar) e espera |

O último foi o do verme **Shai-Hulud**, no npm, em setembro de 2025: ele roubava a chave de quem publicava e se espalhava pelos pacotes daquela pessoa.

## A confusão, vista de perto

A escola tem um pacote interno, `escola-util`, versão 1.4.0. Montamos duas pastas que fazem o papel dos dois lugares: o interno e o público. No público, alguém pôs um `escola-util` **99.0.0**. O nosso é inofensivo; só tem uma frase:

```text saída
duas fontes, sem versão  -> um estranho
```

Ninguém invadiu nada. A regra do instalador é simples: **o maior número vence**. O verdadeiro perdeu.

Dois consertos, cada um suficiente:

```text saída
só a fonte interna        -> o verdadeiro, da escola
duas fontes, versão+hash  -> o verdadeiro, da escola
```

:::nota
No pip, `--extra-index-url` mistura as fontes, sem preferência. O caminho certo é **um** endereço só, de um repositório seu, que guarda os internos e repassa os públicos.
:::

## Uma fonte por pacote

| Onde | Como |
| --- | --- |
| npm | nome com dono (`@escola/util`) e, no `.npmrc`, `@escola:registry=https://pacotes.escola.example` |
| pip | um `--index-url` só, o repositório interno |
| uv | `explicit = true` no índice interno e a fonte dita por pacote |
| Maven, Gradle | filtro que diz qual grupo vem de onde |
| todos | reserve o nome também no registro público |

## Conferir nomes na esteira

Este programa olha só o que **entrou** agora e compara com nomes que você já conhece:

```py nomes.py
import difflib

CONHECIDOS = {"requests", "jinja2", "pillow", "cryptography", "beautifulsoup4", "python-dateutil", "numpy"}
INTERNOS = {"escola-util"}
ENTRARAM = ["requests", "reqeusts", "python-dateutils", "escola-util", "calendario-br", "numpy"]

for nome in ENTRARAM:
    parecido = difflib.get_close_matches(nome, CONHECIDOS, n=1, cutoff=0.85)
    if nome in INTERNOS:
        print(f"{nome:<18} interno: precisa vir da fonte da escola")
    elif nome in CONHECIDOS:
        print(f"{nome:<18} ok")
    elif parecido:
        print(f"{nome:<18} PARE: parece {parecido[0]}")
    else:
        print(f"{nome:<18} novo: ver idade, dono e página do projeto")
```

O resultado:

```text saída
requests           ok
reqeusts           PARE: parece requests
python-dateutils   PARE: parece python-dateutil
escola-util        interno: precisa vir da fonte da escola
calendario-br      novo: ver idade, dono e página do projeto
numpy              ok
```

## A biblioteca que a IA inventou

Assistentes de código às vezes citam pacotes que **não existem**, com nomes muito plausíveis. Como repetem os mesmos nomes, há quem os registre e espere. Chamam isso de *slopsquatting*. A defesa é a mesma: abra a página do projeto **antes** de instalar.

## O que mudou em 2026

- O **npm 12**, de julho, deixou de executar os scripts de instalação por padrão. Você autoriza os poucos que precisam.
- O **pnpm 11** espera 24 horas antes de aceitar uma versão nova. Outras ferramentas têm a mesma opção, a ligar.

Atualizar a **ferramenta** de pacotes, sozinha, já fecha portas.

## Instalou um. E agora?

1. Trate a máquina como comprometida: tire da rede.
2. Troque **todas** as chaves que ela via, a partir de outra máquina.
3. Procure o nome nos [SBOMs](/conceitos/sbom-na-pratica) e na esteira.
4. Avise o registro (npm, PyPI) para que retirem.
5. Não “desinstale e siga”: ele já rodou.

- [ ] Uma fonte por pacote
- [ ] Travas com hash, e `npm ci` na esteira
- [ ] Scripts de instalação desligados
- [ ] Espera de alguns dias para versão nova
- [ ] Nome interno reservado no registro público
- [ ] Peça nova passa por duas pessoas

> [!nao] “Tem dez mil downloads”
>
> Downloads se fabricam com um laço. Olhe a idade, o repositório ligado ao pacote e quem o mantém.

> [!atencao] Digite uma vez
>
> Instalar é o momento perigoso. Cole o comando da **página oficial** do projeto, e não do primeiro resultado da busca.
