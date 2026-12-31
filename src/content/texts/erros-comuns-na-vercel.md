> [!definicao]
>
> A Vercel mostra um **código** em toda página de erro, como `NOT_FOUND`. O código aponta a etapa que falhou.

> [!analogia] As luzes do painel do carro
>
> Luz de óleo, luz de bateria, luz de porta. Cada uma aponta **um lugar**. Trocar o pneu porque a luz do óleo acendeu não ajuda.

```animacao
luzes-do-painel-vercel
```

## Por código

| Você vê | Causa provável | Conserto |
| --- | --- | --- |
| `404: NOT_FOUND` em tudo | Root Directory ou Output Directory errado | Corrija em Settings e publique de novo |
| `404: NOT_FOUND` só no F5 | Falta a regra de SPA | [vercel.json](/conceitos/vercel-json) |
| `404: DEPLOYMENT_NOT_FOUND` | Endereço errado ou deploy apagado | Copie o endereço no painel |
| `500: FUNCTION_INVOCATION_FAILED` | A função quebrou ao rodar | Leia os Logs; veja [Express na Vercel](/conceitos/api-express-na-vercel) |
| `504: FUNCTION_INVOCATION_TIMEOUT` | Passou do tempo | Procure uma consulta que nunca termina |
| `413` | Pedido maior que 4,5 MB | Envie o arquivo direto ao armazenamento |
| Tamanho acima de 250 MB | Pacote pesado dentro da função | Tire a dependência ou separe a rota |
| Aviso de tarefa mais de uma vez por dia | Cron frequente no Hobby | Um por dia, ou plano Pro |

## Quando o build falha

1. Abra o deploy e vá para **Build Logs**.
2. Procure a **primeira** linha vermelha.
3. Repita em casa:

```bash
rm -rf node_modules .next dist
npm ci
npm run build
```

| Mensagem | Significa |
| --- | --- |
| `Module not found` | Pacote fora do `package.json` ou maiúscula diferente |
| `npm ci can only install packages when...` | O lockfile não combina com o `package.json`. Rode `npm install` e envie os dois |
| Erro de tipos do TypeScript | O build trata como erro o que o editor só sublinhava |

## Ready e quebrado

"Ready" garante que o build terminou. Ele não abre as páginas. Teste você:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://recados.vercel.app/sobre
```

> [!sim] Compare o endereço do deploy com o do domínio
>
> Funciona em um e no outro não? O problema é domínio ou regra, e não o código.

> [!nao] Reenviar o mesmo código esperando outro resultado
>
> Só ajuda quando a causa foi uma falha passageira de rede.

> [!atencao] O log do Hobby dura uma hora
>
> O erro das 9h já sumiu às 11h. Reproduza com a tela de Logs aberta.
