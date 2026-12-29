> [!definicao]
>
> **HMAC** é um código calculado com a **mensagem** e uma **chave secreta** que os dois lados têm. Se a mensagem muda, o código não bate. Se quem escreveu não tem a chave, também não.

> [!analogia] O aperto de mão do clubinho
>
> O clubinho tem um **aperto de mão** secreto: palma, soco, estalo. Quando chega um recado “do Caio”, o mensageiro precisa fazer o aperto. Se o combinado inclui bater **o número de letras do recado**, trocar uma palavra estraga o aperto. Só há um porém: qualquer sócio sabe fazer. O aperto prova que veio **do clube**, e não de **qual** sócio.

```animacao
aperto-do-clubinho-cy
```

## Por que o hash sozinho não basta

A empresa de cobrança avisa o portal: “boleto pago”. Se ela mandar o aviso com um SHA-256 ao lado, quem alterar o aviso **recalcula** o SHA-256. Não há segredo nenhum ali.

| | Precisa de chave | Detecta erro | Detecta fraude |
| --- | --- | --- | --- |
| Hash | Não | Sim | Não |
| **HMAC** | Sim, a mesma dos dois lados | Sim | Sim |
| [Assinatura](/conceitos/assinatura-digital) | Sim, só um lado tem a privada | Sim | Sim, e prova a terceiros |

## Conferir um aviso de pagamento

```py aviso_hmac.py (trecho)
def assina(corpo: bytes, hora: int, segredo: bytes = SEGREDO) -> str:
    return hmac.new(segredo, f"{hora}.".encode() + corpo, hashlib.sha256).hexdigest()


def confere(corpo: bytes, hora: int, recebida: str, agora: int, vistos: set) -> str:
    if abs(agora - hora) > 300:
        return "recusado: fora do prazo"
    if not hmac.compare_digest(assina(corpo, hora), recebida):
        return "recusado: assinatura não confere"
    if recebida in vistos:
        return "recusado: aviso repetido"
    vistos.add(recebida)
    return "aceito"
```

Mandamos cinco avisos:

```text
original     aceito
de novo      recusado: aviso repetido
valor mudado recusado: assinatura não confere
outra chave  recusado: assinatura não confere
de ontem     recusado: fora do prazo
```

O segundo é o mais traiçoeiro. O aviso é **verdadeiro**, com o código certo, e chegou duas vezes. Sem a lista de vistos, a mensalidade seria dada como paga em dobro.

## Quatro detalhes que decidem

- **Os bytes como chegaram.** Se o programa lê o JSON e escreve de novo, um espaço muda e o código não bate. Guarde o corpo cru, confira, e só então interprete.
- **`compare_digest`.** O `==` comum para na primeira letra diferente. O tempo da resposta conta, aos poucos, quantas letras estavam certas.
- **A hora dentro da conta.** Se ela viaja fora, alguém troca a hora e reaproveita o resto.
- **Os vistos em lugar comum.** Em memória, some ao reiniciar, e cada servidor teria a sua lista. Use o banco ou o Redis, com validade de alguns minutos a mais do que o prazo.

Fornecedores de verdade têm formatos próprios, com nomes de cabeçalho e ordens diferentes. Siga a documentação deles, ou a biblioteca oficial.

## Trocar a chave sem parar

**Uma troca tranquila**

```fluxo
Crie a chave nova
Aceite as duas, a antiga e a nova
Peça ao outro lado para usar a nova
Veja no log se a antiga ainda aparece
Remova a antiga
```

Registre **qual** chave conferiu cada aviso. Sem isso, ninguém tem coragem de remover a antiga.

## Onde você já usa

O [JWT](/conceitos/jwt-usos-e-cuidados) com `HS256` é um HMAC. As chamadas à AWS também são. O [manifesto de arquivos](/conceitos/integridade-de-arquivos-com-python) do módulo de Python usa um para o selo.

- [ ] A chave tem 32 bytes sorteados e mora no cofre
- [ ] Cada parceiro tem a sua
- [ ] Recusas vão para o log, sem o segredo e sem o código **esperado**
- [ ] Existe teste para aviso alterado, repetido e velho

> [!nao] Inventar com hash e concatenação
>
> `sha256(segredo + mensagem)` parece a mesma coisa. Em hashes dessa família, é possível **continuar** a conta e acrescentar texto ao fim sem saber o segredo. O HMAC foi desenhado para impedir isso. Use a função pronta.

> [!atencao] Os dois lados podem ter escrito
>
> Em uma disputa, o HMAC não diz **quem** foi: você também tem a chave. Se precisa provar a um juiz ou a um cliente que o parceiro mandou aquilo, peça uma assinatura digital.
