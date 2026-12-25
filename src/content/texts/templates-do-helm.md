## O essencial

| Escreva | Faz |
| --- | --- |
| `{{ .Values.replicas }}` | O valor de uma opção |
| `{{ .Release.Name }}` | O nome da instalação |
| `{{ .Values.tag \| default "1.0" }}` | Um padrão |
| `{{ .Values.url \| quote }}` | Entre aspas |
| `{{ required "falta a url" .Values.url }}` | Para com uma mensagem |
| `{{ toYaml .Values.x \| nindent 4 }}` | Um bloco inteiro, com 4 espaços |

## Condição e repetição

```yaml templates/service.yaml
{{- if .Values.service.enabled }}
apiVersion: v1
kind: Service
metadata:
  name: {{ include "loja.nome" . }}
  labels:
    {{- include "loja.labels" . | nindent 4 }}
spec:
  selector:
    app.kubernetes.io/instance: {{ .Release.Name }}
  ports:
    {{- range .Values.service.portas }}
    - name: {{ .nome }}
      port: {{ .porta }}
    {{- end }}
{{- end }}
```

## Reaproveitar

```text templates/_helpers.tpl
{{- define "loja.nome" -}}
{{ .Release.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "loja.labels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}
```

> [!dominio]
>
> O YAML liga para espaços, e o template não sabe disso. Por isso o par é sempre `toYaml` **com** `nindent`, com o `{{-` no começo da linha.

> [!atencao] Dentro do `range`, o ponto muda
>
> O `.` passa a ser o item da vez. Para chegar às opções, use `$`: `$.Values.image.tag`.

## Deu erro?

```bash
helm template minha ./loja --debug          # imprime mesmo com YAML inválido
helm template minha ./loja -s templates/service.yaml
```

> [!nao] `lookup` e senha aleatória no template
>
> `randAlphaNum` gera uma senha **nova a cada upgrade**. E `lookup` volta vazio no `helm template` e no GitOps. Senha não nasce no chart: vem do [cofre](/conceitos/secrets-externos).
