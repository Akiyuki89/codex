> [!definicao]
>
> O **modo debug** faz o scanner contar **tudo**: cada arquivo que leu, cada propriedade, cada pedido ao servidor. É a ferramenta para quando a mensagem normal não basta.

> [!analogia] A câmera lenta
>
> No jogo ao vivo, o gol foi num piscar. Na **câmera lenta**, você vê quem tocou por último. Ninguém assiste ao jogo **inteiro** em câmera lenta: escolha o lance, e vá direto a ele.

```animacao
camera-lenta-sonar
```

## Como ligar

| Onde | Como |
| --- | --- |
| Linha de comando | `sonar-scanner -X` |
| Arquivo ou CI | `sonar.verbose=true` |
| Maven | `mvn -X ... sonar:sonar` |
| GitHub Actions | Refaça a execução com **Enable debug logging** |

## Quanto texto a mais?

```text linhas de log, no mesmo projeto de um arquivo
normal: 109
debug:  365
```

Por isso, grave e procure:

```bash
sonar-scanner -X > debug.log 2>&1
grep -nE 'ERROR|WARN' debug.log | head
```

## O que procurar

| Dúvida | Procure por |
| --- | --- |
| Qual endereço ele usou? | `sonar.host.url` |
| Ele achou meu arquivo? | `indexed`, `excluded` |
| Leu a cobertura? | `lcov`, `jacoco`, `coverage` |
| Quanto tempo cada parte levou? | `(done)` e `time=` |
| O que respondeu o servidor? | `GET 200`, `GET 401` |

```text onde foi o tempo
Sensor JavaScript/TypeScript/CSS analysis [javascript] (done) | time=3453ms
Sensor TextAndSecretsSensor [text] (done) | time=225ms
Load active rules (done) | time=103ms
Load global settings (done) | time=59ms
Load project repositories (done) | time=49ms
```

```text o que ele perguntou ao servidor
GET servidor/api/v2/analysis/version
GET servidor/api/v2/analysis/jres 
GET servidor/api/v2/analysis/engine
GET servidor/api/settings/values.protobuf
GET servidor/api/server/version
GET servidor/api/plugins/installed
```

## Cuidado com o que ele mostra

O modo debug imprime propriedades e caminhos. Confira se o seu token aparece antes de compartilhar:

```text quantas vezes o token aparece no nosso debug.log
0
```

Aqui o resultado foi esse. Ainda assim, **outros** segredos do projeto podem estar lá: uma senha passada com `-D`, o nome de uma máquina interna, o usuário do computador.

## Antes de pedir ajuda

**Um pedido que alguém consegue responder**

```fluxo
Diga a versão do servidor e a do scanner
Mostre o comando e o sonar-project.properties
Cole o primeiro ERROR, com dez linhas em volta
Conte o que você esperava, e o que aconteceu
Troque nomes, endereços e tokens
```

```ramos
Preciso mesmo do debug?
O log normal tem um ERROR -> Não: leia esse
Nada de errado aparece, e o resultado está estranho -> Sim
O problema está no servidor -> Não: abra o ce.log ou o web.log
```

> [!atencao] Escolha o lance
>
> Câmera lenta só no trecho que interessa. Grave, procure, e esconda os segredos antes de mostrar.
