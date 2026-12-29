> [!definicao]
>
> **Criptografia** embaralha dados de um jeito que só quem tem a **chave** desfaz. Na **simétrica**, a mesma chave fecha e abre. Na **assimétrica**, existe um **par**: a chave **pública**, que todos podem ter, fecha. A **privada**, só sua, abre.

> [!analogia] O baú e o cadeado aberto
>
> Você e a sua avó trocam cartas em um **baú** com chave. As duas têm uma cópia. Funciona, mas como mandar a cópia da chave **pela primeira vez**? Então a avó tem uma ideia: envia um **cadeado aberto**. Qualquer pessoa pode **fechar** o cadeado, e só ela tem a chave. Você põe a chave do baú em uma caixinha, fecha com o cadeado dela e envia.

```animacao
bau-e-cadeado-cy
```

## Lado a lado

| | Simétrica | Assimétrica |
| --- | --- | --- |
| Chaves | Uma, compartilhada | Um par: pública e privada |
| Velocidade | Muito rápida | Lenta |
| Tamanho do que cifra | Qualquer um | Pouquíssimos bytes |
| Dificuldade | **Entregar** a chave | Saber **de quem** é a pública |
| Exemplos | AES, ChaCha20 | RSA, curvas elípticas |

Medimos no nosso computador. O AES cifrou cerca de **6.500 MB por segundo**. O RSA de 3072 bits abriu **833 chaves pequenas** por segundo. E, quando tentamos fechar 400 bytes direto no RSA, a biblioteca recusou: não cabe.

## Simétrica, com aviso de adulteração

```py cifras.py (trecho)
chave = AESGCM.generate_key(bit_length=256)
numero_unico = os.urandom(12)
fechado = AESGCM(chave).encrypt(numero_unico, boletim, None)
print(AESGCM(chave).decrypt(numero_unico, fechado, None).decode())
```

Abrindo, o boletim voltou inteiro. Depois mudamos **um único bit** do pacote e tentamos de novo:

```text
Lia Souza: Matemática 8,5
mexeram no pacote: não abre
```

É o que faz o modo **GCM**: além de esconder, ele **confere**. Cifrar sem conferir permite que alguém mude o conteúdo sem saber lê-lo. Prefira sempre um modo autenticado.

O `numero_unico` pode ir junto, à vista. Só não pode **repetir** com a mesma chave. Repetir quebra a proteção.

## Assimétrica, para entregar a chave

```py cifras.py (outro trecho)
privada = rsa.generate_private_key(public_exponent=65537, key_size=3072)
oaep = padding.OAEP(mgf=padding.MGF1(hashes.SHA256()), algorithm=hashes.SHA256(), label=None)
chave_fechada = privada.public_key().encrypt(chave, oaep)
```

Fechamos só a **chave** do AES, de 32 bytes, que virou um pacote de 384. O boletim, grande ou pequeno, vai com o AES. Essa dupla é a criptografia **híbrida**:

**O melhor das duas**

```fluxo
Sorteie uma chave simétrica nova
Cifre os dados com ela
Feche a chave com a pública do destinatário
Envie os dois pacotes
O destinatário abre a chave com a privada
E abre os dados com a chave
```

O [HTTPS](/conceitos/https-e-tls) segue a mesma ideia, com uma diferença: no TLS 1.3, os dois lados **combinam** a chave em público, sem que ela viaje. O próximo módulo mostra como.

## Onde cada uma aparece no portal

| Situação | O que usar |
| --- | --- |
| Navegador falando com o portal | TLS, que junta as duas |
| Disco do servidor e backup | Simétrica |
| Mandar um arquivo a outra escola | Híbrida, com a chave pública dela |
| Senha dos usuários | **Nenhuma das duas**: [hash lento](/conceitos/hash-sal-e-senhas) |
| Provar que o boletim é da escola | [Assinatura digital](/conceitos/assinatura-digital) |

## A chave é o que resta

Um algoritmo conhecido não enfraquece nada. AES e RSA são públicos, e é por isso que confiamos neles. O segredo mora **todo na chave**.

- [ ] A chave não está no código, nem ao lado do dado cifrado
- [ ] Cada uso tem a sua chave
- [ ] Sei como **trocar** uma chave sem perder dados antigos
- [ ] Existe cópia segura: perder a chave é perder o dado

> [!nao] Montar as peças na mão
>
> O exemplo acima serve para entender. Em um sistema de verdade, use algo que já junta tudo, como o TLS, o `age` para arquivos ou o serviço de chaves da nuvem. Os erros moram nas emendas.

> [!atencao] De quem é esta chave pública?
>
> A criptografia garante que só o dono da privada abre. **Não** diz quem é o dono. Se alguém troca a chave no caminho, você fecha o segredo para a pessoa errada, com toda a perfeição. É esse o trabalho dos [certificados](/conceitos/certificados-tls).
