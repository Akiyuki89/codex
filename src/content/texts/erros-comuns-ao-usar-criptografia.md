> [!definicao]
>
> **Falhas criptográficas** acontecem quando a proteção existe e **não protege**: a chave está à vista, o modo é errado, ninguém confere o selo. A categoria aparece há anos na lista da [OWASP](https://owasp.org/Top10/2025/).

> [!analogia] O capacete solto
>
> O **capacete** é excelente. Passou em todos os testes. Só que o Caio anda com a **fivela aberta**, porque aperta o queixo. No primeiro tombo, o capacete voa para um lado e o Caio para o outro. Ninguém vai dizer que o capacete **quebrou**. E, na foto do passeio, ele parecia muito bem protegido.

```animacao
capacete-solto-cy
```

## Os dez que mais aparecem

| Erro | Por que falha | Troque por |
| --- | --- | --- |
| Base64 como “cifra” | [Qualquer um desfaz](/conceitos/codificacoes-url-base64-e-html) | Criptografia de verdade |
| Chave no código | Está no histórico para sempre | [Cofre ou KMS](/conceitos/guardar-e-trocar-chaves-kms-e-hsm) |
| ECB | O desenho aparece | [GCM](/conceitos/criptografia-autenticada) |
| Cifra sem selo | Alteração passa em silêncio | Modo autenticado |
| Número único fixo | Mensagens se comparam | Sortear a cada vez |
| `random` para token | [Previsível](/conceitos/numeros-aleatorios-de-verdade) | `secrets` |
| SHA-256 para senha | Rápido demais | [Argon2id](/conceitos/argon2-scrypt-e-bcrypt) |
| MD5 ou SHA-1 para assinatura | Dá para fabricar dois arquivos com o mesmo resumo | SHA-256 |
| `verify=False` | Conversa em segredo com qualquer um | Instalar a CA certa |
| Receita própria | Só o autor testou | Biblioteca conhecida |

## Lado a lado

O primeiro trecho tem **quatro** erros. Conte antes de ler o segundo:

```py antes.py
CHAVE = b"escola-2027-chave-super-secreta!"
INICIO = b"0" * 16

def guarda(texto):
    c = Cipher(algorithms.AES(CHAVE), modes.CBC(INICIO)).encryptor()
    return c.update(completa(texto)) + c.finalize()
```

A chave está no código. É uma frase, e não um sorteio. O valor inicial é fixo. E não há selo. A versão corrigida:

```py depois.py
VERSAO = b"\x02"

def guarda(texto: str, dono: str, cofre) -> bytes:
    chave = cofre.chave_atual("fichas")
    unico = os.urandom(12)
    fechado = AESGCM(chave).encrypt(unico, texto.encode(), dono.encode())
    return VERSAO + unico + fechado
```

O byte `VERSAO` parece um detalhe. É ele que permite mudar de método daqui a três anos sem adivinhar como cada linha foi gravada.

## Escolha ferramentas que ajudam

Bibliotecas de **alto nível** tomam as decisões difíceis por você:

| Em vez de montar | Use |
| --- | --- |
| Cifra, modo e selo | `Fernet`, do pacote `cryptography`, ou libsodium |
| Arquivo cifrado para alguém | `age` |
| Conexão segura | TLS, com a configuração padrão |
| Token assinado | Uma biblioteca de JWT, com algoritmo **fixo** |
| Chaves e envelopes | O SDK do seu KMS, ou o Tink |

No pacote `cryptography`, a parte de baixo nível se chama `hazmat`, de *hazardous materials*. O nome é um aviso.

## Revisar em dez minutos

```bash
grep -rnE "hazmat|createCipher|Cipher\.getInstance|MODE_|md5|sha1|verify ?= ?False|rejectUnauthorized|BEGIN .*PRIVATE KEY" src/
```

Para cada resultado, percorra:

- [ ] De onde vem a chave?
- [ ] O número único muda a cada mensagem?
- [ ] O que acontece se o pacote for alterado? Existe um **teste** disso?
- [ ] A senha passa por um hash lento?
- [ ] Dá para trocar de algoritmo sem parar o sistema?

MD5 em nome de cache não é defeito. A pergunta é sempre “alguém ganharia algo quebrando isto?”

## Quando já está errado

**Consertar sem perder dados**

```fluxo
Tire a chave do código e considere-a vazada
Grave tudo o que é novo no formato novo
Leia os dois formatos
Regrave o antigo aos poucos
Conte quantos restam
Zero: apague o código e a chave antigos
```

> [!nao] Esconder o algoritmo
>
> “Ninguém sabe como o nosso funciona” dura até alguém ler o código, ou o aplicativo instalado no celular. Segurança que depende de o método ser secreto acaba no dia em que ele deixa de ser. Só a **chave** precisa ser segredo.

> [!atencao] Criptografia não conserta permissão
>
> Se o portal abre a ficha para quem pede, tanto faz como ela estava guardada. Cifrar protege contra quem leva o **disco** ou o **banco**. Contra quem entra pela aplicação, o que vale é a [autorização](/conceitos/autenticacao-e-autorizacao).
