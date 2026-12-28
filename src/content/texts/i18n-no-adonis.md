> [!definicao]
>
> **i18n** é a sigla de *internationalization*: preparar o sistema para vários idiomas. O pacote oficial `@adonisjs/i18n` guarda os textos em arquivos e formata número, moeda e data do jeito de cada lugar.

> [!analogia] O cardápio com números
>
> O restaurante do hotel tem o mesmo cardápio em português, inglês e espanhol. O prato **7** é o mesmo em todos. O cliente lê na língua dele, e a cozinha recebe “um 7”. No código, você escreve o número do prato. O texto vem do cardápio certo.

```animacao
cardapio-com-numeros-adonisjs
```

## Os textos

```bash
node ace add @adonisjs/i18n
```

Uma pasta por idioma, em `resources/lang`:

```json resources/lang/pt/reservas.json
{
  "criada": "Reserva feita, {nome}!",
  "vagas": "{total, plural, =0 {Nenhum quarto livre} one {# quarto livre} other {# quartos livres}}"
}
```

```json resources/lang/en/reservas.json
{
  "criada": "Booking confirmed, {nome}!",
  "vagas": "{total, plural, =0 {No rooms left} one {# room left} other {# rooms left}}"
}
```

O nome do arquivo e a chave formam o endereço do texto: `reservas.criada`. O trecho com `plural` é o formato **ICU**. Ele escolhe a frase pelo número, porque cada língua tem a sua regra de plural.

No `config/i18n.ts`, diga qual é a língua da casa:

```ts config/i18n.ts
import app from '@adonisjs/core/services/app'
import { defineConfig, formatters, loaders } from '@adonisjs/i18n'

export default defineConfig({
  defaultLocale: 'pt',
  formatter: formatters.icu(),
  loaders: [loaders.fs({ location: app.languageFilesPath() })],
})
```

## Usar

```ts start/routes.ts
router.get('/vagas/:total', ({ i18n, params }) => {
  return {
    aviso: i18n.t('reservas.vagas', { total: Number(params.total) }),
    diaria: i18n.formatCurrency(240, { currency: 'BRL' }),
    dia: i18n.formatDate(new Date('2027-01-10T12:00:00Z'), { dateStyle: 'long' }),
  }
})
```

```bash
curl http://localhost:3333/vagas/1 -H 'accept-language: pt-BR'
curl http://localhost:3333/vagas/3 -H 'accept-language: en-US'
curl http://localhost:3333/vagas/0 -H 'accept-language: fr'
```

```text A mesma rota, três visitantes
{"aviso":"1 quarto livre","diaria":"R$ 240,00","dia":"10 de janeiro de 2027"}
{"aviso":"3 rooms left","diaria":"R$240.00","dia":"January 10, 2027"}
{"aviso":"Nenhum quarto livre","diaria":"R$ 240,00","dia":"10 de janeiro de 2027"}
```

Quem pediu francês recebeu português, a língua da casa. Em uma página [Edge](/conceitos/edge-no-adonis), o atalho é `{{ t('reservas.criada', { nome }) }}`.

## De onde vem o idioma

O pacote cria o middleware `detect_user_locale`, na sua pasta. Ele lê o `Accept-Language`, que o navegador envia sozinho. O arquivo é seu: mude o `getRequestLocale` para olhar **primeiro** a escolha salva no perfil ou em um cookie. Quem viaja, ou usa um computador emprestado, agradece.

## Os erros de validação

Este é um bom motivo para instalar o pacote mesmo em um site só em português. Crie o arquivo `validator.json`:

```json resources/lang/pt/validator.json
{
  "shared": {
    "fields": {
      "email": "e-mail",
      "password": "senha"
    },
    "messages": {
      "required": "Preencha o campo {field}",
      "email": "Este e-mail não parece certo",
      "minLength": "O campo {field} precisa de pelo menos {min} letras"
    }
  }
}
```

```bash
curl http://localhost:3333/api/v1/auth/login -d email=bia | node -e '
  const { errors } = JSON.parse(require("fs").readFileSync(0))
  for (const e of errors) console.log(e.field, "->", e.message)
'
```

```text Saída
email -> Este e-mail não parece certo
password -> Preencha o campo senha
```

O nome da chave é o nome da [regra](/conceitos/regras-do-vinejs). A que faltar aparece em inglês. Dá para trocar o texto de um campo só, com `"email.required"`.

> [!nao] Juntar pedaços de frase
>
> `t('voce_tem') + total + t('quartos')` só funciona em português. A ordem das palavras muda em cada língua. Traduza a **frase inteira**, com lacunas.

> [!nao] Traduzir não é converter
>
> `formatCurrency` muda o **jeito de escrever** o valor. Ele não troca reais por dólares: 240 reais continuam sendo 240 reais.

> [!sim] Mostre a língua no endereço
>
> Em um site público, `/en/quartos` ajuda o buscador e quem compartilha o link. Um grupo de rotas com o prefixo `:idioma` resolve.

> [!atencao] Descubra o que falta
>
> Quando uma chave não existe, sai um aviso no lugar do texto, e o evento `i18n:missing:translation` dispara. Escute-o em desenvolvimento e anote no log. Assim você acha o buraco antes do visitante.
