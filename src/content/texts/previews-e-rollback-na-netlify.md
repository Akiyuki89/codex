> [!definicao]
>
> **Preview** é uma cópia do site com a sua mudança, em um endereço separado. **Rollback** é pôr de volta no ar uma versão anterior.

> [!analogia] O provador e a nota fiscal
>
> No **provador**, você veste antes de comprar, e ninguém na rua vê. Comprou e não serviu? A **nota fiscal** devolve a roupa de ontem.

```animacao
provador-e-nota-netlify
```

## O preview de cada mudança

1. Crie uma branch e faça a mudança.
2. Abra um pull request.
3. A Netlify comenta nele um endereço parecido com `deploy-preview-12--recados.netlify.app`.
4. Mande o endereço para quem precisa aprovar.
5. Cada push novo na branch atualiza o mesmo endereço.

Aprovou? O *merge* na `main` vira o deploy de produção.

## Voltar para a versão anterior

1. Abra a aba **Deploys**.
2. Clique no último deploy que estava bom.
3. Escolha **Publish deploy**.

Não há build: os arquivos já estavam prontos. A troca leva segundos e não gasta crédito.

## Trave enquanto conserta

A Netlify publica sozinha o próximo push na `main`. Se o defeito ainda está lá, ele volta. Na lista de deploys, use **Lock to stop auto publishing**. Consertou? Destrave e publique.

**Um plano para o dia ruim**

```fluxo
O site quebrou depois de um deploy
Publique o deploy anterior
Trave a publicação automática
Conserte em uma branch e confira no preview
Faça o merge e destrave
```

## O que o rollback não desfaz

| Volta | Não volta |
| --- | --- |
| HTML, CSS e JavaScript | Dados no banco |
| Funções daquela versão | Tabela criada ou apagada |
| | E-mail que já saiu |

> [!sim] Olhe o preview no celular
>
> Muita coisa bonita no monitor quebra em tela pequena.

> [!nao] Consertar direto na `main` com pressa
>
> A pressa coloca o segundo erro em cima do primeiro. Volte antes, respire, e conserte com o site funcionando.

> [!atencao] Guarde a sua própria cópia
>
> Deploys que não estão publicados somem em 30 dias (90 nos planos pagos). O Git é a memória longa: qualquer commit pode ser construído de novo.
