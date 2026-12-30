> [!definicao]
>
> Uma **conta de serviço** (*service account*) é um usuário que não é gente: um script, o Terraform, a esteira de publicação. Ela não tem senha nem tela de login. Tem **tokens**, textos longos e secretos que o programa envia a cada pedido.

> [!analogia] A chave do entregador de água
>
> Ele vem toda semana, e ninguém lhe dá a chave **do dono**. Ganha uma que abre só o portão, identificada com o nome da empresa. Trocou de fornecedor? Aquela chave é recolhida, e ninguém mais precisa trocar a sua.

```animacao
chave-do-entregador-de-agua
```

## Por que não usar a sua conta

- Você sai da empresa, e a publicação **para**.
- O programa herda **todo** o seu poder.
- No histórico, parece que **você** mudou o painel às 3h.

## Criar

Em **Administration**, **Users and access**, **Service accounts**. Pela API:

```bash
curl -s -u admin -X POST http://localhost:3000/api/serviceaccounts \
  -H 'Content-Type: application/json' \
  -d '{"name":"publica-dashboards","role":"Editor"}'
```

```json saída
{
  "id": 2,
  "name": "publica-dashboards",
  "login": "sa-1-publica-dashboards",
  "role": "Editor"
}
```

E um token para ela, com validade de 90 dias, em segundos:

```bash
curl -s -u admin -X POST http://localhost:3000/api/serviceaccounts/2/tokens \
  -H 'Content-Type: application/json' \
  -d '{"name":"esteira-2026-12","secondsToLive":7776000}'
```

```json saída
{
  "name": "esteira-2026-12",
  "key": "glsa_Ei0V…"
}
```

O valor aparece **só agora**. O Grafana guarda um hash dele. Copie direto para o cofre de segredos da esteira.

## Usar

```bash
curl -H "Authorization: Bearer $GRAFANA_TOKEN" http://localhost:3000/api/dashboards/uid/fornos
```

O que esta conta, com papel de Editor, consegue:

```text saída
salvar um dashboard      200
  salvo por              publica-dashboards
criar um data source     403
```

Publicou o dashboard, em nome **próprio**, e foi barrada nos data sources. É isso que se quer.

## O prazo acabou

No laboratório, dei seis segundos de vida ao primeiro token:

```text saída
depois do prazo          401
  Expired API key
```

Um **401** repentino em algo que funcionava há 90 dias é quase sempre isto. Ponha a data da troca na agenda, uma semana antes.

## Trocar sem parar

Uma conta pode ter **vários** tokens ao mesmo tempo. Então:

1. Crie o segundo.
2. Atualize o segredo na esteira e rode uma vez.
3. Confira que o antigo não é mais usado: a tela mostra o **último uso**.
4. Apague o antigo.

Pôr o mês no nome, como `esteira-2027-01`, ajuda a saber qual é qual.

## Vazou

Apagar vale na hora:

```text saída
token novo               200
logo após apagar         401
```

Primeiro apague, depois investigue. A ordem inversa dá tempo a quem achou.

Todo token do Grafana começa com `glsa_`. Isso é proposital: ferramentas que procuram segredos em repositórios o reconhecem. O GitHub avisa se achar um em um repositório público.

## Uma por uso

| Conta | Papel |
| --- | --- |
| `publica-dashboards` | Editor |
| `terraform` | Admin, só dentro da esteira |
| `relatorio-semanal` | Viewer |

Se a do relatório vazar, quem a achou **lê** painéis e não muda nada.

- [ ] Limite o prazo máximo com `token_expiration_day_limit`
- [ ] Reveja a lista a cada três meses: sem uso, apague
- [ ] Nunca o token no código, nem no histórico do terminal

> [!nao] As antigas API keys
>
> Tutoriais velhos falam em *API keys*. Elas foram **substituídas** pelas contas de serviço. Se um guia pede para criar uma, use conta de serviço com token, e o resto funciona igual.

> [!atencao] Teste de leitura
>
> Antes de dar Editor, experimente Viewer. Muitos programas só leem, e ninguém percebeu porque o papel maior nunca reclamou.
