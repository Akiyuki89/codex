> [!definicao]
>
> **Hash** é um embaralhado **sem volta**: dá para conferir, não para ler. **Criptografia** é um embaralhado **com volta**, para quem tem a chave. O Adonis traz os dois serviços prontos.

> [!analogia] O triturador e o cofre
>
> A senha vai para o **triturador**. Nem você consegue remontar o papel. O documento que você ainda vai ler vai para o **cofre**: só abre com a chave, e a chave não pode sumir. Guardar senha no cofre é erro: quem roubar a chave lê todas.

```animacao
triturador-e-cofre-adonisjs
```

## Qual usar

| Preciso | Use | Exemplo |
| --- | --- | --- |
| Conferir, sem nunca ler | `hash` | Senha |
| Guardar escondido e ler depois | `encryption` | Documento do hóspede |
| Deixar à vista, mas saber se mexeram | O assinador | Um link de descadastro |

## O triturador

```ts rascunho.ts
import hash from '@adonisjs/core/services/hash'

const um = await hash.make('so-para-treino')
const dois = await hash.make('so-para-treino')

console.log(um.slice(0, 34) + '…')
console.log('iguais?', um === dois)
console.log('confere?', await hash.verify(um, 'so-para-treino'))
console.log('confere?', await hash.verify(um, 'outra'))
console.log('refazer?', hash.needsReHash(um))
```

```text Saída
$scrypt$n=16384,r=8,p=1$lkfwPlWOWO…
iguais? false
confere? true
confere? false
refazer? false
```

A mesma senha dá hashes **diferentes**, porque entra um pedaço sorteado, o **sal**. Por isso a comparação é com `verify`, e nunca com `===`.

O início do texto diz como ele foi feito: `n=16384` é o esforço. Hash de senha é **lento de propósito**. Para você, é um instante. Para quem testa bilhões de senhas, é um muro.

O padrão é o **scrypt**, que já vem com o Node. A documentação recomenda o **Argon2** em projeto novo: instale com `npm i argon2` e troque o `default` em `config/hash.ts`. Mudou o esforço? O `needsReHash` avisa quais precisam ser refeitos, no próximo login da pessoa.

> [!nao] No model do kit, não use o hash.make
>
> O `withAuthFinder` já tritura a senha ao salvar. Se você triturar antes, ela passa duas vezes pela máquina, e o login para de funcionar.

## O cofre

```ts rascunho.ts
import encryption from '@adonisjs/core/services/encryption'

const guardado = encryption.encrypt('RG 12.345.678-9')
console.log(guardado.slice(0, 22) + '…')
console.log(encryption.decrypt(guardado))
console.log(encryption.decrypt(guardado + 'x'))

const convite = encryption.encrypt({ reserva: 1 }, { purpose: 'convite', expiresIn: '24h' })
console.log(encryption.decrypt(convite, 'convite'))
console.log(encryption.decrypt(convite, 'trocar-senha'))
```

```text Saída
gcm.v1:dCVbR1YQ4FheESE…
RG 12.345.678-9
null
{ reserva: 1 }
null
```

- Se alguém mexeu em uma letra, volta `null`. Não há erro para tratar: confira o `null`.
- O **propósito** (`purpose`) amarra o texto a um uso. Um convite não vira um pedido de troca de senha.
- O `expiresIn` dá prazo.

A chave é a `APP_KEY`, do `.env`. Ela também protege os cookies e a sessão.

## Só assinar

```ts rascunho.ts
import encryption from '@adonisjs/core/services/encryption'

const assinador = encryption.getMessageVerifier()
const assinado = assinador.sign({ lista: 'novidades', hospede: 2 }, '30 days', 'sair')
const miolo = assinado.split('.')[0]

console.log(Buffer.from(miolo, 'base64url').toString())
console.log(assinador.unsign(assinado, 'sair'))
console.log(assinador.unsign('x' + assinado, 'sair'))
```

```text Qualquer um lê, ninguém muda
{"message":{"lista":"novidades","hospede":2},"purpose":"sair","expiryDate":"…"}
{ lista: 'novidades', hospede: 2 }
null
```

## Trocar a chave sem perder nada

Se a `APP_KEY` vazar, troque. Mas os dados antigos foram trancados com a velha. A configuração aceita uma lista: a **primeira** tranca, e todas abrem.

```ts config/encryption.ts
import env from '#start/env'
import { defineConfig, drivers } from '@adonisjs/core/encryption'

const encryptionConfig = defineConfig({
  default: 'gcm',
  list: {
    gcm: drivers.aes256gcm({
      id: 'gcm',
      keys: [env.get('APP_KEY'), env.get('APP_KEY_ANTIGA')],
    }),
  },
})

export default encryptionConfig

declare module '@adonisjs/core/types' {
  export interface EncryptorsList extends InferEncryptors<typeof encryptionConfig> {}
}
```

Depois, leia e grave de novo os dados guardados. Só então apague a antiga.

> [!sim] Uma chave para cada ambiente
>
> A de produção mora no cofre de segredos da hospedagem, com uma cópia guardada. Perder a chave é perder tudo o que ela trancou.

> [!atencao] Buscar em um campo trancado
>
> Como o texto muda a cada vez, um `where` não acha nada. Guarde ao lado um **índice cego**: `encryption.blindIndex(email, 'users.email')`. Ele dá sempre o mesmo resultado para o mesmo valor, e não revela o original.
