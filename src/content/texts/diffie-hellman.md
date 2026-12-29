> [!definicao]
>
> **Diffie-Hellman** é um jeito de duas partes chegarem à **mesma chave** conversando por um canal que **todos escutam**. A chave nunca é enviada. Cada lado a **calcula**.

> [!analogia] As tintas misturadas
>
> Lia e a avó escolhem, em voz alta, uma tinta comum: **amarelo**. Cada uma mistura uma cor **secreta** e mostra o resultado. Separar as cores de uma mistura, ninguém consegue. Então cada uma põe a **sua** cor secreta na mistura **da outra**. As duas latas ficam da **mesma cor**, e quem assistiu a tudo não sabe qual é.

```animacao
tintas-misturadas-cy
```

## Com números pequenos

Todo mundo sabe dois números: **p = 23** e **g = 5**. A conta usa o **resto da divisão** por 23.

**A conversa**

```fluxo
Lia sorteia 6 e a avó sorteia 15, em segredo
Lia mostra o resto de 5⁶ por 23: 8
A avó mostra o resto de 5¹⁵ por 23: 19
Lia faz 19⁶ e a avó faz 8¹⁵
As duas chegam a 2
```

O programa confirma:

```text
Lia manda 8 e a avó manda 19
Lia calcula 2 e a avó calcula 2
```

Quem escuta viu 23, 5, 8 e 19. Para achar o 2, precisaria descobrir o 6 ou o 15. Com números deste tamanho, dá para testar todos. Com os de verdade, não.

## Com a curva de verdade

Hoje se usa o **X25519**. A ideia é igual, sobre uma curva:

```py dh.py (trecho)
def deriva(segredo: bytes) -> bytes:
    return HKDF(hashes.SHA256(), 32, salt=None, info=b"portal v1: servidor para cliente").derive(segredo)


a, b = X25519PrivateKey.generate(), X25519PrivateKey.generate()
chave_a = deriva(a.exchange(b.public_key()))
chave_b = deriva(b.exchange(a.public_key()))
```

```text
mesma chave dos dois lados: True 36acb365d8b8ee93
outra conversa, outra chave: 2888ed4f0c16f1cf
```

O **HKDF** é o passo que muita gente esquece. O valor combinado não vem uniforme, e não deve ser usado direto. O HKDF o transforma em uma chave limpa. O texto em `info` separa os usos: a chave de ida é diferente da chave de volta.

## Por que uma chave por conversa

**Modelo mental.** Alguém grava hoje o tráfego cifrado do portal. Daqui a dois anos, rouba a chave do servidor. Consegue ler o que gravou?

| Como a chave foi combinada | O que acontece |
| --- | --- |
| Chave da conversa cifrada com o RSA do servidor, como no TLS antigo | **Lê tudo** |
| Diffie-Hellman com segredos novos, apagados depois | Não lê nada |

Isso é ***forward secrecy***: o passado continua protegido. O TLS 1.3 só aceita o segundo jeito. O “E” em **ECDHE** quer dizer efêmero, de uso único.

## A avó é mesmo a avó?

O Diffie-Hellman não responde. Se alguém se põe no meio, combina **uma** chave com a Lia e **outra** com a avó, e repassa as mensagens. As duas veem tudo funcionando.

| Quem usa | Como prova a identidade |
| --- | --- |
| [TLS](/conceitos/aperto-de-maos-do-tls-1-3) | O servidor **assina** a conversa, com a chave do certificado |
| SSH | A impressão digital do servidor, guardada na primeira vez |
| [Mensageiros](/conceitos/criptografia-de-ponta-a-ponta) | Um número que as duas pessoas comparam |

É por isso que o aviso do SSH, “a identificação do servidor **mudou**”, merece uma pausa. Quase sempre foi uma reinstalação. Confirme com quem administra antes de apagar a linha.

## Conferir no servidor

```bash
openssl s_client -connect portal.escola.example:443 -brief </dev/null 2>&1 | grep -iE "group|temp key"
```

O nosso, com OpenSSL 3.5, respondeu `X25519MLKEM768`: a curva, somada a um método [pós-quântico](/conceitos/criptografia-pos-quantica).

- [ ] O servidor só oferece trocas efêmeras
- [ ] A conversa é autenticada, por certificado ou assinatura
- [ ] O segredo passa por HKDF antes do uso

> [!nao] Reaproveitar o par “para economizar”
>
> Criar um par X25519 leva uma fração de milissegundo. Guardar o mesmo por meses desfaz a proteção do passado. Sorteie, use e apague.

> [!atencao] Apagar é parte do método
>
> A proteção só vale se o segredo **some** da memória e do disco. Tíquetes de retomada de sessão do TLS, guardados por semanas em um arquivo, podem abrir conversas antigas. Troque a chave desses tíquetes com frequência.
