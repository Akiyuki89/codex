> [!definicao]
>
> Quase todo erro do Mau é um erro **comum** de Node, Nest ou Docker, visto por outra janela.

> [!analogia] O técnico da máquina de lavar
>
> Ele não abre o motor primeiro. Pergunta: está na **tomada**? A **água** está aberta? Encheu e não girou? A resposta diz em que parte procurar.

```animacao
tecnico-da-maquina-mau
```

## Antes do build

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `Could not find a Nest configuration file` | Pasta errada | Entre em `api/`, onde está o `nest-cli.json` |
| `Cannot connect to the Docker daemon` | O Docker está desligado | Abra o Docker e rode `docker info` |
| `API key is required` | Faltou a chave | Defina `MAU_KEY` ou digite quando ele perguntar |
| `Project "x" not found` | Nome errado no monorepo | Confira `projects` no `nest-cli.json` |
| `Custom Dockerfile not found` | Caminho errado em `--dockerfile` | O caminho parte da pasta atual |

## No build

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `File 'dist/main.js' not found` | O build pôs o arquivo em outra pasta | Rode `npm run build` e olhe `dist`; use `--entry-file` |
| Erro de TypeScript | O código não compila | `npm run build` em casa mostra o mesmo |
| `no space left on device` | Disco cheio | `docker system df` mostra o que ocupa |

## Depois de publicar

| Sintoma | Causa provável |
| --- | --- |
| A versão liga e cai | Variável faltando ou banco inacessível: leia o log |
| Nunca fica saudável | Porta diferente ou rota de saúde errada |
| Funciona no `curl`, não no navegador | CORS: confira `WEB_URL` |
| Demora só no primeiro pedido | A API abre a conexão com o banco nessa hora |

No teste sem banco, a API Nest parou ao ligar, com `Error: connect ECONNREFUSED`. É o certo: melhor não subir do que subir quebrada.

## Repita em casa

```bash
docker build -t recados .
docker run --rm -p 3000:3000 --env-file .env recados
```

Dentro do contêiner, `localhost` é o próprio contêiner. Para falar com um banco do seu computador, use `host.docker.internal`.

> [!sim] Leia de baixo para cima no Docker, e de cima para baixo no Node
>
> O Docker resume o erro no fim. O Node põe a causa na primeira linha.

> [!nao] Apagar a aplicação no painel para recomeçar
>
> Vai junto o endereço, as variáveis e, às vezes, o banco.

> [!atencao] Warning do buildx
>
> Se o build pelo `buildx` falha, o comando avisa e tenta pelo Docker comum. O aviso amarelo sozinho não é o problema.
