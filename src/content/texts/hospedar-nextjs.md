> [!definicao]
>
> **Hospedar** é deixar o site ligado em um computador que nunca dorme. Para o Next.js, o requisito é curto: um servidor com **Node.js**. O resto é escolher quem cuida dele.

> [!analogia] Hotel, aluguel ou casa própria
>
> No **hotel**, você só leva a mala: limpeza e café estão na conta, e ela pesa se a estadia é longa. No **aluguel**, o prédio é cuidado por outros, e a casa, por você. Na **casa própria**, a parcela é menor, e o cano que estoura às três da manhã é seu.

```animacao
hotel-ou-casa-nextjs
```

## Os quatro caminhos

| Caminho | Você cuida de | Bom para |
| --- | --- | --- |
| **Plataforma pronta** (Vercel e parecidas) | Do código | Começar, equipes pequenas |
| **Contêiner** (Cloud Run, Fly.io, Render) | Do código e do Dockerfile | Quem já usa Docker |
| **Servidor próprio** (uma VPS) | De tudo | Custo previsível, controle total |
| **Arquivos estáticos** (GitHub Pages, S3) | Dos arquivos | Site sem login nem banco |

Os três primeiros aceitam **todos** os recursos do Next.js. O quarto [abre mão de vários](/conceitos/exportacao-estatica-no-nextjs).

## Preciso da Vercel?

Não. A Vercel é a empresa que criou o Next.js, e publicar nela é ligar o repositório e esperar. Mas um único `npm start` em qualquer servidor cobre tudo: Server Components, streaming, cache, actions, proxy e imagens.

O que plataformas prontas acrescentam é **em volta** do Next.js: cópias perto do visitante, certificado, um endereço de teste por *pull request*, crescimento automático.

## O que perguntar a uma hospedagem

1. **Roda Node.js 20.9 ou mais novo?** Hospedagem barata, feita para PHP, em geral não roda.
2. **Aceita streaming?** Se ela junta a resposta antes de entregar, os [avisos de espera](/conceitos/streaming-no-nextjs) aparecem junto com o conteúdo.
3. **O disco é permanente?** Se some a cada reinício, arquivos [enviados pelas pessoas](/conceitos/upload-de-arquivos-no-nextjs) e páginas guardadas somem junto.
4. **Roda uma cópia ou várias?** Com várias, leia [várias instâncias](/conceitos/varias-instancias-do-nextjs).
5. **Quanto tempo um pedido pode durar?** Plataformas *serverless* cortam depois de um limite.

## Serverless ou servidor ligado

| | Servidor ligado | Serverless |
| --- | --- | --- |
| Sem visitas | Você paga igual | Quase nada |
| Pico de visitas | Precisa aumentar | Cresce sozinho |
| Primeira visita depois de um tempo | Normal | Pode demorar, porque o servidor está acordando |
| Memória entre pedidos | Existe | Não conte com ela |

## Node.js ou Edge

Você vai encontrar textos antigos recomendando `runtime = "edge"`. Era uma versão reduzida do Node.js que rodava perto do visitante. Hoje, o padrão é o **Node.js** em tudo, incluindo o [proxy](/conceitos/proxy-no-nextjs), e a opção de edge nas páginas está em desuso. No edge, não há ISR, e muitos pacotes quebram. Em projeto novo, ignore.

## Erro comum: servidor longe do banco

A página faz cinco consultas. Com o servidor em São Paulo e o banco na Virgínia, cada consulta atravessa o continente e volta. **Ponha os dois na mesma região.** Isso costuma valer mais que qualquer otimização no código.

> [!atencao] Adaptadores
>
> O Next.js tem um contrato oficial, os *adapters*, que ensina uma plataforma a receber um projeto. Os **verificados** passam na bateria de testes do próprio Next.js. Antes de escolher uma plataforma menos conhecida, veja se o adaptador dela é um deles.
