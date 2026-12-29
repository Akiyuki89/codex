> [!definicao]
>
> Cada **receiver** do Alertmanager pode ter um ou mais canais: chat, e-mail, telefone. Você preenche o endereço, a credencial e, se quiser, um **modelo** do texto.

> [!analogia] Campainha, bilhete e carta
>
> Vazamento de gás: **toca a campainha** até alguém abrir. Barulho no corredor: **bilhete** no elevador. Assembleia do mês que vem: **carta**. Usar a campainha para tudo faz o morador desligar o som.

```animacao
campainha-bilhete-e-carta
```

## Qual canal para quê

| Canal | Serve para | Não serve para |
| --- | --- | --- |
| Telefone (PagerDuty e similares) | cliente afetado agora | avisos |
| Chat (Slack, Teams, Discord) | avisos e acompanhamento | acordar alguém |
| E-mail | resumo, registro | qualquer coisa com pressa |

## A configuração

```yaml alertmanager.yml
global:
  smtp_smarthost: smtp.exemplo.com.br:587
  smtp_from: alertas@exemplo.com.br
  smtp_auth_username: alertas@exemplo.com.br
  smtp_auth_password_file: /etc/alertmanager/segredos/smtp

templates:
  - modelos/*.tmpl

route:
  receiver: chat
  routes:
    - matchers: [severity = "critical"]
      receiver: plantao

receivers:
  - name: chat
    slack_configs:
      - api_url_file: /etc/alertmanager/segredos/slack
        channel: "#alertas"
        send_resolved: true
        title: '{{ template "titulo" . }}'
        text: '{{ template "corpo" . }}'

  - name: plantao
    pagerduty_configs:
      - routing_key_file: /etc/alertmanager/segredos/pagerduty
        description: '{{ template "titulo" . }}'
    email_configs:
      - to: plantao@exemplo.com.br
```

### Onde achar cada credencial

- **Slack**: crie um aplicativo no seu espaço, ligue *Incoming Webhooks* e copie o endereço do canal. Quem tem o endereço pode postar, então ele é uma senha.
- **PagerDuty**: no serviço, acrescente a integração *Prometheus* ou *Events API v2* e copie a chave.
- **E-mail**: os dados do seu provedor. Muitos pedem uma *senha de aplicativo*.

Note os campos terminados em **`_file`**. O `alertmanager.yml` vai para o Git, e as credenciais ficam em arquivos que só existem no servidor.

## O modelo

Sem modelo, a mensagem é uma lista de rótulos entre colchetes. Um arquivo resolve:

```text modelos/pizzaria.tmpl
{{ define "titulo" -}}
{{ if eq .Status "firing" }}🔥 {{ .Alerts.Firing | len }} ativo(s){{ else }}✅ Resolvido{{ end }}: {{ .CommonLabels.alertname }}
{{- end }}

{{ define "corpo" -}}
{{ range .Alerts -}}
• {{ .Annotations.summary }}
{{ end -}}
{{ with .CommonAnnotations.runbook_url }}O que fazer: {{ . }}{{ end }}
{{- end }}
```

É a linguagem de modelos do Go. O que você mais vai usar:

- **`.Status`**: `firing` ou `resolved`.
- **`.CommonLabels`** e **`.CommonAnnotations`**: o que é **igual** em todos os alertas do grupo.
- **`range .Alerts`**: passa por cada um.

### Teste o modelo antes

Um erro de digitação no modelo não deixa a mensagem feia. Ele **impede o envio**, e o aviso se perde. O `amtool` monta o texto sem enviar nada:

```bash
amtool template render --template.glob='modelos/*.tmpl' \
  --template.text='{{ template "titulo" . }}'
```

```text saída
✅ Resolvido: 
```

Sem dados, sai só o esqueleto, e isso já basta para achar um erro de digitação. Para ver com conteúdo, passe um JSON de exemplo em `--template.data`.

## O resultado

Ligamos o Alertmanager a um servidor de teste, que finge ser cada um dos serviços. A mensagem do Slack, na hora do problema e depois:

```text saída
🔥 2 ativo(s): PedidosFalhando
• 12% dos pedidos falham em loja-1
• 10% dos pedidos falham em loja-2
O que fazer: https://wiki.exemplo.com.br/runbooks/pedidos-falhando

✅ Resolvido: PedidosFalhando
• 12% dos pedidos falham em loja-1
• 10% dos pedidos falham em loja-2
O que fazer: https://wiki.exemplo.com.br/runbooks/pedidos-falhando
```

Cabe na notificação do celular, sem abrir nada.

O que foi para o PagerDuty:

```json saída
{
  "event_action": "trigger",
  "dedup_key": "cfefff895da0…",
  "payload": {
    "summary": "🔥 2 ativo(s): PedidosFalhando",
    "severity": "error"
  }
}
```

O `dedup_key` é a identidade do grupo. Com ele o PagerDuty sabe que o “resolvido” se refere **àquele** chamado e o fecha sozinho.

O e-mail:

```text saída
Subject: 🔥 2 ativo(s): PedidosFalhando
To: plantao@exemplo.com.br
From: alertas@exemplo.com.br
```

## send_resolved: vale a pena?

- **Chat**: sim. Mostra que alguém não precisa mais olhar.
- **Telefone**: já vem ligado, para fechar o chamado.
- **E-mail**: vem desligado. Costuma ser só mais uma mensagem.

## Outros destinos

O Alertmanager também fala com Microsoft Teams, Discord, Telegram, Opsgenie, Amazon SNS e outros. Para o que não existe, há o **webhook**: um programa seu recebe o JSON e faz o resto.

> [!nao] A chave no Git
>
> O endereço do Slack em um repositório público é achado em minutos por robôs. Se aconteceu, **troque a chave**. Apagar o commit não basta.

> [!atencao] Teste todo mês
>
> Senhas vencem, canais são renomeados, pessoas saem do plantão. Mande um alerta de teste no primeiro dia útil e confirme que o telefone de alguém tocou.
