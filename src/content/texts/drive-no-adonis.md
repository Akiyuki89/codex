> [!definicao]
>
> O **Drive** é o pacote oficial para guardar arquivos. Você escreve “guarde isto com este nome”, e ele fala com o disco local, com o Amazon S3, com o Google Cloud Storage ou com o Cloudflare R2.

> [!analogia] Duas geladeiras
>
> Em casa ou na casa da praia, o gesto é o mesmo: abrir, pôr o pote com etiqueta, fechar, pegar depois. Muda a cozinha, não o jeito. O Drive é esse gesto. Qual geladeira usar, a configuração diz.

```animacao
duas-geladeiras-adonisjs
```

## Instalar

```bash
node ace add @adonisjs/drive
```

Ele pergunta quais serviços você quer e escreve o `config/drive.ts`. Aqui, dois discos locais: um aberto, para as fotos, e um fechado, para os contratos.

```ts config/drive.ts
import env from '#start/env'
import app from '@adonisjs/core/services/app'
import { defineConfig, services } from '@adonisjs/drive'

const driveConfig = defineConfig({
  default: env.get('DRIVE_DISK'),
  services: {
    fs: services.fs({
      location: app.makePath('storage/fotos'),
      serveFiles: true,
      routeBasePath: '/uploads',
      visibility: 'public',
    }),
    contratos: services.fs({
      location: app.makePath('storage/contratos'),
      serveFiles: true,
      routeBasePath: '/contratos',
      visibility: 'private',
    }),
  },
})

export default driveConfig

declare module '@adonisjs/drive/types' {
  export interface DriveDisks extends InferDriveDisks<typeof driveConfig> {}
}
```

Com `serveFiles`, o próprio Adonis entrega os arquivos, por uma rota que ele cria.

## Os gestos

```ts rascunho.ts
import drive from '@adonisjs/drive/services/main'

const disco = drive.use()

await disco.put('avisos/piscina.txt', 'Fechada na segunda')
console.log(await disco.exists('avisos/piscina.txt'))
console.log(await disco.get('avisos/piscina.txt'))
await disco.delete('avisos/piscina.txt')
console.log(await disco.exists('avisos/piscina.txt'))
```

```text Saída
true
Fechada na segunda
false
```

O primeiro texto é a **chave**: o nome completo, com as barras. É ela que vai para o banco. Não guarde o endereço inteiro, porque ele muda quando você troca de disco. Para montar o endereço na hora, use `disco.getUrl(chave)` em uma rota, ou `driveUrl(chave)` em uma página Edge.

## O arquivo que não é de todos

O contrato da Bia não pode ter um endereço que qualquer um adivinhe. Confira **quem pede** e entregue um endereço que vence:

```ts start/routes.ts
import { middleware } from '#start/kernel'
import drive from '@adonisjs/drive/services/main'

router
  .get('/meu-contrato', async ({ auth }) => {
    const chave = `hospede-${auth.getUserOrFail().id}.txt`
    const disco = drive.use('contratos')
    if (!(await disco.exists(chave))) await disco.put(chave, 'Contrato da reserva')

    return { url: await disco.getSignedUrl(chave, { expiresIn: '2 secs' }) }
  })
  .use(middleware.auth())
```

```bash
URL=$(curl http://localhost:3333/meu-contrato -H "authorization: Bearer $TOKEN" |
  node -p 'JSON.parse(require("fs").readFileSync(0)).url')
echo "${URL:0:45}…"

curl "http://localhost:3333$URL"
curl http://localhost:3333/contratos/hospede-2.txt
sleep 3
curl "http://localhost:3333$URL"
```

```text Com a assinatura, sem ela, e depois do prazo
/contratos/hospede-2.txt?signature=eyJtZXNzYW…
Contrato da reserva
Access denied
Access denied
```

Dois segundos é para ver acontecer. No dia a dia, de 5 a 30 minutos. Quem recebe o endereço **enquanto ele vale** consegue abrir, então não o publique.

## Ir para a nuvem

```ts config/drive.ts (trecho)
s3: services.s3({
  credentials: {
    accessKeyId: env.get('AWS_ACCESS_KEY_ID'),
    secretAccessKey: env.get('AWS_SECRET_ACCESS_KEY'),
  },
  region: env.get('AWS_REGION'),
  bucket: env.get('S3_BUCKET'),
  visibility: 'private',
})
```

Depois, `DRIVE_DISK=s3` no servidor. O resto do código não muda. O R2, o Spaces e outros usam o mesmo `services.s3`, com um `endpoint` a mais.

> [!nao] O disco que some
>
> Em muitas hospedagens, o servidor é recriado a cada publicação, e a pasta `storage` volta vazia. Se as fotos sumiram depois de um deploy, foi isso. Em produção, use um serviço externo ou um disco permanente.

> [!nao] Público por engano
>
> Documento, comprovante e foto de pessoa pedem disco **privado**. Escolha a visibilidade antes do primeiro envio, porque corrigir depois não apaga as cópias que já saíram.

> [!sim] Um disco para cada assunto
>
> Fotos abertas em um, documentos em outro. A regra fica na configuração, e não na memória de quem programa.

> [!atencao] Arquivos órfãos
>
> Apagar a linha do banco não apaga o arquivo. Apague os dois, nessa ordem: primeiro o banco, dentro da transação, e depois o arquivo. Se o segundo falhar, sobra lixo, mas nada quebra.
