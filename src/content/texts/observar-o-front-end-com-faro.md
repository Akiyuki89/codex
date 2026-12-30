> [!definicao]
>
> O **Grafana Faro** é uma biblioteca de JavaScript que você põe no site. Ela percebe erros, mede a velocidade sentida por **quem está usando** e envia tudo ao seu coletor. Essa prática se chama **RUM**, *real user monitoring*: observar usuários reais.

> [!analogia] A pesquisa na mesa
>
> O cozinheiro garante que o prato saiu perfeito. O garçom pergunta **na mesa**: chegou frio, porque o corredor é comprido. A cozinha **não tinha como saber**.

```animacao
pesquisa-na-mesa
```

## O que o servidor não vê

- Um erro de JavaScript que trava o botão “Pedir”. Nenhum pedido chega, então **nenhum erro** aparece no servidor.
- Uma imagem de 4 MB em um celular com 3G.
- Uma extensão do navegador que quebra a página.
- A loja que só funciona no navegador do desenvolvedor.

O sintoma, no lado de cá, é só “menos pedidos”.

## Colocar na página

Em um projeto com `npm`:

```bash
npm install @grafana/faro-web-sdk
```

```js
import { initializeFaro } from '@grafana/faro-web-sdk';

initializeFaro({
  url: 'https://faro.pizzaria.exemplo/collect',
  app: { name: 'site-da-pizzaria', version: '3.4.0' },
});
```

Coloque **antes** do resto do seu código: um erro que acontece antes dele não é visto. A `version` conta em qual entrega o erro começou.

## Uma página de verdade

O botão “Pedir” desta página tem um defeito: usa um endereço que pode não existir.

```html index.html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<title>Pizzaria da Nina</title>
<script src="faro.js"></script>
<script>
  const faro = GrafanaFaroWebSdk.initializeFaro({
    url: `http://${location.hostname}:12347/collect`,
    app: { name: 'site-da-pizzaria', version: '3.4.0' },
  });

  const cliente = { nome: 'visitante' };

  function abrirCardapio() {
    faro.api.pushEvent('cardapio_aberto', { origem: 'topo' });
  }
  function pedir() {
    return cliente.endereco.rua;
  }
</script>
<h1>Pizzaria da Nina</h1>
<button onclick="abrirCardapio()">Cardápio</button>
<button onclick="pedir()">Pedir</button>
</html>
```

`pushEvent` registra algo que **você** quer acompanhar. O erro do `pedir()` ninguém registra: o Faro o pega sozinho.

## O receptor, no Alloy

```hcl config.alloy
faro.receiver "site" {
  extra_log_labels = { site = "pizzaria" }

  server {
    listen_address       = "0.0.0.0"
    listen_port          = 12347
    cors_allowed_origins = ["https://pizzaria.exemplo"]

    rate_limiting {
      rate       = 50
      burst_size = 100
    }
  }

  output {
    logs = [loki.write.casa.receiver]
  }
}

loki.write "casa" {
  endpoint {
    url = "http://localhost:3100/loki/api/v1/push"
  }
}
```

- **`cors_allowed_origins`**: de quais sites o navegador pode enviar. Sem o seu, tudo é bloqueado em silêncio.
- **`rate_limiting`**: este endereço é **público**, e qualquer um pode mandar lixo. Limite.

## O que chegou

Um navegador de verdade abriu a página, clicou em “Cardápio” e depois em “Pedir”. No Loki:

```logql
{site="pizzaria"} | logfmt | kind="exception"
```

```text saída
página:    https://pizzaria.exemplo/index.html
erro:      TypeError: Cannot read properties of undefined (reading 'rua')
versão:    3.4.0
navegador: Chrome Headless 159.0.8154.6 em Linux unknown
```

Nenhuma linha disso existe no servidor. E o evento que a página anotou:

```text saída
cardapio_aberto (origem: topo)
```

A linha original traz também a sessão, o identificador da página e o rastro do erro, com arquivo e linha. No site real, o código vai **comprimido**, e o rastro aponta para `a.js:1:48213`. O receptor do Alloy sabe traduzir com os **source maps**, no bloco `sourcemaps`.

## Velocidade sentida

O Faro mede sozinho as [Core Web Vitals](/conceitos/core-web-vitals):

| Medida | Pergunta |
| --- | --- |
| **LCP** | quando apareceu a parte principal? |
| **INP** | quanto demora a responder ao toque? |
| **CLS** | a página fica pulando? |

São medidas do celular **do cliente**, com a internet dele. Olhe o percentil 75, como o Google faz, e nunca a média.

## Juntar com o servidor

Com o pacote `@grafana/faro-web-tracing`, o clique inicia um **trace** que continua no servidor. Aí se vê, em uma tela só: clique, rede, API, banco.

## Privacidade

O navegador está na mão de uma pessoa. Cuide:

- [ ] **Nunca** envie o que foi digitado, nem senha, nem cartão.
- [ ] Limpe a **URL**: `?email=…` vai junto se você deixar. Use `beforeSend`.
- [ ] Identifique por um número aleatório de sessão, e não pelo nome.
- [ ] Conte na **política de privacidade**. A LGPD vale aqui.
- [ ] Guarde por pouco tempo.

## Quanto coletar

Um site com muitas visitas gera um volume enorme. Em `sessionTracking`, `samplingRate: 0.1` acompanha 10% das visitas. Para tendências, sobra.

> [!nao] Só observar quem conseguiu
>
> Se o JavaScript nem carregou, o Faro também não. Compare com o número de visitas do servidor: uma diferença que cresce é um aviso.

> [!atencao] Erros de fora
>
> Extensões do navegador geram erros que não são seus. Com `ignoreErrors`, tire os mais comuns, ou o verdadeiro some no meio.
