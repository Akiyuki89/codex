> [!definicao]
>
> **STIX** é um formato para descrever ameaças. **TAXII** é o protocolo que leva e traz esses dados. **MISP** é uma plataforma de código aberto para armazená-los e compartilhá-los.

> [!analogia] O malote das três escolas
>
> Três escolas vizinhas trocam **achados e perdidos**. No começo, cada uma escrevia de um jeito: “casaco”, “blusa azul”, “agasalho M”. Ninguém achava nada. Combinaram uma **ficha igual**: tipo, cor, tamanho, data. Depois, um **malote** passou a levar as fichas toda tarde. Por fim, cada escola ganhou um **armário** com gavetas, que avisa quando duas fichas parecem falar da mesma coisa.

```animacao
malote-das-escolas-cy
```

## Quem é quem

| Nome | O que é | Na história |
| --- | --- | --- |
| **STIX 2.1** | Formato, em JSON | A ficha |
| **TAXII 2.1** | Protocolo, sobre HTTPS | O malote |
| **MISP** | Programa que você instala | O armário |

Os dois primeiros são padrões da OASIS: [STIX](https://docs.oasis-open.org/cti/stix/v2.1/os/stix-v2.1-os.html) e [TAXII](https://docs.oasis-open.org/cti/taxii/v2.1/os/taxii-v2.1-os.html). O [MISP](https://www.misp-project.org/) tem formato próprio e também importa e exporta STIX.

## Uma ficha de verdade

A biblioteca `stix2`, do Python, monta e **valida** os objetos:

```py stix.py
from datetime import datetime, timedelta, timezone

from stix2 import AttackPattern, Bundle, Identity, Indicator, Relationship, TLP_AMBER

agora = datetime(2026, 12, 29, 12, 0, tzinfo=timezone.utc)
escola = Identity(name="Escola Exemplo", identity_class="organization")
tecnica = AttackPattern(
    name="Web Protocols",
    external_references=[{"source_name": "mitre-attack", "external_id": "T1071.001"}],
)
pista = Indicator(
    name="Domínio que recebe uma conversa a cada 5 minutos",
    description="Visto em 1 de 4 máquinas da secretaria. Tamanho sempre igual.",
    pattern="[domain-name:value = 'cdn-imagens.example.net']",
    pattern_type="stix",
    valid_from=agora,
    valid_until=agora + timedelta(days=90),
    confidence=70,
    created_by_ref=escola,
    object_marking_refs=[TLP_AMBER],
)
pacote = Bundle(escola, tecnica, pista, Relationship(pista, "indicates", tecnica))
print(pacote.serialize(pretty=True))
```

Rodei em um contêiner. Este é um dos quatro objetos gerados, sem alterações:

```json indicador.json
{
    "type": "indicator",
    "spec_version": "2.1",
    "id": "indicator--5135c15a-63f6-4ba9-8ed8-1bd649527b7c",
    "created_by_ref": "identity--0cdf5813-975c-402d-84af-ca72b9785d68",
    "created": "2026-12-29T04:43:49.636271Z",
    "modified": "2026-12-29T04:43:49.636271Z",
    "name": "Dom\u00ednio que recebe uma conversa a cada 5 minutos",
    "description": "Visto em 1 de 4 m\u00e1quinas da secretaria. Tamanho sempre igual.",
    "pattern": "[domain-name:value = 'cdn-imagens.example.net']",
    "pattern_type": "stix",
    "pattern_version": "2.1",
    "valid_from": "2026-12-29T12:00:00Z",
    "valid_until": "2027-03-29T12:00:00Z",
    "confidence": 70,
    "object_marking_refs": [
        "marking-definition--f88d31f6-486f-44da-b317-01333bde0b82"
    ]
}
```

Estão ali todas as partes da etiqueta: quem fez, contexto, validade e confiança. A última linha é a marcação **TLP âmbar**, que tem um número fixo no padrão.

## A graça está nas ligações

```ramos
Pacote enviado
- Identidade: Escola Exemplo
- Indicador: o domínio
- Técnica: T1071.001
- Relação: o indicador aponta a técnica
```

Uma planilha diria só “domínio ruim”. Aqui, quem recebe sabe **o que o domínio faz** e pode procurar o mesmo comportamento com outro endereço.

## Até onde pode ir

| [TLP](https://www.first.org/tlp/) | Pode mostrar a |
| --- | --- |
| **RED** | Só quem estava na conversa |
| **AMBER+STRICT** | Só a sua organização |
| **AMBER** | A organização e clientes que precisem |
| **GREEN** | A comunidade |
| **CLEAR** | Todo mundo |

## Antes de mandar

**Revisão de saída**

```fluxo
Tire nomes de pessoas e e-mails
Tire endereços internos
Troque o servidor por uma descrição
Marque o TLP
Outra pessoa lê
```

O segundo passo evita o caso do [artigo anterior](/conceitos/indicadores-ip-dominio-e-hash), em que o endereço interno de uma escola acusava o servidor de outra.

## Como começar pequeno

1. **Receba** antes de enviar. O MISP lê fontes públicas prontas
2. **Escolha** poucas: do seu setor, com contexto
3. **Combine** com duas ou três organizações parecidas
4. **Envie** uma nota curta por mês, bem explicada

No Brasil, o [CERT.br](https://www.cert.br/misp/) mantém tutoriais de instalação e uso.

- [ ] O MISP está atualizado e fora da internet aberta
- [ ] Cada conta tem só a permissão de que precisa
- [ ] O que chega **não** vai direto para o bloqueio
- [ ] Há uma revisão humana antes de qualquer envio

> [!nao] Ligar todas as fontes de uma vez
>
> Em um dia, chegam centenas de milhares de itens sem contexto. A equipe para de olhar. Comece com uma e meça se ela rendeu algum caso.

> [!atencao] Não montei um servidor MISP aqui
>
> Gerei e validei os objetos STIX. O envio por TAXII e a instalação do MISP vêm da documentação.
