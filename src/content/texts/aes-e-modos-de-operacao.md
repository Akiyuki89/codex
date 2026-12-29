> [!definicao]
>
> O **AES** é a cifra simétrica mais usada no mundo. Ele transforma **16 bytes** em outros 16, de acordo com uma chave. Como quase tudo é maior do que isso, um **modo de operação** define como repetir o processo do começo ao fim da mensagem.

> [!analogia] O mosaico do muro
>
> Um muro tem um **mosaico** de um peixe, feito de azulejos. Você quer escondê-lo e troca cada azulejo por outro, com uma tabela secreta: azul vira verde, branco vira roxo. Só que **todo** azul vira verde. De longe, continua sendo um **peixe**, só que verde. Para sumir com o peixe, a troca precisa mudar **a cada azulejo**.

```animacao
mosaico-do-muro-cy
```

## O mesmo texto, três modos

Ciframos quatro blocos **idênticos** com a mesma chave. Aqui está o começo de cada bloco que saiu:

| Modo | Bloco 1 | Bloco 2 | Bloco 3 | Bloco 4 |
| --- | --- | --- | --- | --- |
| **ECB** | `624492e85a00` | `624492e85a00` | `624492e85a00` | `624492e85a00` |
| **CBC** | `22ecb905ac64` | `ff9e370f167a` | `7cc7fe354972` | `05d0c1aab2f5` |
| **CTR** | `6de0eb19acd8` | `3362718846fb` | `32d3746bf830` | `c7f910e5c816` |

No ECB, ninguém descobriu a chave, e mesmo assim todos ficam sabendo que os quatro pedaços são iguais. Em uma tabela de salários, já dá para ver quem ganha o mesmo.

## Como cada um funciona

- **ECB:** cada bloco sozinho. É o mosaico.
- **CBC:** mistura cada bloco com o resultado do anterior. O primeiro usa um valor inicial **sorteado**.
- **CTR:** cifra um contador, 1, 2, 3, e mistura o resultado com o texto. Permite trabalhar em paralelo.
- **GCM:** é o CTR com um **selo** que denuncia alteração. É o assunto do [próximo artigo](/conceitos/criptografia-autenticada).
- **XTS:** feito para [discos](/conceitos/criptografia-de-disco), em que não sobra espaço para guardar um selo.

```py aes.py (trecho)
def cifra(modo):
    c = Cipher(algorithms.AES(chave), modo).encryptor()
    return c.update(texto) + c.finalize()
```

A cifra é a mesma nos três. Muda só o `modo`.

## Esconder não é proteger contra mudança

**Modelo mental.** CBC e CTR cuidam do segredo. Nenhum dos dois confere se o pacote chegou como saiu. Quem alcança o arquivo pode alterar um pedaço, mesmo sem conseguir ler.

Mudamos **um bit** do pacote em CTR. Ele abriu sem reclamar, e a nota de 8,5 virou outra:

```text
abriu sem reclamar: b'nota: 9,5  ok   '
```

**Impacto.** O sistema confia em um valor que ninguém autorizou.

**Como aparece.** Não aparece, e esse é o problema. Sem selo, não há erro para registrar.

**Como corrigir.** Trocar por um modo autenticado. Com o GCM, a mesma alteração resulta em recusa, e a recusa vai para o log.

## 128 ou 256?

As duas chaves estão muito além do que se consegue testar. O AES-256 custa um pouco mais e dá folga, inclusive para o cenário dos [computadores quânticos](/conceitos/criptografia-pos-quantica). Escolha 256 em sistemas novos, e não perca o sono com um 128 bem usado. Um AES-256 em ECB é **pior** do que um AES-128 em GCM.

## Encontrar no seu código

```bash
grep -rnE "MODE_ECB|modes\.ECB|aes-(128|256)-(ecb|cbc|ctr)|AES/ECB|getInstance\(\"AES\"\)" src/
```

O último caso surpreende: em Java, pedir só `"AES"` costuma entregar o ECB, em silêncio.

- [ ] Nenhum uso de ECB para dados
- [ ] CBC e CTR antigos têm um plano de troca
- [ ] O valor inicial é sorteado a cada mensagem
- [ ] A chave veio de um gerador seguro, e não de uma frase

> [!nao] Usar o texto da senha como chave
>
> Uma chave de AES são 32 bytes **sorteados**. “escola2027escola2027escola2027ab” tem 32 letras e quase nenhuma surpresa. Se precisa partir de uma senha, passe-a por um [hash lento](/conceitos/argon2-scrypt-e-bcrypt).

> [!atencao] Trocar o modo exige abrir e fechar de novo
>
> Dados gravados em ECB continuam em ECB até alguém regravá-los. Guarde junto de cada registro a **versão** do formato, leia as duas durante a mudança, e termine: a versão antiga que “sobrou só um pouco” é a que vaza.
