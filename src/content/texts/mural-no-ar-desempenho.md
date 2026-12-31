> [!definicao]
>
> O método é sempre o mesmo: **medir**, mudar **uma** coisa, medir de novo. Se o número não mexeu, desfaça.

> [!analogia] O caminhão de mudança para buscar o pão
>
> Trazer a padaria inteira para comer um pão francês funciona. Funciona para **uma** pessoa. Com dez, a rua trava.

```animacao
caminhao-para-buscar-pao-mural
```

## O ponto de partida

Banco com 100 mil avisos e a consulta mais inocente do mundo:

```sql
SELECT * FROM avisos ORDER BY id DESC;
```

| Visitas ao mesmo tempo | O que aconteceu |
| --- | --- |
| 1 | 21,1 MB por resposta, 0,4 segundo cada |
| 10 | A API **morreu** |

```text
FATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory
```

Cada resposta monta 21 MB de texto na memória. Dez juntas passaram do limite do contêiner de teste, que era de 512 MB.

## 1. Páginas

Só 20 avisos por vez. A resposta foi de 21,1 MB para **3.325 bytes**.

## 2. O índice certo

"Achados" são raros: um em cada mil. Sem índice por tipo, o banco lê e descarta:

| | Linhas descartadas | Tempo da consulta |
| --- | --- | --- |
| Só a chave primária | 20.977 | 2,19 ms |
| Com o índice abaixo | 0 | **0,17 ms** |

```sql api/migracoes/002-indice-por-tipo.sql
CREATE INDEX avisos_por_tipo ON avisos (tipo, id DESC);
```

A ordem importa: primeiro o que **filtra**, depois o que **ordena**.

## 3. Um segundo de memória

A primeira página é a mesma para todos. Guardar por um segundo evita perguntar ao banco milhares de vezes a mesma coisa:

```js api/src/infra/memoria-curta.js
export function memoriaCurta(buscar, { duracao = 1000, maximo = 200, relogio = Date.now } = {}) {
  const guardados = new Map();

  return (pedido) => {
    const chave = JSON.stringify(pedido);
    const achado = guardados.get(chave);
    if (achado && achado.venceEm > relogio()) return achado.resposta;

    const resposta = buscar(pedido);
    guardados.delete(chave);
    guardados.set(chave, { resposta, venceEm: relogio() + duracao });
    if (guardados.size > maximo) guardados.delete(guardados.keys().next().value);

    resposta.catch(() => guardados.delete(chave));
    return resposta;
  };
}
```

O que fica guardado é a **promessa**, e não o resultado. Assim, cem pedidos que chegam juntos esperam a mesma busca.

| Primeira página, 20 visitas | Pedidos por segundo | 95% responderam em até |
| --- | --- | --- |
| Sempre no banco | 4.694 | 5,3 ms |
| Memória de um segundo | **10.386** | 3,5 ms |

É a mediana de três rodadas de quatro segundos, em uma cópia só.

O preço: um aviso novo pode demorar um segundo para aparecer para os outros. Para quem publicou, o front mostra na hora.

## 4. Mandar menos pela rede

| Pedido | Bytes do corpo |
| --- | --- |
| Sem compactar | 3.325 |
| Com gzip (`encode`, no Caddy) | 382 |
| Quem já tem a mesma lista | **0**, com resposta 304 |

O texto de teste é repetitivo, e por isso compacta tanto. Avisos de verdade variam mais e encolhem menos.

O 304 sai de graça: o Express calcula a etiqueta `ETag`, e o navegador pergunta "ainda é esta?".

## O front

| | Tamanho |
| --- | --- |
| JavaScript | 220 KB |
| Compactado | **69 KB** |

Quase tudo é o React. Os arquivos em `/assets` têm nome que muda a cada build, e a regra na `netlify.toml` manda o navegador guardar por um ano.

## Quanto a máquina gasta

| Contêiner | Memória |
| --- | --- |
| Cada cópia da API | 25 MB |
| Caddy | 53 MB |
| Postgres | 91 MB |

Menos de 200 MB no total: cabe com folga no menor VPS.

> [!sim] Pare quando estiver bom
>
> Dez mil pedidos por segundo é muito mais do que um bairro pede. O próximo ganho custaria complexidade à toa.

> [!nao] Aumentar a memória para resolver o estouro
>
> Só empurra a queda para uma quantidade maior de visitas. O defeito era o tamanho da resposta.

> [!atencao] Meça com o banco cheio
>
> Com dez avisos, todas as versões parecem iguais. Os problemas só existem com volume.
