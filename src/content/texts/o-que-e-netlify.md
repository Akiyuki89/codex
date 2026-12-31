> [!definicao]
>
> A **Netlify** é uma plataforma de publicação de sites. Você entrega o código ou a pasta pronta, e ela cuida do build, do HTTPS, do endereço e da entrega rápida.

> [!analogia] A gráfica que imprime e distribui
>
> Você manda o arquivo do jornal. A gráfica **imprime**, põe em **bancas de várias cidades** e guarda um exemplar de cada edição. Saiu uma edição com erro? Ela recoloca a de ontem nas bancas em um minuto.

```animacao
grafica-e-bancas-netlify
```

## O que acontece por dentro

**Do push ao site**

```fluxo
Você dá git push
A Netlify baixa o repositório e instala os pacotes
Roda o comando de build
Guarda a pasta final como um deploy novo
Troca o deploy antigo pelo novo de uma vez só
```

A troca é **atômica**: ninguém pega metade do site velho e metade do novo.

## As peças

| Peça | O que faz |
| --- | --- |
| **Project** | O seu site dentro do painel |
| **Deploy** | Uma foto completa de uma versão |
| **CDN** | Os servidores espalhados que entregam os arquivos |
| **Functions** | Pedaços de back-end, por pedido |
| **Edge Functions** | Código curtinho que roda perto do visitante |
| **Forms** | Recebe formulários sem você escrever back |
| **Database** e **Blobs** | Banco Postgres e guarda-arquivos |

## Bom para × ruim para

| Vai bem | Pense duas vezes |
| --- | --- |
| Site em React, Vue, Astro, HTML puro | API com chat por WebSocket em funções |
| Página que muda toda semana | Tarefa de meia hora em cada pedido |
| Formulário de contato | Sistema com muitos programas ligados |

A Netlify também tem o **Netlify Server**, um processo Node que fica ligado. Em dezembro de 2026 ele está em acesso antecipado, com lançamento geral marcado para 7 de janeiro de 2027.

> [!sim] Comece pelo front
>
> É o caminho em que a Netlify mais brilha: grátis, com preview e com volta para a versão anterior.

> [!nao] Tratar função como servidor
>
> Ela dorme entre os pedidos. O que você deixou na memória pode não estar lá na próxima vez.

> [!atencao] Este site mora lá
>
> O CODEX é publicado na Netlify. A página que você está lendo passou pelo mesmo caminho que o seu projeto vai fazer.
