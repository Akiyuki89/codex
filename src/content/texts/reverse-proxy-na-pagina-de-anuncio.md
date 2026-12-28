> [!definicao]
>
> Um **reverse proxy** (proxy reverso) é um servidor que fica **na frente** dos seus. Todos os visitantes chegam a ele, e ele **encaminha** cada pedido para o sistema certo.

> [!analogia] A recepção do hospital
>
> Quem chega fala com a recepção. Ela confere, orienta e manda à sala certa: raio X à esquerda, consulta no segundo andar. O paciente não decora o mapa, e as salas não atendem a porta da rua. Agora, a recepção manda **todos os pacientes com a mesma dor para o mesmo lugar**. Se ela mandasse o inspetor para uma ala de mentira, deixaria de ser recepção.

```animacao
recepcao-do-hospital-trafego
```

## Para que serve em campanhas

| Trabalho | Ganho |
| --- | --- |
| **Juntar sistemas** | A loja é um programa, as páginas de campanha são outro, e tudo fica em `graocedo.example` |
| **TLS** | Um lugar só cuida do certificado |
| **Cache** | A página de destino responde rápido no dia do pico |
| **Limite de pedidos** | Um robô insistente não derruba a loja |
| **Troca segura** | O tráfego passa aos poucos para a versão nova |

Manter tudo num domínio também preserva os *cookies* e a origem da visita. É o contrário do que acontece ao [mudar de domínio](/conceitos/redirecionamentos-e-varios-dominios).

## Um proxy pequeno, com teste de igualdade

Este exemplo encaminha `/campanha` para um servidor e o resto para outro. Depois confere que **três visitantes diferentes recebem exatamente a mesma página**:

```js proxy.mjs
import { createServer, request } from 'node:http'
import { createHash } from 'node:crypto'

const abrir = (servidor) => new Promise((ok) => servidor.listen(0, '127.0.0.1', () => ok(servidor.address().port)))
const pagina = (titulo) => createServer((_, res) => res.end(`<h1>${titulo}</h1>`))
const [loja, campanhas] = [pagina('Loja'), pagina('Kit de Natal: R$ 119,90')]
const destinos = { '/campanha': await abrir(campanhas), '/': await abrir(loja) }

const proxy = createServer((req, res) => {
  const rota = Object.keys(destinos).find((prefixo) => req.url.startsWith(prefixo))
  const saida = request({ port: destinos[rota], path: req.url, method: req.method, headers: req.headers }, (volta) => {
    res.writeHead(volta.statusCode, { ...volta.headers, 'cache-control': 'public, max-age=60' })
    volta.pipe(res)
  })
  saida.on('error', () => res.writeHead(502).end('servidor fora do ar'))
  req.pipe(saida)
})

const base = `http://127.0.0.1:${await abrir(proxy)}`
const visitantes = ['celular', 'computador', 'robô de busca']
const marcas = new Set()
for (const visitante of visitantes) {
  const html = await (await fetch(`${base}/campanha/natal`, { headers: { 'x-visitante': encodeURIComponent(visitante) } })).text()
  marcas.add(createHash('sha256').update(html).digest('hex'))
}
console.log(await (await fetch(`${base}/produtos`)).text())
console.log(marcas.size === 1 ? 'mesma página para todos' : 'ALERTA: páginas diferentes')
for (const s of [loja, campanhas, proxy]) s.close()
```

```bash
node proxy.mjs
```

```text
<h1>Loja</h1>
mesma página para todos
```

Em produção, use uma ferramenta pronta, como o [Nginx](/conceitos/nginx-como-proxy-reverso). O teste de igualdade continua valendo, no seu conjunto de testes.

## Onde fica a linha

A mesma peça que encaminha poderia **escolher o que mostrar conforme quem pergunta**. É aí que ela deixa de ser infraestrutura e vira [cloaking](/conceitos/cloaking).

| Regra no proxy | Tudo bem? |
| --- | --- |
| Pelo **endereço** pedido | Sim |
| Pelo idioma, com a mesma oferta | Sim |
| Sorteio de teste A/B | Sim, com versões que podem ser revisadas |
| “Se parecer revisor, mostre outra” | **Não** |

## Tags no seu domínio

Alguns times servem as *tags* de medição pelo próprio domínio, com um contêiner de servidor atrás do proxy. O carregamento melhora e o controle sobre o que sai aumenta. **A escolha de privacidade continua valendo.** Usar isso para medir quem recusou é enganar a pessoa com o seu próprio endereço.

## Quando usar

> [!sim] Dois ou mais sistemas atrás de um domínio
>
> Loja, blog, páginas de campanha.

> [!nao] Um site só, em hospedagem pronta
>
> A plataforma já tem um na frente. Outro seria mais uma coisa para quebrar.

## O erro mais comum

Guardar em cache uma página **personalizada**. O primeiro visitante estava logado, e os próximos mil veem “Olá, Ana” e o carrinho dela. Cache só para páginas iguais para todos.

> [!atencao] O proxy é ponto único
>
> Se ele cai, cai tudo. Vigie, mantenha duas cópias e saiba apontar o domínio direto para a loja numa emergência. Entra no [plano de contingência](/conceitos/plano-de-contingencia-de-trafego).
