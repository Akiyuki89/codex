> [!definicao]
>
> Uma **assinatura digital** é um pequeno código, calculado com a sua **chave privada** e com o **conteúdo** do documento. Qualquer pessoa com a chave **pública** confere duas coisas: **quem** assinou, e que **nada mudou** depois.

> [!analogia] O autógrafo do craque
>
> O craque autografa a sua camisa. Todo mundo **reconhece** a letra, e só ele sabe fazer. Agora imagine um autógrafo mágico, que **muda conforme a camisa**. Se alguém recorta e cola em outra, a tinta **desaparece**. E quem assinou não consegue dizer depois: “essa eu nunca vi”.

```animacao
autografo-do-craque-cy
```

## Assinar um boletim

Com o OpenSSL, a escola cria o par de chaves e assina:

```bash
openssl genpkey -algorithm ed25519 -out escola.key
openssl pkey -in escola.key -pubout -out escola.pub
openssl pkeyutl -sign -inkey escola.key -rawin -in boletim.txt -out boletim.sig
openssl pkeyutl -verify -pubin -inkey escola.pub -rawin -in boletim.txt -sigfile boletim.sig
```

A assinatura tem **64 bytes**. Conferimos o original, uma cópia em que a nota passou de 8,5 para 9,5, e o original com a chave de outra pessoa:

| O que foi conferido | Resposta |
| --- | --- |
| Boletim original | `Signature Verified Successfully` |
| Nota alterada | `Signature Verification Failure` |
| Chave de outra pessoa | `Signature Verification Failure` |

O documento continua **legível** por todos. Assinar prova. Quem esconde é a [criptografia](/conceitos/criptografia-simetrica-e-assimetrica).

## “Não fui eu”

**Não repúdio** é a pessoa não conseguir negar, com sucesso, algo que fez. A assinatura ajuda, porque só ela tem a chave. Mas só vale se for verdade que **só ela** tem:

| Situação | Ainda prova? |
| --- | --- |
| Chave em um aparelho pessoal, com digital | Sim, bem |
| Senha que três colegas conhecem | Não |
| Conta `secretaria`, usada por cinco pessoas | Não |
| HMAC, com a mesma chave dos dois lados | Não: qualquer um dos dois poderia ter feito |

Conta compartilhada destrói a prova antes de qualquer criptografia.

## A trilha de auditoria

Nem tudo merece uma assinatura, mas toda ação importante merece um **registro**: hora, quem, o quê, em quem, valor antigo e novo. Para perceber se alguém mexe nele, cada linha leva o resumo da anterior:

```py trilha.py (trecho)
def acrescenta(trilha: list, evento: dict) -> None:
    anterior = trilha[-1]["elo"] if trilha else ""
    trilha.append({"evento": evento, "elo": resumo(anterior, evento)})
```

Registramos três ações e fizemos dois estragos. No primeiro, trocamos uma nota **no meio**. No segundo, apagamos a **última linha**:

```text
3 linhas íntegras, último elo affc659b710d
quebrou na linha 2
2 linhas íntegras, último elo 840530d917e2
```

Viu o problema? O segundo estrago **passou**. Uma corrente cortada na ponta continua sendo uma corrente. E quem pode escrever no arquivo todo consegue refazer os elos do começo.

**Como corrigir.** Mande o último elo e o número de linhas para **outra máquina**, a cada poucos minutos. Se a conta diminuir, ou o elo não bater, alguém mexeu. É a mesma ideia do [coletor de logs](/conceitos/laboratorio-de-defesa).

## No Brasil

A [Lei 14.063/2020](https://www2.camara.leg.br/legin/fed/lei/2020/lei-14063-23-setembro-2020-790659-normaatualizada-pl.html) trata das assinaturas nas relações com órgãos públicos e descreve três níveis:

| Tipo | O que é |
| --- | --- |
| **Simples** | Identifica quem assina e associa dados a ele |
| **Avançada** | Ligada só ao signatário, sob o controle dele, e com qualquer mudança posterior **detectável** |
| **Qualificada** | Usa certificado digital da **ICP-Brasil**. É o nível mais alto |

“Eletrônica” é o nome amplo, da lei. “Digital” costuma indicar a técnica de chaves deste artigo. Um clique em “aceito” pode ser uma assinatura eletrônica, e não é uma assinatura digital. Qual nível cada documento exige é pergunta para o jurídico.

- [ ] Cada pessoa tem a sua conta
- [ ] O registro guarda o valor **antigo** e o novo
- [ ] Quem administra o sistema não consegue apagar a trilha
- [ ] Sei como cancelar uma chave perdida, e avisar quem confia nela

> [!nao] Colar a foto da assinatura
>
> A imagem do seu nome em um PDF não prova nada. Qualquer pessoa recorta e cola em outro. O que vale é o código preso ao conteúdo, e um leitor de PDF confiável mostra se ele existe.

> [!atencao] A hora também precisa de prova
>
> A assinatura não diz **quando** foi feita: o relógio do computador pode estar errado, ou ter sido mudado. Para documentos em que a data importa, usa-se um **carimbo do tempo**, assinado por uma terceira parte.
