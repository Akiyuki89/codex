> [!definicao]
>
> **Cache stampede** (estouro da manada) acontece quando uma chave muito procurada **vence** e centenas de pedidos descobrem isso **no mesmo instante**. Cada um vai ao banco buscar a mesma resposta. O banco, que o cache protegia, leva tudo de uma vez.

> [!analogia] Apagaram o cardápio na hora do jantar
>
> São 20h, casa cheia. O cardápio do quadro é apagado. **Cem clientes** correm para os fundos, todos atrás do livro-caixa, para ver a mesma página. Entopem o corredor. O certo: **um vai buscar**, os outros esperam um minutinho, e todos leem do quadro.

```animacao
correria-aos-fundos-redis
```

## O estrago, medido

Cem pedidos chegam juntos, com o quadro vazio. Contamos as idas ao livro:

```js manada.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()

let idas = 0
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))
async function lerDoLivro() { idas++; await esperar(200); return 'calabresa 42' }

async function semProtecao() {
  const pronto = await redis.get('cardapio')
  if (pronto) return pronto
  const valor = await lerDoLivro()
  await redis.set('cardapio', valor, { EX: 60 })
  return valor
}

async function comTrava() {
  for (;;) {
    const pronto = await redis.get('cardapio')
    if (pronto) return pronto

    const minhaVez = await redis.set('trava:cardapio', '1', { NX: true, PX: 2000 })
    if (minhaVez) {
      const valor = await lerDoLivro()
      await redis.set('cardapio', valor, { EX: 60 })
      await redis.del('trava:cardapio')
      return valor
    }
    await esperar(30)
  }
}

for (const [nome, funcao] of [['Sem proteção', semProtecao], ['Com trava', comTrava]]) {
  idas = 0
  await redis.del('cardapio')
  await Promise.all(Array.from({ length: 100 }, funcao))
  console.log(nome + ', idas ao livro:', idas)
}
redis.close()
```

O resultado:

```text saída
Sem proteção, idas ao livro: 100
Com trava, idas ao livro: 1
```

## As defesas

### 1. Trava

É o que fizemos. O primeiro consegue o `SET … NX` e vai ao banco. Os outros esperam um pouquinho e tentam ler de novo. O prazo da trava (`PX 2000`) garante que, se ele cair, outro assume. Deixamos a trava no formato mais curto; o artigo sobre trava distribuída mostra como soltá-la com segurança.

### 2. Servir o velho enquanto busca o novo

Guarde **dois prazos**: um de "está fresco" e outro, maior, de "ainda serve". Passou do primeiro? Entregue o velho na hora e mande **um** ajudante renovar. Ninguém espera.

### 3. Renovar antes de vencer

Um programa renova a chave famosa a cada 50 segundos, e ela vence em 60. O buraco nunca aparece.

### 4. Espalhar os prazos

Mil páginas guardadas às 20h00 com prazo de 5 minutos vencem **todas** às 20h05. Some um acaso: `300 + sorteio de 0 a 60`.

## Qual escolher

| Situação | Defesa |
| --- | --- |
| Uma chave cara e muito lida | Trava, ou servir o velho |
| Ninguém pode esperar | Servir o velho |
| Poucas chaves, sempre quentes | Renovar antes |
| Muitas chaves criadas juntas | Espalhar os prazos |

Combinar as quatro é comum: o acaso não custa nada, e a trava cobre o resto.

> [!nao] Dentro do mesmo programa
>
> Antes de falar com o Redis, junte os pedidos iguais **no próprio processo**: se já há uma busca por `cardapio` em andamento, todos aguardam a mesma promessa. Com dez servidores, no máximo dez pedidos chegam ao banco.

> [!atencao] Cache vazio depois de reiniciar
>
> O caso extremo é o Redis voltar **vazio**: todas as chaves faltam de uma vez. Aqueça as mais procuradas antes de abrir as portas e limite quantas buscas ao banco acontecem ao mesmo tempo.
