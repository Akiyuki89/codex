> [!definicao]
>
> Um **plugin** é um pacote que acrescenta algo ao Grafana: uma **fonte de dados** nova, um **tipo de painel** novo ou um **aplicativo** inteiro, com telas próprias.

> [!analogia] A cozinha e os aparelhos
>
> A cozinha já tem fogão, geladeira e pia. A máquina de waffle é ótima **se você faz waffles**. Cada aparelho ocupa espaço, gasta tomada e um dia quebra. E ninguém liga na tomada um aparelho **achado na rua, sem marca**.

```animacao
aparelho-na-cozinha
```

## O que já vem

Antes de procurar, veja a lista: Prometheus, Loki, Tempo, PostgreSQL, MySQL, CloudWatch, Azure Monitor, Elasticsearch, InfluxDB e mais de vinte tipos de painel já estão lá.

O que falta fica no **catálogo**, em *Administration*, *Plugins and data*, ou em `grafana.com/plugins`. Repare na etiqueta:

| Etiqueta | Quem fez |
| --- | --- |
| **Core** | vem com o Grafana |
| **By Grafana Labs** | a própria empresa |
| **By** outro nome | parceiro ou comunidade |
| **Enterprise** | exige licença paga |

## Instalar

Pela tela, há um botão **Install**. Pela linha de comando do servidor:

```bash
grafana cli plugins install grafana-clock-panel
```

```text saída
installed plugins:
grafana-clock-panel @ 3.2.5
```

Reinicie o Grafana depois.

## No Docker, declare

Entrar no contêiner e instalar à mão dura até ele ser recriado. Escreva no Compose:

```yaml
services:
  grafana:
    image: grafana/grafana:13.4.1
    environment:
      GF_PLUGINS_PREINSTALL_SYNC: grafana-clock-panel@3.2.5
```

O `_SYNC` instala **antes** de o Grafana começar a atender. Sem ele, a variável `GF_PLUGINS_PREINSTALL` instala em segundo plano, e um dashboard aberto cedo demais pode reclamar.

Repare no **`@3.2.5`**. Sem a versão, cada reinício pode trazer uma diferente, bem no dia em que você está com pressa.

Em redes sem internet, crie a sua própria imagem, já com os plugins dentro.

## A assinatura

Os plugins do catálogo são **assinados**. O Grafana confere, ao iniciar, se o autor é conhecido e se **nenhum arquivo mudou** desde a assinatura.

Pus na pasta um plugin feito à mão, sem assinatura. O Grafana subiu, e **não o carregou**:

```json resposta
{
  "errorCode": "signatureMissing",
  "pluginId": "nina-forno-panel",
  "status": "unsigned"
}
```

No log:

```text saída
msg="Plugin validation failed" pluginId=nina-forno-panel error="plugin 'nina-forno-panel' has no signature"
```

É uma proteção. Um plugin roda dentro da página de quem está logado, com as permissões **dela**. Alguns têm ainda uma parte no servidor.

Para um plugin **seu**, há uma lista de exceções:

```ini
[plugins]
allow_loading_unsigned_plugins = nina-forno-panel
```

```text saída
Forno 1.0.0, assinatura: unsigned
```

Só para o que você mesmo escreveu, e pelo nome. Se um tutorial pedir isso para um plugin baixado da internet, procure outro plugin.

## Antes de instalar

- [ ] O que vem na caixa **não resolve** mesmo?
- [ ] Quando foi a **última versão**? Sem novidades há dois anos é mau sinal.
- [ ] Funciona com a **sua** versão do Grafana?
- [ ] Quem mantém? Uma pessoa ou uma empresa?
- [ ] Se ele sumir, **quantos dashboards** param?

A última pergunta é a que mais dói. Um painel de comunidade usado em 40 páginas segura a atualização do Grafana inteiro.

> [!nao] Plugins em Angular
>
> Os painéis antigos, feitos com a tecnologia AngularJS, **não abrem mais** desde o Grafana 12. Se um dashboard importado mostra “panel plugin not found”, a causa costuma ser essa. Troque pelo equivalente nativo.

> [!atencao] Faça uma limpa
>
> Procure o nome do plugin nos JSON dos seus dashboards, com um `grep`. Não aparece em nenhum? Desinstale.
