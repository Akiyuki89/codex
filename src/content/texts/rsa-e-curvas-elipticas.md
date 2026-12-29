> [!definicao]
>
> **RSA** e **curvas elípticas** são duas famílias de criptografia de **chave pública**. As duas dependem de uma conta que é **fácil em um sentido** e absurdamente difícil no outro. No RSA, multiplicar dois primos enormes. Nas curvas, andar muitos passos sobre uma curva.

> [!analogia] O caminhão e a bicicleta
>
> Os dois entregam a **mesma carta**. O **caminhão** faz isso há décadas, toda rua o conhece, mas é grande, demora a manobrar e gasta. A **bicicleta** passa em qualquer viela e sai na hora. Se a carta é uma só, a bicicleta chega antes. O caminhão continua útil onde só existe **portão de caminhão**.

```animacao
caminhao-e-bicicleta-cy
```

## Fácil para lá, difícil para cá

Faça de cabeça: 61 × 53. Dá trabalho, e sai: **3.233**. Agora o contrário: quais dois números, multiplicados, dão 3.233? Você vai tentar um por um.

Com primos de **centenas de dígitos**, nem todos os computadores do mundo juntos terminariam. É nisso que o RSA se apoia. A curva elíptica usa outra conta, em que o caminho de volta é ainda mais difícil. Por isso os números podem ser **menores**.

## Medindo

Criamos, assinamos e conferimos a mesma frase, em um processador:

| Tipo | Chave pública | Assinatura | Criar | Assinar | Conferir |
| --- | --- | --- | --- | --- | --- |
| RSA 2048 | 294 bytes | 256 bytes | 30 ms | 2.435/s | 60.263/s |
| **RSA 3072** | 422 bytes | 384 bytes | 280 ms | 810/s | 32.108/s |
| RSA 4096 | 550 bytes | 512 bytes | 267 ms | 352/s | 19.868/s |
| **P-256** | 91 bytes | até 72 bytes | 0,1 ms | 57.675/s | 19.558/s |
| **Ed25519** | 44 bytes | 64 bytes | 0,1 ms | 46.232/s | 14.253/s |

Três coisas saltam aos olhos:

- Assinar com curva é dezenas de vezes mais rápido. Um servidor movimentado sente.
- **Conferir** com RSA é mais rápido. Se um documento é assinado uma vez e conferido um milhão, isso conta.
- O tempo de **criar** RSA varia muito, porque depende da sorte de achar os primos. Por isso o de 4096 saiu antes do de 3072.

## Força parecida, tamanho diferente

| Força aproximada | RSA | Curva | AES |
| --- | --- | --- | --- |
| 112 bits | 2048 | 224 | — |
| **128 bits** | **3072** | **256** | **128** |
| 192 bits | 7680 | 384 | 192 |

A tabela segue a [NIST SP 800-57](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final). Repare que, para subir um degrau, o RSA dobra de tamanho, e a curva cresce pouco.

## O que usar

| Situação | Escolha |
| --- | --- |
| Chave SSH nova | Ed25519 |
| Certificado do portal | P-256 |
| Sistema antigo que só fala RSA | RSA 3072, com PSS para assinar e OAEP para cifrar |
| Combinar chave | X25519, com [Diffie-Hellman](/conceitos/diffie-hellman) |
| Documento que precisa valer por 20 anos | Leia [pós-quântica](/conceitos/criptografia-pos-quantica) antes |

Criar uma chave SSH moderna:

```bash
ssh-keygen -t ed25519 -a 100 -C "notebook da secretaria"
```

O `-a 100` deixa mais lenta a tentativa de adivinhar a frase que protege o arquivo da chave.

## Onde estão as minhas chaves antigas?

```bash
for f in ~/.ssh/*.pub; do ssh-keygen -lf "$f"; done
```

A resposta traz o tamanho e o tipo. Encontrou `1024`, ou `DSA`? Troque hoje.

- [ ] Nenhuma chave RSA menor que 2048
- [ ] Chaves novas em curva, ou RSA 3072
- [ ] Sei quais sistemas ainda exigem RSA, e por quê

> [!nao] Implementar a curva você mesmo
>
> A matemática cabe em uma página, e as armadilhas não. O tempo de cada conta pode revelar a chave, e um ponto inválido também. Use a biblioteca do seu idioma, ou a do sistema.

> [!atencao] P-256 depende muito do sorteio
>
> Cada assinatura ECDSA usa um número secreto, novo. Se ele se repete, a **chave privada** pode ser calculada. Já aconteceu com produtos famosos. O Ed25519 deriva esse número da própria mensagem e evita o problema.
