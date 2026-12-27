> [!definicao]
>
> O Go traz as peças de criptografia prontas, em `crypto/…`. Cada uma responde a **uma** pergunta: mudou? veio de quem eu confio? alguém mais consegue ler?

> [!analogia] A carta do rei
>
> O escriba anota o **resumo** da carta, para notar se uma palavra mudou. O rei aperta o anel na **cera**: quem conhece o anel sabe que veio dele. Se o assunto é secreto, a carta vai num **cofre**, e só quem tem a chave lê. São três cuidados diferentes, e nenhum faz o papel do outro.

```animacao
carta-do-rei-go
```

## Mudou? O hash

```go
fmt.Printf("%x\n", sha256.Sum256([]byte("cola")))
fmt.Printf("%x\n", sha256.Sum256([]byte("Cola")))

h := sha256.New() // para algo grande, aos poucos
if _, err := io.Copy(h, strings.NewReader("um arquivo enorme")); err != nil {
	fmt.Println(err)
}
fmt.Printf("%x…\n", h.Sum(nil)[:8])
```

```text
42be22c266603b34e0931de4d85a66ac830546d63afbb777a1a623e8e376ae35
daa964cf628e82d31df976c249effe6e18d29adcf11db5c482a11cde6b28b804
7e39daee6381948e…
```

Uma letra diferente, e o resumo muda por inteiro. O tamanho é sempre o mesmo, e não há volta: do resumo, não se chega ao texto. Serve para conferir um download ou achar arquivos repetidos.

## Veio de quem? O HMAC

O serviço de pagamentos avisa a sua API que a compra foi paga. Como saber que foi ele? Os dois guardam a **mesma chave secreta**, e o aviso vem com um lacre feito com ela:

```go
func lacrar(chave, corpo []byte) []byte {
	m := hmac.New(sha256.New, chave)
	m.Write(corpo)
	return m.Sum(nil)
}

func confere(chave, corpo []byte, recebido string) bool {
	lacre, err := hex.DecodeString(recebido)
	return err == nil && hmac.Equal(lacre, lacrar(chave, corpo))
}

func main() {
	chave := []byte("combinada-entre-os-dois")
	corpo := []byte(`{"pedido":77,"pago":true}`)
	lacre := hex.EncodeToString(lacrar(chave, corpo))

	fmt.Println(confere(chave, corpo, lacre))
	fmt.Println(confere(chave, []byte(`{"pedido":78,"pago":true}`), lacre))
}
```

```text
true
false
```

Compare com **`hmac.Equal`**, e não com `==`: o tempo dele não entrega quantas letras acertaram. E calcule sobre os bytes **como chegaram**, antes de ler o JSON.

## Ninguém mais lê? O AES-GCM

```go
func cofre(chave []byte) (cipher.AEAD, error) {
	bloco, err := aes.NewCipher(chave) // 32 bytes: AES-256
	if err != nil {
		return nil, err
	}
	return cipher.NewGCMWithRandomNonce(bloco)
}

func main() {
	chave := make([]byte, 32)
	rand.Read(chave) // crypto/rand; na vida real, vem de um cofre de segredos

	c, err := cofre(chave)
	if err != nil {
		fmt.Println(err)
		return
	}
	fechado := c.Seal(nil, nil, []byte("CPF 000.000.000-00"), []byte("cliente:7"))
	fmt.Println("bytes a mais:", len(fechado)-len("CPF 000.000.000-00"))

	aberto, err := c.Open(nil, nil, fechado, []byte("cliente:7"))
	fmt.Println(string(aberto), err)

	fechado[20] ^= 1 // alguém mexeu num bit
	_, err = c.Open(nil, nil, fechado, []byte("cliente:7"))
	fmt.Println(err)
}
```

```text
bytes a mais: 28
CPF 000.000.000-00 <nil>
cipher: message authentication failed
```

- A cada vez entra um número sorteado, o *nonce*. Fechar duas vezes o mesmo texto dá resultados diferentes. O `NewGCMWithRandomNonce` cuida disso, e guarda o número junto.
- O último argumento é um **contexto** que não é segredo, e que fica amarrado. O dado do cliente 7, colado na linha do cliente 8, não abre.

## Provar o autor a todo mundo: assinatura

No HMAC, quem confere também poderia forjar. Aqui são **duas** chaves: a privada assina, e a pública só confere.

```go
publica, privada, err := ed25519.GenerateKey(nil) // nil: usa o sorteio seguro
if err != nil {
	fmt.Println(err)
	return
}
aviso := []byte("versão 1.4.0 liberada")
assinatura := ed25519.Sign(privada, aviso)

fmt.Println(ed25519.Verify(publica, aviso, assinatura))
fmt.Println(ed25519.Verify(publica, []byte("versão 6.6.6 liberada"), assinatura))
```

```text
true
false
```

## Qual usar

| Pergunta | Ferramenta |
| --- | --- |
| O arquivo chegou inteiro? | `sha256` |
| O aviso veio do meu parceiro? | `hmac` |
| Preciso esconder e ler depois | AES-GCM |
| Muita gente precisa conferir o autor | `ed25519` |
| Guardar senha de usuário | Nada daqui: [bcrypt ou argon2](/conceitos/seguranca-de-api-em-go) |
| Proteger a rede | TLS, que já vem no `net/http` |
| Sortear um token | [`crypto/rand`](/conceitos/uuid-e-aleatorio-no-go) |

> [!nao] Usar md5 ou sha1 para segurança
>
> Já se fabricam dois arquivos diferentes com o mesmo resumo. Eles só aparecem por compatibilidade com sistemas antigos.

> [!sim] Deixe um lugar para trocar a chave
>
> Guarde junto do dado qual chave o fechou, como `v1:`. No dia da troca, o que é novo usa a `v2`, e o antigo ainda abre com a `v1`.

> [!atencao] O computador quântico já entrou na conta
>
> Desde o Go 1.24, o TLS combina, por padrão, a troca de chaves comum com o ML-KEM, feito para resistir a ele. O Go 1.27 acrescentou assinaturas do mesmo tipo, em `crypto/mldsa`. Mantendo o Go em dia, o seu HTTPS acompanha sem mudar uma linha.
