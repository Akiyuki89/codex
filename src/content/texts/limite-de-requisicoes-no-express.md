> [!definicao]
>
> O **limite de requisições** (*rate limit*) conta quantos pedidos cada visitante faz em um período. Passou da cota, a resposta é **429**, e ele espera. Isso segura robôs que testam senhas e programas com defeito que chamam sem parar.

> [!analogia] A degustação do mercado
>
> A moça do queijo dá **uma fatia por pessoa** a cada volta. Não é má vontade: sem a regra, três clientes comem a bandeja, e os outros não provam. Quem volta cedo demais ouve “**daqui a pouco**”, e não “nunca mais”.

```animacao
degustacao-do-mercado-express
```

## Um limite geral

```bash
npm install express-rate-limit
```

```ts limites.ts
import { rateLimit } from 'express-rate-limit'

const MINUTO = 60 * 1000

export const limiteGeral = rateLimit({
  windowMs: MINUTO,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erro: 'Muitos pedidos. Tente daqui a pouco.' },
})

export const limiteDoLogin = rateLimit({
  windowMs: 15 * MINUTO,
  limit: 5,
  skipSuccessfulRequests: true, // só as tentativas erradas contam
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Espere quinze minutos.' },
})
```

```ts app.ts
import express from 'express'
import { limiteDoLogin, limiteGeral } from './limites.ts'

const app = express()
app.use(limiteGeral)

app.post('/login', limiteDoLogin, (req, res) => {
  res.status(401).json({ erro: 'E-mail ou senha incorretos' })
})

app.listen(3000)
```

Seis tentativas seguidas, mostrando só o status:

```bash
for i in 1 2 3 4 5 6; do
  curl -o /dev/null -w '%{http_code}\n' -X POST http://localhost:3000/login
done
```

```text Resposta
401
401
401
401
401
429
```

```bash
curl -i -X POST http://localhost:3000/login
```

```http A sétima
HTTP/1.1 429 Too Many Requests
RateLimit: "100-in-1min"; r=93; t=60
RateLimit: "5-in-15min"; r=0; t=900
RateLimit-Policy: "100-in-1min"; q=100; w=60; pk=:MTJjYTE3YjQ5YWYy:
RateLimit-Policy: "5-in-15min"; q=5; w=900; pk=:MTJjYTE3YjQ5YWYy:
Retry-After: 900
{"erro":"Muitas tentativas. Espere quinze minutos."}
```

As duas cotas aparecem: `r` é quanto resta, e `t`, em segundos, quando ela se renova. O `Retry-After` diz quanto esperar. Um cliente educado lê esse número e espera.

## Quem é o visitante?

Por padrão, a conta é pelo **IP**. Isso traz três cuidados:

- **Atrás de um proxy**, todos os pedidos parecem vir dele. Sem o [`trust proxy`](/conceitos/trust-proxy-no-express) certo, um visitante esgota a cota **de todos**.
- **Uma escola inteira** pode sair com o mesmo IP. Não faça o limite geral apertado demais.
- **Um ataque ao login** pode vir de muitos IPs, contra a **mesma conta**. Conte também pelo e-mail:

```ts por-conta.ts
import { rateLimit } from 'express-rate-limit'

// depois do express.json()
export const limitePorConta = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `conta:${String(req.body?.email ?? '').trim().toLowerCase()}`,
})
```

O limite por conta é mais folgado de propósito. Apertado, ele viraria uma arma: bastaria errar a senha de alguém para trancar a pessoa do lado de fora.

## Mais de um processo

A contagem fica **na memória** do programa. Com quatro processos, cada um conta sozinho, e a cota real vira o quádruplo. Para uma conta só, guarde-a no [Redis](/conceitos/redis-com-nodejs), com o pacote `rate-limit-redis` na opção `store`.

## Onde mais usar

| Rota | Por quê |
| --- | --- |
| Login e “esqueci a senha” | Adivinhação de senhas e envio de e-mails em massa |
| Cadastro | Contas falsas |
| Busca e relatórios | Cada pedido custa caro ao banco |
| Envio de arquivos | Disco e rede |

> [!sim] O limite da frente e o de dentro
>
> O [Nginx](/conceitos/nginx-como-proxy-reverso) ou a CDN seguram o volume bruto antes de chegar ao Node. O do Express conhece a **regra**: qual rota e qual conta. Um não substitui o outro.

> [!nao] Achar que isso segura um ataque grande
>
> Milhares de máquinas ao mesmo tempo passam por qualquer cota por IP. Contra isso, a defesa fica na rede, antes do seu servidor.

> [!atencao] Teste no seu ritmo
>
> Em testes automáticos, crie o app sem o limite ou com uma cota alta. Senão, o sexto [teste de login](/conceitos/testes-de-login-no-express) falha, e ninguém entende por quê.
