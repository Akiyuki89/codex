> [!definicao]
>
> Um **deploy falho** não derruba o site: a versão anterior continua no ar. Você tem tempo de ler o log.

> [!analogia] O médico pergunta onde dói
>
> "Estou mal" não ajuda. "Dói **aqui**, desde **ontem**, quando **respiro**" já é meio diagnóstico. O log é o paciente falando. Ache a primeira frase.

```animacao
onde-doi-netlify
```

## Por sintoma

| O que você vê | Causa provável | O que fazer |
| --- | --- | --- |
| **Page not found** em qualquer página | A pasta publicada está errada | Confira o *Publish directory*: `dist`, e não `build` |
| **Page not found** só ao dar F5 | Falta a regra de SPA | Crie a [regra](/conceitos/redirecionamentos-na-netlify) |
| `command not found` | A ferramenta não está no `package.json` | Instale como dependência e envie o lockfile |
| Código `128` ao clonar | A Netlify não consegue ler o repositório | Refaça a permissão no GitHub |
| Avisos tratados como erro | O ambiente de CI é mais rígido | Conserte os avisos; em emergência, `CI='' npm run build` |
| `Cannot find module './Botao'` | Maiúscula ou minúscula diferente | Renomeie com `git mv` |
| **Site not available** | Acabou o crédito do mês | Veja [planos e créditos](/conceitos/planos-e-creditos-da-netlify) |
| `Unexpected token '<'` | O navegador pediu JavaScript e recebeu HTML | Limpe o cache e confira o caminho do arquivo |
| Tela branca, sem erro no build | Variável `VITE_` faltando | Cadastre e **publique de novo** |

## Repita o build em casa

```bash
rm -rf node_modules
npm ci
npm run build
```

O `npm ci` instala exatamente o que está no lockfile, como a Netlify faz. Se falhar aqui, você achou o problema sem gastar tempo lá.

## A função responde 502 ou 500

1. Abra **Logs** do projeto, na parte de funções.
2. Chame a rota de novo e veja a linha que aparece.
3. Confira se a variável existe no painel, e não só no `netlify.toml`.
4. Rode `netlify serve` e chame a mesma rota em casa.

> [!sim] Publique de novo limpando o cache
>
> Na lista de deploys, há a opção de refazer sem cache. Ela resolve pacote antigo preso.

> [!nao] Mudar cinco coisas de uma vez
>
> Se funcionar, você não sabe qual foi. Uma mudança por tentativa.

> [!atencao] O site velho continua no ar
>
> A Netlify só troca quando o novo deploy termina bem. "Deploy failed" é um problema seu, e o visitante nem percebeu.
