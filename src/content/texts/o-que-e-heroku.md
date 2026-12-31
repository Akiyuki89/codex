> [!definicao]
>
> O **Heroku** é uma plataforma para programas de back-end em Node, Python, Ruby, Java, PHP, Go e outras linguagens. Você manda o código com `git push`, e ele cuida do servidor.

> [!analogia] O quarto de hotel
>
> Você chega com a mala, e cama, luz e água já estão lá. Todo dia o quarto é **arrumado**: o que você deixou no chão some. O que importa, você guarda no **cofre**.

```animacao
quarto-arrumado-heroku
```

## Leia antes: o Heroku em 2026

Em **fevereiro de 2026**, a Salesforce, dona do Heroku, anunciou que a plataforma passou para "engenharia de sustentação". Em português direto:

| Continua | Parou |
| --- | --- |
| Quem paga com cartão, cliente novo ou antigo | Recursos novos |
| Correção de segurança e suporte | Contratos Enterprise para clientes novos |
| Os apps que já estão no ar | |

Não há data anunciada para o fim. Então vale aprender? **Sim, por dois motivos**: muita empresa ainda usa, e as ideias dele (Procfile, dyno, config vars) aparecem em quase toda plataforma parecida. Para um projeto novo que deve durar anos, compare antes com [as outras](/conceitos/comparacao-das-plataformas-de-deploy).

## Como funciona

**Do push ao programa ligado**

```fluxo
git push heroku main
O Heroku reconhece a linguagem pelo package.json, requirements.txt e outros
O buildpack instala os pacotes e roda o build
O resultado vira um pacote fechado, o slug
O dyno liga o slug com o comando do Procfile
```

## As palavras da casa

| Palavra | O que é |
| --- | --- |
| **App** | O seu projeto no Heroku |
| **Dyno** | O contêiner que roda o programa |
| **Buildpack** | A receita que instala cada linguagem |
| **Slug** | O projeto já construído |
| **Procfile** | O arquivo que diz como ligar |
| **Config var** | Variável de ambiente |
| **Add-on** | Serviço extra: banco, cache, agendador |
| **Release** | Cada versão, numerada: v1, v2, v3 |

## O disco não guarda nada

O dyno reinicia ao menos uma vez por dia, e a cada deploy. Arquivo gravado nele **desaparece**. Upload vai para um armazenamento de arquivos; dado vai para o banco.

> [!sim] Use para aprender o modelo
>
> Quem entende o Heroku entende Railway, Render, Square Cloud e App Platform em uma tarde.

> [!nao] Seguir tutorial que promete Heroku grátis
>
> O plano gratuito acabou em 2022.

> [!atencao] Só Estados Unidos e Europa
>
> A plataforma comum tem as regiões `us` e `eu`. Para público no Brasil, some o tempo da viagem a cada pedido.
