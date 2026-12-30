> [!definicao]
>
> **SLSA** (fala-se “salsa”) é um conjunto de níveis que mede o quanto se pode confiar na **origem** de um programa. A peça central é a **proveniência**: um documento assinado que diz qual código, qual máquina e qual receita deram origem **àquele** arquivo.

> [!analogia] A mochila de pano na feira
>
> Duas mochilas iguais. Uma traz a etiqueta: “costurada na oficina do Zé, com o tecido do lote 12, na terça”. E há o carimbo **da oficina**, que não é o do vendedor. A outra, “confia”. Pode ser boa. Você não tem como saber.

```animacao
mochila-na-feira
```

## O buraco que ela tapa

A revisão de código olha o **código**. A assinatura de uma pessoa diz que **ela** aprovou o arquivo. No meio, há uma pergunta sem resposta: este arquivo saiu **daquele** código?

Foi por aí que, em 2020, entraram na SolarWinds: o código no repositório estava limpo, e a máquina que construía acrescentava algo. Revisar mais não teria mostrado nada.

## O documento

```json proveniencia.json
{
  "buildDefinition": {
    "buildType": "https://escola.example/esteira/v1",
    "externalParameters": {
      "repositorio": "https://github.com/escola/portal",
      "ramo": "refs/heads/main"
    },
    "resolvedDependencies": [
      { "uri": "git+https://github.com/escola/portal",
        "digest": { "gitCommit": "7d1f0c2ab4e95c0d3f6a8b1e2c4d5f60718293a4" } }
    ]
  },
  "runDetails": {
    "builder": { "id": "https://github.com/escola/portal/.github/workflows/esteira.yml@refs/heads/main" },
    "metadata": { "invocationId": "execucao-1842", "startedOn": "2026-12-30T14:02:11Z" }
  }
}
```

Leia de baixo para cima: **quem** construiu (o arquivo da esteira, no ramo principal), a partir de **qual commit**, de **qual repositório**. A esteira assina isso junto com o hash do resultado. O conjunto chama-se **atestado** (*attestation*).

## Conferir

São duas perguntas, e a segunda é a que esquecem:

1. O atestado é legítimo e é **deste** arquivo?
2. O que ele diz é o que eu **espero**?

```py confere.py
import base64
import json
import subprocess
import sys

ESPERO = {
    "repositorio": "https://github.com/escola/portal",
    "ramo": "refs/heads/main",
    "construtor": "https://github.com/escola/portal/.github/workflows/esteira.yml@refs/heads/main",
}
arquivo, atestado = sys.argv[1:3]

r = subprocess.run(["cosign", "verify-blob-attestation", "--key", "cosign.pub", "--rekor-threshold=0",
                    "--type", "slsaprovenance1", "--bundle", atestado, arquivo], capture_output=True, text=True)
if r.returncode:
    sys.exit(f"{arquivo}: RECUSADO, o atestado não é deste arquivo")

corpo = json.loads(base64.b64decode(json.load(open(atestado))["dsseEnvelope"]["payload"]))["predicate"]
disse = {**corpo["buildDefinition"]["externalParameters"], "construtor": corpo["runDetails"]["builder"]["id"]}
for campo, valor in ESPERO.items():
    if disse.get(campo) != valor:
        sys.exit(f"{arquivo}: RECUSADO, {campo} é {disse.get(campo)}")
print(f"{arquivo}: aceito, commit {corpo['buildDefinition']['resolvedDependencies'][0]['digest']['gitCommit'][:7]}")
```

```bash
python3 confere.py portal-2.4.1.tar portal.att
python3 confere.py trocado.tar portal.att
python3 confere.py teste.tar teste.att
```

```text saída
portal-2.4.1.tar: aceito, commit 7d1f0c2
trocado.tar: RECUSADO, o atestado não é deste arquivo
teste.tar: RECUSADO, ramo é refs/heads/teste-do-caio
```

O terceiro tem assinatura **perfeita**, da nossa própria esteira. E é recusado, porque saiu de um ramo de teste. Quem só confere a assinatura o deixaria passar.

## Os níveis

A versão 1.2 separa duas trilhas. A da **construção**:

| Nível | Exige | Dificulta |
| --- | --- | --- |
| Build L1 | existe proveniência | erro honesto, “qual versão é esta?” |
| Build L2 | a plataforma hospedada gera **e assina** | mexer no arquivo depois de pronto |
| Build L3 | a plataforma isola cada execução e protege a chave | falsificar de dentro da própria construção |

E a do **código-fonte**, novidade da 1.2, de L1 a L4: controle de versão, história preservada, regras técnicas aplicadas sempre e, no topo, revisão por outra pessoa.

Dá para estar em L3 de uma e L1 da outra. Diga sempre qual.

## Conseguir quase de graça

No GitHub, uma ação gera e assina o atestado, sem chave guardada:

```yaml
    permissions:
      id-token: write
      attestations: write
      contents: read
    steps:
      - uses: actions/attest@1e69f48acb82d1966a394da916b4c1698aa569d6 # v4
        with:
          subject-path: dist/portal-2.4.1.tar
```

E quem recebe confere com `gh attestation verify portal-2.4.1.tar --repo escola/portal`. (Estes dois passos vêm da documentação.)

## O que ela não diz

Que o código é **bom**. Um programa cheio de falhas pode ter a proveniência perfeita. Ela responde “de onde veio?”, e a [análise](/conceitos/sast-sem-afogar-o-time) e a [lista de peças](/conceitos/sbom-na-pratica) respondem o resto.

- [ ] Atestado em toda versão publicada
- [ ] Conferência automática antes de instalar
- [ ] Valores esperados escritos: repositório, ramo e construtor
- [ ] Teste com um arquivo que **deve** ser recusado

> [!nao] “Somos SLSA 3” na apresentação
>
> Sem dizer qual trilha, qual produto e quem confere, é só um número bonito. Peça o atestado e tente verificar.

> [!atencao] Comece pelo L1
>
> Só registrar o commit e a execução junto do arquivo já responde a metade das perguntas de um incidente.
