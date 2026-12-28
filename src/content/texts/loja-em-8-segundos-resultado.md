> [!definicao]
>
> O tempo de uma página é uma **corrente de esperas**. Encurtar um elo só aparece no fim quando os outros deixam de segurar. Por isso o ganho de um conserto depende **de quais outros já foram feitos**.

> [!analogia] As três cancelas
>
> A saída do estádio tem três cancelas em sequência, e as três são lentas. A prefeitura abre a primeira. Os carros andam cinquenta metros e param na segunda. No jornal: “obra não adiantou nada”. Quando abrem a **terceira**, tudo flui, e ela leva a fama sozinha.

```animacao
tres-cancelas-loja
```

## Um conserto depois do outro

O meio de cinco visitas em cada linha, com celular e rede simulados:

| Conserto | Resposta | 1ª pintura | Maior pintura | Travado | Digitar | Pulo | Baixado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Como estava | 1,68 s | 8,59 s | **8,59 s** | 4.742 ms | 7.344 ms | 0,00 | 2.940 kB |
| + banco | 0,61 s | 7,53 s | **7,53 s** | 4.857 ms | 7.840 ms | 0,00 | 2.868 kB |
| + servidor | 0,15 s | 7,06 s | **7,06 s** | 4.893 ms | 7.640 ms | 0,00 | 2.868 kB |
| + rede | 0,15 s | 3,66 s | **8,68 s** | 4.912 ms | 7.408 ms | 0,00 | 2.219 kB |
| + navegador | 0,15 s | 0,22 s | **8,00 s** | 0 ms | 16 ms | 0,37 | 1.927 kB |
| + imagens | 0,15 s | 0,21 s | **0,46 s** | 0 ms | 16 ms | 0,00 | 40 kB |

Quem olhasse só a maior pintura concluiria que quatro consertos renderam meio segundo e que o quinto fez milagre. Antes de acreditar, medimos cada um sozinho.

## Cada um sozinho

```bash
node medir/camadas.ts 3 sozinhos
```

| Só este conserto | Resposta | 1ª pintura | Maior pintura | Travado | Baixado |
| --- | --- | --- | --- | --- | --- |
| Nenhum | 1,68 s | 8,59 s | 8,59 s | 5.317 ms | 2.940 kB |
| Banco | 0,61 s | 7,55 s | 7,55 s | 5.024 ms | 2.868 kB |
| Servidor | 0,15 s | 7,11 s | 7,11 s | 5.576 ms | 2.940 kB |
| Rede | 0,15 s | 3,52 s | **9,04 s** | 5.408 ms | 2.226 kB |
| Navegador | 1,71 s | 1,80 s | **9,63 s** | 0 ms | 1.931 kB |
| Imagens | 1,70 s | 6,15 s | 6,15 s | 5.039 ms | 1.056 kB |

O “milagre” das imagens, sozinho, dá **6,15 segundos**. Ele precisou que os outros abrissem caminho. E dois consertos corretos, sozinhos, pioram a maior pintura.

É por isso que tanta otimização boa é desfeita: alguém muda uma camada, o número não melhora, e a mudança vai embora. **Julgue o conserto pela camada que ele muda**, e a página, pelo conjunto.

## Com vinte pessoas ao mesmo tempo

Até aqui, um visitante por vez. O `k6` faz vinte pedirem a página sem parar, por dez segundos:

```js medir/carga.js
// uso: k6 run -e URL=http://127.0.0.1:28910/categoria/botoes medir/carga.js
import http from "k6/http";
import { check } from "k6";

export const options = {
  vus: 20, // vinte pessoas pedindo a página sem parar
  duration: "10s",
  summaryTrendStats: ["med", "p(95)", "p(99)", "max"],
  thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<200"] },
};
export default function () {
  const r = http.get(__ENV.URL, { headers: { "accept-encoding": "gzip" }, timeout: "60s" });
  check(r, { "veio a vitrine inteira": (r) => r.body !== null && r.body.includes("</html>") });
}
```

```ts medir/carga.ts
// uso: node medir/carga.ts banco,rede   Liga a loja com esses ajustes e chama o k6.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { ligarLoja } from "../laboratorio/ligar.ts";

const loja = await ligarLoja(process.argv[2] ?? "", 28910);
const k6 = spawn("k6", ["run", "--quiet", "-e", `URL=${loja.url}`, "medir/carga.js"], { stdio: "inherit" });
const [codigo] = await once(k6, "exit");
await loja.desligar();
process.exitCode = codigo as number;
```

```bash
node medir/carga.ts               # como estava
node medir/carga.ts todos
```

| Consertos | Páginas por segundo | Metade espera até | 95 em cada 100 até |
| --- | --- | --- | --- |
| Nenhum | 0,9 | 9,26 s | 20,52 s |
| Banco | 28 | 700 ms | 724 ms |
| Banco e servidor | 956 | 18 ms | 35 ms |
| Todos | 5.093 | 3,4 ms | 5,8 ms |

O mesmo banco que rendeu 1 segundo a um visitante sozinho rendeu **trinta vezes mais páginas** aqui. O SQLite responde dentro do próprio processo, e o Node.js fica parado enquanto a consulta roda. Uma página de 1,1 segundo segura as outras dezenove. Em um dia de promoção, este seria o conserto que mantém a loja aberta.

Dá para conferir os números com uma conta simples, a **lei de Little**: pessoas esperando = páginas por segundo × tempo de cada uma. Com o banco consertado, 28,3 × 0,70 = 19,8. São os vinte visitantes. Quando a conta não fecha, a medição tem um defeito.

## Antes e depois

| | Antes | Depois |
| --- | --- | --- |
| Maior pintura | 8,59 s | 0,46 s |
| Tela travada na abertura | 4,7 s | 0 |
| Digitar na busca | 7,3 s | 16 ms |
| Dados baixados | 2,9 MB | 40 kB |
| Páginas por segundo | 0,9 | 5.093 |

Medimos em um computador de 16 processadores lógicos, com Node.js 26.13, k6 2.4 e Chrome de teste 161, tudo na mesma máquina.

> [!nao] Usar o teste de carga para medir a página
>
> O `k6` pede o HTML e não monta nada: não baixa fotos nem roda JavaScript. A loja pode responder em 3 milésimos e continuar abrindo em 7 segundos no celular. São **duas perguntas**: o servidor aguenta? E a pessoa espera quanto?

> [!atencao] O k6 também gasta processador
>
> Ele rodou na mesma máquina da loja, disputando com ela. Os 5 mil por segundo são deste laboratório, não de um servidor seu. A distância entre as linhas é o que vale. E a loja rápida quase só entrega a vitrine guardada: com milhares de categorias, muitas visitas voltariam a depender do banco.
