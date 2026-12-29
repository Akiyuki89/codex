> [!definicao]
>
> Uma **passkey** é um par de chaves criado para **um** site. O padrão da web que cuida disso é o **WebAuthn**, que faz parte do **FIDO2**. A chave privada fica no **autenticador**: o celular, o computador ou uma chave física.

> [!analogia] O anel do rei
>
> O rei tem um **anel** com o brasão e nunca o tira do dedo. O mensageiro chega com um papel em branco e uma frase **sorteada na hora**. O rei pinga a cera e aperta o anel. Todos no reino conhecem o desenho e conferem. O papel de ontem **não serve hoje**, porque a frase é outra. E o anel do reino vizinho deixa **outra marca**.

```animacao
anel-do-rei-cy
```

## Criar

**Primeira cerimônia**

```fluxo
O servidor sorteia um desafio
O navegador confere o endereço do site
O aparelho pede digital, rosto ou PIN
Cria um par de chaves só para este site
Manda a pública e guarda a privada
```

Fizemos isso com o Chromium e um **autenticador virtual**, em um servidor em `localhost`. O que ficou guardado no servidor:

```text
criar: { ok: true, guardado: '1322 bytes, chave pública', contador: 1 }
```

Uma chave de curva teria menos de 100 bytes. Esta é grande porque o aparelho virtual escolheu, sozinho, o **ML-DSA-44**, que é [pós-quântico](/conceitos/criptografia-pos-quantica). Reserve espaço no banco para isso. Se o banco vazar, vazam chaves **públicas**. Não há o que adivinhar.

## Entrar

O aparelho assina um pacote que o **navegador** montou. Abrimos o pacote:

```text
entrar: { ok: true, contador: 2 }
o que foi assinado: {
  type: 'webauthn.get',
  origin: 'http://localhost:4380',
  challenge: 'qg6PABHPwylU…'
}
```

O campo `origin` é escrito pelo navegador. A página não consegue mudá-lo, nem a pessoa. Em um site falso, estaria ali o endereço do site falso, e o servidor recusaria.

## Duas tentativas que falham

| Tentativa | Resultado real |
| --- | --- |
| Mandar **de novo** a mesma resposta | `Unexpected authentication response challenge` |
| Página de um endereço pedindo a passkey de **outro** | `SecurityError`, no próprio navegador |

Na segunda, o pedido nem chegou ao aparelho. É isso que se chama **resistente a phishing**.

## O que o servidor precisa conferir

- [ ] O desafio é o que **eu** sorteei, há poucos minutos, e nunca foi usado
- [ ] O `origin` é exatamente o meu
- [ ] O identificador do site, o `rpID`, é o meu
- [ ] A pessoa foi **verificada**, com digital, rosto ou PIN, se eu exigi
- [ ] A assinatura confere com a chave guardada

Uma biblioteca faz tudo isso. No nosso teste, usamos o SimpleWebAuthn:

```js server.mjs (trecho)
verifyAuthenticationResponse({response: r, expectedChallenge: desafio, expectedOrigin: origin, expectedRPID: rpID, credential: chave, requireUserVerification: true})
```

## Escolher o `rpID` com calma

O `rpID` é o domínio a que a passkey pertence. Escolhido `escola.example`, ela funciona em `portal.escola.example` também. Escolhido `portal.escola.example`, só ali. **Não dá para mudar depois** sem pedir que todos criem de novo.

## Sincronizada ou presa ao aparelho

| | Sincronizada | Presa ao aparelho |
| --- | --- | --- |
| Onde vive | Na conta da Apple, do Google ou do gerenciador | Em uma chave física, ou no chip do computador |
| Perdeu o celular | Volta no aparelho novo | Precisa da **segunda** chave |
| Quem mais protege | A conta que sincroniza | Só você |
| Boa para | Alunos, famílias, professores | Administradores |

O NIST não aceita a sincronizada no nível **mais alto** de garantia, o AAL3. Para o portal, ela já é um salto enorme sobre a senha. O texto completo do padrão está no [W3C](https://www.w3.org/TR/webauthn-3/).

## Colocar no portal sem trauma

**Uma troca em etapas**

```fluxo
Ofereça depois do login: quer entrar sem senha?
Deixe a pessoa criar mais de uma
Mostre a lista, com nome e último uso
Exija para administradores
Só depois, permita desligar a senha
```

> [!nao] Manter a senha fraca ao lado
>
> Se a passkey é opcional e “entrar com senha” continua ali, sem segundo fator, quem ataca escolhe a senha. A conta vale pelo caminho **mais fraco**. Quem tem passkey deveria poder desligar o resto.

> [!atencao] O contador nem sempre ajuda
>
> Cada uso pode somar um a um contador, para revelar cópias da chave. Muitas passkeys sincronizadas mandam sempre **zero**. Trate um contador que **volta** como sinal para investigar, e não bloqueie quem nunca conta.
