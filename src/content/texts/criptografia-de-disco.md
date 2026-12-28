> [!definicao]
>
> **Criptografia de disco** é embaralhar tudo o que está gravado no disco com uma chave. Com a chave, o sistema lê e grava como sempre, e você nem percebe. Sem ela, o disco é um monte de bytes sem sentido.

> [!analogia] A mala no guarda-volumes
>
> A sua mala está em um guarda-volumes, atrás de uma porta com cadeado. O cadeado da **porta** é a senha do computador. Se alguém arrombar a porta e levar a mala, a senha já não vale nada: a mala abre com um puxão. Criptografar é pôr o segredo **dentro das coisas**. O ladrão leva a mala, abre, e encontra tudo escrito em um alfabeto que só você tem.

```animacao
mala-no-guarda-volumes-cy
```

## O problema, em uma frase

A senha do Windows **não** protege o disco. Quem tira o disco do notebook e liga em outro computador lê os arquivos sem que ninguém peça senha. A criptografia fecha esse caminho.

## Do que ela protege

| Situação | Ajuda? |
| --- | --- |
| Notebook roubado, desligado | **Sim** |
| Disco velho vendido ou jogado fora | **Sim** |
| Técnico que leva a máquina para arrumar | **Sim**, se você não der a senha |
| Alguém senta no seu computador aberto | Não. Para o sistema, é você |
| Vírus que embaralha os seus arquivos | Não. Ele roda com o sistema já aberto |
| Site que vazou a sua senha | Não |

## Em cada sistema

| Sistema | Nome | Ver se está ligada |
| --- | --- | --- |
| Windows Pro e superiores | **BitLocker** | `manage-bde -status`, como administrador |
| Windows Home | **Criptografia do dispositivo** | Configurações → Privacidade e segurança |
| macOS | **FileVault** | `fdesetup status` |
| Linux | **LUKS** | `lsblk -f`, procurando `crypto_LUKS` |
| Android e iPhone | Já vem ligada | Depende de ter um bloqueio de tela |

No Windows, a criptografia do dispositivo se liga sozinha quando a pessoa entra com uma conta Microsoft ou da empresa, e a chave de recuperação vai para essa conta. Com uma conta **local**, ela não se liga sozinha.

No Linux, em geral se escolhe na instalação. O Ubuntu 26.04 também permite prender a chave ao [TPM](/conceitos/secure-boot-e-tpm), o cofre da placa.

## Por dentro: duas chaves

O disco não é embaralhado com a sua senha. É embaralhado com uma **chave mestra** sorteada. A sua senha só abre o envelope onde ela está. Por isso dá para trocar a senha sem regravar o disco inteiro. O LUKS mostra as duas partes. Criamos um disco de teste e pedimos o cabeçalho:

```bash
cryptsetup luksDump disco.img
```

```text
Data segments:
  0: crypt
	cipher: aes-xts-plain64

Keyslots:
  0: luks2
	Cipher key: 512 bits
	PBKDF:      argon2id
	Time cost:  199
	Memory:     65536
```

- **`aes-xts-plain64`** é como os dados são embaralhados. É a mesma família usada pelo BitLocker e pelo FileVault.
- **`Keyslots`** são os envelopes. Pode haver vários: um com a sua senha, outro com a de recuperação.
- **`argon2id`** é um cálculo **lento de propósito**. Para você, custa um instante por dia. Para quem testa milhões de senhas, custa esse instante **milhões** de vezes.

## A chave de recuperação

Placa trocada, atualização estranha, senha esquecida: um dia o sistema pede a **chave de recuperação**. Sem ela, os dados acabaram. Não existe assistência técnica que resolva, e é essa a ideia.

- [ ] A chave está guardada **fora** do aparelho
- [ ] Na empresa, ela vai sozinha para o AD, o Entra ID ou o Intune
- [ ] Alguém já **testou** achar a chave de uma máquina
- [ ] Quem consulta uma chave fica registrado

> [!nao] Imprimir a chave e guardar na mochila do notebook
>
> Leva um, leva os dois. A mesma coisa vale para o papel colado embaixo do aparelho.

> [!atencao] Suspenso não é desligado
>
> Com a tampa fechada, em suspensão, a chave continua na memória. Em viagem, ou ao deixar o aparelho com alguém, **desligue**. Para quem carrega dados sensíveis, o BitLocker pode pedir também um PIN na partida.
