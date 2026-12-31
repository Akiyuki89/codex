> [!definicao]
>
> O Heroku resume cada falha em um **código**. A letra **H** fala do pedido; a letra **R**, da máquina.

> [!analogia] Ninguém atendeu a porta
>
> Você toca a campainha. Pode ser que a pessoa **desmaiou** (H10), que está vindo **devagar demais** (H12), ou que **não mora ninguém** ali (H14). De fora, parece igual.

```animacao
campainha-sem-resposta-heroku
```

## Os códigos

| Código | Significa | Conserto |
| --- | --- | --- |
| **H10** | O programa caiu | Leia as linhas `app[web.1]` acima do erro |
| **H12** | Passou de 30 segundos | Procure a consulta lenta; leve o trabalho para um worker |
| **H14** | Nenhum dyno web ligado | `heroku ps:scale web=1` |
| **H15** | Conexão parada por 55 segundos | Em WebSocket, mande um sinal antes disso |
| **R10** | Não abriu a porta em 60 segundos | Use `process.env.PORT` e o endereço `0.0.0.0` |
| **R14** | Passou da memória | Procure vazamento; reduza listas; aumente o dyno |

## Quando o push é recusado

| Mensagem | Causa |
| --- | --- |
| `No default language could be detected` | O `package.json` não está na raiz do que foi enviado. Veja o `subtree` em [deploy da API](/conceitos/deploy-da-api-no-heroku) |
| `Missing script: build` | O Heroku ou um comando seu chamou um script que não existe |
| `src refspec main does not match any` | Sua branch tem outro nome, ou não há nenhum commit |
| `Couldn't find that app` | Nome errado ou outra conta. Rode `heroku apps` |

## Um roteiro

**Application error**

```fluxo
heroku logs --tail
heroku ps: há dyno web de pé?
Ache o código H ou R
Leia a primeira linha de erro do app
heroku run bash, para olhar por dentro
Não achou? heroku rollback e investigue com calma
```

## "Funciona e, de repente, para"

- **Eco**: dormiu, ou as mil horas acabaram.
- **De madrugada**: é o reinício diário. O que estava em memória ou em arquivo sumiu.
- **Conexões**: o `psql` de alguém ficou aberto e ocupou uma das 20.

> [!sim] Teste a partida como lá
>
> `heroku local web` lê o Procfile e o `.env`.

> [!nao] Reiniciar e esquecer
>
> `heroku restart` esconde um vazamento de memória por algumas horas. Ele volta.

> [!atencao] "Cannot find module" só no Heroku
>
> O pacote está em `devDependencies`. O Heroku usa no build e remove antes de ligar.
